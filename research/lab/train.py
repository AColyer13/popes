#!/usr/bin/env python3
"""Sole mutable experiment script.

This revision is UNCONFIGURED and fail-closed. It exits 2.
It does not run an experiment, invent a metric, measure memory,
or append to results.tsv.

Leave that behavior in place until program.md records human approval
of objective, metric, dataset, harness, time, and memory.
"""

from __future__ import annotations

import sys
from pathlib import Path

RESEARCH_ROOT = Path(__file__).resolve().parents[1]
RAW_DIR = RESEARCH_ROOT / "raw"
PLACEHOLDERS = {".gitkeep"}


def raw_is_missing(raw_dir: Path) -> bool:
    if not raw_dir.is_dir():
        return True
    return not any(
        path.is_file() and path.name not in PLACEHOLDERS for path in raw_dir.rglob("*")
    )


def main() -> int:
    lines = [
        "UNCONFIGURED: research/lab/train.py did not run an experiment.",
        "No metric was computed. No memory_gb value was measured. results.tsv was not modified.",
        "program.md is DRAFT/BLOCKED until a human approves objective, metric, dataset, harness, time, and memory.",
    ]
    if raw_is_missing(RAW_DIR):
        lines.append(
            "MISSING RAW: research/raw/ has no primary sources. train.py does not acquire or alter them."
        )
    print("\n".join(lines), file=sys.stderr)
    return 2


if __name__ == "__main__":
    sys.exit(main())
