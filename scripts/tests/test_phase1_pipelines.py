"""Unit tests for Phase 1 Python pipelines (Title Belts & Sickos Tracker)."""

from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from build_sickos_slate import compute_pregame_chaos_score, compute_season_sickos_standings
from build_title_belts import trace_linear_belt, trace_rivalry_trophy, trace_wooden_spoon
from poll_sickos_live import evaluate_live_chaos_triggers


def _sample_games():
    return [
        {
            "id": 1,
            "season": 1869,
            "week": 1,
            "seasonType": "regular",
            "startDate": "1869-11-06T00:00:00Z",
            "completed": True,
            "homeTeam": "Rutgers",
            "awayTeam": "Princeton",
            "homePoints": 6,
            "awayPoints": 4,
            "homeClassification": "fbs",
            "awayClassification": "fbs",
        },
        {
            "id": 2,
            "season": 1869,
            "week": 2,
            "seasonType": "regular",
            "startDate": "1869-11-13T00:00:00Z",
            "completed": True,
            "homeTeam": "Princeton",
            "awayTeam": "Rutgers",
            "homePoints": 8,
            "awayPoints": 0,
            "homeClassification": "fbs",
            "awayClassification": "fbs",
        },
        {
            "id": 3,
            "season": 1870,
            "week": 1,
            "seasonType": "regular",
            "startDate": "1870-11-01T00:00:00Z",
            "completed": True,
            "homeTeam": "Princeton",
            "awayTeam": "Yale",
            "homePoints": 10,
            "awayPoints": 10,
            "homeClassification": "fbs",
            "awayClassification": "fbs",
        },
        {
            "id": 4,
            "season": 1870,
            "week": 2,
            "seasonType": "regular",
            "startDate": "1870-11-08T00:00:00Z",
            "completed": True,
            "homeTeam": "Yale",
            "awayTeam": "Princeton",
            "homePoints": 12,
            "awayPoints": 6,
            "homeClassification": "fbs",
            "awayClassification": "fbs",
        },
    ]


def test_linear_belt_transfers_and_tie_retention():
    res = trace_linear_belt(_sample_games(), initial_holder="Rutgers", start_year=1869, inaugural_game_id=1)
    assert res["current_holder"] == "Yale"
    # Princeton beat Rutgers (1 node after Origin), tied Yale (1 defense), lost to Yale (node)
    assert len(res["history_nodes"]) == 3
    assert res["history_nodes"][1]["new_holder"] == "Princeton"
    assert res["history_nodes"][2]["defenses"] == 1
    assert res["history_nodes"][2]["new_holder"] == "Yale"


def test_wooden_spoon_reverse_transfer():
    games = [
        {
            "id": 10,
            "season": 2020,
            "week": 1,
            "seasonType": "regular",
            "startDate": "2020-09-12T00:00:00Z",
            "completed": True,
            "homeTeam": "Kansas",
            "awayTeam": "Coastal Carolina",
            "homePoints": 14,
            "awayPoints": 28,
            "homeClassification": "fbs",
            "awayClassification": "fbs",
        },
        {
            "id": 11,
            "season": 2020,
            "week": 2,
            "seasonType": "regular",
            "startDate": "2020-09-19T00:00:00Z",
            "completed": True,
            "homeTeam": "Kansas",
            "awayTeam": "Baylor",
            "homePoints": 21,
            "awayPoints": 17,
            "homeClassification": "fbs",
            "awayClassification": "fbs",
        },
    ]
    res = trace_wooden_spoon(games, initial_holder="Kansas", start_year=2020)
    assert res["current_holder"] == "Baylor"
    assert len(res["history_nodes"]) == 1
    assert res["history_nodes"][0]["defenses"] == 1


def test_rivalry_trophy_series_record():
    res = trace_rivalry_trophy(_sample_games(), "Rutgers", "Princeton")
    assert res["series_record"]["Rutgers"] == 1
    assert res["series_record"]["Princeton"] == 1
    assert res["current_holder"] == "Princeton"


def test_pregame_chaos_score_bounds():
    res = compute_pregame_chaos_score(
        "Army",
        "Navy",
        {"punts_per_game": 6.2, "turnovers_per_game": 1.8},
        {"punts_per_game": 5.8, "turnovers_per_game": 2.0},
        spread=1.5,
        over_under=36.5,
        wind_mph=22.0,
    )
    assert 0.0 <= res["chaos_score"] <= 100.0
    assert res["chaos_score"] >= 70.0
    assert "Service Academy Triple-Option" in res["reasons"]


def test_live_chaos_triggers_detection():
    summary = {
        "header": {
            "competitions": [
                {
                    "status": {"period": 5, "type": {"state": "in"}},
                    "competitors": [{"score": "6"}, {"score": "6"}],
                }
            ]
        },
        "boxscore": {
            "teams": [
                {"statistics": [{"name": "turnovers", "displayValue": "3"}]},
                {"statistics": [{"name": "turnovers", "displayValue": "3"}]},
            ]
        },
        "scoringPlays": [
            {"text": "Team A safety in the endzone", "type": {"text": "Safety"}},
            {"text": "Kicker missed extra point", "type": {"text": "PAT"}},
        ],
    }
    codes = {t["code"] for t in evaluate_live_chaos_triggers(summary)}
    assert {"LOW_SCORING_4Q", "MULTI_OT", "TURNOVER_FEST", "SAFETY", "MISSED_PAT"}.issubset(codes)


def test_season_sickos_standings():
    rows = compute_season_sickos_standings(_sample_games())
    assert len(rows) >= 2
    assert all("sickos_points" in r for r in rows)
