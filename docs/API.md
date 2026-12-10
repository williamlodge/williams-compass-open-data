# Public API

A free, read-only JSON API for the community resources shown in Williams Community Compass. **No key, no account.** CORS is open (`Access-Control-Allow-Origin: *`).

- Base URL: `https://williamscompass.com/api/public/v1` (also `https://api.williamscompass.com/api/public/v1`)
- Format: JSON (UTF-8). Successful responses are cached for up to 5 minutes (`Cache-Control: public, max-age=300`).
- Fair use: 600 requests per minute per client. Over that you get `429` with `Retry-After`. For bulk use, download the files in this repository instead.
- Machine-readable spec: [`api/openapi.yaml`](../api/openapi.yaml) (OpenAPI 3.1).
- Coverage today: Colorado only.

## Endpoints

| Method and path | What it returns |
|---|---|
| `GET /resources` | Search listings. Paged: `{ data: [...], pagination: { page, pageSize, totalItems, totalPages } }` |
| `GET /resources/{id}` | One listing in full: schedule, contact, cost, eligibility, access facts, source and provenance |
| `GET /categories` | Category slugs with English and Spanish names and counts |
| `GET /stats` | Totals by verification state and category |
| `GET /transparency` | Coverage by county, freshness, contributions, known gaps and data sources (powers the [transparency page](https://williamscompass.com/about/data/)) |
| `GET /events` | Upcoming reviewed community events (`when`, `free`, `near`, `radiusKm`, `category`) |
| `GET /navigate/places` | Public places in a bounding box (`bbox`, `kind`) |
| `GET /navigate/sources` | The official datasets behind the map, with licence and freshness |
| `GET /healthz` | Service health |
| `POST /submissions` | Send a suggestion or correction to the human review queue (below) |

### `GET /resources` parameters

| Parameter | Example | Notes |
|---|---|---|
| `q` | `meal` | Text search, up to 200 characters |
| `category` | `food-meals` | Category slug from `/categories` |
| `city` / `county` | `Denver` / `Boulder` | Listings located there |
| `coversCounty` | `Mineral` | Services available in a county without being located there (statewide or listed areas) |
| `near` + `radiusKm` | `39.7392,-104.9903` + `10` | Distance search (`lat,lng`; default 25 km). Adds `distanceKm`. Confidential places are never included |
| `bbox` | `-105.1,39.6,-104.8,39.9` | `west,south,east,north` (at most 4 square degrees) |
| `type` | `meal,pantry` | `meal`, `pantry`, `snap_enrollment`, `benefits_assistance`, `emergency_shelter`, `transitional_housing`, `day_center`, `warming_center` |
| `delivery` | `remote` | `remote` (online, phone, home delivery, remote consultation) or a list of `in_person`, `online`, `phone`, `mobile`, `home_delivery`, `remote_consultation` |
| `verificationState` | `provider_confirmed` | One or more of `provider_confirmed`, `official_source_checked`, `automated_source_validation`, `imported_awaiting_review`, `stale_or_conflicting`, `temporarily_unavailable`, `permanently_closed` |
| `verifiedOnly` | `true` | Only listings a person has verified |
| `page`, `pageSize` | `1`, `30` | `pageSize` 1–100 (up to 300 with `bbox`) |

Each listing has `verificationState` and `verificationStatus`, plus `lastCheckedAt` (automated re-read) and `verifiedAt` (a person). Show these honestly: `imported_awaiting_review` means taken from the provider's or a government page and not yet checked by a person.

### `GET /navigate/places`
`bbox` is required (`west,south,east,north`, at most 1 square degree). `kind` is a comma list: `library`, `recreation_center`, `park`, `playground`, `pool`, `splash_pad`, `dog_park`, `landmark`, `park_restroom`, `trail`, … (default `library,recreation_center`). Each place names its source dataset. Park restrooms appear only where a person has confirmed that location is open.

### `POST /submissions`
Body (JSON, up to 8 KB): `kind` (`missing_resource`, `correction`, `confirm`, `wrong_hours`, `closure`, `accessibility_barrier`, `event`, `better_category`, `trail_condition`, `amenity_status`), `message` (required), optional `resourceRef` (`live-<id>`, `place-<id>`, `event-<id>`), `category`, `place`, `closureKind`, `contact`, `language` (`en`/`es`). Returns `202`. Nothing is published until a person reviews it; a contact is never published and is removed after review. Please do not automate bulk submissions.

## Examples

```sh
# Meals in Denver, 5 results
curl 'https://williamscompass.com/api/public/v1/resources?q=meal&city=Denver&pageSize=5'

# Food within 10 km of a point
curl 'https://williamscompass.com/api/public/v1/resources?category=food-meals&near=39.7392,-104.9903&radiusKm=10'

# Playgrounds and pools in central Boulder
curl 'https://williamscompass.com/api/public/v1/navigate/places?bbox=-105.30,39.98,-105.24,40.03&kind=playground,pool'
```

```js
const r = await fetch("https://williamscompass.com/api/public/v1/resources?category=housing-shelter&county=Boulder");
const { data, pagination } = await r.json();
```

## Rules for apps
- Keep "call before you go" near hours and addresses. A schedule is not a promise of capacity.
- Do not call a listing verified unless `verifiedAt` is set or `verificationState` is `provider_confirmed` or `official_source_checked`.
- Never try to locate places whose location is withheld.
- Credit the data (see [`ATTRIBUTION.md`](../ATTRIBUTION.md)) and send corrections back.

## Stability
`/api/public/v1` is versioned. Fields may be added; existing fields are not removed or renamed within v1. Breaking changes would come as `/v2` with notice in this repository.
