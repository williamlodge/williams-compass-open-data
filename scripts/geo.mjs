// Colorado's 64 counties and their 3-digit FIPS codes (state code 08). Add other states as they join.
export const CO_COUNTY_FIPS = Object.fromEntries(("Adams 001|Alamosa 003|Arapahoe 005|Archuleta 007|Baca 009|Bent 011|Boulder 013|Broomfield 014|Chaffee 015|Cheyenne 017|" +
  "Clear Creek 019|Conejos 021|Costilla 023|Crowley 025|Custer 027|Delta 029|Denver 031|Dolores 033|Douglas 035|Eagle 037|Elbert 039|El Paso 041|Fremont 043|" +
  "Garfield 045|Gilpin 047|Grand 049|Gunnison 051|Hinsdale 053|Huerfano 055|Jackson 057|Jefferson 059|Kiowa 061|Kit Carson 063|Lake 065|La Plata 067|Larimer 069|" +
  "Las Animas 071|Lincoln 073|Logan 075|Mesa 077|Mineral 079|Moffat 081|Montezuma 083|Montrose 085|Morgan 087|Otero 089|Ouray 091|Park 093|Phillips 095|Pitkin 097|" +
  "Prowers 099|Pueblo 101|Rio Blanco 103|Rio Grande 105|Routt 107|Saguache 109|San Juan 111|San Miguel 113|Sedgwick 115|Summit 117|Teller 119|Washington 121|Weld 123|Yuma 125")
  .split("|").map(s => { const i = s.lastIndexOf(" "); return [s.slice(0, i), s.slice(i + 1)]; }));
export const slug = s => String(s).normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Every US state, DC and Puerto Rico with its FIPS code: records from any of them validate, so the network can grow
// state by state. County lists for states other than Colorado are added when a state's first release is prepared.
export const US_STATES = Object.fromEntries(("AL 01 Alabama|AK 02 Alaska|AZ 04 Arizona|AR 05 Arkansas|CA 06 California|CO 08 Colorado|CT 09 Connecticut|" +
  "DE 10 Delaware|DC 11 District of Columbia|FL 12 Florida|GA 13 Georgia|HI 15 Hawaii|ID 16 Idaho|IL 17 Illinois|IN 18 Indiana|IA 19 Iowa|" +
  "KS 20 Kansas|KY 21 Kentucky|LA 22 Louisiana|ME 23 Maine|MD 24 Maryland|MA 25 Massachusetts|MI 26 Michigan|MN 27 Minnesota|MS 28 Mississippi|" +
  "MO 29 Missouri|MT 30 Montana|NE 31 Nebraska|NV 32 Nevada|NH 33 New Hampshire|NJ 34 New Jersey|NM 35 New Mexico|NY 36 New York|" +
  "NC 37 North Carolina|ND 38 North Dakota|OH 39 Ohio|OK 40 Oklahoma|OR 41 Oregon|PA 42 Pennsylvania|RI 44 Rhode Island|SC 45 South Carolina|" +
  "SD 46 South Dakota|TN 47 Tennessee|TX 48 Texas|UT 49 Utah|VT 50 Vermont|VA 51 Virginia|WA 53 Washington|WV 54 West Virginia|" +
  "WI 55 Wisconsin|WY 56 Wyoming|PR 72 Puerto Rico").split("|").map(s => { const [code, fips, ...n] = s.split(" "); return [code, { fips, name: n.join(" ") }]; }));
