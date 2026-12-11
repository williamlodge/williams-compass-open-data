// Shared helpers: a small JSON Schema (2020-12 subset) validator, CSV <-> record conversion, and safety checks.
// No dependencies, so the validator runs anywhere (CI, a contributor's laptop) with plain Node 20+.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { US_STATES } from "./geo.mjs";
const US_STATE_CODES = new Set(Object.keys(US_STATES));
const load = f => JSON.parse(readFileSync(fileURLToPath(new URL(`../schema/${f}`, import.meta.url)), "utf8"));
export const SCHEMA = load("resource.schema.json");
export const PLACE_SCHEMA = load("place.schema.json");
export const SCHEMA_VERSION = SCHEMA.properties.schema_version.const; // resources
export const PLACE_SCHEMA_VERSION = PLACE_SCHEMA.properties.schema_version.const; // places: versioned separately

const typeOf = v => v === null ? "null" : Array.isArray(v) ? "array" : Number.isInteger(v) ? "integer" : typeof v;
const fits = (v, t) => t === "number" ? typeof v === "number" : t === "integer" ? Number.isInteger(v) : typeOf(v) === t;
export function check(v, s, path = "$", errs = []) {
  if (s.const !== undefined && v !== s.const) errs.push(`${path}: must be ${JSON.stringify(s.const)}`);
  if (s.enum && !s.enum.includes(v)) errs.push(`${path}: ${JSON.stringify(v)} is not one of ${s.enum.filter(x => x !== null).join(", ")}`);
  if (s.type) { const ts = [].concat(s.type); if (!ts.some(t => fits(v, t))) { errs.push(`${path}: expected ${ts.join(" or ")}, got ${typeOf(v)}`); return errs; } }
  if (v === null) return errs;
  if (typeof v === "string") {
    if (s.minLength && v.length < s.minLength) errs.push(`${path}: too short`);
    if (s.maxLength && v.length > s.maxLength) errs.push(`${path}: too long`);
    if (s.pattern && !new RegExp(s.pattern).test(v)) errs.push(`${path}: does not match ${s.pattern}`);
    if (s.format === "uri" && !/^https?:\/\/[^\s]+$/.test(v)) errs.push(`${path}: not an http(s) URL`);
    if (s.format === "date" && !/^\d{4}-\d{2}-\d{2}$/.test(v)) errs.push(`${path}: not a YYYY-MM-DD date`);
    if (s.format === "date-time" && isNaN(Date.parse(v))) errs.push(`${path}: not a date-time`);
  }
  if (typeof v === "number") {
    if (s.minimum !== undefined && v < s.minimum) errs.push(`${path}: below ${s.minimum}`);
    if (s.maximum !== undefined && v > s.maximum) errs.push(`${path}: above ${s.maximum}`);
  }
  if (Array.isArray(v)) {
    if (s.minItems && v.length < s.minItems) errs.push(`${path}: needs at least ${s.minItems} item(s)`);
    if (s.items) v.forEach((x, i) => check(x, s.items, `${path}[${i}]`, errs));
  }
  if (typeOf(v) === "object") {
    for (const k of s.required || []) if (!(k in v)) errs.push(`${path}.${k}: required`);
    for (const [k, x] of Object.entries(v)) {
      if (s.properties?.[k]) check(x, s.properties[k], `${path}.${k}`, errs);
      else if (s.additionalProperties === false) errs.push(`${path}.${k}: unknown field`);
    }
  }
  return errs;
}

// Rules a schema cannot express. These protect people, not just formats.
// Restricted directories: public, but their terms do not allow reuse. Kept in step with scripts/export.mjs.
export const RESTRICTED_SOURCES = /211colorado|211\.org|foodbankrockies|findhelp\.org|auntbertha|yelp\.com|homelessshelterdirectory|shelterlistings/i;
export function safety(r) {
  const e = [];
  if (r.location_withheld && r.location && (r.location.address || r.location.lat != null || r.location.lng != null)) e.push("confidential location must not carry an address or coordinates");
  if (RESTRICTED_SOURCES.test(r.source?.url || "")) e.push("source is a restricted directory; not allowed in open data");
  if (/\b(password|api[_-]?key|secret|token)\b\s*[:=]/i.test(JSON.stringify(r))) e.push("looks like it contains a credential");
  // We never claim a listing is "verified"; provider wording such as "income is verified" is fine.
  if (/\b(verified (listing|resource|by williams)|williams compass verified)\b/i.test(JSON.stringify(r))) e.push('do not claim a listing is "verified"');
  return [...e, ...privacy(r), ...provenance(r), ...verification(r)];
}

