"""Optional Firebase Realtime Database sync helper for live server feeds."""

from __future__ import annotations

import json
import os
from typing import Any

from config import FIREBASE_DB_URL, load_env


def push_rtdb_node(path: str, payload: Any, dry_run: bool = False) -> bool:
    """Write payload to Firebase RTDB if FIREBASE_SERVICE_ACCOUNT is configured.

    Returns True if written to RTDB, False if skipped (e.g., dry_run or unconfigured).
    """
    load_env()
    if dry_run:
        return False

    sa_json = os.environ.get("FIREBASE_SERVICE_ACCOUNT", "").strip()
    sa_path = os.environ.get("GOOGLE_APPLICATION_CREDENTIALS", "").strip()
    if not sa_json and not sa_path:
        return False

    try:
        import firebase_admin
        from firebase_admin import credentials, db
    except ImportError:
        return False

    if not firebase_admin._apps:
        if sa_json:
            cred = credentials.Certificate(json.loads(sa_json))
        else:
            cred = credentials.Certificate(sa_path)
        firebase_admin.initialize_app(cred, {"databaseURL": FIREBASE_DB_URL})

    ref = db.reference(path.strip("/"))
    ref.set(payload)
    return True
