"""Build Rivalry History & Salt Index Explorer datasets (data/rivalries/)."""

from __future__ import annotations

import argparse
import json
from datetime import datetime, timezone
from typing import Any

from cfbd_client import CFBDClient
from config import DATA_DIR, normalize_team_name

FEATURED_RIVALRIES: list[tuple[str, str, str, str]] = [
    ("clean-old-fashioned-hate", "Clean, Old-Fashioned Hate", "Georgia", "Georgia Tech"),
    ("iron-bowl", "The Iron Bowl", "Alabama", "Auburn"),
    ("the-game", "The Game", "Ohio State", "Michigan"),
    ("red-river-rivalry", "Red River Rivalry", "Oklahoma", "Texas"),
    ("worlds-largest-outdoor-cocktail-party", "Georgia vs. Florida", "Georgia", "Florida"),
    ("deep-souths-oldest-rivalry", "Deep South's Oldest Rivalry", "Georgia", "Auburn"),
    ("egg-bowl", "The Egg Bowl", "Ole Miss", "Mississippi State"),
    ("palmetto-bowl", "The Palmetto Bowl", "Clemson", "South Carolina"),
    ("third-saturday-in-october", "Third Saturday in October", "Alabama", "Tennessee"),
    ("lone-star-showdown", "Lone Star Showdown", "Texas", "Texas A&M"),
    ("apple-cup", "The Apple Cup", "Washington", "Washington State"),
    ("civil-war", "Oregon vs. Oregon State", "Oregon", "Oregon State"),
    ("territorial-cup", "The Territorial Cup", "Arizona", "Arizona State"),
    ("holy-war", "The Holy War", "BYU", "Utah"),
    ("cy-hawk", "Cy-Hawk Trophy", "Iowa", "Iowa State"),
    ("paul-bunyans-axe", "Paul Bunyan's Axe", "Minnesota", "Wisconsin"),
    ("floyd-of-rosedale", "Floyd of Rosedale", "Iowa", "Minnesota"),
    ("old-oaken-bucket", "Old Oaken Bucket", "Indiana", "Purdue"),
    ("sunshine-showdown", "The Sunshine Showdown", "Florida", "Florida State"),
    ("backyard-brawl", "The Backyard Brawl", "Pitt", "West Virginia"),
    ("army-navy", "Army-Navy Game", "Army", "Navy"),
    ("bedlam", "Bedlam Series", "Oklahoma", "Oklahoma State"),
    ("notre-dame-usc", "Notre Dame vs. USC", "Notre Dame", "USC"),
    ("bedlam-miami-fsu", "Miami vs. Florida State", "Miami", "Florida State"),
]


def score_game_heartbreak(
    game: dict[str, Any],
    top5_teams: set[str] | None = None,
) -> dict[str, Any]:
    """Compute Heartbreak Salt points for a single completed game."""
    h_pts = int(game.get("homePoints") or 0)
    a_pts = int(game.get("awayPoints") or 0)
    home = normalize_team_name(game.get("homeTeam"))
    away = normalize_team_name(game.get("awayTeam"))
    margin = abs(h_pts - a_pts)
    winner = home if h_pts > a_pts else (away if a_pts > h_pts else None)
    loser = away if winner == home else (home if winner == away else None)

    salt = 0.0
    tags: list[str] = []

    if margin <= 8 and winner is not None:
        salt += 15.0
        tags.append("One-Score Heartbreaker" if margin <= 3 else "One-Score Game")

    h_lines = game.get("homeLineScores") or []
    a_lines = game.get("awayLineScores") or []
    is_ot = len(h_lines) > 4 or len(a_lines) > 4
    if is_ot:
        salt += 20.0
        ot_n = max(len(h_lines), len(a_lines)) - 4
        tags.append(f"{ot_n}OT Thriller" if ot_n > 1 else "Overtime")

    is_4q_collapse = False
    if len(h_lines) >= 4 and len(a_lines) >= 4 and winner is not None:
        h_3q = sum(int(x or 0) for x in h_lines[:3])
        a_3q = sum(int(x or 0) for x in a_lines[:3])
        winner_3q = h_3q if winner == home else a_3q
        loser_3q = a_3q if winner == home else h_3q
        if loser_3q - winner_3q >= 14:
            salt += 35.0
            is_4q_collapse = True
            tags.append("14+ Pt 4Q Collapse")

    is_top5_upset = False
    if loser and top5_teams and loser in top5_teams and winner not in top5_teams:
        salt += 30.0
        is_top5_upset = True
        tags.append("Top-5 Spoiler Upset")
    else:
        h_elo = game.get("homePregameElo")
        a_elo = game.get("awayPregameElo")
        if winner and h_elo is not None and a_elo is not None:
            w_elo = float(h_elo) if winner == home else float(a_elo)
            l_elo = float(a_elo) if winner == home else float(h_elo)
            if l_elo - w_elo >= 220:
                salt += 30.0
                is_top5_upset = True
                tags.append("Major Underdog Spoiler")

    return {
        "salt_points": salt,
        "margin": margin,
        "is_one_score": margin <= 8 and winner is not None,
        "is_ot": is_ot,
        "is_4q_collapse": is_4q_collapse,
        "is_top5_upset": is_top5_upset,
        "is_blowout": margin >= 21,
        "tags": tags,
        "winner": winner,
        "loser": loser,
    }


