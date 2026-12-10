# External APIs and provider feeds

**Inbound** (data coming into Williams Compass):
- Supported formats: HSDS 3.0 (API pages or datapackages), Socrata, ArcGIS FeatureServer/MapServer and ArcGIS Hub, CSV/JSON files. Adapters live in the platform's Data Exchange.
- A feed is used only when its **licence permits reuse**, as stated in the publisher's own terms with the date they were read. Public access is not a licence.
- Feed data always enters as candidates in the review queue. A person checks it before anything is published.
- **The Data Exchange module is not active.** It stays off until SSRF, private-network, redirect, size, timeout, rate and content-type limits and source permissions are built and tested under an isolated, least-privileged account.

**Provider feeds.** A provider can offer a machine-readable feed of their own services (HSDS JSON or a CSV in this repository's schema). Open an issue with the "Provider feed" label giving the feed URL, its licence and a contact. We confirm by phone or email from the provider's published contact details before we use it.

**Outbound** (this dataset): static files in this repository and the read-only API described in `api/openapi.yaml`.
