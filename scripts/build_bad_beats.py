"""Build Bad Beat Hall of Shame & Situational ATS Trends (data/bad_beats.json)."""

from __future__ import annotations

import argparse
import json
import math
from datetime import datetime, timezone
from typing import Any

from cfbd_client import CFBDClient
from config import DATA_DIR, extract_consensus_line, normalize_team_name
from firebase_sync import push_rtdb_node


def estimate_cover_probability(
    current_spread_margin: float,
    seconds_remaining: float,
    down: int = 1,
    distance: int = 10,
    yard_line: int = 75,
    home_has_ball: bool = True,
) -> float:
    """Estimate P(Home Covers) from spread margin, clock, and field position.

    current_spread_margin = (home_score - away_score) + closing_home_spread
    """
    sec = max(15.0, min(3600.0, float(seconds_remaining)))
    # Football margin standard deviation shrinks as sqrt(time remaining)
    sigma = 13.5 * math.sqrt(sec / 3600.0) + 0.45

    # Expected points value of current possession & field position (approx -2..+4 pts)
    yards_to_ez = max(1.0, min(99.0, float(yard_line)))
    ep_poss = 0.0
    if sec > 20:
        base_ep = max(0.2, 4.2 * (1.0 - (yards_to_ez / 100.0)))
        down_penalty = max(0.25, 1.0 - 0.16 * max(0, int(down) - 1) - 0.02 * max(0, int(distance) - 10))
        ep_poss = base_ep * down_penalty
        if not home_has_ball:
            ep_poss = -ep_poss

    effective_margin = float(current_spread_margin) + 0.55 * ep_poss
    z = effective_margin / sigma
    prob = 0.5 * (1.0 + math.erf(z / math.sqrt(2.0)))
    return max(0.005, min(0.995, prob))


def detect_bad_beat_in_curve(
    wp_rows: list[dict[str, Any]],
    closing_home_spread: float,
    home_team: str,
    away_team: str,
    final_home_pts: int,
    final_away_pts: int,
) -> dict[str, Any] | None:
    """Compute Spread Cover curve and check if losing cover side held >=92% late."""
    if not wp_rows or len(wp_rows) < 12:
        return None

    final_cover_margin = (final_home_pts - final_away_pts) + closing_home_spread
    if final_cover_margin == 0:
        return None  # Push

    home_covered = final_cover_margin > 0
    n_plays = len(wp_rows)
    curve_points: list[dict[str, Any]] = []

    max_losing_prob = 0.0
    flip_play: dict[str, Any] | None = None
    prev_cover_prob = None
    biggest_late_swing = 0.0

    for idx, row in enumerate(wp_rows):
        frac_elapsed = idx / max(1, n_plays - 1)
        sec_rem = max(10.0, 3600.0 * (1.0 - frac_elapsed))
        h_sc = int(row.get("homeScore") or 0)
        a_sc = int(row.get("awayScore") or 0)
        spread_margin = (h_sc - a_sc) + closing_home_spread

        p_home_cover = estimate_cover_probability(
            current_spread_margin=spread_margin,
            seconds_remaining=sec_rem,
            down=int(row.get("down") or 1),
            distance=int(row.get("distance") or 10),
            yard_line=int(row.get("yardLine") or 75),
            home_has_ball=bool(row.get("homeBall", True)),
        )
        p_home_win = float(row.get("homeWinProbability") or 0.5)
        p_cover_pct = round(p_home_cover * 100.0, 1)
        p_win_pct = round(p_home_win * 100.0, 1)

        # Final 180 seconds (~last 10% of plays)
        if sec_rem <= 240.0:
            losing_side_prob = (100.0 - p_cover_pct) if home_covered else p_cover_pct
            if losing_side_prob > max_losing_prob:
                max_losing_prob = losing_side_prob

        if prev_cover_prob is not None and sec_rem <= 360.0:
            swing = abs(p_cover_pct - prev_cover_prob)
            if swing > biggest_late_swing:
                biggest_late_swing = round(swing, 1)
                flip_play = {
                    "play_number": idx,
                    "text": str(row.get("playText") or "")[:180],
                    "score": f"{a_sc}-{h_sc}",
                    "swing_pct": biggest_late_swing,
                }
        prev_cover_prob = p_cover_pct

        curve_points.append({
            "p": idx,
            "cp": p_cover_pct,
            "wp": p_win_pct,
            "sc": f"{a_sc}-{h_sc}",
            "txt": str(row.get("playText") or "")[:130],
        })

    if max_losing_prob < 92.0:
        return None

    # Downsample curve to <= 50 points preserving flip play
    if len(curve_points) > 50:
        step = (len(curve_points) - 1) / 48.0
        idxs = sorted({round(i * step) for i in range(49)} | {flip_play["play_number"] if flip_play else 0, len(curve_points) - 1})
        sampled = [curve_points[i] for i in idxs]
    else:
        sampled = curve_points

    victim = away_team if home_covered else home_team
    villain = home_team if home_covered else away_team
    victim_line = -closing_home_spread if home_covered else closing_home_spread

    return {
        "victim_team": victim,
        "villain_team": villain,
        "victim_line": victim_line,
        "max_victim_cover_prob": round(max_losing_prob, 1),
        "biggest_late_swing": biggest_late_swing,
        "flip_play": flip_play,
        "curve": sampled,
    }


