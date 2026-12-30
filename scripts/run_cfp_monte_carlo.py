"""Run 10,000-trial 12-Team CFP Monte Carlo Simulator & build Blind Resume Pool."""

from __future__ import annotations

import argparse
import json
from datetime import datetime, timezone
from typing import Any

import numpy as np

from cfbd_client import CFBDClient
from config import DATA_DIR, normalize_team_name

SIM_SPREAD_STD = 13.5
HOME_FIELD_ADV = 2.5
P4_CONFERENCES = {"SEC", "Big Ten", "Big 12", "ACC"}


def select_12_team_cfp_field(
    team_records: dict[str, dict[str, Any]],
    ratings: dict[str, float],
    conferences: dict[str, str],
) -> list[str]:
    """Apply 12-team CFP rules: top 5 conference champions + 7 highest-ranked at-large."""
    # Composite ranking score = wins * 12 + sp_rating
    def rank_score(t: str) -> float:
        rec = team_records.get(t, {})
        w = float(rec.get("wins", 0))
        l = float(rec.get("losses", 0))
        return (w - 1.15 * l) * 10.0 + ratings.get(t, 0.0)

    by_conf: dict[str, list[str]] = {}
    for t, conf in conferences.items():
        if conf == "FBS Independents":
            continue
        by_conf.setdefault(conf, []).append(t)

    conf_champs = []
    for conf, members in by_conf.items():
        best = max(members, key=rank_score)
        conf_champs.append(best)

    # Top 5 conference champions get auto-bids
    conf_champs.sort(key=rank_score, reverse=True)
    auto_champs = conf_champs[:5]
    auto_set = set(auto_champs)

    # 7 highest-ranked remaining teams get at-large
    at_large_pool = [t for t in ratings if t not in auto_set]
    at_large_pool.sort(key=rank_score, reverse=True)
    at_large = at_large_pool[:7]

    # Top 4 conference champions receive #1-#4 seeds (byes), remaining 8 seeded by rank_score
    seeded = sorted(auto_champs[:4], key=rank_score, reverse=True) + sorted(
        auto_champs[4:] + at_large, key=rank_score, reverse=True
    )
    return seeded[:12]


