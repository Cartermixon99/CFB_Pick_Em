"""Build 10-Year Z-Score Matrix for the Custom Advanced Metric Sandbox (data/sandbox_matrix.json)."""

from __future__ import annotations

import argparse
import json
import math
from datetime import datetime, timezone
from typing import Any

import numpy as np

from cfbd_client import CFBDClient
from config import DATA_DIR, extract_consensus_line, normalize_team_name

METRIC_KEYS = [
    "off_epa",
    "def_epa",
    "success_rate",
    "explosive",
    "havoc",
    "talent",
    "hist_decay",
]


def zscore_dict(values: dict[str, float]) -> dict[str, float]:
    """Standardize a mapping of team -> raw float into Z-scores (mean=0, std=1)."""
    if not values:
        return {}
    keys = list(values.keys())
    arr = np.array([float(values[k]) for k in keys], dtype=float)
    mean = float(np.mean(arr))
    std = float(np.std(arr))
    if std < 1e-9:
        return {k: 0.0 for k in keys}
    return {k: round((float(values[k]) - mean) / std, 3) for k in keys}


def _compute_historical_decay_scores(
    all_games: list[dict[str, Any]],
    target_season: int,
    half_life_years: float = 15.0,
) -> dict[str, float]:
    """Compute time-decayed historical program win percentage prior to target_season."""
    weighted_wins: dict[str, float] = {}
    weighted_games: dict[str, float] = {}
    for g in all_games:
        yr = int(g.get("season") or 0)
        if yr >= target_season or yr < 1960:
            continue
        if not g.get("completed") or g.get("homePoints") is None or g.get("awayPoints") is None:
            continue
        age = max(1, target_season - yr)
        w = math.pow(0.5, age / half_life_years)
        home = normalize_team_name(g.get("homeTeam"))
        away = normalize_team_name(g.get("awayTeam"))
        h_pts = int(g["homePoints"])
        a_pts = int(g["awayPoints"])

        for team, is_home in ((home, True), (away, False)):
            weighted_games[team] = weighted_games.get(team, 0.0) + w
            if (is_home and h_pts > a_pts) or (not is_home and a_pts > h_pts):
                weighted_wins[team] = weighted_wins.get(team, 0.0) + w
            elif h_pts == a_pts:
                weighted_wins[team] = weighted_wins.get(team, 0.0) + 0.5 * w

    return {
        team: weighted_wins.get(team, 0.0) / weighted_games[team]
        for team in weighted_games
        if weighted_games[team] > 0
    }


