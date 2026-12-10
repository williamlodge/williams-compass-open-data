#!/usr/bin/env node
// Build a release (or a release candidate) of approved, published listings. Maintainers only.
//
//   DATABASE_URL=<read-only DSN> node scripts/export.mjs --out /path/candidate [--previous data/CO/CO.jsonl]
//   DATABASE_URL=<read-only DSN> node scripts/export.mjs --release 1.0.0 --approved-by "Name" [--previous ...]
//
// Without --release it writes a CANDIDATE to --out (outside this repository) for a person to inspect.
// --release writes into data/ and releases/, and is refused unless releases/LICENCE_DECISION.json exists
// (the owner's data-licence decision) and a named approver is given. The script only ever SELECTs.
//
// What is excluded, always: anything not status 'published'; addresses and coordinates of confidential locations;
// records whose source is a restricted directory; descriptions, evidence quotes, internal flags, confidence,
// reviewer identities and every intake / exchange / correction table.
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { SCHEMA, SCHEMA_VERSION, check, safety, toRow, csvLine, CSV_COLUMNS, toFeature } from "./lib.mjs";
import { CO_COUNTY_FIPS, slug } from "./geo.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const argv = process.argv.slice(2), arg = (n, d) => { const i = argv.indexOf(n); return i < 0 ? d : argv[i + 1]; };
const RELEASE = arg("--release"), APPROVER = arg("--approved-by"), PREV = arg("--previous");
// Read the previous release now: a --release run overwrites data/, which is usually where --previous points.
const PREV_TEXT = PREV && existsSync(PREV) ? readFileSync(PREV, "utf8") : null;
const OUT = RELEASE ? ROOT : arg("--out");
if (!OUT) { console.error("give --out <dir> for a candidate, or --release <x.y.z> --approved-by <name>"); process.exit(2); }
if (RELEASE) {
  if (!/^\d+\.\d+\.\d+$/.test(RELEASE)) throw new Error("--release must be semantic, e.g. 1.0.0");
  if (!APPROVER) throw new Error("--approved-by is required for a release (human review before publication)");
  if (!existsSync(join(ROOT, "releases", "LICENCE_DECISION.json"))) throw new Error("no data-licence decision recorded (releases/LICENCE_DECISION.json); refusing to release");
}
import { RESTRICTED_SOURCES as RESTRICTED } from "./lib.mjs";
const e164 = p => { const d = String(p || "").replace(/\D/g, "").replace(/^1(?=\d{10}$)/, ""); return d.length === 10 ? "+1" + d : null; };
const url = u => /^https?:\/\/\S+$/.test(u || "") ? u : null;
const day = d => d ? new Date(d).toISOString().slice(0, 10) : null;
// Human and automated checks, kept apart (same meanings as the API's verificationState). Automated re-reads never count as a person check.
function verificationOf(r) {
  const person = day(r.last_person_check_at), provider = r.verification_state === "provider_confirmed" ? (person || day(r.last_checked_at)) : null;
  const auto = r.last_method === "automated_recheck" && r.last_checked_at ? new Date(r.last_checked_at).toISOString() : null;
  const result = !auto ? null : r.last_result === "confirmed" ? "confirmed" : r.last_result === "changed" ? "changed" : "unreachable";
  const status = provider ? "provider_confirmed" : person ? "person_checked" : auto ? "automated_check" : "source_only";
  return { status, person_checked_on: person, provider_confirmed_on: provider, automated_checked_at: auto, automated_result: result };
}
const zip = z => /^\d{5}/.test(z || "") ? String(z).slice(0, 5) : null;

const { default: pg } = await import("pg");
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
await pool.query("SET default_transaction_read_only = on");
const { rows } = await pool.query(`
  SELECT s.id, s.name, s.phone, s.phone_display, s.url, s.schedule_text, s.eligibility, s.cost, s.languages, s.service_types,
         s.delivery_methods, s.coverage_level, s.coverage_areas, s.coverage_note, s.updated_at,
         o.id AS org_id, o.name AS org_name, o.website AS org_website,
         (SELECT array_agg(category_slug ORDER BY position) FROM service_categories WHERE service_id = s.id) AS categories,
         l.address_line1, l.city, l.zip, l.county, l.state, l.lat, l.lng, l.geocode_source, coalesce(l.confidential_location, false) AS confidential,
         p.primary_url, p.source_type, p.fetched_at, vs.last_person_check_at, vs.last_checked_at, vs.last_method, vs.last_result, vs.verification_state
    FROM services s
    JOIN organizations o ON o.id = s.organization_id
    LEFT JOIN service_locations l ON l.service_id = s.id
    LEFT JOIN service_provenance p ON p.service_id = s.id
    LEFT JOIN service_verification_state vs ON vs.service_id = s.id
   WHERE s.status = 'published'
   ORDER BY s.id`);
