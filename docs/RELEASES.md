# Releases

**Versioning.** Semantic: `MAJOR.MINOR.PATCH`. MAJOR means a schema change that breaks readers. MINOR means new fields or new geography. PATCH means data-only updates. Each release has `releases/<version>/manifest.json` (counts, exclusions, the SHA-256 and size of every file, the approver) and `releases/<version>/changelog.jsonl`.

**Change log (machine-readable).** Each line is one change against the previous release, in one of three forms:
- `{"version", "change": "added", "id", "name"}`
- `{"version", "change": "removed", "id", "name"}` (a listing was withdrawn or closed)
- `{"version", "change": "updated", "id", "fields": [...], "previous": {...}, "current": {...}}`

**Geographic exports** (each as JSONL and CSV):
- `data/<ST>/<ST>.jsonl|csv|json`: the whole state
- `data/<ST>/county/<county-slug>.*`
- `data/<ST>/municipality/<city-slug>.*`
- `data/<ST>/area-wide.*`: services with no single place (statewide, online, phone lines, confidential places)

## Release gate (human review before publication)
1. Only listings that a person has published in Williams Compass are exported. Pending, held and intake records never are.
2. The maintainer builds a **candidate** with `scripts/export.mjs --out <dir outside the repo>`. They read the manifest, the exclusions and the change log, then spot-check records.
3. `scripts/validate.mjs` must pass on the candidate.
4. The release is built with `--release X.Y.Z --approved-by "<name>"`. The script refuses to run unless `releases/LICENCE_DECISION.json` records the owner's data-licence decision.
5. The release goes through a pull request with CI green, is tagged `vX.Y.Z`, and has a GitHub release with the manifest attached.

**Rollback:** revert the release commit and delete the tag. The previous release stays available under its own tag.
