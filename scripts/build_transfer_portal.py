"""Build Transfer Portal Roster Churn & Net Talent Dashboard dataset (data/portal_teams.json)."""

from __future__ import annotations

import argparse
import json
from datetime import datetime, timezone
from typing import Any

from cfbd_client import CFBDClient
from config import DATA_DIR, normalize_team_name
from firebase_sync import push_rtdb_node

POS_GROUP_MAP = {
    "QB": "QB",
    "RB": "RB", "FB": "RB",
    "WR": "WR/TE", "TE": "WR/TE",
    "OT": "OL", "OG": "OL", "OC": "OL", "OL": "OL", "IOL": "OL", "C": "OL", "G": "OL", "T": "OL",
    "EDGE": "DL/EDGE", "DE": "DL/EDGE", "DT": "DL/EDGE", "DL": "DL/EDGE", "NT": "DL/EDGE",
    "LB": "LB", "ILB": "LB", "OLB": "LB",
    "CB": "DB", "S": "DB", "DB": "DB", "FS": "DB", "SS": "DB",
    "K": "ST", "P": "ST", "LS": "ST", "ATH": "WR/TE",
}

POS_SCARCITY_SCORE = {
    "QB": 100.0,
    "OT": 90.0, "EDGE": 88.0, "DE": 85.0, "CB": 84.0,
    "WR": 80.0, "OL": 78.0, "IOL": 75.0, "OG": 74.0, "OC": 74.0,
    "DT": 76.0, "DL": 75.0, "S": 72.0, "LB": 72.0, "ILB": 70.0, "OLB": 76.0,
    "TE": 66.0, "RB": 62.0, "DB": 74.0, "ATH": 68.0,
    "K": 30.0, "P": 28.0, "LS": 20.0,
}


def compute_player_impact_score(
    usage_overall: float | None,
    recruiting_rating: float | None,
    position: str | None,
    stars: int | None = None,
) -> dict[str, Any]:
    """Compute standardized 0-100 Player Impact Score and tier."""
    # Snap share proxy: usage.overall typically 0.02..0.60 -> map nonlinearly to 0..100 percentile
    raw_u = float(usage_overall or 0.0)
    if raw_u <= 0:
        snap_pct = 22.0
    else:
        snap_pct = min(100.0, 25.0 + (raw_u / 0.45) * 75.0)

    # Recruiting rating typically 0.75..1.00 (247Sports composite)
    if recruiting_rating is not None and float(recruiting_rating) > 0:
        r_val = float(recruiting_rating)
        if r_val > 1.5:  # scale 0-100 already
            rec_norm = min(100.0, max(0.0, r_val))
        else:
            rec_norm = min(100.0, max(0.0, ((r_val - 0.72) / 0.28) * 100.0))
    elif stars:
        rec_norm = {5: 96.0, 4: 82.0, 3: 56.0, 2: 32.0}.get(int(stars), 40.0)
    else:
        rec_norm = 42.0

    pos_clean = str(position or "ATH").upper().strip()
    pos_mult = POS_SCARCITY_SCORE.get(pos_clean, 60.0)

    score = round(0.50 * snap_pct + 0.35 * rec_norm + 0.15 * pos_mult, 1)
    tier = "Starter" if score >= 65.0 else ("Rotational" if score >= 46.0 else "Depth")
    return {
        "impact_score": score,
        "tier": tier,
        "pos_group": POS_GROUP_MAP.get(pos_clean, "WR/TE"),
    }


def _short_conf(conf: str | None) -> str:
    if not conf:
        return "FCS / Other"
    mapping = {
        "Southeastern": "SEC",
        "SEC": "SEC",
        "Big Ten": "Big Ten",
        "Big 12": "Big 12",
        "ACC": "ACC",
        "Pac-12": "Pac-12",
        "American Athletic": "American",
        "Mountain West": "MWC",
        "Sun Belt": "Sun Belt",
        "Mid-American": "MAC",
        "Conference USA": "C-USA",
        "FBS Independents": "Indep.",
    }
    return mapping.get(conf, conf)


