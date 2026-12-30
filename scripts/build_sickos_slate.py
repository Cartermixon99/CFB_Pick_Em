"""Build Weekly Sickos Slate & Season-Long Sickos Standings (data/sickos_slate.json)."""

from __future__ import annotations

import argparse
import json
from datetime import datetime, timezone
from typing import Any

from cfbd_client import CFBDClient
from config import DATA_DIR, extract_consensus_line, normalize_team_name
from firebase_sync import push_rtdb_node

SERVICE_ACADEMIES = {"Army", "Navy", "Air Force"}


def _clamp(val: float, lo: float = 0.0, hi: float = 100.0) -> float:
    return max(lo, min(hi, val))


def compute_pregame_chaos_score(
    home_team: str,
    away_team: str,
    home_stats: dict[str, float],
    away_stats: dict[str, float],
    spread: float | None = None,
    over_under: float | None = None,
    wind_mph: float | None = None,
    precipitation: float | None = None,
) -> dict[str, Any]:
    """Compute a 0-100 Sickos Chaos Score from punts, turnovers, odds, and weather."""
    combined_punts = home_stats.get("punts_per_game", 4.5) + away_stats.get("punts_per_game", 4.5)
    combined_tos = home_stats.get("turnovers_per_game", 1.4) + away_stats.get("turnovers_per_game", 1.4)

    # 30%: Combined Punts/Game (baseline ~8, elite sickos >= 13)
    punt_score = _clamp(((combined_punts - 6.0) / 8.0) * 100.0)

    # 25%: Combined Turnovers/Game (baseline ~2.5, chaos >= 4.5)
    to_score = _clamp(((combined_tos - 1.8) / 3.2) * 100.0)

    # 30%: Tight Spread <= 3.5 + Low Over/Under <= 43.5 + Service Academy Triple Option
    odds_score = 35.0
    reasons: list[str] = []
    if spread is not None:
        abs_sp = abs(float(spread))
        if abs_sp <= 3.5:
            odds_score += 35.0
            reasons.append(f"Tight spread ({abs_sp:.1f})")
        elif abs_sp <= 7.0:
            odds_score += 18.0
    if over_under is not None:
        ou = float(over_under)
        if ou <= 43.5:
            odds_score += 35.0
            reasons.append(f"Rock-fight O/U ({ou:.1f})")
        elif ou <= 48.5:
            odds_score += 15.0
    if home_team in SERVICE_ACADEMIES or away_team in SERVICE_ACADEMIES:
        odds_score = min(100.0, odds_score + 22.0)
        reasons.append("Service Academy Triple-Option")
    odds_score = _clamp(odds_score)

    # 15%: Weather (wind >= 15 mph or rain/snow)
    weather_score = 0.0
    if wind_mph is not None and wind_mph >= 15:
        weather_score += min(70.0, (wind_mph - 10.0) * 4.5)
        reasons.append(f"Wind {wind_mph:.0f} mph")
    if precipitation is not None and precipitation > 0.05:
        weather_score += 45.0
        reasons.append("Inclement precip")
    weather_score = _clamp(weather_score)

    total = round(
        0.30 * punt_score + 0.25 * to_score + 0.30 * odds_score + 0.15 * weather_score,
        1,
    )
    if combined_punts >= 11.0:
        reasons.append(f"{combined_punts:.1f} combined punts/gm")
    if combined_tos >= 3.6:
        reasons.append(f"{combined_tos:.1f} combined TO/gm")

    return {
        "chaos_score": total,
        "components": {
            "punts": round(punt_score, 1),
            "turnovers": round(to_score, 1),
            "odds_rockfight": round(odds_score, 1),
            "weather": round(weather_score, 1),
        },
        "combined_punts_pg": round(combined_punts, 2),
        "combined_turnovers_pg": round(combined_tos, 2),
        "reasons": reasons[:4],
    }


