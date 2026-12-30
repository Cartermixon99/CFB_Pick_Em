"""Automated weekly updater for Title Belts & Sickos Slate (run Sunday mornings)."""

from __future__ import annotations

import argparse
from datetime import datetime

from build_sickos_slate import build_sickos_slate
from build_title_belts import build_all_trophies


def main() -> None:
    parser = argparse.ArgumentParser(description="Weekly updater for CFB Title Belts & Sickos feeds")
    parser.add_argument("--season", type=int, default=datetime.now().year)
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    build_all_trophies(end_year=args.season, dry_run=args.dry_run)
    build_sickos_slate(season=args.season, dry_run=args.dry_run)


if __name__ == "__main__":
    main()