// Verification: the status must match the dates behind it. Research is not verification. See docs/VERIFICATION.md.
export function verification(r) {
  const e = [], v = r.verification;
  if (!v) return e;
  if (v.status === "person_checked" && !v.person_checked_on) e.push("verification: person_checked needs person_checked_on");
  if (v.status === "provider_confirmed" && !v.provider_confirmed_on) e.push("verification: provider_confirmed needs provider_confirmed_on");
  if (v.status === "automated_check" && !v.automated_checked_at) e.push("verification: automated_check needs automated_checked_at");
  if (v.status !== "person_checked" && v.person_checked_on && (!v.provider_confirmed_on || v.person_checked_on > v.provider_confirmed_on)) e.push("verification: a person check is recorded, so status must be person_checked");
  if ((v.person_checked_on || null) !== (r.last_checked || null)) e.push("verification: last_checked must equal verification.person_checked_on");
  return e;
}

// Rules for public places (schema/place.schema.json): only openly licensed official datasets.
export const OPEN_LICENCE = /\b(CC0|CC BY \d|Public Domain|ODC-By|PDDL|Open Government Licence)\b/i;
export function placeSafety(p) {
  const e = [], s = p.source || {};
  if (!OPEN_LICENCE.test(s.licence || "")) e.push("place: source.licence must be an open licence that allows redistribution");
  if (/\bCC BY\b|ODC-By/i.test(s.licence || "") && !s.attribution) e.push("place: attribution licence needs source.attribution");
  if (!US_STATE_CODES.has(p.state)) e.push(`place: unknown US state code ${p.state}`);
  if (p.county_fips && US_STATES[p.state] && !p.county_fips.startsWith(US_STATES[p.state].fips)) e.push(`place: county_fips ${p.county_fips} is not in ${p.state}`);
  if (p.verification?.status === "person_checked" && !p.verification.person_checked_on) e.push("verification: person_checked needs person_checked_on");
  if (p.verification?.status === "official_open_data" && p.verification.person_checked_on) e.push("verification: a person check is recorded, so status must be person_checked");
  return [...e, ...privacy(p)];
}
export const isPlace = r => typeof r?.id === "string" && r.id.startsWith("wc-place-");
export const validateRecord = r => isPlace(r) ? [...check(r, PLACE_SCHEMA), ...placeSafety(r)] : [...check(r, SCHEMA), ...safety(r)];

// GeoJSON: a FeatureCollection whose feature properties are records; geometry must match the record's coordinates.
export function fromFeature(f) {
  const r = { ...(f.properties || {}) }; const errs = [];
  if (f.type !== "Feature") errs.push("geojson: not a Feature");
  const c = f.geometry?.type === "Point" ? f.geometry.coordinates : null;
  const lat = isPlace(r) ? r.lat : r.location?.lat, lng = isPlace(r) ? r.lng : r.location?.lng;
  if (f.geometry === null) { if (lat != null) errs.push("geojson: null geometry but the record has coordinates"); }
  else if (!c || c[0] !== lng || c[1] !== lat) errs.push("geojson: geometry must be a Point at [lng, lat] of the record");
  return [r, errs];
}
export const toFeature = r => {
  const lat = isPlace(r) ? r.lat : r.location?.lat, lng = isPlace(r) ? r.lng : r.location?.lng;
  return { type: "Feature", id: r.id, geometry: lat != null && lng != null ? { type: "Point", coordinates: [lng, lat] } : null, properties: r };
};

