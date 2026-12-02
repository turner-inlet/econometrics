# Brevard Industrial Pipeline

A repeatable tracker of new industrial supply in Brevard County, Florida: every known project,
by city and stage, with every figure tied to its source. Built for Inlet to size the competition
for its own industrial land. Refresh quarterly.

## How it works

```
data/projects.mjs  (canonical records)  --+
data/sources.mjs   (every source)         |
data/specs.mjs     (clear height, docks)  +--( node scripts/build.mjs )-->  outputs/site/index.html   (the interactive artifact)
data/benchmarks.mjs, assumptions.mjs      |                                outputs/brevard-industrial-pipeline.xlsx
data/gaps.mjs, commentary.md              |                                outputs/projects.csv, buildings.csv
data/erp-leads.json (importer output)   --+                                outputs/summary.md, gaps.md
```

- **One canonical record per project.** Each figure (SF, acres, developer, stage, delivery, specs) is
  a list of claims, one per source, each with its as-of date. The build shows the preferred claim
  (public record > developer > CoStar / broker > press > listing; later beats earlier) and flags
  real disagreements. Nothing is silently dropped.
- **Parts, not just projects.** A project splits into buildings or phases, because phases sit at
  different stages. Totals by stage sum parts, so a phased park is counted once per building.
  Entitlement-only capacity (a master plan cap, a ground lease with no plan) is shown but never
  added to SF.
- **Deduplication.** Records merge when they share a parcel, a full address, or a name; the build
  flags look-alikes on the same street, and `distinctFrom` records a checked non-duplicate.
  Known cross-source matches are written in each project's notes (e.g. CoStar's five unnamed
  Grissom Pkwy buildings = Smith Development's Space Coast Business Park, 728,188 SF exactly).
- **Superseded claims.** When a newer record shows an older figure no longer applies (a redesign, a
  replaced plan), mark that claim `superseded: "<reason>"` instead of deleting it. It stays on the
  record, struck through, and never wins or counts as a conflict.
  Supersede only when the newer source is at least as primary (public record > developer >
  CoStar / broker > press > listing) or says the plan changed. Being newer is not enough on its own.
  Broker packages and listings are marketing snapshots and go stale: check their date (a PDF's
  creation date counts) against newer CoStar or public records.
- **Keeping conflicts real.** A conflict is two sources stating the same thing differently. So:
  tag names with a `role` (e.g. `"permit applicant"`, `"owner of record"`) and figures with a
  `measure` (e.g. `"capacity"`, `"one parcel"`) when they are not the same thing; claims with
  different tags are never compared. When a difference is understood (a CoStar double listing, a
  known CoStar error), add `reconciled: "<reason>"` to the outlier: it stays on the record and in
  the drawer as an explained difference, but is not an open conflict. Open conflicts are the to-do
  list: aim to resolve each one at the next refresh.
- **Confidence and recheck list.** Each project gets High / Medium / Low from the sources behind its
  SF and stage (a read public record or two sources with one read = High; one read source or two
  summaries = Medium; one search summary = Low). An undelivered project with no source newer than 12
  months is flagged "gone quiet". `outputs/summary.md` lists both as the recheck list for the next refresh.
- **Lags are tested.** The build measures stage-to-delivery months on delivered buildings and shows
  them next to the assumed lags. Record stage and start dates when logging a delivery so this fills in.
- **Estimates are labeled.** Default delivery lags live in
  `data/assumptions.mjs` and are Inlet's, not sourced. Anything derived from them says "est.".
- **Never hand-edit `outputs/`.** Edit `data/`, run the build.

## Stages

Proposed (rezoning / site plan / ERP filed) > Approved (site plan, ERP or development agreement)
> Permitted (building permit) > Under Construction > Delivered (last 36 months, for context).

## Commands

```bash
npm install
node scripts/build.mjs                 # validate + write outputs
node scripts/build.mjs --check         # validate only
node --test                      # tests
node scripts/import.mjs sjrwmd-gis --since 2022-01-01    # live SJRWMD ERP pull -> data/erp-leads.json
node scripts/import.mjs sjrwmd-export inputs/<file>.xlsx # ePermitting Regulatory Search export
node scripts/import.mjs costar-export inputs/<file>.xlsx # CoStar property list export
node scripts/import.mjs agendas --since 2025-06-01       # city and county agenda items (industrial land use)
```

Importers never edit `data/projects.mjs`. They write a review list to `staging/` (new leads,
matched projects) that gets folded into the canonical records by hand.

## Quarterly refresh

1. Drop new exports in `inputs/` (CoStar property list, SJRWMD ePermitting export, broker PDFs).
2. Run the importers; work through each `staging/*.md` review list: add new projects, add new
   claims to existing ones (keep the old claims), update stages.
3. Update `data/benchmarks.mjs` from the new CoStar / broker reports and `data/commentary.md`.
4. Work the recheck list at the end of `outputs/summary.md` (Low confidence and gone-quiet projects).
5. Set `AS_OF` in `scripts/build.mjs` (the chart's "now" and overdue flags follow it), build, test, commit, then republish the artifact from
   `outputs/site/index.html`.

## Sources and gaps

See `outputs/gaps.md` (generated from `data/gaps.mjs`) for what each source returned and the
records requests to make. CoStar and LBR content is licensed to Inlet: internal use only.

## Rules

No em-dashes anywhere. Public data only; business names only, never individuals. Never invent a
figure: leave it blank and let the build flag it.
