"""Unit tests for Phase 4 Python pipelines (Bad Beats & Venues Catalog)."""

from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from build_bad_beats import compute_situational_ats_trends, detect_bad_beat_in_curve, estimate_cover_probability


def test_cover_probability_monotonic_in_margin():
    p_ahead = estimate_cover_probability(current_spread_margin=7.5, seconds_remaining=120)
    p_even = estimate_cover_probability(current_spread_margin=0.0, seconds_remaining=120)
    p_behind = estimate_cover_probability(current_spread_margin=-7.5, seconds_remaining=120)
    assert 0.90 < p_ahead < 1.0
    assert p_behind < p_even < p_ahead


def test_detect_bad_beat_flags_late_collapse():
    # Home was -3.5 and led 24-14 (cover margin +6.5) until final play when away scored meaningless TD -> 24-21 (cover margin -0.5)
    rows = []
    for i in range(40):
        h_sc = 24 if i >= 20 else 14
        a_sc = 14 if i < 39 else 21
        rows.append({
            "homeScore": h_sc,
            "awayScore": a_sc,
            "down": 1,
            "distance": 10,
            "yardLine": 65,
            "homeBall": i < 35,
            "homeWinProbability": 0.96 if i < 39 else 0.72,
            "playText": "Garbage time TD" if i == 39 else f"Play {i}",
        })
    res = detect_bad_beat_in_curve(rows, closing_home_spread=-3.5, home_team="Georgia", away_team="Florida", final_home_pts=24, final_away_pts=21)
    assert res is not None
    assert res["victim_team"] == "Georgia"
    assert res["max_victim_cover_prob"] >= 92.0


def test_situational_ats_trends_counts():
    games = [
        {"id": 1, "completed": True, "week": 1, "neutralSite": False, "conferenceGame": False, "homeTeam": "Georgia", "awayTeam": "Clemson", "homePoints": 34, "awayPoints": 3},
        {"id": 2, "completed": True, "week": 3, "neutralSite": False, "conferenceGame": True, "homeTeam": "Kentucky", "awayTeam": "Georgia", "homePoints": 12, "awayPoints": 13},
    ]
    spreads = {1: -13.5, 2: 21.5}  # Game 1 Georgia -13.5 covered; Game 2 Kentucky +21.5 covered (Home Dog)
    trends = compute_situational_ats_trends(games, spreads, {"Georgia", "Clemson", "Kentucky"})
    by_team = {r["team"]: r for r in trends}
    assert by_team["Georgia"]["non_conf"] == [1, 0, 0]
    assert by_team["Kentucky"]["home_dog"] == [1, 0, 0]


def test_extract_consensus_line_preference():
    from config import extract_consensus_line
    row = {
        "id": 99,
        "lines": [
            {"provider": "OtherBook", "spread": -2.5},
            {"provider": "consensus", "spread": -3.0, "overUnder": 48.5},
        ],
    }
    chosen = extract_consensus_line(row)
    assert chosen["provider"] == "consensus"
    assert chosen["spread"] == -3.0
