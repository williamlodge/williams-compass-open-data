## What this changes
<!-- One or two sentences. -->

## Type
- [ ] Resource suggestions under `contributions/<ST>/`
- [ ] Code, validator or tests
- [ ] Documentation
- [ ] Schema (an issue was opened first: #)
- [ ] Release (maintainers only, labelled `release`)

## For data contributions
- State(s):
- Where the facts come from (provider or government pages):
- [ ] Every record has `source.url` pointing to the provider's own page or an official government source
- [ ] Nothing comes from a directory that restricts reuse (211, food bank locators, Yelp, commercial directories)
- [ ] No confidential addresses, client information or live bed counts
- [ ] `verification.status` is `source_only`; I did not mark anything as checked or verified
- [ ] Open government data includes its licence and attribution, and that licence allows redistribution

## Checks
- [ ] `node --test test/*.test.mjs` passes
- [ ] `node scripts/validate.mjs` passes (and on my file: `node scripts/validate.mjs contributions/...`)

I understand a reviewer checks every data change with the provider or an official source before it reaches a release.