// Who it serves (platform migration 0018): public views only. Before 0018 these fields are simply left out.
const popBy = new Map(), reqBy = new Map();
if ((await pool.query("SELECT to_regclass('public.public_service_populations') t")).rows[0].t) {
  for (const p of (await pool.query(`SELECT service_id, population_slug, relationship, age_min, age_max, verification_status, verified_at
      FROM public_service_populations WHERE verification_status IN ('awaiting_verification','verified','disputed') ORDER BY service_id, population_slug`)).rows)
    (popBy.get(p.service_id) || popBy.set(p.service_id, []).get(p.service_id)).push({ id: p.population_slug, relationship: p.relationship,
      age_min: p.age_min ?? null, age_max: p.age_max ?? null, verification: p.verification_status, verified_on: day(p.verified_at) });
  for (const q of (await pool.query(`SELECT service_id, kind, text_en, text_es, age_min, age_max, verification_status
      FROM public_service_eligibility_requirements WHERE verification_status IN ('awaiting_verification','verified','disputed') ORDER BY service_id, kind`)).rows)
    (reqBy.get(q.service_id) || reqBy.set(q.service_id, []).get(q.service_id)).push({ kind: q.kind, text: q.text_en, text_es: q.text_es || null,
      age_min: q.age_min ?? null, age_max: q.age_max ?? null, verification: q.verification_status });
}
await pool.end();

const recs = [], dropped = {};
const drop = k => dropped[k] = (dropped[k] || 0) + 1;
for (const r of rows) {
  if (RESTRICTED.test(r.primary_url || "") || RESTRICTED.test(r.url || "")) { drop("restricted_source"); continue; }
  if (!r.categories?.length) { drop("no_category"); continue; }
  const st = (r.state || "CO").toUpperCase();
  const rawCounty = r.county ? String(r.county).replace(/\s+county$/i, "").trim() : null;
  // Only real counties: "Statewide" and other area words belong in coverage, not location.county.
  const county = rawCounty && (st !== "CO" || CO_COUNTY_FIPS[rawCounty]) ? rawCounty : null;
  const rec = {
    id: `wc-${st.toLowerCase()}-${r.id}`, schema_version: SCHEMA_VERSION, name: r.name,
    organization: { id: `wc-org-${r.org_id}`, name: r.org_name, website: url(r.org_website) },
    categories: r.categories, service_types: r.service_types || [], phone: e164(r.phone), phone_display: r.phone_display || null, url: url(r.url),
    location: r.confidential ? null : (r.address_line1 || r.city || r.lat != null) ? {
      address: r.address_line1 || null, city: r.city || null, zip: zip(r.zip), county,
      county_fips: st === "CO" && county && CO_COUNTY_FIPS[county] ? "08" + CO_COUNTY_FIPS[county] : null,
      lat: r.lat == null ? null : Math.round(Number(r.lat) * 1e6) / 1e6, lng: r.lng == null ? null : Math.round(Number(r.lng) * 1e6) / 1e6, geocode_source: r.geocode_source || null } : null,
    location_withheld: !!r.confidential, state: st,
    coverage: r.coverage_level || r.coverage_areas?.length ? { level: r.coverage_level || null, areas: r.coverage_areas || [], note: r.coverage_note || null } : null,
    delivery_methods: (r.delivery_methods || []).filter(d => ["in_person", "online", "phone", "mobile", "home_delivery", "remote_consultation"].includes(d)),
    schedule_text: r.schedule_text || null, eligibility: r.eligibility || null, cost: r.cost || null,
    languages: Array.isArray(r.languages) ? r.languages.map(String) : [], status: "active",
    last_checked: day(r.last_person_check_at),
    verification: verificationOf(r),
    source: { url: url(r.primary_url), type: r.source_type === "gov_site" ? "government_website" : "provider_website", licence: null,
      attribution: null, fetched_at: r.fetched_at ? new Date(r.fetched_at).toISOString() : null },
    updated_at: new Date(r.updated_at).toISOString() };
  if (popBy.has(r.id)) rec.populations = popBy.get(r.id);
  if (reqBy.has(r.id)) rec.eligibility_requirements = reqBy.get(r.id);
  if (r.confidential) drop("location_withheld(kept, no address)");
  const errs = [...check(rec, SCHEMA), ...safety(rec)];
  if (errs.length) { drop("failed_validation"); console.error(rec.id, errs.slice(0, 3).join("; ")); continue; }
  recs.push(rec);
}