def compute_situational_ats_trends(
    games: list[dict[str, Any]],
    spread_by_id: dict[int, float],
    fbs_teams: set[str],
) -> list[dict[str, Any]]:
    """Compute ATS records by team across spots (Home Dog, Road Fav, After Bye, Non-Conf)."""
    # Track weeks played per team to detect bye weeks
    weeks_played: dict[str, set[int]] = {}
    for g in games:
        if not g.get("completed"):
            continue
        wk = int(g.get("week") or 0)
        h = normalize_team_name(g.get("homeTeam"))
        a = normalize_team_name(g.get("awayTeam"))
        if h in fbs_teams:
            weeks_played.setdefault(h, set()).add(wk)
        if a in fbs_teams:
            weeks_played.setdefault(a, set()).add(wk)

    spots = ["overall", "home_dog", "road_fav", "after_bye", "non_conf"]
    team_ats: dict[str, dict[str, list[int]]] = {}

    def ensure_team(t: str) -> dict[str, list[int]]:
        if t not in team_ats:
            team_ats[t] = {sp: [0, 0, 0] for sp in spots}  # [W, L, P]
        return team_ats[t]

    for g in games:
        if not g.get("completed"):
            continue
        gid = int(g.get("id") or 0)
        if gid not in spread_by_id:
            continue
        h_pts = g.get("homePoints")
        a_pts = g.get("awayPoints")
        if h_pts is None or a_pts is None:
            continue
        h_pts, a_pts = int(h_pts), int(a_pts)
        spread_h = spread_by_id[gid]
        cover_margin_h = (h_pts - a_pts) + spread_h
        wk = int(g.get("week") or 0)
        is_neutral = bool(g.get("neutralSite"))
        is_conf = bool(g.get("conferenceGame"))

        home = normalize_team_name(g.get("homeTeam"))
        away = normalize_team_name(g.get("awayTeam"))

        for team, is_home in ((home, True), (away, False)):
            if team not in fbs_teams:
                continue
            rec = ensure_team(team)
            tm_margin = cover_margin_h if is_home else -cover_margin_h
            res_idx = 0 if tm_margin > 0 else (1 if tm_margin < 0 else 2)
            rec["overall"][res_idx] += 1

            tm_spread = spread_h if is_home else -spread_h
            if not is_neutral and is_home and tm_spread > 0:
                rec["home_dog"][res_idx] += 1
            if not is_neutral and not is_home and tm_spread < 0:
                rec["road_fav"][res_idx] += 1
            if wk >= 3 and (wk - 1) not in weeks_played.get(team, set()):
                rec["after_bye"][res_idx] += 1
            if not is_conf:
                rec["non_conf"][res_idx] += 1

    out = []
    for team, rec in sorted(team_ats.items()):
        w, l, p = rec["overall"]
        pct = round(100.0 * w / max(1, w + l), 1)
        out.append({"team": team, "overall_pct": pct, **rec})
    out.sort(key=lambda r: (-r["overall_pct"], -r["overall"][0], r["team"]))
    return out


