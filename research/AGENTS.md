# Research

Agents working in `research/` follow this file. `CLAUDE.md` beside it is a pointer here and nothing else.

Application and UI files outside `research/` are out of scope. Do not edit them for research work.

`research-brief.md` still says not to create `program.md` and to push `main` after a cycle. Those sentences are historical. This file is the operating rule. Do not edit the brief so that it matches.

## Paths

### Human read-only

- `raw/` is immutable. Humans add primary sources. Agents do not create, edit, delete, move, or download into `raw/`. If a source is absent, flag it as missing. Do not acquire it and do not reconstruct it into the wiki as if it had been opened.
- `program.md` is human read-only. It stays `DRAFT` and `BLOCKED` until a human has approved all six gates: objective, metric, dataset, harness, time, and memory. Agents do not edit `program.md`. A sentence copied from the brief is not an approval.
- `lab/prepare.py` is the human read-only harness. It is fail-closed and `UNCONFIGURED`. It exits 2. Agents do not edit it and do not use it to collect sources.
- `research-brief.md`, `findings.tsv`, and `findings-log.md` are immutable provenance. Do not change a byte.

### Agent read-write

- `wiki/` is compiled knowledge. Agents may add and revise pages, keep `wiki/index.md` current, and append to `wiki/log.md`.

### The only mutable experiment script

- `lab/train.py` is the sole mutable experiment script. While `program.md` is `DRAFT` or `BLOCKED`, do not run an experiment and do not turn `train.py` into a runner. The script shipped with the migration prints `UNCONFIGURED` and exits 2.
- `lab/results.tsv` is append-only and untracked (see `.gitignore`). Do not commit it. It is tab-separated, header first, with exactly these five columns:

```text
commit	metric	memory_gb	status	description
```

`commit` is the revision of the experiment script at the run. `metric` is the value of the human-approved metric. `memory_gb` is a measured memory figure in GB under the approved memory rule. `status` is the run outcome. `description` is a short note on what the run was.

Never edit or delete an existing results row. Do not append a row from an unconfigured run. Do not invent a metric or a memory figure. No metric and no memory budget are approved.

## Evidence

Link wiki pages as `[[page-slug]]`. The slug is the filename without `.md`.

A locator is the exact place in the primary text: page, row, entry, chapter, section, or datum clause. Copy it from the opened source. A URL is not a locator.

Use these verdicts and no others:

- `KEEP` only when a Tier-1 primary, or a recognized edition of one, was opened and the opened text shows the number, date, rule, or sentence. The legacy `status` column does not count. A legacy row whose old status is `kept`, including a legacy `tier-1` row, is not `KEEP`.
- Legacy findings are `LEGACY-UNVERIFIED` until that original is opened again. Do not auto-promote them.
- `CONTESTED` keeps both sides. Do not average them. Do not drop one side because it disagrees with the other.
- `DROP` when the claim has no opened support. That includes a private compilation, a reputation ranking, a reprint that names no edition, and a citation that was not opened.
- `SUPERSEDED` leaves the earlier claim in place and points to the later claim. Do not delete history.

Do not invent a number, a date, a quotation, or a metric. If the page was not opened, the claim is not `KEEP`.

The legacy `kept`, `contested`, and `dropped` values stay visible as provenance. They are not wiki verdicts.

## Wiki shape

`wiki/index.md` lists four sections, in this order. Entries inside each section are alphabetical by slug:

1. Sources
2. Concepts
3. Entities
4. Syntheses

When a page is added or renamed, update the index in the same change.

`wiki/log.md` is append-only. Add one line. Do not rewrite earlier lines. The line form is:

```text
YYYY-MM-DD HH:MM | [INGEST|QUERY|LINT] | target | summary
```

The timestamp is UTC. `target` is the file or page slug the action concerned. `summary` does not contain `|`.

## Experiments

No experiment runs until `program.md` records approval of objective, metric, dataset, harness, time, and memory. Until then `prepare.py` and `train.py` exit 2. A missing file in `raw/` is reported and left missing.

## Git

Do not rewrite shared history, force-push, or reset destructively. Do not push `main` and do not merge. Research commits stay on the working branch.