def _parse_team_season_stats(raw_rows: list[dict[str, Any]]) -> dict[str, dict[str, float]]:
    by_team: dict[str, dict[str, float]] = {}
    for row in raw_rows or []:
        team = normalize_team_name(row.get("team"))
        if not team:
            continue
        stat = row.get("statName")
        val = row.get("statValue")
        if stat is None or val is None:
            continue
        by_team.setdefault(team, {})[str(stat)] = float(val)

    normalized: dict[str, dict[str, float]] = {}
    for team, stats in by_team.items():
        games = max(1.0, stats.get("games", 10.0))
        punts = stats.get("punts", stats.get("puntReturns", 45.0) * 0.9)
        tos = stats.get("turnovers", stats.get("passesIntercepted", 0.0) + stats.get("fumblesLost", 0.0))
        normalized[team] = {
            "games": games,
            "punts_per_game": round(punts / games, 2),
            "turnovers_per_game": round(tos / games, 2),
        }
    return normalized


def compute_season_sickos_standings(games: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Rank FBS programs that played in the weirdest / lowest-scoring games."""
    standings: dict[str, dict[str, Any]] = {}
    for g in games:
        if not g.get("completed"):
            continue
        if g.get("homeClassification") != "fbs" and g.get("awayClassification") != "fbs":
            continue
        h_pts = g.get("homePoints")
        a_pts = g.get("awayPoints")
        if h_pts is None or a_pts is None:
            continue
        h_pts, a_pts = int(h_pts), int(a_pts)
        total_pts = h_pts + a_pts
        margin = abs(h_pts - a_pts)
        home = normalize_team_name(g.get("homeTeam"))
        away = normalize_team_name(g.get("awayTeam"))

        sicko_pts = 0.0
        if total_pts <= 25:
            sicko_pts += 25.0
        elif total_pts <= 35:
            sicko_pts += 14.0
        if margin <= 3:
            sicko_pts += 12.0
        elif margin <= 8:
            sicko_pts += 6.0
        if (g.get("homeLineScores") and len(g["homeLineScores"]) > 4):
            sicko_pts += 18.0
        if home in SERVICE_ACADEMIES or away in SERVICE_ACADEMIES:
            sicko_pts += 5.0

        for team, cls_key in ((home, "homeClassification"), (away, "awayClassification")):
            if g.get(cls_key) != "fbs":
                continue
            entry = standings.setdefault(
                team,
                {
                    "team": team,
                    "games": 0,
                    "sickos_points": 0.0,
                    "low_scoring_games": 0,
                    "one_score_games": 0,
                    "ot_games": 0,
                    "total_game_points": 0,
                },
            )
            entry["games"] += 1
            entry["sickos_points"] += sicko_pts
            entry["total_game_points"] += total_pts
            if total_pts <= 35:
                entry["low_scoring_games"] += 1
            if margin <= 8:
                entry["one_score_games"] += 1
            if g.get("homeLineScores") and len(g["homeLineScores"]) > 4:
                entry["ot_games"] += 1

    rows = []
    for entry in standings.values():
        gm = max(1, entry["games"])
        rows.append(
            {
                "team": entry["team"],
                "games": entry["games"],
                "sickos_points": round(entry["sickos_points"], 1),
                "avg_total_points": round(entry["total_game_points"] / gm, 1),
                "low_scoring_games": entry["low_scoring_games"],
                "one_score_games": entry["one_score_games"],
                "ot_games": entry["ot_games"],
            }
        )
    return sorted(rows, key=lambda r: (-r["sickos_points"], r["avg_total_points"], r["team"]))


def build_sickos_slate(season: int = 2026, week: int | None = None, dry_run: bool = False) -> dict[str, Any]:
    client = CFBDClient()
    games = client.get("/games", {"year": season, "seasonType": "both"}, use_cache=True, ttl_seconds=1800)
    raw_stats = client.get("/stats/season", {"year": season}, use_cache=True, ttl_seconds=3600)
    team_stats = _parse_team_season_stats(raw_stats)

    lines_rows = client.get("/lines", {"year": season, "seasonType": "both"}, use_cache=True, ttl_seconds=1800)
    lines_by_id: dict[int, tuple[float | None, float | None]] = {}
    for row in lines_rows or []:
        gid = row.get("id")
        chosen = extract_consensus_line(row)
        if not gid or not chosen:
            continue
        sp = float(chosen["spread"]) if chosen.get("spread") is not None else None
        ou = float(chosen["overUnder"]) if chosen.get("overUnder") is not None else None
        lines_by_id[int(gid)] = (sp, ou)

    weather_by_id: dict[int, tuple[float | None, float | None]] = {}
    try:
        weather_rows = client.get("/games/weather", {"year": season}, use_cache=True, ttl_seconds=1800)
        for w in weather_rows or []:
            gid = w.get("id")
            if gid:
                wind = float(w["windSpeed"]) if w.get("windSpeed") is not None else None
                precip = float(w["precipitation"]) if w.get("precipitation") is not None else None
                weather_by_id[int(gid)] = (wind, precip)
    except Exception:
        pass

    # Determine target slate week: upcoming week or latest active week
    fbs_games = [
        g for g in (games or [])
        if g.get("homeClassification") == "fbs" or g.get("awayClassification") == "fbs"
    ]
    if week is None:
        upcoming = [g for g in fbs_games if not g.get("completed")]
        if upcoming:
            target_week = min(int(g.get("week") or 1) for g in upcoming)
        else:
            target_week = max((int(g.get("week") or 1) for g in fbs_games), default=1)
    else:
        target_week = week

    slate_games = [g for g in fbs_games if int(g.get("week") or 0) == target_week]
    if not slate_games:
        # Fallback to uncompleted postseason / bowl games
        slate_games = [g for g in fbs_games if not g.get("completed")][:30]

    scored_slate = []
    for g in slate_games:
        gid = int(g.get("id") or 0)
        home = normalize_team_name(g.get("homeTeam"))
        away = normalize_team_name(g.get("awayTeam"))
        sp, ou = lines_by_id.get(gid, (None, None))
        wind, precip = weather_by_id.get(gid, (None, None))
        calc = compute_pregame_chaos_score(
            home,
            away,
            team_stats.get(home, {}),
            team_stats.get(away, {}),
            spread=sp,
            over_under=ou,
            wind_mph=wind,
            precipitation=precip,
        )
        scored_slate.append(
            {
                "game_id": gid,
                "week": int(g.get("week") or target_week),
                "season_type": g.get("seasonType") or "regular",
                "start_date": g.get("startDate"),
                "home": home,
                "away": away,
                "spread": sp,
                "over_under": ou,
                "completed": bool(g.get("completed")),
                "home_points": g.get("homePoints"),
                "away_points": g.get("awayPoints"),
                **calc,
            }
        )

    scored_slate.sort(key=lambda r: (-r["chaos_score"], r["home"]))
    standings = compute_season_sickos_standings(fbs_games)

    payload = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "season": season,
        "target_week": target_week,
        "slate": scored_slate[:40],
        "standings": standings[:50],
    }

    DATA_DIR.mkdir(parents=True, exist_ok=True)
    out_path = DATA_DIR / "sickos_slate.json"
    out_path.write_text(json.dumps(payload, separators=(",", ":")), encoding="utf-8")
    print(f"Wrote {out_path} ({len(scored_slate)} slate games, {len(standings)} standings rows)")

    push_rtdb_node("live_feeds/sickos_slate", payload, dry_run=dry_run)
    return payload


def main() -> None:
    parser = argparse.ArgumentParser(description="Build Sickos Game-of-the-Week Slate & Standings")
    parser.add_argument("--season", type=int, default=2026)
    parser.add_argument("--week", type=int, default=None)
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    build_sickos_slate(season=args.season, week=args.week, dry_run=args.dry_run)


if __name__ == "__main__":
    main()
