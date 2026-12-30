"""Saturday Live Chaos Poller using ESPN Scoreboard & Summary endpoints."""

from __future__ import annotations

import argparse
import json
from datetime import datetime, timezone
from typing import Any

import requests

from config import DATA_DIR, normalize_team_name
from firebase_sync import push_rtdb_node

ESPN_SCOREBOARD = "https://site.api.espn.com/apis/site/v2/sports/football/college-football/scoreboard?groups=80"
ESPN_SUMMARY = "https://site.api.espn.com/apis/site/v2/sports/football/college-football/summary"


def evaluate_live_chaos_triggers(summary_data: dict[str, Any], event: dict[str, Any] | None = None) -> list[dict[str, str]]:
    """Inspect an ESPN summary JSON payload for Sickos chaos triggers."""
    triggers: list[dict[str, str]] = []
    comp = (summary_data.get("header", {}).get("competitions") or [{}])[0]
    if not comp and event:
        comp = (event.get("competitions") or [{}])[0]

    status = comp.get("status", {})
    period = int(status.get("period") or 0)
    state = status.get("type", {}).get("state", "pre")
    competitors = comp.get("competitors") or []

    scores = []
    for c in competitors:
        try:
            scores.append(int(c.get("score") or 0))
        except (TypeError, ValueError):
            scores.append(0)

    if len(scores) == 2 and state in ("in", "post"):
        s0, s1 = scores
        if period >= 4 and s0 <= 10 and s1 <= 10 and abs(s0 - s1) <= 3:
            triggers.append({"code": "LOW_SCORING_4Q", "label": f"Rock Fight {s0}-{s1} in Q{period}"})
        if period >= 5:
            ot_num = period - 4
            triggers.append({"code": "MULTI_OT", "label": f"{ot_num}OT Thriller" if ot_num > 1 else "Overtime Chaos"})

    # Combined turnovers from boxscore teams
    total_turnovers = 0
    for team_box in summary_data.get("boxscore", {}).get("teams", []) or []:
        for stat in team_box.get("statistics", []) or []:
            if stat.get("name") == "turnovers":
                try:
                    total_turnovers += int(float(stat.get("displayValue") or 0))
                except ValueError:
                    pass
    if total_turnovers >= 5:
        triggers.append({"code": "TURNOVER_FEST", "label": f"{total_turnovers} Combined Turnovers"})

    # Check scoring plays / recent plays for safeties & missed PATs
    all_plays = list(summary_data.get("scoringPlays") or [])
    for drv in summary_data.get("drives", {}).get("previous", []) or []:
        all_plays.extend(drv.get("plays") or [])
    cur_drv = summary_data.get("drives", {}).get("current", {})
    if isinstance(cur_drv, dict):
        all_plays.extend(cur_drv.get("plays") or [])

    has_safety = False
    has_missed_pat = False
    for p in all_plays:
        txt = f"{p.get('text', '')} {p.get('type', {}).get('text', '')}".lower()
        if "safety" in txt:
            has_safety = True
        if ("extra point" in txt or "pat" in txt or "two-point" in txt) and (
            "missed" in txt or "failed" in txt or "blocked" in txt or "no good" in txt
        ):
            has_missed_pat = True

    if has_safety:
        triggers.append({"code": "SAFETY", "label": "Safety Scored!"})
    if has_missed_pat:
        triggers.append({"code": "MISSED_PAT", "label": "Botched PAT / 2-Pt"})

    return triggers


def poll_live_sickos(dry_run: bool = False) -> dict[str, Any]:
    resp = requests.get(ESPN_SCOREBOARD, timeout=20)
    resp.raise_for_status()
    sb = resp.json()

    alerts: list[dict[str, Any]] = []
    for ev in sb.get("events", []) or []:
        comp = (ev.get("competitions") or [{}])[0]
        state = comp.get("status", {}).get("type", {}).get("state", "pre")
        if state == "pre":
            continue
        eid = ev.get("id")
        if not eid:
            continue

        try:
            sum_resp = requests.get(f"{ESPN_SUMMARY}?event={eid}", timeout=15)
            sum_resp.raise_for_status()
            summary = sum_resp.json()
            triggers = evaluate_live_chaos_triggers(summary, ev)
        except Exception:
            triggers = []

        if not triggers:
            continue

        comps = comp.get("competitors") or []
        home_c = next((c for c in comps if c.get("homeAway") == "home"), comps[0] if comps else {})
        away_c = next((c for c in comps if c.get("homeAway") == "away"), comps[1] if len(comps) > 1 else {})

        alerts.append(
            {
                "game_id": eid,
                "home": normalize_team_name(home_c.get("team", {}).get("location")),
                "away": normalize_team_name(away_c.get("team", {}).get("location")),
                "home_score": home_c.get("score", "0"),
                "away_score": away_c.get("score", "0"),
                "status_detail": comp.get("status", {}).get("type", {}).get("shortDetail", ""),
                "state": state,
                "triggers": triggers,
            }
        )

    payload = {
        "updated_at": datetime.now(timezone.utc).isoformat(),
        "alerts": alerts,
    }
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    out_path = DATA_DIR / "sickos_live.json"
    out_path.write_text(json.dumps(payload, separators=(",", ":")), encoding="utf-8")
    push_rtdb_node("live_feeds/sickos", payload, dry_run=dry_run)
    print(f"Polled {len(sb.get('events', []))} games -> {len(alerts)} chaos alerts")
    return payload


def main() -> None:
    parser = argparse.ArgumentParser(description="Poll live ESPN games for Sickos Chaos Alerts")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    poll_live_sickos(dry_run=args.dry_run)


if __name__ == "__main__":
    main()
