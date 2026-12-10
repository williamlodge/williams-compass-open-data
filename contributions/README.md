# Contributions

Put suggested resources here, one folder per state: `contributions/<ST>/<your-name-or-org>-<date>.jsonl` (JSONL, JSON, CSV or GeoJSON in the [resource schema](../schema/resource.schema.json), version 1.1.0). Use ids like `wc-co-0`, `wc-co-1`; reviewers assign real ids.

Each record needs `verification: {"status": "source_only", "person_checked_on": null, "provider_confirmed_on": null, "automated_checked_at": null, "automated_result": null}` and `last_checked: null`. Only reviewers record checks.

Files here are suggestions, **not released data**. They are reviewed, checked with the provider or an official source, and only then included in a release. Validate before opening a pull request:

```sh
node scripts/validate.mjs contributions/CO/my-file.jsonl
```
