"""Lightweight, cached REST client for the CollegeFootballData (CFBD) API."""

from __future__ import annotations

import hashlib
import json
import time
from pathlib import Path
from typing import Any

import requests

from config import CACHE_DIR, get_cfbd_api_key

BASE_URL = "https://api.collegefootballdata.com"


class CFBDClient:
    """Cached HTTP client for CFBD endpoints."""

    def __init__(
        self,
        api_key: str | None = None,
        cache_dir: Path = CACHE_DIR,
        timeout: int = 30,
    ) -> None:
        self.api_key = api_key or get_cfbd_api_key()
        self.cache_dir = cache_dir
        self.cache_dir.mkdir(parents=True, exist_ok=True)
        self.timeout = timeout
        self.session = requests.Session()
        self.session.headers.update(
            {
                "Authorization": f"Bearer {self.api_key}",
                "Accept": "application/json",
                "User-Agent": "CFB-PickEm-Pipeline/1.0",
            }
        )

    def _cache_path(self, endpoint: str, params: dict[str, Any]) -> Path:
        raw = f"{endpoint}:{json.dumps(params, sort_keys=True)}"
        digest = hashlib.sha256(raw.encode("utf-8")).hexdigest()[:24]
        safe_ep = endpoint.strip("/").replace("/", "_") or "root"
        return self.cache_dir / f"{safe_ep}_{digest}.json"

    def get(
        self,
        endpoint: str,
        params: dict[str, Any] | None = None,
        use_cache: bool = True,
        ttl_seconds: int | None = None,
    ) -> Any:
        """Fetch JSON from CFBD endpoint with optional disk caching and retry."""
        params = {k: v for k, v in (params or {}).items() if v is not None}
        cache_file = self._cache_path(endpoint, params)

        if use_cache and cache_file.exists():
            if ttl_seconds is None or (time.time() - cache_file.stat().st_mtime) < ttl_seconds:
                return json.loads(cache_file.read_text(encoding="utf-8"))

        url = f"{BASE_URL}/{endpoint.lstrip('/')}"
        last_err: Exception | None = None
        for attempt in range(5):
            try:
                resp = self.session.get(url, params=params, timeout=self.timeout)
                if resp.status_code == 429:
                    retry_after = resp.headers.get("Retry-After")
                    wait_s = float(retry_after) if retry_after and retry_after.isdigit() else (2.5 * (attempt + 1))
                    last_err = requests.HTTPError(f"429 Too Many Requests for {url}")
                    time.sleep(wait_s)
                    continue
                resp.raise_for_status()
                data = resp.json()
                if use_cache:
                    cache_file.write_text(json.dumps(data), encoding="utf-8")
                return data
            except requests.RequestException as exc:
                last_err = exc
                time.sleep(1.5 + attempt)

        raise RuntimeError(f"CFBD request failed for {endpoint}: {last_err}") from last_err