// Privacy: open data describes services, never people. See PRIVACY.md.
export function privacy(r) {
  const e = []; const text = JSON.stringify(r);
  if (/\b\d{3}-\d{2}-\d{4}\b/.test(text)) e.push("privacy: looks like a Social Security number");
  if (/\b\d+\s*(open\s*)?(beds?|cots?|spots?|spaces?)\s*(available|open|left)\b/i.test(text)) e.push("privacy/safety: live capacity counts are not published (they change hourly)");
  if (/\b(client|resident|guest|patient)s?\s+(name|dob|date of birth)\b/i.test(text)) e.push("privacy: looks like it describes a person, not a service");
  // Email addresses: only generic organisational mailboxes (info@, intake@ ...) on an organisation's own domain belong in a record.
  for (const m of text.matchAll(/[A-Za-z0-9._%+-]+@(gmail|yahoo|hotmail|outlook|aol|icloud|proton(mail)?)\.(com|me)/gi)) e.push(`privacy: personal email address (${m[0].replace(/^[^@]+/, "…")}) must not be published`);
  return e;
}

// Provenance: every record says where its facts came from and when a person last checked. See PROVENANCE.md.
export function provenance(r, today = new Date()) {
  const e = []; const s = r.source || {};
  if (!US_STATE_CODES.has(r.state)) e.push(`provenance: unknown US state code ${r.state}`);
  if (r.id && r.state && !r.id.startsWith(`wc-${String(r.state).toLowerCase()}-`)) e.push("provenance: id must start with wc-<state>-");
  const fips = r.location?.county_fips;
  if (fips && US_STATES[r.state] && !fips.startsWith(US_STATES[r.state].fips)) e.push(`provenance: county_fips ${fips} is not in ${r.state} (state FIPS ${US_STATES[r.state].fips})`);
  if (s.type !== "provider_correction" && !s.url) e.push("provenance: source.url is required (only provider corrections may omit it)");
  if (s.type === "open_government_data" && !s.licence) e.push("provenance: open government data needs source.licence (the dataset's licence)");
  if (s.licence && !s.attribution) e.push("provenance: a licensed source needs source.attribution");
  if (/\b(SA|ShareAlike|ODbL)\b/.test(s.licence || "")) e.push("provenance: share-alike sources stay out of the main dataset until the licence decision allows them");
  const future = d => d && new Date(d) > new Date(today.getTime() + 86400000);
  if (future(r.last_checked)) e.push("provenance: last_checked is in the future");
  if (future(s.fetched_at)) e.push("provenance: source.fetched_at is in the future");
  return e;
}

export const CSV_COLUMNS = ["id", "schema_version", "name", "organization_name", "organization_website", "categories", "service_types", "phone", "phone_display", "url",
  "address", "city", "zip", "county", "county_fips", "lat", "lng", "location_withheld", "state", "coverage_level", "coverage_areas", "coverage_note", "delivery_methods",
  "schedule_text", "eligibility", "cost", "languages", "status", "last_checked", "verification_status", "provider_confirmed_on", "automated_checked_at", "automated_result", "source_url", "source_type", "source_licence", "source_attribution", "source_fetched_at", "updated_at"];
