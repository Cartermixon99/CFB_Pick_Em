"""Shared configuration, environment loading, and team-name normalization."""

from __future__ import annotations

import os
from pathlib import Path
from typing import Any

ROOT_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT_DIR / "data"
CACHE_DIR = Path(__file__).resolve().parent / ".cache"

FIREBASE_DB_URL = "https://cfb-pick--em-d47c6-default-rtdb.firebaseio.com"

# Mirrors teamNameMapper & canonical school names in js/state.js
TEAM_NAME_MAP: dict[str, str] = {
    "Pittsburgh": "Pitt",
    "Mississippi": "Ole Miss",
    "Southern California": "USC",
    "Texas Christian": "TCU",
    "Central Florida": "UCF",
    "Southern Methodist": "SMU",
    "Louisiana State": "LSU",
    "Pennsylvania State": "Penn State",
    "North Carolina State": "NC State",
    "Miami (FL)": "Miami",
    "Miami": "Miami",
    "San José State": "San Jose State",
    "Hawai'i": "Hawaii",
    "Massachusetts": "UMass",
    "Brigham Young": "BYU",
    "UT San Antonio": "UTSA",
    "Texas-San Antonio": "UTSA",
    "Texas-El Paso": "UTEP",
    "Appalachian State": "Appalachian State",
    "App State": "Appalachian State",
    "UL Monroe": "Louisiana-Monroe",
    "Louisiana Monroe": "Louisiana-Monroe",
    "Connecticut": "UConn",
    "Sam Houston State": "Sam Houston",
    "Florida International": "FIU",
    "Miami (OH)": "Miami (OH)",
    "Miami Ohio": "Miami (OH)",
    "Southern Mississippi": "Southern Miss",
    "Army West Point": "Army",
    "Bowling Green State": "Bowling Green",
}


def load_env() -> None:
    """Load key=value pairs from project .env without external dependencies."""
    env_path = ROOT_DIR / ".env"
    if not env_path.exists():
        return
    for raw_line in env_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        if key and key not in os.environ:
            os.environ[key] = value


def get_cfbd_api_key() -> str:
    """Return CFBD_API_KEY from environment or .env, raising if absent."""
    load_env()
    key = os.environ.get("CFBD_API_KEY", "").strip()
    if not key:
        raise RuntimeError(
            "CFBD_API_KEY is not set. Add it to .env or environment variables."
        )
    return key


def normalize_team_name(name: str | None) -> str:
    """Map CFBD/ESPN school names to the canonical names used in js/state.js."""
    if not name:
        return ""
    cleaned = str(name).strip()
    return TEAM_NAME_MAP.get(cleaned, cleaned)


PREFERRED_LINE_PROVIDERS = ("consensus", "ESPN Bet", "DraftKings", "Bovada")


def extract_consensus_line(row: dict[str, Any]) -> dict[str, Any] | None:
    """Pick the preferred consensus sportsbook line entry from a CFBD /lines row."""
    lines = row.get("lines") or []
    if not lines:
        return None
    chosen = next(
        (l for l in lines if l.get("provider") in PREFERRED_LINE_PROVIDERS and l.get("spread") is not None),
        None,
    )
    if not chosen:
        chosen = next((l for l in lines if l.get("spread") is not None), None)
    return chosen or lines[0]
