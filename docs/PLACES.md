# Public places

`data/<ST>/places/` holds public places (parks, playgrounds, pools, splash pads, dog parks) that Williams Compass shows on its map, republished from official open-government datasets. Schema: [`schema/place.schema.json`](../schema/place.schema.json) (v1.1.0).

| Field | Notes |
|---|---|
| `id` | `wc-place-<dataset>-<key>`; the key is the publisher's own id, so it stays stable while the publisher keeps it |
| `kind` | `park`, `playground`, `pool`, `splash_pad`, `dog_park` (more kinds are defined for future datasets) |
| `name`, `address`, `city`, `county`, `county_fips`, `state` | As published; county and FIPS from the dataset's coverage |
| `lat`, `lng` | WGS 84. For park polygons, the representative point the map uses |
| `details` | Selected attributes as published (for example park type, owner, amenities). Empty values are omitted |
| `source` | `dataset_id`, `name`, `provider`, `url`, `licence`, `licence_url`, `attribution`, `terms_note`, `fetched_at` |
| `verification` | `official_open_data` unless a person has checked the place. See [`VERIFICATION.md`](VERIFICATION.md) |

Files: `co-places.geojson` (FeatureCollection, Point geometry), `co-places.csv` (`details` is a JSON string column), `co-places.json`.

## Which datasets are included

Only datasets whose licence allows redistribution: currently City of Boulder parks and playgrounds (CC0 1.0) and City and County of Denver dog parks, playgrounds, pools and splash pads (CC BY 3.0). The list is `ALLOWED` in `scripts/export-places.mjs`; the script also re-checks the licence text recorded for each dataset and skips any that is no longer open.

Adding a dataset is a licence decision: confirm the publisher's licence on the publisher's own catalog page, record it, and add it to `ALLOWED` in a reviewed pull request. "Use constraints" or terms of use without an open licence are not enough. Public accessibility alone is not a reuse licence.

Places describe where something is, not whether it is open today. Amenity flags in `details` (for example `restroom` or `shelter` in Boulder parks) say what the city recorded as built, not that it is open, unlocked or in season. Pools and splash pads are seasonal; check with the city.
