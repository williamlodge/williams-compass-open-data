# Williams Compass Open Data 1.1.0 (2026-12-10)

First data release.

## Included: Colorado public places (382)
Parks, playgrounds, pools, splash pads and dog parks in Boulder and Denver, from official open-government datasets, as GeoJSON, CSV and JSON (`data/CO/places/`).

| Dataset | Records | Licence |
|---|---|---|
| City of Boulder park sites | 79 | CC0 1.0 |
| City of Boulder playgrounds | 64 | CC0 1.0 |
| Denver playgrounds | 177 | CC BY 3.0 (attribution: City and County of Denver Open Data) |
| Denver swimming pools | 32 | CC BY 3.0 |
| Denver dog parks | 18 | CC BY 3.0 |
| Denver splash pads | 12 | CC BY 3.0 |

Every place has `verification.status: official_open_data`: the location comes from the city's own dataset and has not been checked in person. Opening hours and seasonal status are not part of the data.

## Not yet included: community resource listings
The 972 Colorado listings are built and pass validation but wait for the data-licence decision (`DATA_LICENSE.md`). Use the free public API meanwhile (`docs/API.md`).

## Schema 1.1.0
- Resource records gain a required `verification` object that keeps human and automated checks apart (`provider_confirmed`, `person_checked`, `automated_check`, `source_only`).
- New `schema/place.schema.json` for public places.
- The validator reads GeoJSON and checks that a record's county FIPS code belongs to its state.

Assets: a zip of `data/` with schemas and licences, the individual places files, both schemas, and `SHA256SUMS.txt`.
