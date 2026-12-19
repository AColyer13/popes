#!/usr/bin/env python3
"""Human read-only harness.

UNCONFIGURED and fail-closed. Always exits 2.
Does not download, write, or modify research/raw.
Does not compute a metric or append to results.tsv.
"""

from __future__ import annotations

import sys
from pathlib import Path

RESEARCH_ROOT = Path(__file__).resolve().parents[1]
RAW_DIR = RESEARCH_ROOT / "raw"
PLACEHOLDERS = {".gitkeep"}


def primary_sources(raw_dir: Path) -> list[Path]:
    if not raw_dir.is_dir():
        return []
    found: list[Path] = []
    for path in sorted(raw_dir.rglob("*")):
        if path.is_file() and path.name not in PLACEHOLDERS:
            found.append(path)
    return found


def main() -> int:
    lines = [
        "UNCONFIGURED: research/lab/prepare.py is fail-closed.",
        "program.md is DRAFT/BLOCKED until a human approves objective, metric, dataset, harness, time, and memory.",
        "No dataset was prepared. No raw source was acquired or altered.",
    ]
    sources = primary_sources(RAW_DIR)
    if not sources:
        lines.append(
            "MISSING RAW: research/raw/ has no primary sources. This harness does not fetch them."
        )
    else:
        names = ", ".join(str(path.relative_to(RESEARCH_ROOT)) for path in sources)
        lines.append(
            "RAW PRESENT but the harness remains UNCONFIGURED. Files seen and not modified: "
            + names
        )
    print("\n".join(lines), file=sys.stderr)
    return 2


if __name__ == "__main__":
    sys.exit(main())
