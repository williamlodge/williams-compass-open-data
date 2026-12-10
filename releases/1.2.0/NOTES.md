# Williams Compass Open Data 1.2.0 (2026-12-10)

## New: Colorado community resource listings (972), CC BY 4.0
Food, shelter, health care, benefits, transportation and other services in 61 of Colorado's 64 counties, released under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) by decision of the project owner (`releases/LICENCE_DECISION.json`), approved by William Lodge.

- Whole state: `data/CO/CO.geojson`, `CO.csv`, `CO.json`, `CO.jsonl`
- By county (`data/CO/county/`), city (`data/CO/municipality/`) and area-wide services (`data/CO/area-wide.*`), as JSONL and CSV
- Each record names its source page and its verification status: 961 `source_only` (from the provider's or a government page; not yet checked by a person) and 11 `automated_check`. **No listing has been checked by a person yet.** Always call before you travel.
- 22 confidential locations (for example domestic-violence services) are listed without any address or coordinates.
- Not included: descriptions copied from provider pages, internal notes, reviewer identities, unpublished records, and anything sourced only from directories that restrict reuse.

Credit: "Williams Compass Open Data (CC BY 4.0)" with a link to this repository. See `ATTRIBUTION.md`.

## Unchanged
382 Colorado public places (`data/CO/places/`) under their source licences (Boulder CC0 1.0, Denver CC BY 3.0). Schema 1.1.0.

`releases/1.2.0/manifest.json` lists every file with its SHA-256. This is the first listings release, so the change log is empty.