def _downsample_wp(wp_rows: list[dict[str, Any]], team_a: str, max_points: int = 48) -> dict[str, Any]:
    """Downsample CFBD /metrics/wp into compact team_a win-probability curve + peak swing."""
    if not wp_rows:
        return {"points": [], "max_swing_pct": 0.0, "swing_play": None}

    home_name = normalize_team_name(wp_rows[0].get("home"))
    team_a_is_home = home_name == team_a

    series = []
    max_swing = 0.0
    swing_play = None
    prev_prob = None

    for idx, row in enumerate(wp_rows):
        h_prob = float(row.get("homeWinProbability") or 0.5)
        a_prob = round((h_prob if team_a_is_home else (1.0 - h_prob)) * 100.0, 1)
        if prev_prob is not None:
            delta = abs(a_prob - prev_prob)
            if delta > max_swing:
                max_swing = round(delta, 1)
                swing_play = {
                    "play_number": idx,
                    "text": str(row.get("playText") or "")[:180],
                    "score": f"{row.get('awayScore', 0)}-{row.get('homeScore', 0)}",
                    "swing_pct": max_swing,
                    "prob_after": a_prob,
                }
        prev_prob = a_prob
        series.append({
            "p": idx,
            "wp": a_prob,
            "txt": str(row.get("playText") or "")[:140],
            "sc": f"{row.get('awayScore', 0)}-{row.get('homeScore', 0)}",
        })

    if len(series) <= max_points:
        sampled = series
    else:
        step = (len(series) - 1) / (max_points - 1)
        indices = sorted({round(i * step) for i in range(max_points)} | {swing_play["play_number"] if swing_play else 0, len(series) - 1})
        sampled = [series[i] for i in indices]

    return {
        "points": sampled,
        "max_swing_pct": max_swing,
        "swing_play": swing_play,
    }


def _load_top5_by_season_week(client: CFBDClient, start_year: int, end_year: int) -> dict[tuple[int, int], set[str]]:
    top5: dict[tuple[int, int], set[str]] = {}
    for yr in range(start_year, end_year + 1):
        try:
            ttl = 3600 if yr >= end_year else None
            rows = client.get("/rankings", {"year": yr, "seasonType": "regular"}, use_cache=True, ttl_seconds=ttl)
            for wk_obj in rows or []:
                wk = int(wk_obj.get("week") or 0)
                polls = wk_obj.get("polls") or []
                ap = next((p for p in polls if "AP" in str(p.get("poll") or "")), polls[0] if polls else None)
                if not ap:
                    continue
                teams = {
                    normalize_team_name(r.get("school"))
                    for r in (ap.get("ranks") or [])
                    if int(r.get("rank") or 99) <= 5
                }
                if teams:
                    top5[(yr, wk)] = teams
        except Exception:
            continue
    return top5