def build_sandbox_matrix(start_year: int = 2017, end_year: int = 2026) -> dict[str, Any]:
    client = CFBDClient()
    fbs_rows = client.get("/teams/fbs", {"year": end_year}, use_cache=True, ttl_seconds=86400)
    fbs_meta: dict[str, str] = {}
    for row in fbs_rows or []:
        t = normalize_team_name(row.get("school"))
        if t:
            fbs_meta[t] = str(row.get("conference") or "FBS Independents")

    teams_list = sorted(fbs_meta.keys())
    team_to_idx = {t: i for i, t in enumerate(teams_list)}

    # Load cached games from 1960..end_year for historical program decay + backtesting
    all_games: list[dict[str, Any]] = []
    for yr in range(1960, end_year + 1):
        ttl = 3600 if yr >= end_year - 1 else None
        try:
            all_games.extend(client.get("/games", {"year": yr, "seasonType": "both"}, use_cache=True, ttl_seconds=ttl) or [])
        except Exception:
            continue

    season_zscores: dict[str, list[list[float]]] = {}
    historical_games: list[list[Any]] = []
    current_records: dict[str, list[int]] = {t: [0, 0] for t in teams_list}

    for yr in range(start_year, end_year + 1):
        ttl = 3600 if yr >= end_year else None
        adv_rows = client.get("/stats/season/advanced", {"year": yr}, use_cache=True, ttl_seconds=ttl) or []
        talent_rows = client.get("/talent", {"year": yr}, use_cache=True, ttl_seconds=ttl) or []
        lines_rows = client.get("/lines", {"year": yr, "seasonType": "both"}, use_cache=True, ttl_seconds=ttl) or []

        raw_off_epa: dict[str, float] = {}
        raw_def_epa: dict[str, float] = {}
        raw_succ: dict[str, float] = {}
        raw_expl: dict[str, float] = {}
        raw_havoc: dict[str, float] = {}

        for row in adv_rows:
            t = normalize_team_name(row.get("team"))
            if t not in team_to_idx:
                continue
            off = row.get("offense") or {}
            dfn = row.get("defense") or {}
            if off.get("ppa") is not None:
                raw_off_epa[t] = float(off["ppa"])
            if dfn.get("ppa") is not None:
                raw_def_epa[t] = -float(dfn["ppa"])  # Lower defensive EPA allowed is better
            if off.get("successRate") is not None and dfn.get("successRate") is not None:
                raw_succ[t] = float(off["successRate"]) - float(dfn["successRate"])
            if off.get("explosiveness") is not None and dfn.get("explosiveness") is not None:
                raw_expl[t] = float(off["explosiveness"]) - float(dfn["explosiveness"])
            off_hav = (off.get("havoc") or {}).get("total") if isinstance(off.get("havoc"), dict) else off.get("havoc")
            def_hav = (dfn.get("havoc") or {}).get("total") if isinstance(dfn.get("havoc"), dict) else dfn.get("havoc")
            if def_hav is not None:
                raw_havoc[t] = float(def_hav) - float(off_hav or 0.0)

        raw_talent: dict[str, float] = {}
        for row in talent_rows:
            t = normalize_team_name(row.get("team") or row.get("school"))
            if t in team_to_idx and row.get("talent") is not None:
                raw_talent[t] = float(row["talent"])

        raw_decay = _compute_historical_decay_scores(all_games, yr)

        z_maps = [
            zscore_dict(raw_off_epa),
            zscore_dict(raw_def_epa),
            zscore_dict(raw_succ),
            zscore_dict(raw_expl),
            zscore_dict(raw_havoc),
            zscore_dict(raw_talent),
            zscore_dict({t: raw_decay[t] for t in teams_list if t in raw_decay}),
        ]

        season_matrix = []
        for t in teams_list:
            season_matrix.append([zm.get(t, 0.0) for zm in z_maps])
        season_zscores[str(yr)] = season_matrix

        spread_by_id: dict[int, float] = {}
        for row in lines_rows:
            gid = row.get("id")
            chosen = extract_consensus_line(row)
            if gid and chosen and chosen.get("spread") is not None:
                spread_by_id[int(gid)] = float(chosen["spread"])

        yr_games = [g for g in all_games if int(g.get("season") or 0) == yr and g.get("completed")]
        for g in yr_games:
            home = normalize_team_name(g.get("homeTeam"))
            away = normalize_team_name(g.get("awayTeam"))
            if home not in team_to_idx or away not in team_to_idx:
                continue
            h_pts = g.get("homePoints")
            a_pts = g.get("awayPoints")
            if h_pts is None or a_pts is None:
                continue
            h_pts, a_pts = int(h_pts), int(a_pts)
            if yr == end_year:
                if h_pts > a_pts:
                    current_records[home][0] += 1
                    current_records[away][1] += 1
                elif a_pts > h_pts:
                    current_records[away][0] += 1
                    current_records[home][1] += 1

            gid = int(g.get("id") or 0)
            if gid in spread_by_id:
                historical_games.append([
                    yr,
                    team_to_idx[home],
                    team_to_idx[away],
                    h_pts - a_pts,
                    round(spread_by_id[gid], 1),
                    1 if g.get("neutralSite") else 0,
                ])

    payload = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "start_year": start_year,
        "end_year": end_year,
        "metric_keys": METRIC_KEYS,
        "teams": [{"name": t, "conf": fbs_meta[t], "record": f"{current_records[t][0]}-{current_records[t][1]}"} for t in teams_list],
        "season_zscores": season_zscores,
        "historical_games": historical_games,
    }

    DATA_DIR.mkdir(parents=True, exist_ok=True)
    out_path = DATA_DIR / "sandbox_matrix.json"
    out_path.write_text(json.dumps(payload, separators=(",", ":")), encoding="utf-8")
    print(f"Wrote {out_path} ({out_path.stat().st_size / 1024:.1f} KB, {len(historical_games)} ATS games)")
    return payload


def main() -> None:
    parser = argparse.ArgumentParser(description="Build 10-Year Z-Score Matrix for Metric Sandbox")
    parser.add_argument("--start-year", type=int, default=2017)
    parser.add_argument("--end-year", type=int, default=2026)
    args = parser.parse_args()
    build_sandbox_matrix(start_year=args.start_year, end_year=args.end_year)


if __name__ == "__main__":
    main()