def run_vectorized_cfp_sim(
    teams: list[str],
    base_wins: dict[str, int],
    base_losses: dict[str, int],
    ratings: dict[str, float],
    conferences: dict[str, str],
    remaining_games: list[dict[str, Any]],
    n_sims: int = 10000,
    seed: int = 42,
) -> dict[str, Any]:
    """Run vectorized 10,000-trial Monte Carlo over remaining games + conditional toggles."""
    rng = np.random.default_rng(seed)
    t_idx = {t: i for i, t in enumerate(teams)}
    n_teams = len(teams)

    win_mat = np.tile(np.array([base_wins.get(t, 0) for t in teams], dtype=np.int16), (n_sims, 1))
    loss_mat = np.tile(np.array([base_losses.get(t, 0) for t in teams], dtype=np.int16), (n_sims, 1))

    game_outcomes: list[np.ndarray] = []  # True if home won in sim s
    for g in remaining_games:
        h = g["home"]
        a = g["away"]
        h_rat = ratings.get(h, 0.0)
        a_rat = ratings.get(a, 0.0)
        hfa = 0.0 if g.get("neutral") else HOME_FIELD_ADV
        pred_margin = (h_rat - a_rat) + hfa
        margins = rng.normal(loc=pred_margin, scale=SIM_SPREAD_STD, size=n_sims)
        home_won = margins >= 0
        game_outcomes.append(home_won)

        if h in t_idx:
            win_mat[:, t_idx[h]] += home_won.astype(np.int16)
            loss_mat[:, t_idx[h]] += (~home_won).astype(np.int16)
        if a in t_idx:
            win_mat[:, t_idx[a]] += (~home_won).astype(np.int16)
            loss_mat[:, t_idx[a]] += home_won.astype(np.int16)

    rating_arr = np.array([ratings.get(t, 0.0) for t in teams], dtype=np.float32)
    score_mat = (win_mat.astype(np.float32) - 1.15 * loss_mat.astype(np.float32)) * 10.0 + rating_arr[None, :]

    # Group teams by conference index for fast vectorized AQ selection
    conf_groups: dict[str, list[int]] = {}
    for i, t in enumerate(teams):
        c = conferences.get(t, "FBS Independents")
        if c != "FBS Independents":
            conf_groups.setdefault(c, []).append(i)

    champ_indices = np.zeros((n_sims, len(conf_groups)), dtype=np.int32)
    champ_scores = np.zeros((n_sims, len(conf_groups)), dtype=np.float32)
    for c_i, members in enumerate(conf_groups.values()):
        m_arr = np.array(members, dtype=np.int32)
        sub = score_mat[:, m_arr]
        best_pos = np.argmax(sub, axis=1)
        champ_indices[:, c_i] = m_arr[best_pos]
        champ_scores[:, c_i] = sub[np.arange(n_sims), best_pos]

    # Top 5 conference champs per simulation
    champ_order = np.argsort(-champ_scores, axis=1)[:, :5]
    row_idx = np.arange(n_sims)[:, None]
    top5_champs = champ_indices[row_idx, champ_order]  # (n_sims, 5)

    # Mask top5 champs out of at-large pool and pick top 7 remaining
    masked_scores = score_mat.copy()
    masked_scores[row_idx, top5_champs] = -1e6
    at_large = np.argsort(-masked_scores, axis=1)[:, :7]

    field_12 = np.concatenate([top5_champs, at_large], axis=1)  # (n_sims, 12)
    # Byes go to top 4 conference champions (columns 0..3)
    byes_4 = top5_champs[:, :4]

    # Simulate national title odds inside the 12-team bracket via Softmax over SP+ rating
    field_ratings = rating_arr[field_12]
    exp_r = np.exp((field_ratings - np.max(field_ratings, axis=1, keepdims=True)) / 7.5)
    title_probs_per_sim = exp_r / np.sum(exp_r, axis=1, keepdims=True)

    playoff_counts = np.zeros(n_teams, dtype=np.int32)
    bye_counts = np.zeros(n_teams, dtype=np.int32)
    title_prob_sum = np.zeros(n_teams, dtype=np.float64)

    for k in range(12):
        np.add.at(playoff_counts, field_12[:, k], 1)
        np.add.at(title_prob_sum, field_12[:, k], title_probs_per_sim[:, k])
    for k in range(4):
        np.add.at(bye_counts, byes_4[:, k], 1)

    def summarize(mask: np.ndarray | None = None) -> list[dict[str, Any]]:
        if mask is None:
            denom = float(n_sims)
            pc, bc, tc = playoff_counts, bye_counts, title_prob_sum
        else:
            cnt = int(np.sum(mask))
            denom = float(max(1, cnt))
            pc = np.zeros(n_teams, dtype=np.int32)
            bc = np.zeros(n_teams, dtype=np.int32)
            tc = np.zeros(n_teams, dtype=np.float64)
            f_sub = field_12[mask]
            b_sub = byes_4[mask]
            t_sub = title_probs_per_sim[mask]
            for k in range(12):
                np.add.at(pc, f_sub[:, k], 1)
                np.add.at(tc, f_sub[:, k], t_sub[:, k])
            for k in range(4):
                np.add.at(bc, b_sub[:, k], 1)

        out = []
        for i, t in enumerate(teams):
            p_pct = round(100.0 * pc[i] / denom, 1)
            if p_pct >= 0.5:
                out.append({
                    "team": t,
                    "conf": conferences.get(t, "Indep."),
                    "playoff_pct": p_pct,
                    "bye_pct": round(100.0 * bc[i] / denom, 1),
                    "title_pct": round(100.0 * tc[i] / denom, 1),
                    "rating": round(ratings.get(t, 0.0), 1),
                    "record": f"{base_wins.get(t, 0)}-{base_losses.get(t, 0)}",
                })
        out.sort(key=lambda r: (-r["playoff_pct"], -r["title_pct"], -r["rating"]))
        return out[:24]

    baseline = summarize(None)

    # Precompute conditional scenario trees for top 15 marquee remaining games
    marquee = sorted(
        remaining_games,
        key=lambda g: -(ratings.get(g["home"], -20) + ratings.get(g["away"], -20)),
    )[:15]
    orig_idx_by_id = {g["id"]: idx for idx, g in enumerate(remaining_games)}

    scenarios = []
    for g in marquee:
        gi = orig_idx_by_id[g["id"]]
        hw_mask = game_outcomes[gi]
        aw_mask = ~hw_mask
        scenarios.append({
            "game_id": g["id"],
            "home": g["home"],
            "away": g["away"],
            "week": g.get("week"),
            "notes": g.get("notes") or "",
            "home_win_odds": round(100.0 * float(np.mean(hw_mask)), 1),
            "if_home_wins": {r["team"]: [r["playoff_pct"], r["bye_pct"], r["title_pct"]] for r in summarize(hw_mask)},
            "if_away_wins": {r["team"]: [r["playoff_pct"], r["bye_pct"], r["title_pct"]] for r in summarize(aw_mask)},
        })

    return {
        "n_sims": n_sims,
        "baseline": baseline,
        "scenarios": scenarios,
    }


