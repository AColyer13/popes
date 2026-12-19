# Program

Status: DRAFT
Gate: BLOCKED

This file is human read-only. Agents do not edit it. No experiment is allowed while any gate below is unapproved. `lab/prepare.py` and `lab/train.py` stay UNCONFIGURED and exit 2. They do not acquire or alter `raw/`, and they do not write a metric.

A human approves this program only by recording an explicit approval for every gate: objective, metric, dataset, harness, time, and memory. A quotation from the old brief is not an approval. An empty or missing value is not an approval.

## Objective

UNAPPROVED.

Historical statement from the immutable brief, opening paragraph of `research-brief.md`, not adopted as the objective:

> This research serves the owner of a reference that will record, for each pope, only what he is most famous for.

## Metric

UNAPPROVED.

No metric is defined. Do not invent one. Do not score `findings.tsv`. Do not append a `metric` value to `lab/results.tsv`.

## Dataset

UNAPPROVED.

`raw/` has no primary sources. Do not acquire or alter raw sources. `findings.tsv` and `findings-log.md` are immutable provenance, not a dataset.

## Harness

UNAPPROVED.

`lab/prepare.py` is the human read-only harness. It is UNCONFIGURED and exits 2.

## Time

UNAPPROVED.

No time budget is set.

## Memory

UNAPPROVED.

No memory budget is set. No `memory_gb` figure has been measured.
