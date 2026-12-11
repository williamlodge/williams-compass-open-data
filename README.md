# Williams Compass Open Data

Free, open, machine-readable data about community resources (food, shelter, health care, benefits, transportation and public places), from [Williams Community Compass](https://williamscompass.com/). Colorado data is published now. The structure, schemas and tools work for every US state, so organizations and developers anywhere can contribute.

- **Download data:** [`data/`](data/) or the files attached to each [release](https://github.com/williamlodge/williams-compass-open-data/releases)
- **Use the live API:** [`docs/API.md`](docs/API.md) (free, read-only, no key)
- **Contribute or correct a resource:** [`CONTRIBUTING.md`](CONTRIBUTING.md)
- **Website and people-focused guide:** <https://williamscompass.com/> · developer page: <https://williamscompass.com/developers/>

## What you can download today

| Dataset | Records | Formats | Licence | Status |
|---|---|---|---|---|
| Colorado public places: parks, playgrounds, pools, splash pads, dog parks (Boulder and Denver) | 382 | GeoJSON, CSV, JSON | Each record keeps its source licence: City of Boulder CC0 1.0; City and County of Denver CC BY 3.0 | **Published** in [`data/CO/places/`](data/CO/places/) |
| Colorado community resource listings (food, shelter, health, benefits …) | 972 | GeoJSON, CSV, JSON, JSONL for the state; JSONL and CSV by county, city and area-wide | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | **Published** in [`data/CO/`](data/CO/) (release 1.2.0) |

Only data whose licence allows redistribution is placed in this repository. Datasets that a publisher shares under "use constraints" without an open licence (for example Denver's library, recreation-center, park and trail layers) are shown on the Williams Compass map but are **not** redistributed here.

## Verification status, in plain words

Every record says how far it has been checked. Research from a public source is not verification.

| Status | Meaning |
|---|---|
| `provider_confirmed` | Confirmed with the provider (a person contacted them, or the provider submitted the details) |
| `person_checked` | A person re-read the official page, or visited, and confirmed it on the date given |
| `automated_check` | A program re-read the official source page on the date given. No person has checked it |
| `source_only` | Taken from the provider's or a government web page. Nobody has checked it since |
| `official_open_data` | (places) Location from the government's own dataset. Not checked in person |

In release 1.2.0 (2026-12-10): 961 listings `source_only`, 11 `automated_check`, 0 `person_checked`.

Release 1.3.0 (2026-12-10) adds **who each listing serves**: `populations` on 727 listings and `eligibility_requirements` on 316 (see [docs/POPULATIONS.md](docs/POPULATIONS.md)). None is verified by a person yet. The other 245 listings say nothing about who they serve, so the field is empty. Read an empty field as "not listed", never as "open to everyone". Release 1.3.1 corrects the resource `schema_version` to `1.2.0`; the data is otherwise unchanged. **Always call before you travel:** hours and space change.

## Repository layout

| Path | What |
|---|---|
| `data/<STATE>/` | Released data by state (two-letter code). `<ST>.geojson/.json/.jsonl/.csv`, `county/`, `municipality/`, `area-wide`, `places/` |
| `data/places-manifest.json` | Counts, datasets, licences and checksums for the places files |
| `schema/resource.schema.json` | JSON Schema (2020-12) for one resource listing (v1.2.0) |
| `schema/place.schema.json` | JSON Schema for one public place (v1.1.0) |
| `schema/populations.json` · `schema/population.schema.json` · `docs/POPULATIONS.md` | Who-it-serves taxonomy (stable ids, English and Spanish labels) and the optional `populations` / `eligibility_requirements` fields. Not listed never means open to everyone. |
| `docs/SCHEMA.md` · `docs/VERIFICATION.md` · `docs/PLACES.md` | Field documentation, verification rules, places and their licences |
| `docs/API.md` · `api/openapi.yaml` | The live public API (OpenAPI 3.1) |
| `docs/NATIONWIDE.md` | How data for any US state is organized and added |
| `docs/HSDS_COMPATIBILITY.md` | Mapping to Open Referral HSDS 3.0 |
| `docs/RELEASES.md` | Versioning, change logs, release gate and automated releases |
| `CONTRIBUTING.md` · `contributions/` | How organizations, community members and developers contribute |
| `DATA_LICENSE.md` · `ATTRIBUTION.md` · `PROVENANCE.md` · `PRIVACY.md` | Licences, how to credit, where facts come from, what is never published |
| `scripts/validate.mjs` | Validator for JSON, JSONL, CSV and GeoJSON (runs in CI on every pull request) |
| `scripts/export.mjs` · `scripts/export-places.mjs` | Maintainers: build releases from the reviewed database (read-only) |

## Validate a file

```sh
git clone https://github.com/williamlodge/williams-compass-open-data.git
cd williams-compass-open-data
node scripts/validate.mjs data                 # everything released
node scripts/validate.mjs my-resources.csv     # your own file (CSV, JSON, JSONL or GeoJSON)
```

Node.js 21 or newer. No install step is needed to validate.

## What is never published

Unreviewed submissions; addresses or coordinates of confidential locations (such as domestic-violence shelters); internal notes, reviewer names, confidence scores, credentials or operational data; live capacity counts; information about individual people; and records whose only source is a directory that restricts reuse (211, food bank locators, commercial directories). A page being public is not a licence to reuse it. See [`PRIVACY.md`](PRIVACY.md).

## Human review before publication

Pull requests never change released data directly. A contribution becomes a correction request; a person checks it against the provider or an official source; only then does it reach a release. Releases are built from the reviewed database, signed off by a named maintainer, versioned and validated automatically.

## Licences

Code, schemas and documentation: MIT ([`LICENSE`](LICENSE)). Data: see [`DATA_LICENSE.md`](DATA_LICENSE.md) and [`ATTRIBUTION.md`](ATTRIBUTION.md).

The production application, administrative tools, credentials and private records are kept in separate private repositories. Nothing in this repository can change live data.
