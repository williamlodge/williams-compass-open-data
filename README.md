# Williams Compass Open Resource Network

Open, machine-readable data about free and low-cost community services (food, shelter, health, benefits, transport and more), starting in Colorado and built to extend to every US state (the validator already accepts all 50 states, DC and Puerto Rico; only Colorado has data so far).

**Status: infrastructure only.** This repository holds the schemas, API specification, validation and release tooling. **No resource data has been released yet**: the first release waits for the data licence decision (see `DATA_LICENSE.md`).

## What gets published here
Only listings that a person on the Williams Compass team has checked and published. Never:
- unpublished submissions, intake candidates or anything still in review;
- confidential locations (for example domestic-violence shelters): their listing may appear, but never an address or coordinates;
- internal notes, reviewer names, confidence scores, credentials or operational data;
- records whose only source is a directory that restricts reuse (for example 211 or food bank directories). A page being public is not a licence to reuse it.

## Layout
| Path | What |
|---|---|
| `schema/resource.schema.json` | JSON Schema (2020-12) for one resource, used for JSON, JSONL and each CSV row |
| `docs/SCHEMA.md` | Field-by-field documentation, including CSV columns |
| `api/openapi.yaml` | Read-only public API specification (OpenAPI 3.1) |
| `docs/HSDS_COMPATIBILITY.md` | Mapping to Open Referral HSDS 3.0 |
| `docs/RELEASES.md` | Versioning, geographic exports, change logs and the release gate |
| `docs/FEEDS.md` | Authorized external APIs and machine-readable provider feeds |
| `CONTRIBUTING.md` | Community contributions and provider corrections |
| `PROVENANCE.md` | Where each fact must come from, licences and attribution, what "checked" means |
| `PRIVACY.md` | What is never published, confidential locations, contributor privacy, takedown |
| `scripts/validate.mjs` | Contribution and release validator (runs in CI on every pull request) |
| `scripts/export.mjs` | Builds a release candidate from the approved database (maintainers only) |
| `data/<STATE>/` | Released data by state, county and municipality (empty until the first release) |
| `releases/` | Release manifests and machine-readable change logs |

## Human review before publication
Pull requests never change released data directly. A contribution becomes a correction request, a person checks it against the provider or an official source, and only then does it reach a release. Releases are built from the reviewed database, signed off by a named maintainer, and versioned.