def build_transfer_portal(season: int = 2026, dry_run: bool = False) -> dict[str, Any]:
    client = CFBDClient()
    fbs_rows = client.get("/teams/fbs", {"year": season}, use_cache=True, ttl_seconds=86400) or []
    team_conf: dict[str, str] = {}
    for row in fbs_rows:
        t = normalize_team_name(row.get("school"))
        if t:
            team_conf[t] = _short_conf(row.get("conference"))

    portal_rows = client.get("/player/portal", {"year": season}, use_cache=True, ttl_seconds=3600) or []
    usage_rows = client.get("/player/usage", {"year": season - 1}, use_cache=True, ttl_seconds=86400) or []

    usage_lookup: dict[tuple[str, str], float] = {}
    name_only_usage: dict[str, float] = {}
    for u in usage_rows:
        nm = str(u.get("name") or "").strip().lower()
        tm = normalize_team_name(u.get("team"))
        ov = float((u.get("usage") or {}).get("overall") or 0.0)
        if nm:
            if tm:
                usage_lookup[(nm, tm)] = max(usage_lookup.get((nm, tm), 0.0), ov)
            name_only_usage[nm] = max(name_only_usage.get(nm, 0.0), ov)

    team_stats: dict[str, dict[str, Any]] = {}
    for t, conf in team_conf.items():
        team_stats[t] = {
            "team": t,
            "conf": conf,
            "in_count": 0,
            "out_count": 0,
            "in_impact": 0.0,
            "out_impact": 0.0,
            "net_war": 0.0,
            "by_pos": {g: {"in": 0.0, "out": 0.0, "in_n": 0, "out_n": 0} for g in ["QB", "RB", "WR/TE", "OL", "DL/EDGE", "LB", "DB", "ST"]},
            "top_in": [],
            "top_out": [],
        }

    flow_weights: dict[tuple[str, str], float] = {}
    alert_feed: list[dict[str, Any]] = []

    for row in portal_rows:
        first = str(row.get("firstName") or "").strip()
        last = str(row.get("lastName") or "").strip()
        full_name = f"{first} {last}".strip()
        if not full_name:
            continue

        origin = normalize_team_name(row.get("origin"))
        dest = normalize_team_name(row.get("destination"))
        pos = str(row.get("position") or "ATH").upper().strip()

        u_val = usage_lookup.get((full_name.lower(), origin))
        if u_val is None:
            u_val = name_only_usage.get(full_name.lower(), 0.0)

        scored = compute_player_impact_score(
            usage_overall=u_val,
            recruiting_rating=row.get("rating"),
            position=pos,
            stars=row.get("stars"),
        )
        imp = scored["impact_score"]
        grp = scored["pos_group"]

        player_card = {
            "name": full_name,
            "pos": pos,
            "pos_group": grp,
            "origin": origin or "Unknown",
            "destination": dest or "Uncommitted",
            "impact": imp,
            "tier": scored["tier"],
            "stars": row.get("stars"),
            "date": str(row.get("transferDate") or "")[:10],
        }

        if origin in team_stats:
            ts = team_stats[origin]
            ts["out_count"] += 1
            ts["out_impact"] += imp
            ts["by_pos"][grp]["out"] += imp
            ts["by_pos"][grp]["out_n"] += 1
            ts["top_out"].append(player_card)

        if dest in team_stats:
            ts = team_stats[dest]
            ts["in_count"] += 1
            ts["in_impact"] += imp
            ts["by_pos"][grp]["in"] += imp
            ts["by_pos"][grp]["in_n"] += 1
            ts["top_in"].append(player_card)

        if origin and dest and origin != dest:
            src_c = team_conf.get(origin, "FCS / Other")
            dst_c = team_conf.get(dest, "FCS / Other")
            if src_c != dst_c and (src_c in {"SEC", "Big Ten", "Big 12", "ACC", "American", "MWC", "Sun Belt", "MAC", "C-USA", "FCS / Other"}):
                flow_weights[(src_c, dst_c)] = flow_weights.get((src_c, dst_c), 0.0) + imp

        if scored["tier"] in ("Starter", "Rotational") and (origin in team_conf or dest in team_conf):
            alert_feed.append(player_card)

    teams_list = []
    for t, ts in team_stats.items():
        ts["in_impact"] = round(ts["in_impact"], 1)
        ts["out_impact"] = round(ts["out_impact"], 1)
        ts["net_war"] = round(ts["in_impact"] - ts["out_impact"], 1)
        for grp in ts["by_pos"]:
            ts["by_pos"][grp]["in"] = round(ts["by_pos"][grp]["in"], 1)
            ts["by_pos"][grp]["out"] = round(ts["by_pos"][grp]["out"], 1)
        ts["top_in"] = sorted(ts["top_in"], key=lambda p: -p["impact"])[:12]
        ts["top_out"] = sorted(ts["top_out"], key=lambda p: -p["impact"])[:12]
        teams_list.append(ts)

    teams_list.sort(key=lambda x: (-x["net_war"], -x["in_impact"], x["team"]))
    alert_feed.sort(key=lambda p: (p["date"] or "", p["impact"]), reverse=True)

    # Sankey conference nodes & links (prefix Out: / In: so D3 Sankey stays a clean bipartite DAG)
    top_flows = sorted(flow_weights.items(), key=lambda kv: -kv[1])[:26]
    sankey_links = [
        {"source": f"From {src}", "target": f"To {dst}", "value": round(val, 1)}
        for (src, dst), val in top_flows
        if val >= 50
    ]

    payload = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "season": season,
        "total_portal_entries": len(portal_rows),
        "teams": teams_list,
        "sankey_links": sankey_links,
        "alert_feed": alert_feed[:80],
    }

    DATA_DIR.mkdir(parents=True, exist_ok=True)
    out_path = DATA_DIR / "portal_teams.json"
    out_path.write_text(json.dumps(payload, separators=(",", ":")), encoding="utf-8")
    print(f"Wrote {out_path} ({out_path.stat().st_size / 1024:.1f} KB, {len(teams_list)} teams, {len(portal_rows)} entries)")

    push_rtdb_node("live_feeds/portal_alerts", {"updated_at": payload["generated_at"], "alerts": alert_feed[:25]}, dry_run=dry_run)
    return payload


def main() -> None:
    parser = argparse.ArgumentParser(description="Build Transfer Portal Roster Churn dataset")
    parser.add_argument("--season", type=int, default=2026)
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    build_transfer_portal(season=args.season, dry_run=args.dry_run)


if __name__ == "__main__":
    main()
