"""Build historical CFB linear title belts and traveling trophy lineages.

Outputs compact JSON to data/trophies.json for zero-cost static hosting,
and optionally pushes a lightweight summary to Firebase RTDB live_feeds/trophies.
"""

from __future__ import annotations

import argparse
import json
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
from typing import Any

from cfbd_client import CFBDClient
from config import DATA_DIR, extract_consensus_line, normalize_team_name
from firebase_sync import push_rtdb_node

DEFAULT_START_YEAR = 1869
DEFAULT_END_YEAR = 2026


def sort_games_chronologically(games: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Return completed games with valid scores sorted in chronological order."""
    valid = [
        g
        for g in games
        if g.get("completed")
        and g.get("homePoints") is not None
        and g.get("awayPoints") is not None
        and g.get("homeTeam")
        and g.get("awayTeam")
    ]
    return sorted(
        valid,
        key=lambda g: (
            int(g.get("season") or 0),
            0 if g.get("seasonType") == "regular" else 1,
            int(g.get("week") or 0),
            str(g.get("startDate") or ""),
            int(g.get("id") or 0),
        ),
    )


def _game_outcome(game: dict[str, Any]) -> tuple[str, str, int, int, bool, bool]:
    """Return (home, away, home_pts, away_pts, is_tie, home_won)."""
    home = normalize_team_name(game["homeTeam"])
    away = normalize_team_name(game["awayTeam"])
    h_pts = int(game["homePoints"])
    a_pts = int(game["awayPoints"])
    return home, away, h_pts, a_pts, h_pts == a_pts, h_pts > a_pts


def _format_node(
    game: dict[str, Any],
    old_holder: str,
    new_holder: str,
    old_score: int,
    new_score: int,
    defenses: int,
    spread_map: dict[int, float] | None = None,
) -> dict[str, Any]:
    game_id = int(game.get("id") or 0)
    home = normalize_team_name(game["homeTeam"])
    new_is_home = new_holder == home
    h_elo = game.get("homePregameElo")
    a_elo = game.get("awayPregameElo")
    elo_diff = None
    if h_elo is not None and a_elo is not None:
        elo_diff = round((h_elo - a_elo) if new_is_home else (a_elo - h_elo), 1)

    spread = spread_map.get(game_id) if spread_map else None
    upset_mag = None
    if spread is not None:
        # spread is from home perspective (negative means home favored)
        expected_new_margin = -spread if new_is_home else spread
        actual_new_margin = new_score - old_score
        if expected_new_margin < 0:
            upset_mag = round(actual_new_margin - expected_new_margin, 1)
    elif elo_diff is not None and elo_diff < -40:
        upset_mag = round(abs(elo_diff) / 25.0, 1)

    return {
        "game_id": game_id,
        "date": str(game.get("startDate") or "")[:10],
        "season": int(game.get("season") or 0),
        "week": int(game.get("week") or 0),
        "season_type": game.get("seasonType") or "regular",
        "old_holder": old_holder,
        "new_holder": new_holder,
        "score": f"{new_score}-{old_score}",
        "new_holder_score": new_score,
        "old_holder_score": old_score,
        "defenses": defenses,
        "location": game.get("venue") or ("Neutral" if game.get("neutralSite") else home),
        "notes": game.get("notes") or "",
        "upset_magnitude": upset_mag,
    }


def _compute_leaderboard(
    history_nodes: list[dict[str, Any]],
    current_holder: str,
    current_defenses: int,
) -> list[dict[str, Any]]:
    stats: dict[str, dict[str, Any]] = {}

    def ensure(team: str) -> dict[str, Any]:
        if team not in stats:
            stats[team] = {
                "team": team,
                "reigns": 0,
                "total_defenses": 0,
                "longest_reign": 0,
                "last_held_season": 0,
            }
        return stats[team]

    for node in history_nodes:
        old_t = node["old_holder"]
        new_t = node["new_holder"]
        defs = int(node.get("defenses") or 0)
        if old_t != "Origin":
            s_old = ensure(old_t)
            s_old["total_defenses"] += defs
            if defs > s_old["longest_reign"]:
                s_old["longest_reign"] = defs
            s_old["last_held_season"] = max(s_old["last_held_season"], int(node.get("season") or 0))
        s_new = ensure(new_t)
        s_new["reigns"] += 1
        s_new["last_held_season"] = max(s_new["last_held_season"], int(node.get("season") or 0))

    if current_holder:
        cur = ensure(current_holder)
        cur["total_defenses"] += current_defenses
        if current_defenses > cur["longest_reign"]:
            cur["longest_reign"] = current_defenses

    return sorted(
        stats.values(),
        key=lambda r: (-r["total_defenses"], -r["reigns"], -r["longest_reign"], r["team"]),
    )


def trace_linear_belt(
    games: list[dict[str, Any]],
    initial_holder: str = "Rutgers",
    start_year: int = 1869,
    inaugural_game_id: int | None = 1,
    fbs_only: bool = False,
    spread_map: dict[int, float] | None = None,
) -> dict[str, Any]:
    """Trace a standard linear belt where the holder loses the belt upon defeat."""
    ordered = [g for g in sort_games_chronologically(games) if int(g.get("season") or 0) >= start_year]
    holder = normalize_team_name(initial_holder)
    defenses = 0
    reign_start = ""
    nodes: list[dict[str, Any]] = []
    started = inaugural_game_id is None

    for g in ordered:
        gid = int(g.get("id") or 0)
        if not started:
            if gid == inaugural_game_id:
                home, away, h_pts, a_pts, _, home_won = _game_outcome(g)
                winner = home if home_won else away
                loser = away if home_won else home
                w_pts = h_pts if home_won else a_pts
                l_pts = a_pts if home_won else h_pts
                holder = winner
                reign_start = str(g.get("startDate") or "")[:10]
                nodes.append(_format_node(g, "Origin", winner, l_pts, w_pts, 0, spread_map))
                started = True
            continue

        if fbs_only:
            if g.get("homeClassification") != "fbs" or g.get("awayClassification") != "fbs":
                continue

        home, away, h_pts, a_pts, is_tie, home_won = _game_outcome(g)
        if holder not in (home, away):
            continue

        if not reign_start:
            reign_start = str(g.get("startDate") or "")[:10]

        if is_tie:
            defenses += 1
            continue

        winner = home if home_won else away
        if winner == holder:
            defenses += 1
        else:
            old_pts = h_pts if holder == home else a_pts
            new_pts = a_pts if holder == home else h_pts
            nodes.append(_format_node(g, holder, winner, old_pts, new_pts, defenses, spread_map))
            holder = winner
            defenses = 0
            reign_start = str(g.get("startDate") or "")[:10]

    return {
        "current_holder": holder,
        "current_defenses": defenses,
        "reign_start": reign_start,
        "total_transfers": max(0, len(nodes) - (1 if inaugural_game_id else 0)),
        "history_nodes": nodes,
        "leaderboard": _compute_leaderboard(nodes, holder, defenses),
    }


def trace_wooden_spoon(
    games: list[dict[str, Any]],
    initial_holder: str = "Kansas",
    start_year: int = 2015,
    spread_map: dict[int, float] | None = None,
) -> dict[str, Any]:
    """Trace reverse-logic Bottom-10 Wooden Spoon: winner passes the spoon to the loser."""
    ordered = [
        g
        for g in sort_games_chronologically(games)
        if int(g.get("season") or 0) >= start_year
        and g.get("homeClassification") == "fbs"
        and g.get("awayClassification") == "fbs"
    ]
    holder = normalize_team_name(initial_holder)
    losses_held = 0
    reign_start = f"{start_year}-09-01"
    nodes: list[dict[str, Any]] = []

    for g in ordered:
        home, away, h_pts, a_pts, is_tie, home_won = _game_outcome(g)
        if holder not in (home, away):
            continue
        if is_tie:
            losses_held += 1
            continue

        winner = home if home_won else away
        loser = away if home_won else home
        if winner == holder:
            # Holder finally won and passes the Wooden Spoon to the loser!
            w_pts = h_pts if home_won else a_pts
            l_pts = a_pts if home_won else h_pts
            nodes.append(_format_node(g, holder, loser, w_pts, l_pts, losses_held, spread_map))
            holder = loser
            losses_held = 0
            reign_start = str(g.get("startDate") or "")[:10]
        else:
            losses_held += 1

    return {
        "current_holder": holder,
        "current_defenses": losses_held,
        "reign_start": reign_start,
        "total_transfers": len(nodes),
        "history_nodes": nodes,
        "leaderboard": _compute_leaderboard(nodes, holder, losses_held),
    }


def trace_rivalry_trophy(
    games: list[dict[str, Any]],
    team_a: str,
    team_b: str,
    spread_map: dict[int, float] | None = None,
) -> dict[str, Any]:
    """Trace a head-to-head traveling trophy between two specific programs."""
    a_norm = normalize_team_name(team_a)
    b_norm = normalize_team_name(team_b)
    pair = {a_norm, b_norm}

    ordered = sort_games_chronologically(games)
    holder: str | None = None
    defenses = 0
    reign_start = ""
    nodes: list[dict[str, Any]] = []
    series_wins = {a_norm: 0, b_norm: 0, "ties": 0}

    for g in ordered:
        home, away, h_pts, a_pts, is_tie, home_won = _game_outcome(g)
        if {home, away} != pair:
            continue

        if is_tie:
            series_wins["ties"] += 1
            if holder:
                defenses += 1
            continue

        winner = home if home_won else away
        loser = away if home_won else home
        series_wins[winner] = series_wins.get(winner, 0) + 1
        w_pts = h_pts if home_won else a_pts
        l_pts = a_pts if home_won else h_pts

        if holder is None:
            holder = winner
            reign_start = str(g.get("startDate") or "")[:10]
            nodes.append(_format_node(g, "Origin", winner, l_pts, w_pts, 0, spread_map))
        elif winner == holder:
            defenses += 1
        else:
            nodes.append(_format_node(g, holder, winner, l_pts, w_pts, defenses, spread_map))
            holder = winner
            defenses = 0
            reign_start = str(g.get("startDate") or "")[:10]

    return {
        "current_holder": holder or a_norm,
        "current_defenses": defenses,
        "reign_start": reign_start,
        "total_transfers": max(0, len(nodes) - 1),
        "series_record": series_wins,
        "history_nodes": nodes,
        "leaderboard": _compute_leaderboard(nodes, holder or a_norm, defenses),
    }


def find_next_defense(games: list[dict[str, Any]], holder: str) -> dict[str, Any] | None:
    """Find the next scheduled uncompleted game for the current trophy holder."""
    holder_norm = normalize_team_name(holder)
    upcoming = [
        g
        for g in games
        if not g.get("completed")
        and holder_norm in (normalize_team_name(g.get("homeTeam")), normalize_team_name(g.get("awayTeam")))
    ]
    if not upcoming:
        return None
    upcoming.sort(key=lambda g: str(g.get("startDate") or "9999"))
    nxt = upcoming[0]
    home = normalize_team_name(nxt.get("homeTeam"))
    away = normalize_team_name(nxt.get("awayTeam"))
    return {
        "game_id": nxt.get("id"),
        "opponent": away if home == holder_norm else home,
        "home_away": "vs" if home == holder_norm else "at",
        "start_date": nxt.get("startDate"),
        "week": nxt.get("week"),
        "venue": nxt.get("venue"),
    }


def fetch_historical_games(client: CFBDClient, start_year: int, end_year: int) -> list[dict[str, Any]]:
    """Fetch all CFBD games from start_year..end_year using disk cache + thread pool."""
    years = list(range(start_year, end_year + 1))
    all_games: list[dict[str, Any]] = []

    def fetch_year(y: int) -> list[dict[str, Any]]:
        # Current/latest season expires after 1 hour; historical seasons stay cached forever
        ttl = 3600 if y >= end_year - 1 else None
        return client.get("/games", {"year": y, "seasonType": "both"}, use_cache=True, ttl_seconds=ttl)

    with ThreadPoolExecutor(max_workers=2) as pool:
        futures = {pool.submit(fetch_year, y): y for y in years}
        for fut in as_completed(futures):
            yr = futures[fut]
            try:
                all_games.extend(fut.result() or [])
            except Exception as exc:
                print(f"[warn] Failed year {yr}: {exc}")

    return all_games


def fetch_recent_spreads(client: CFBDClient, start_year: int, end_year: int) -> dict[int, float]:
    """Fetch closing spreads from CFBD /lines for recent seasons."""
    spread_map: dict[int, float] = {}
    for y in range(start_year, end_year + 1):
        try:
            ttl = 3600 if y >= end_year else None
            rows = client.get("/lines", {"year": y, "seasonType": "both"}, use_cache=True, ttl_seconds=ttl)
            for row in rows or []:
                gid = row.get("id")
                chosen = extract_consensus_line(row)
                if gid and chosen and chosen.get("spread") is not None:
                    spread_map[int(gid)] = float(chosen["spread"])
        except Exception as exc:
            print(f"[warn] Lines fetch failed for {y}: {exc}")
    return spread_map


def build_all_trophies(start_year: int = DEFAULT_START_YEAR, end_year: int = DEFAULT_END_YEAR, dry_run: bool = False) -> dict[str, Any]:
    client = CFBDClient()
    print(f"Fetching CFB games {start_year}-{end_year}...")
    games = fetch_historical_games(client, start_year, end_year)
    print(f"Loaded {len(games)} total historical games. Fetching recent spreads...")
    spread_map = fetch_recent_spreads(client, max(start_year, 2014), end_year)
    current_year_games = [g for g in games if int(g.get("season") or 0) == end_year]

    trophies: dict[str, Any] = {}

    # 1. 1869 Linear Belt
    belt = trace_linear_belt(games, initial_holder="Rutgers", start_year=1869, inaugural_game_id=1, spread_map=spread_map)
    belt.update({
        "id": "linear_1869",
        "name": "1869 Linear CFB Belt",
        "subtitle": "Unbroken lineal championship since Rutgers beat Princeton on Nov 6, 1869",
        "type": "linear",
        "icon": "award",
        "next_defense": find_next_defense(current_year_games, belt["current_holder"]),
    })
    trophies["linear_1869"] = belt

    # 2. Bottom-10 Wooden Spoon (Reverse Linear)
    spoon = trace_wooden_spoon(games, initial_holder="Kansas", start_year=2015, spread_map=spread_map)
    spoon.update({
        "id": "wooden_spoon",
        "name": "The Bottom-10 Wooden Spoon",
        "subtitle": "Reverse-logic MacGuffin: only escapes when the holder wins and hands misery to the loser",
        "type": "reverse_linear",
        "icon": "utensils",
        "next_defense": find_next_defense(current_year_games, spoon["current_holder"]),
    })
    trophies["wooden_spoon"] = spoon

    # 3. Custom MacGuffin: Turnover Belt (2017 Miami onward, FBS-only)
    turnover = trace_linear_belt(
        games,
        initial_holder="Miami",
        start_year=2017,
        inaugural_game_id=None,
        fbs_only=True,
        spread_map=spread_map,
    )
    turnover.update({
        "id": "turnover_chain",
        "name": "The Golden Turnover Belt",
        "subtitle": "Modern FBS linear trophy born in 2017 Coral Gables — passes on every FBS loss",
        "type": "linear",
        "icon": "link",
        "next_defense": find_next_defense(current_year_games, turnover["current_holder"]),
    })
    trophies["turnover_chain"] = turnover

    # 4. Real-World Traveling Trophies
    rivalry_specs = [
        ("broken_chair", "$5 Bits of Broken Chair", "Minnesota", "Nebraska", "The internet-born Pelini/Goldy traveling trophy"),
        ("civil_conflict", "The Civil ConFLiCT", "UConn", "UCF", "Bob Diaco's iconic self-declared rivalry trophy"),
        ("illibuck", "The Illibuck", "Illinois", "Ohio State", "Storied wooden turtle trophy contested since 1925"),
        ("paul_bunyan_axe", "Paul Bunyan's Axe", "Minnesota", "Wisconsin", "College football's most-played FBS rivalry trophy"),
        ("floyd_rosedale", "Floyd of Rosedale", "Iowa", "Minnesota", "The 98-pound bronze pig of the Big Ten West"),
        ("old_oaken_bucket", "Old Oaken Bucket", "Indiana", "Purdue", "Contested between the Hoosiers and Boilermakers since 1925"),
    ]
    for tid, name, team_a, team_b, subtitle in rivalry_specs:
        tr = trace_rivalry_trophy(games, team_a, team_b, spread_map=spread_map)
        tr.update({
            "id": tid,
            "name": name,
            "subtitle": subtitle,
            "type": "rivalry",
            "teams": [team_a, team_b],
            "icon": "trophy",
            "next_defense": find_next_defense(current_year_games, tr["current_holder"]),
        })
        trophies[tid] = tr

    payload = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "season": end_year,
        "trophies": trophies,
    }

    DATA_DIR.mkdir(parents=True, exist_ok=True)
    out_path = DATA_DIR / "trophies.json"
    out_path.write_text(json.dumps(payload, separators=(",", ":")), encoding="utf-8")
    print(f"Wrote {out_path} ({out_path.stat().st_size / 1024:.1f} KB)")

    # Push compact summary (without full 1869 node array) to RTDB if configured
    rtdb_summary = {
        "generated_at": payload["generated_at"],
        "holders": {
            tid: {
                "current_holder": t["current_holder"],
                "current_defenses": t["current_defenses"],
                "reign_start": t["reign_start"],
                "next_defense": t["next_defense"],
            }
            for tid, t in trophies.items()
        },
    }
    synced = push_rtdb_node("live_feeds/trophies", rtdb_summary, dry_run=dry_run)
    print("RTDB live_feeds/trophies:", "synced" if synced else "skipped (no credentials or dry-run)")
    return payload


def main() -> None:
    parser = argparse.ArgumentParser(description="Build CFB Title Belt & MacGuffin Trophy lineages")
    parser.add_argument("--start-year", type=int, default=DEFAULT_START_YEAR)
    parser.add_argument("--end-year", type=int, default=DEFAULT_END_YEAR)
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    build_all_trophies(start_year=args.start_year, end_year=args.end_year, dry_run=args.dry_run)


if __name__ == "__main__":
    main()
