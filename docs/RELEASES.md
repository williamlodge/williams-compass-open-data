# Releases

**Versioning.** Semantic: `MAJOR.MINOR.PATCH`. MAJOR means a schema change that breaks readers. MINOR means new fields or new geography. PATCH means data-only updates. Each release has `releases/<version>/manifest.json` (counts, exclusions, the SHA-256 and size of every file, the approver) and `releases/<version>/changelog.jsonl`.

**Change log (machine-readable).** Each line is one change against the previous release, in one of three forms:
- `{"version", "change": "added", "id", "name"}`
- `{"version", "change": "removed", "id", "name"}` (a listing was withdrawn or closed)
- `{"version", "change": "updated", "id", "fields": [...], "previous": {...}, "current": {...}}`

**Geographic exports** (each as JSONL and CSV; the whole-state file also as JSON and GeoJSON):
- `data/<ST>/<ST>.jsonl|csv|json|geojson`: the whole state
- `data/<ST>/county/<county-slug>.*`
- `data/<ST>/municipality/<city-slug>.*`
- `data/<ST>/area-wide.*`: services with no single place (statewide, online, phone lines, confidential places)

**Public places** (`data/<ST>/places/<st>-places.geojson|csv|json`) are rebuilt by `scripts/export-places.mjs` from openly licensed official datasets only; `data/places-manifest.json` lists the datasets, licences, counts and checksums. A places update is a PATCH release.

## Release gate (human review before publication)
1. Only listings that a person has published in Williams Compass are exported. Pending, held and intake records never are.
2. The maintainer builds a **candidate** with `scripts/export.mjs --out <dir outside the repo>`. They read the manifest, the exclusions and the change log, then spot-check records.
3. `scripts/validate.mjs` must pass on the candidate.
4. The release is built with `--release X.Y.Z --approved-by "<name>"`. The script refuses to run unless `releases/LICENCE_DECISION.json` records the owner's data-licence decision.
5. The release goes through a pull request with CI green (label `release`; only labelled pull requests may change `data/` or `releases/`).
6. A maintainer pushes the tag `vX.Y.Z`. The **release workflow** (`.github/workflows/release.yml`) runs the tests and the validator again, packs `data/` into `williams-compass-open-data-vX.Y.Z.zip` plus the individual state and places files, writes `SHA256SUMS.txt`, and publishes the GitHub release. If validation fails, nothing is published.

**Rollback:** revert the release commit and delete the tag. The previous release stays available under its own tag.