def build_cfp_simulations(season: int = 2026) -> dict[str, Any]:
    client = CFBDClient()
    fbs_rows = client.get("/teams/fbs", {"year": season}, use_cache=True, ttl_seconds=86400) or []
    sp_rows = client.get("/ratings/sp", {"year": season}, use_cache=True, ttl_seconds=3600) or []
    fpi_rows = client.get("/ratings/fpi", {"year": season}, use_cache=True, ttl_seconds=3600) or []
    games = client.get("/games", {"year": season, "seasonType": "both"}, use_cache=True, ttl_seconds=1800) or []
    rankings = client.get("/rankings", {"year": season, "seasonType": "both"}, use_cache=True, ttl_seconds=1800) or []

    conferences: dict[str, str] = {}
    for row in fbs_rows:
        t = normalize_team_name(row.get("school"))
        if t:
            conferences[t] = str(row.get("conference") or "FBS Independents")

    ratings: dict[str, float] = {}
    for row in sp_rows:
        t = normalize_team_name(row.get("team"))
        if t in conferences and row.get("rating") is not None:
            ratings[t] = float(row["rating"])

    fpi_map: dict[str, dict[str, Any]] = {}
    for row in fpi_rows:
        t = normalize_team_name(row.get("team"))
        if t in conferences:
            fpi_map[t] = row
            if t not in ratings and row.get("fpi") is not None:
                ratings[t] = float(row["fpi"])

    teams = sorted(conferences.keys())
    base_wins: dict[str, int] = {t: 0 for t in teams}
    base_losses: dict[str, int] = {t: 0 for t in teams}

    # Latest rankings (AP & CFP Committee)
    cfp_rank_map: dict[str, int] = {}
    ap_rank_map: dict[str, int] = {}
    for wk_obj in rankings:
        for poll in wk_obj.get("polls") or []:
            pname = str(poll.get("poll") or "")
            target = cfp_rank_map if "Playoff Committee" in pname else (ap_rank_map if "AP" in pname else None)
            if target is None:
                continue
            target.clear()
            for r in poll.get("ranks") or []:
                t = normalize_team_name(r.get("school"))
                if t:
                    target[t] = int(r.get("rank") or 99)

    top25_set = set(cfp_rank_map.keys()) or set(ap_rank_map.keys())
    top25_wins: dict[str, int] = {t: 0 for t in teams}
    worst_loss: dict[str, str | None] = {t: None for t in teams}
    worst_loss_score: dict[str, float] = {t: 999.0 for t in teams}

    remaining_games: list[dict[str, Any]] = []
    for g in games:
        home = normalize_team_name(g.get("homeTeam"))
        away = normalize_team_name(g.get("awayTeam"))
        if g.get("completed") and g.get("homePoints") is not None and g.get("awayPoints") is not None:
            h_pts, a_pts = int(g["homePoints"]), int(g["awayPoints"])
            if h_pts > a_pts:
                if home in base_wins:
                    base_wins[home] += 1
                    if away in top25_set:
                        top25_wins[home] += 1
                if away in base_losses:
                    base_losses[away] += 1
                    opp_rat = ratings.get(home, -15.0)
                    if opp_rat < worst_loss_score[away]:
                        worst_loss_score[away] = opp_rat
                        worst_loss[away] = f"{home} ({a_pts}-{h_pts})"
            elif a_pts > h_pts:
                if away in base_wins:
                    base_wins[away] += 1
                    if home in top25_set:
                        top25_wins[away] += 1
                if home in base_losses:
                    base_losses[home] += 1
                    opp_rat = ratings.get(away, -15.0)
                    if opp_rat < worst_loss_score[home]:
                        worst_loss_score[home] = opp_rat
                        worst_loss[home] = f"{away} ({h_pts}-{a_pts})"
        elif home in conferences and away in conferences:
            remaining_games.append({
                "id": int(g.get("id") or 0),
                "week": int(g.get("week") or 0),
                "home": home,
                "away": away,
                "neutral": bool(g.get("neutralSite")),
                "notes": g.get("notes") or "",
            })

    # If regular season has concluded and < 4 remaining FBS games exist, use top postseason/CCG matchups as interactive What-If slate
    if len(remaining_games) < 4:
        late_games = [
            g for g in games
            if g.get("completed")
            and normalize_team_name(g.get("homeTeam")) in conferences
            and normalize_team_name(g.get("awayTeam")) in conferences
            and (int(g.get("week") or 0) >= 13 or g.get("seasonType") == "postseason")
        ]
        late_games.sort(key=lambda g: -(ratings.get(normalize_team_name(g.get("homeTeam")), -20) + ratings.get(normalize_team_name(g.get("awayTeam")), -20)))
        for g in late_games[:12]:
            remaining_games.append({
                "id": int(g.get("id") or 0),
                "week": int(g.get("week") or 0),
                "home": normalize_team_name(g.get("homeTeam")),
                "away": normalize_team_name(g.get("awayTeam")),
                "neutral": bool(g.get("neutralSite")),
                "notes": g.get("notes") or "Key Late-Season Swing Game",
            })

    sim_result = run_vectorized_cfp_sim(
        teams=teams,
        base_wins=base_wins,
        base_losses=base_losses,
        ratings=ratings,
        conferences=conferences,
        remaining_games=remaining_games,
        n_sims=10000,
    )

    # Build Blind Resume Pool (Top 16 contenders)
    contenders = sorted(
        teams,
        key=lambda t: (cfp_rank_map.get(t, 99), ap_rank_map.get(t, 99), -ratings.get(t, -50.0)),
    )[:16]
    blind_resume_pool = []
    for t in contenders:
        rr = (fpi_map.get(t) or {}).get("resumeRanks") or {}
        blind_resume_pool.append({
            "team": t,
            "conf": conferences.get(t, "Indep."),
            "record": f"{base_wins[t]}-{base_losses[t]}",
            "cfp_rank": cfp_rank_map.get(t),
            "ap_rank": ap_rank_map.get(t),
            "sor": rr.get("strengthOfRecord"),
            "game_control": rr.get("gameControl"),
            "sos": rr.get("strengthOfSchedule"),
            "top25_wins": top25_wins.get(t, 0),
            "worst_loss": worst_loss.get(t) or "Undefeated",
            "sp_rating": round(ratings.get(t, 0.0), 1),
        })

    payload = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "season": season,
        **sim_result,
        "blind_resume_pool": blind_resume_pool,
    }

    DATA_DIR.mkdir(parents=True, exist_ok=True)
    out_path = DATA_DIR / "cfp_simulations.json"
    out_path.write_text(json.dumps(payload, separators=(",", ":")), encoding="utf-8")
    print(f"Wrote {out_path} ({out_path.stat().st_size / 1024:.1f} KB, {len(sim_result['scenarios'])} scenarios)")
    return payload


def main() -> None:
    parser = argparse.ArgumentParser(description="Run 12-Team CFP Monte Carlo & Blind Resume builder")
    parser.add_argument("--season", type=int, default=2026)
    args = parser.parse_args()
    build_cfp_simulations(season=args.season)


if __name__ == "__main__":
    main()