const LIST = new Set(["categories", "service_types", "coverage_areas", "delivery_methods", "languages"]);
export function toRow(r) {
  const L = r.location || {}, C = r.coverage || {}, S = r.source || {};
  const flat = { ...r, organization_name: r.organization?.name, organization_website: r.organization?.website, address: L.address, city: L.city, zip: L.zip, county: L.county,
    county_fips: L.county_fips, lat: L.lat, lng: L.lng, coverage_level: C.level, coverage_areas: C.areas, coverage_note: C.note,
    verification_status: r.verification?.status, provider_confirmed_on: r.verification?.provider_confirmed_on,
    automated_checked_at: r.verification?.automated_checked_at, automated_result: r.verification?.automated_result, source_url: S.url, source_type: S.type, source_licence: S.licence, source_attribution: S.attribution, source_fetched_at: S.fetched_at };
  return CSV_COLUMNS.map(k => { let v = flat[k]; if (LIST.has(k)) v = (v || []).join(";"); return v === null || v === undefined ? "" : String(v); });
}
export function fromRow(h, cells) {
  const g = k => { const v = cells[h.indexOf(k)]; return v === undefined || v === "" ? null : v; };
  const list = k => (g(k) || "").split(";").filter(Boolean);
  const num = k => g(k) === null ? null : Number(g(k));
  const hasLoc = ["address", "city", "zip", "county", "lat", "lng"].some(k => g(k) !== null);
  const r = { id: g("id"), schema_version: g("schema_version"), name: g("name"), organization: { name: g("organization_name"), website: g("organization_website") },
    categories: list("categories"), service_types: list("service_types"), phone: g("phone"), phone_display: g("phone_display"), url: g("url"),
    location: hasLoc ? { address: g("address"), city: g("city"), zip: g("zip"), county: g("county"), county_fips: g("county_fips"), lat: num("lat"), lng: num("lng") } : null,
    location_withheld: g("location_withheld") === "true", state: g("state"),
    coverage: g("coverage_level") || g("coverage_areas") ? { level: g("coverage_level"), areas: list("coverage_areas"), note: g("coverage_note") } : null,
    delivery_methods: list("delivery_methods"), schedule_text: g("schedule_text"), eligibility: g("eligibility"), cost: g("cost"), languages: list("languages"),
    status: g("status"), last_checked: g("last_checked"),
    verification: g("verification_status") ? { status: g("verification_status"), person_checked_on: g("last_checked"), provider_confirmed_on: g("provider_confirmed_on"),
      automated_checked_at: g("automated_checked_at"), automated_result: g("automated_result") } : undefined,
    source: { url: g("source_url"), type: g("source_type"), licence: g("source_licence"), attribution: g("source_attribution"), fetched_at: g("source_fetched_at") }, updated_at: g("updated_at") };
  if (!r.verification) delete r.verification;
  return r;
}

// Places as CSV.
export const PLACE_COLUMNS = ["id", "schema_version", "kind", "name", "address", "city", "county", "county_fips", "state", "lat", "lng", "details",
  "source_dataset_id", "source_name", "source_provider", "source_url", "source_licence", "source_licence_url", "source_attribution", "source_terms_note", "source_fetched_at",
  "verification_status", "person_checked_on"];
export function placeToRow(p) {
  const S = p.source || {};
  const flat = { ...p, details: p.details ? JSON.stringify(p.details) : "", source_dataset_id: S.dataset_id, source_name: S.name, source_provider: S.provider, source_url: S.url,
    source_licence: S.licence, source_licence_url: S.licence_url, source_attribution: S.attribution, source_terms_note: S.terms_note, source_fetched_at: S.fetched_at,
    verification_status: p.verification?.status, person_checked_on: p.verification?.person_checked_on };
  return PLACE_COLUMNS.map(k => flat[k] === null || flat[k] === undefined ? "" : String(flat[k]));
}
export function placeFromRow(h, cells) {
  const g = k => { const v = cells[h.indexOf(k)]; return v === undefined || v === "" ? null : v; };
  const r = { id: g("id"), schema_version: g("schema_version"), kind: g("kind"), name: g("name"), address: g("address"), city: g("city"), county: g("county"),
    county_fips: g("county_fips"), state: g("state"), lat: g("lat") === null ? null : Number(g("lat")), lng: g("lng") === null ? null : Number(g("lng")),
    source: { dataset_id: g("source_dataset_id"), name: g("source_name"), provider: g("source_provider"), url: g("source_url"), licence: g("source_licence"),
      licence_url: g("source_licence_url"), attribution: g("source_attribution"), terms_note: g("source_terms_note"), fetched_at: g("source_fetched_at") },
    verification: { status: g("verification_status"), person_checked_on: g("person_checked_on") } };
  if (g("details")) r.details = JSON.parse(g("details"));
  return r;
}
export const csvLine = cells => cells.map(c => /[",\n\r]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c).join(",");
export function parseCsv(text) {
  const rows = []; let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') q = false; else cell += ch; }
    else if (ch === '"') q = true; else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") { if (ch === "\r" && text[i + 1] === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; }
    else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter(r => r.length > 1 || r[0]);
}
