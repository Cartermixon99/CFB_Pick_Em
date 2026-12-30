"""Unit tests for Phase 3 Python pipelines (Transfer Portal & CFP Monte Carlo)."""

from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from build_transfer_portal import compute_player_impact_score
from run_cfp_monte_carlo import run_vectorized_cfp_sim, select_12_team_cfp_field


def test_player_impact_score_tiers_and_qb_premium():
    qb_starter = compute_player_impact_score(usage_overall=0.45, recruiting_rating=0.94, position="QB")
    k_depth = compute_player_impact_score(usage_overall=0.0, recruiting_rating=0.75, position="K")
    assert qb_starter["tier"] == "Starter"
    assert qb_starter["impact_score"] > 75.0
    assert qb_starter["pos_group"] == "QB"
    assert k_depth["tier"] == "Depth"
    assert k_depth["impact_score"] < qb_starter["impact_score"]


def test_select_12_team_cfp_field_auto_bids():
    confs = {
        "T1": "SEC", "T2": "SEC",
        "T3": "Big Ten", "T4": "Big Ten",
        "T5": "Big 12", "T6": "ACC",
        "T7": "American", "T8": "MWC",
        "T9": "Indep", "T10": "SEC",
        "T11": "Big Ten", "T12": "Big 12",
        "T13": "ACC", "T14": "Sun Belt",
    }
    records = {t: {"wins": 11, "losses": 1} for t in confs}
    records["T1"] = {"wins": 12, "losses": 0}
    records["T8"] = {"wins": 9, "losses": 3}
    ratings = {t: 25.0 - i for i, t in enumerate(confs)}
    field = select_12_team_cfp_field(records, ratings, confs)
    assert len(field) == 12
    assert len(set(field)) == 12
    # Top 4 seeds are top 4 conference champions (SEC, Big Ten, Big 12, ACC)
    assert set(field[:4]) == {"T1", "T3", "T5", "T6"}


def test_vectorized_cfp_sim_produces_probabilities_and_scenarios():
    teams = [f"Team{i}" for i in range(14)]
    confs = {
        "Team0": "SEC", "Team1": "SEC",
        "Team2": "Big Ten", "Team3": "Big Ten",
        "Team4": "Big 12", "Team5": "Big 12",
        "Team6": "ACC", "Team7": "ACC",
        "Team8": "American", "Team9": "MWC",
        "Team10": "Sun Belt", "Team11": "MAC",
        "Team12": "C-USA", "Team13": "FBS Independents",
    }
    wins = {t: 10 - (i // 4) for i, t in enumerate(teams)}
    losses = {t: 12 - wins[t] for t in teams}
    ratings = {t: 22.0 - i * 1.5 for i, t in enumerate(teams)}
    rem = [{"id": 1001, "week": 14, "home": "Team0", "away": "Team1", "neutral": False, "notes": "SEC Champ"}]
    res = run_vectorized_cfp_sim(teams, wins, losses, ratings, confs, rem, n_sims=1000, seed=7)
    assert res["n_sims"] == 1000
    assert len(res["baseline"]) > 0
    assert len(res["scenarios"]) == 1
    assert 0.0 <= res["scenarios"][0]["home_win_odds"] <= 100.0
