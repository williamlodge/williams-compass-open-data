# Williams Compass Open Data 1.3.1 (2026-12-11)

## Fixed: resource schema version is now 1.2.0
Release 1.3.0 added the optional `populations` and `eligibility_requirements` fields, but its records still said `"schema_version": "1.1.0"`. That was wrong: under this project's versioning, new fields are a minor schema change. In 1.3.1 every resource record says `"schema_version": "1.2.0"`, and `schema/resource.schema.json` requires it.

- **The data is otherwise identical to 1.3.0.** `releases/1.3.1/changelog.jsonl` has 972 `updated` entries, and every one changes only `schema_version`.
- **Readers:** 1.2.0 only adds optional fields. Code that read 1.1.0 records keeps working; check that it doesn't reject the new version string.
- **Contributions** must now say `"schema_version": "1.2.0"`. A 1.1.0 record becomes valid by changing only that value.
- **Places** have their own schema and stay `"schema_version": "1.1.0"`. The places export now takes its version from `schema/place.schema.json` instead of the resource schema.

## Unchanged
972 listings under CC BY 4.0: 727 with `populations` and 316 with `eligibility_requirements`, none verified by a person yet. An empty field means "not listed", never "open to everyone". The 22 confidential locations still have no address or coordinates. 382 public places.
