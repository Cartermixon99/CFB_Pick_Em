"""Unit tests for Phase 2 Python pipelines (Rivalries & Metric Sandbox)."""

from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from build_metric_sandbox import zscore_dict
from build_rivalries import _downsample_wp, score_game_heartbreak


def test_heartbreak_scoring_combines_all_factors():
    # Underdog Georgia Tech upsets Top-5 Georgia in OT after trailing by 14 entering 4Q
    game = {
        "homeTeam": "Georgia",
        "awayTeam": "Georgia Tech",
        "homePoints": 31,
        "awayPoints": 34,
        "homeLineScores": [7, 14, 7, 0, 3],
        "awayLineScores": [7, 0, 7, 14, 6],
    }
    res = score_game_heartbreak(game, top5_teams={"Georgia"})
    assert res["winner"] == "Georgia Tech"
    assert res["is_one_score"] is True
    assert res["is_ot"] is True
    assert res["is_4q_collapse"] is True
    assert res["is_top5_upset"] is True
    assert res["salt_points"] == 100.0


def test_downsample_wp_preserves_swing_play():
    rows = [
        {"home": "Georgia", "playText": f"Play {i}", "homeScore": i, "awayScore": 0, "homeWinProbability": 0.2 if i < 30 else 0.85}
        for i in range(60)
    ]
    res = _downsample_wp(rows, "Georgia", max_points=20)
    assert len(res["points"]) <= 22
    assert res["max_swing_pct"] >= 60.0
    assert res["swing_play"]["play_number"] == 30


def test_zscore_dict_normalization():
    raw = {"A": 10.0, "B": 20.0, "C": 30.0, "D": 40.0}
    z = zscore_dict(raw)
    vals = list(z.values())
    assert abs(sum(vals)) < 1e-6
    assert z["A"] < 0 < z["D"]