// Geographic exports: state, county, municipality. JSONL + CSV each; the state file also as JSON.
const files = [];
const put = (rel, body) => { const f = join(OUT, rel); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, body); files.push({ path: rel, sha256: createHash("sha256").update(body).digest("hex"), bytes: Buffer.byteLength(body) }); };
const both = (rel, list) => { put(rel + ".jsonl", list.map(r => JSON.stringify(r)).join("\n") + "\n"); put(rel + ".csv", [csvLine(CSV_COLUMNS), ...list.map(r => csvLine(toRow(r)))].join("\n") + "\n"); };
const byState = Object.groupBy(recs, r => r.state);
for (const [st, list] of Object.entries(byState)) {
  both(`data/${st}/${st}`, list); put(`data/${st}/${st}.json`, JSON.stringify(list, null, 1));
  put(`data/${st}/${st}.geojson`, JSON.stringify({ type: "FeatureCollection", name: `williams-compass-resources-${st}`, features: list.map(toFeature) }));
  for (const [c, l] of Object.entries(Object.groupBy(list.filter(r => r.location?.county), r => r.location.county))) both(`data/${st}/county/${slug(c)}`, l);
  for (const [m, l] of Object.entries(Object.groupBy(list.filter(r => r.location?.city), r => r.location.city))) both(`data/${st}/municipality/${slug(m)}`, l);
  both(`data/${st}/area-wide`, list.filter(r => !r.location));
}

// Machine-readable change log against the previous release.
const changes = [];
if (PREV_TEXT) {
  const old = new Map(PREV_TEXT.split("\n").filter(Boolean).map(l => { const r = JSON.parse(l); return [r.id, r]; }));
  const cur = new Map(recs.map(r => [r.id, r]));
  for (const [id, r] of cur) if (!old.has(id)) changes.push({ change: "added", id, name: r.name });
  for (const [id, r] of old) if (!cur.has(id)) changes.push({ change: "removed", id, name: r.name });
  for (const [id, r] of cur) if (old.has(id)) {
    const o = old.get(id); const fields = Object.keys(r).filter(k => k !== "updated_at" && JSON.stringify(r[k]) !== JSON.stringify(o[k]));
    if (fields.length) changes.push({ change: "updated", id, fields, previous: Object.fromEntries(fields.map(k => [k, o[k]])), current: Object.fromEntries(fields.map(k => [k, r[k]])) });
  }
}
const version = RELEASE || "candidate";
put(`releases/${version}/changelog.jsonl`, changes.map(c => JSON.stringify({ version, ...c })).join("\n") + (changes.length ? "\n" : ""));
const manifest = { dataset: "Williams Compass Open Data: community resource listings", version, schema_version: SCHEMA_VERSION, generated_at: new Date().toISOString(),
  approved_by: APPROVER || null, is_release: !!RELEASE, records: recs.length, excluded: dropped, previous: PREV || null,
  changes: changes.reduce((a, c) => (a[c.change] = (a[c.change] || 0) + 1, a), {}),
  verification: recs.reduce((a, r) => (a[r.verification.status] = (a[r.verification.status] || 0) + 1, a), {}), files };
put(`releases/${version}/manifest.json`, JSON.stringify(manifest, null, 1));
console.log(JSON.stringify({ version, out: OUT, records: recs.length, excluded: dropped, files: files.length, changes: manifest.changes }));