def build_all_rivalries(start_year: int = 1869, end_year: int = 2026) -> dict[str, Any]:
    client = CFBDClient()
    print("Loading cached CFB games for rivalry analysis...")
    all_games: list[dict[str, Any]] = []
    for yr in range(start_year, end_year + 1):
        ttl = 3600 if yr >= end_year - 1 else None
        try:
            rows = client.get("/games", {"year": yr, "seasonType": "both"}, use_cache=True, ttl_seconds=ttl)
            all_games.extend(rows or [])
        except Exception as exc:
            print(f"[warn] Games load failed {yr}: {exc}")

    completed = [
        g for g in all_games
        if g.get("completed") and g.get("homePoints") is not None and g.get("awayPoints") is not None
    ]
    top5_map = _load_top5_by_season_week(client, 1995, end_year)

    out_dir = DATA_DIR / "rivalries"
    out_dir.mkdir(parents=True, exist_ok=True)

    raw_records: list[dict[str, Any]] = []
    per_rivalry_details: dict[str, dict[str, Any]] = {}

    for slug, title, team_a, team_b in FEATURED_RIVALRIES:
        pair = {team_a, team_b}
        matchups = [
            g for g in completed
            if {normalize_team_name(g.get("homeTeam")), normalize_team_name(g.get("awayTeam"))} == pair
        ]
        matchups.sort(key=lambda g: (int(g.get("season") or 0), str(g.get("startDate") or ""), int(g.get("id") or 0)))

        wins = {team_a: 0, team_b: 0, "ties": 0}
        pts_diff_a = 0
        eras: dict[str, dict[str, int]] = {}
        scored_games: list[dict[str, Any]] = []

        cur_streak_team = None
        cur_streak_len = 0

        for g in matchups:
            home = normalize_team_name(g.get("homeTeam"))
            away = normalize_team_name(g.get("awayTeam"))
            h_pts = int(g["homePoints"])
            a_pts = int(g["awayPoints"])
            yr = int(g.get("season") or 0)
            wk = int(g.get("week") or 0)

            a_score = h_pts if home == team_a else a_pts
            b_score = a_pts if home == team_a else h_pts
            pts_diff_a += (a_score - b_score)

            decade = f"{(yr // 10) * 10}s"
            era_rec = eras.setdefault(decade, {team_a: 0, team_b: 0, "ties": 0})

            sb = score_game_heartbreak(g, top5_map.get((yr, wk)))
            w = sb["winner"]
            if w == team_a:
                wins[team_a] += 1
                era_rec[team_a] += 1
                cur_streak_len = cur_streak_len + 1 if cur_streak_team == team_a else 1
                cur_streak_team = team_a
            elif w == team_b:
                wins[team_b] += 1
                era_rec[team_b] += 1
                cur_streak_len = cur_streak_len + 1 if cur_streak_team == team_b else 1
                cur_streak_team = team_b
            else:
                wins["ties"] += 1
                era_rec["ties"] += 1
                cur_streak_team = None
                cur_streak_len = 0

            scored_games.append({
                "game_id": int(g.get("id") or 0),
                "season": yr,
                "week": wk,
                "date": str(g.get("startDate") or "")[:10],
                "home": home,
                "away": away,
                "home_points": h_pts,
                "away_points": a_pts,
                "winner": w,
                "venue": g.get("venue") or "",
                "notes": g.get("notes") or "",
                **sb,
            })

        total_g = max(1, len(scored_games))
        raw_avg_salt = sum(x["salt_points"] for x in scored_games) / total_g
        one_score_pct = round(100.0 * sum(1 for x in scored_games if x["is_one_score"]) / total_g, 1)
        ot_pct = round(100.0 * sum(1 for x in scored_games if x["is_ot"]) / total_g, 1)
        collapse_pct = round(100.0 * sum(1 for x in scored_games if x["is_4q_collapse"]) / total_g, 1)
        upset_pct = round(100.0 * sum(1 for x in scored_games if x["is_top5_upset"]) / total_g, 1)
        blowout_pct = round(100.0 * sum(1 for x in scored_games if x["is_blowout"]) / total_g, 1)

        # Fetch WP curves for top 5 heartbreaking games since 2004
        modern_candidates = [x for x in scored_games if x["season"] >= 2004 and x["salt_points"] > 0]
        modern_candidates.sort(key=lambda x: (-x["salt_points"], x["margin"], -x["season"]))
        vault_games = []
        for cand in modern_candidates[:5]:
            wp_data = []
            try:
                wp_data = client.get("/metrics/wp", {"gameId": cand["game_id"]}, use_cache=True) or []
            except Exception:
                wp_data = []
            curve = _downsample_wp(wp_data, team_a)
            vault_games.append({**cand, "wp_curve": curve})

        summary = {
            "slug": slug,
            "name": title,
            "team_a": team_a,
            "team_b": team_b,
            "games_played": len(scored_games),
            "record": wins,
            "point_diff_a": pts_diff_a,
            "current_streak": {"team": cur_streak_team, "length": cur_streak_len},
            "raw_avg_salt": round(raw_avg_salt, 2),
            "breakdown": {
                "one_score_pct": one_score_pct,
                "overtime_pct": ot_pct,
                "collapse_4q_pct": collapse_pct,
                "upset_spoiler_pct": upset_pct,
                "blowout_pct": blowout_pct,
            },
        }
        raw_records.append(summary)
        per_rivalry_details[slug] = {
            **summary,
            "eras": [{"decade": k, **v} for k, v in sorted(eras.items())],
            "vault_games": vault_games,
            "recent_games": list(reversed(scored_games[-20:])),
        }

    # Normalize Salt Index 0-100 across rivalries
    max_raw = max((r["raw_avg_salt"] for r in raw_records), default=1.0) or 1.0
    min_raw = min((r["raw_avg_salt"] for r in raw_records), default=0.0)
    span = max(1.0, max_raw - min_raw)

    for r in raw_records:
        # Scale onto 35..99 range so relative heartbreak differences pop clearly
        norm_salt = round(35.0 + 64.0 * ((r["raw_avg_salt"] - min_raw) / span), 1)
        r["salt_index"] = norm_salt
        per_rivalry_details[r["slug"]]["salt_index"] = norm_salt

    raw_records.sort(key=lambda r: (-r["salt_index"], -r["games_played"]))

    for slug, detail in per_rivalry_details.items():
        (out_dir / f"{slug}.json").write_text(json.dumps(detail, separators=(",", ":")), encoding="utf-8")

    index_payload = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "rivalries": raw_records,
    }
    (out_dir / "index.json").write_text(json.dumps(index_payload, separators=(",", ":")), encoding="utf-8")
    print(f"Wrote {len(raw_records)} rivalries to {out_dir}")
    return index_payload


def main() -> None:
    parser = argparse.ArgumentParser(description="Build Rivalry History & Salt Index datasets")
    parser.add_argument("--start-year", type=int, default=1869)
    parser.add_argument("--end-year", type=int, default=2026)
    args = parser.parse_args()
    build_all_rivalries(start_year=args.start_year, end_year=args.end_year)


if __name__ == "__main__":
    main()