def build_bad_beats(season: int = 2026, dry_run: bool = False) -> dict[str, Any]:
    client = CFBDClient()
    fbs_rows = client.get("/teams/fbs", {"year": season}, use_cache=True, ttl_seconds=86400) or []
    fbs_teams = {normalize_team_name(r.get("school")) for r in fbs_rows if r.get("school")}

    games = client.get("/games", {"year": season, "seasonType": "both"}, use_cache=True, ttl_seconds=1800) or []
    lines_rows = client.get("/lines", {"year": season, "seasonType": "both"}, use_cache=True, ttl_seconds=1800) or []

    spread_by_id: dict[int, float] = {}
    ou_by_id: dict[int, float | None] = {}
    for row in lines_rows:
        gid = row.get("id")
        chosen = extract_consensus_line(row)
        if gid and chosen and chosen.get("spread") is not None:
            spread_by_id[int(gid)] = float(chosen["spread"])
            ou_by_id[int(gid)] = float(chosen["overUnder"]) if chosen.get("overUnder") is not None else None

    # Candidate games for Bad Beat scan: close to spread (within 10 pts of closing line)
    candidates = []
    for g in games:
        if not g.get("completed"):
            continue
        gid = int(g.get("id") or 0)
        if gid not in spread_by_id:
            continue
        home = normalize_team_name(g.get("homeTeam"))
        away = normalize_team_name(g.get("awayTeam"))
        if home not in fbs_teams and away not in fbs_teams:
            continue
        h_pts = int(g.get("homePoints") or 0)
        a_pts = int(g.get("awayPoints") or 0)
        sp = spread_by_id[gid]
        cover_diff = abs((h_pts - a_pts) + sp)
        if 0 < cover_diff <= 10.5:
            candidates.append((cover_diff, -int(g.get("week") or 0), g))

    candidates.sort(key=lambda x: (x[0], x[1]))

    bad_beats: list[dict[str, Any]] = []
    for _, _, g in candidates[:45]:
        gid = int(g["id"])
        home = normalize_team_name(g.get("homeTeam"))
        away = normalize_team_name(g.get("awayTeam"))
        h_pts = int(g.get("homePoints") or 0)
        a_pts = int(g.get("awayPoints") or 0)
        sp = spread_by_id[gid]
        try:
            wp_rows = client.get("/metrics/wp", {"gameId": gid}, use_cache=True) or []
        except Exception:
            wp_rows = []
        bb = detect_bad_beat_in_curve(wp_rows, sp, home, away, h_pts, a_pts)
        if bb:
            bad_beats.append({
                "game_id": gid,
                "week": int(g.get("week") or 0),
                "date": str(g.get("startDate") or "")[:10],
                "home": home,
                "away": away,
                "home_points": h_pts,
                "away_points": a_pts,
                "closing_home_spread": sp,
                "over_under": ou_by_id.get(gid),
                **bb,
            })

    bad_beats.sort(key=lambda b: (-b["max_victim_cover_prob"], -b["biggest_late_swing"], -b["week"]))
    ats_trends = compute_situational_ats_trends(games, spread_by_id, fbs_teams)

    payload = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "season": season,
        "bad_beats": bad_beats[:20],
        "ats_trends": ats_trends,
    }

    DATA_DIR.mkdir(parents=True, exist_ok=True)
    out_path = DATA_DIR / "bad_beats.json"
    out_path.write_text(json.dumps(payload, separators=(",", ":")), encoding="utf-8")
    print(f"Wrote {out_path} ({out_path.stat().st_size / 1024:.1f} KB, {len(bad_beats)} bad beats, {len(ats_trends)} ATS teams)")

    push_rtdb_node("live_feeds/bad_beats", {"updated_at": payload["generated_at"], "top_beats": bad_beats[:10]}, dry_run=dry_run)
    return payload


def main() -> None:
    parser = argparse.ArgumentParser(description="Build Bad Beat Hall of Shame & ATS Trends")
    parser.add_argument("--season", type=int, default=2026)
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    build_bad_beats(season=args.season, dry_run=args.dry_run)


if __name__ == "__main__":
    main()
