# Data licence (decision pending)

No data has been released. Before the first release the project owner must choose the licence for the compiled dataset. The proposal is **CC BY 4.0** for the compilation, with each record keeping its own `source` attribution.

Rules that apply whatever licence is chosen:
- Each record names its source (`source.url`, `source.type`) and the date a person last checked it.
- Facts are taken from provider pages and government sources. Long descriptive text copied from provider pages is **not** included in releases.
- Records that come from third-party open datasets carry that dataset's licence in `source.licence` (for example CC BY 3.0 Denver Open Data, ODbL). Share-alike sources are kept out of the main dataset unless the chosen licence is compatible.
- Restricted directories (211, food bank locators, commercial directories) are never a source for released records.
