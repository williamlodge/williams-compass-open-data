#!/usr/bin/env node
// Export public places (parks, playgrounds, pools ...) that Williams Compass loads from official open-government datasets.
// Only datasets whose own licence allows redistribution are exported (ALLOWED below, re-checked against the licence text
// recorded in the database). Datasets published under "use constraints" without an open licence stay out.
//
//   DATABASE_URL=<read-only DSN> node scripts/export-places.mjs --out <dir>      (candidate)
//   DATABASE_URL=<read-only DSN> node scripts/export-places.mjs --out .          (writes data/<ST>/places/ in this repo)
// The script only SELECTs (read-only transaction).
import { mkdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, dirname } from "node:path";
import { PLACE_SCHEMA, check, placeSafety, OPEN_LICENCE, placeToRow, PLACE_COLUMNS, csvLine, toFeature, PLACE_SCHEMA_VERSION } from "./lib.mjs";

// Dataset -> state, county and the licence's canonical URL. Adding a dataset here is a licence decision: see docs/PLACES.md.
export const ALLOWED = {
  boulder_parks:       { state: "CO", county: "Boulder", fips: "08013", licence_url: "https://creativecommons.org/publicdomain/zero/1.0/" },
  boulder_playgrounds: { state: "CO", county: "Boulder", fips: "08013", licence_url: "https://creativecommons.org/publicdomain/zero/1.0/" },
  denver_dog_parks:    { state: "CO", county: "Denver",  fips: "08031", licence_url: "https://creativecommons.org/licenses/by/3.0/" },
  denver_playgrounds:  { state: "CO", county: "Denver",  fips: "08031", licence_url: "https://creativecommons.org/licenses/by/3.0/" },
  denver_pools:        { state: "CO", county: "Denver",  fips: "08031", licence_url: "https://creativecommons.org/licenses/by/3.0/" },
  denver_splash_pads:  { state: "CO", county: "Denver",  fips: "08031", licence_url: "https://creativecommons.org/licenses/by/3.0/" },
};
const argv = process.argv.slice(2), OUT = argv[argv.indexOf("--out") + 1];
if (!argv.includes("--out") || !OUT) { console.error("give --out <dir>"); process.exit(2); }

const { default: pg } = await import("pg");
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
await pool.query("SET default_transaction_read_only = on");
const ids = Object.keys(ALLOWED);
const { rows: srcs } = await pool.query(`SELECT id, name, provider, url, docs_url, license, attribution, data_as_of FROM data_sources WHERE id = ANY($1)`, [ids]);
const { rows } = await pool.query(`SELECT source_id, source_key, kind, name, address, attrs, fetched_at, ST_Y(geom::geometry) AS lat, ST_X(geom::geometry) AS lng
  FROM map_places WHERE source_id = ANY($1) AND geom IS NOT NULL ORDER BY source_id, source_key`, [ids]);
await pool.end();

const src = new Map();
for (const s of srcs) {
  // Re-check the licence text the importer recorded; refuse a dataset whose licence is no longer an open one.
  if (!OPEN_LICENCE.test(s.license || "")) { console.error(`${s.id}: licence "${s.license}" is not open; skipped`); continue; }
  src.set(s.id, s);
}
const round = n => Math.round(Number(n) * 1e6) / 1e6;
const clean = o => Object.fromEntries(Object.entries(o || {}).filter(([k, v]) => v !== null && v !== "" && k !== "city"));
const recs = [], dropped = {};
for (const r of rows) {
  const s = src.get(r.source_id), a = ALLOWED[r.source_id];
  if (!s) { dropped.licence = (dropped.licence || 0) + 1; continue; }
  const terms = (s.license.match(/use constraints[^.]*:\s*([^.]+)/i) || [])[1];
  const rec = {
    id: `wc-place-${r.source_id}-${String(r.source_key).replace(/[^A-Za-z0-9._-]/g, "_")}`, schema_version: PLACE_SCHEMA_VERSION, kind: r.kind, name: r.name,
    address: r.address || null, city: r.attrs?.city || (a.county === "Denver" ? "Denver" : null), county: a.county, county_fips: a.fips, state: a.state,
    lat: round(r.lat), lng: round(r.lng), details: clean(r.attrs),
    source: { dataset_id: r.source_id, name: s.name, provider: s.provider, url: s.docs_url || s.url, licence: s.license.split(/\.\s|\)\./)[0].replace(/\s*\(.*$/, "").trim() || s.license,
      licence_url: a.licence_url, attribution: s.attribution, terms_note: terms ? `Publisher's terms: ${terms.trim()}.` : null,
      fetched_at: new Date(r.fetched_at || s.data_as_of).toISOString() },
    verification: { status: "official_open_data", person_checked_on: null } };
  if (!Object.keys(rec.details).length) delete rec.details;
  const errs = [...check(rec, PLACE_SCHEMA), ...placeSafety(rec)];
  if (errs.length) { dropped.failed_validation = (dropped.failed_validation || 0) + 1; console.error(rec.id, errs.slice(0, 3).join("; ")); continue; }
  recs.push(rec);
}

const files = [];
const put = (rel, body) => { const f = join(OUT, rel); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, body); files.push({ path: rel, sha256: createHash("sha256").update(body).digest("hex"), bytes: Buffer.byteLength(body) }); };
for (const [st, list] of Object.entries(Object.groupBy(recs, r => r.state))) {
  const base = `data/${st}/places/${st.toLowerCase()}-places`;
  put(base + ".geojson", JSON.stringify({ type: "FeatureCollection", name: `williams-compass-places-${st}`, features: list.map(toFeature) }));
  put(base + ".json", JSON.stringify(list, null, 1));
  put(base + ".csv", [csvLine(PLACE_COLUMNS), ...list.map(r => csvLine(placeToRow(r)))].join("\n") + "\n");
}
const count = (k) => recs.reduce((m, r) => (m[r[k]] = (m[r[k]] || 0) + 1, m), {});
const bySource = recs.reduce((m, r) => (m[r.source.dataset_id] = (m[r.source.dataset_id] || 0) + 1, m), {});
const manifest = { dataset: "Williams Compass public places (official open data)", schema_version: PLACE_SCHEMA_VERSION, generated_at: new Date().toISOString(),
  records: recs.length, by_kind: count("kind"), by_dataset: bySource, excluded: dropped,
  datasets: [...src.values()].map(s => ({ id: s.id, name: s.name, provider: s.provider, url: s.docs_url || s.url, licence: s.license, licence_url: ALLOWED[s.id].licence_url, attribution: s.attribution })),
  files };
put("data/places-manifest.json", JSON.stringify(manifest, null, 1));
console.log(JSON.stringify({ records: recs.length, by_dataset: bySource, excluded: dropped, files: files.length }));
