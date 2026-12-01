// Brevard County GIS (gis.brevardfl.gov/gissrv, public ArcGIS REST): parcels (BCPAO attributes:
// parcel ID, acres, DOR use code, owner, situs address), city limits and zoning. Used to fill
// parcel IDs, acres, zoning and jurisdiction on project records, and to place FDEP NOIs.
import { getJson } from "./common.mjs";

const BASE = "https://gis.brevardfl.gov/gissrv/rest/services";
export const PARCELS = `${BASE}/Base_Map/Parcel_New_WKID102100/MapServer/5/query`;
export const CITY = `${BASE}/Base_Map/General_WKID102100/MapServer/5/query`;
export const ZONING = `${BASE}/Planning_Development/Zoning_WKID2881/MapServer/0/query`;
const PFIELDS = "PARCEL_ID,TaxAcct,ACRES,USE_CODE,USE_CODE_DESCRIPTION,STREET_NUMBER,STREET_NAME,STREET_TYPE,CITY,OWNER_NAME1,BLDG_VALUE,LAND_VALUE";

const clean = a => Object.fromEntries(Object.entries(a).map(([k, v]) => [k, typeof v === "string" ? v.trim() : v]));

// "84 Golden Knights Blvd" -> parcels at that situs address.
export function parcelsByAddress(address) {
  const m = String(address ?? "").match(/^(\d+)\s+(?:(?:N|S|E|W|NE|NW|SE|SW)\s+)?(?:Dr\.?\s+)?([A-Za-z][A-Za-z ]*?)(?:\s+(?:Blvd|Boulevard|Rd|Road|Dr|Drive|St|Street|Ave|Avenue|Pky|Pkwy|Parkway|Way|Ln|Lane|Cir|Circle|Ct|Court|Hwy|Highway|Rte|Route))?\b/i);
  if (!m) return [];
  const [, num, street] = m;
  const { word, ok } = streetMatcher(street);
  const j = getJson(PARCELS, { where: `STREET_NUMBER LIKE '${num}%' AND STREET_NAME LIKE '%${word}%'`, outFields: PFIELDS, returnGeometry: "false", f: "json" });
  return (j.features ?? []).map(f => clean(f.attributes)).filter(a => String(a.STREET_NUMBER).trim() === num && ok(a.STREET_NAME));
}

// Query on the longest word of the street name, then require every word to appear in the county's
// STREET_NAME. (Querying on the first word let "Al Kleinfeldt Way" match "ALACHUA AVE".)
export function streetMatcher(street) {
  const words = String(street).trim().toUpperCase().replace(/'/g, "''").split(/\s+/).filter(Boolean);
  const word = [...words].sort((a, b) => b.length - a.length)[0] ?? "";
  const ok = name => { const have = String(name ?? "").toUpperCase().split(/\s+/); return words.every(w => have.includes(w)); };
  return { word, ok };
}

const pointQuery = (url, lon, lat, outFields) => getJson(url, {
  geometry: `${lon},${lat}`, geometryType: "esriGeometryPoint", inSR: "4326", spatialRel: "esriSpatialRelIntersects",
  outFields, returnGeometry: "false", f: "json",
}).features?.map(f => clean(f.attributes)) ?? [];

export const parcelAt = (lon, lat) => pointQuery(PARCELS, lon, lat, PFIELDS)[0] ?? null;
export const cityAt = (lon, lat) => pointQuery(CITY, lon, lat, "CITY_NAME")[0]?.CITY_NAME ?? "Unincorporated Brevard";
export const zoningAt = (lon, lat) => pointQuery(ZONING, lon, lat, "ZONING")[0]?.ZONING ?? null;

// DOR use codes 40-49 are industrial; 4000 is vacant industrial land.
export const isIndustrialUse = code => /^4\d/.test(String(code ?? ""));

// Degrees-minutes-seconds fields (FDEP) -> decimal; Brevard longitudes are west (negative).
export const dms = (d, m, s) => Number(d) + Number(m) / 60 + Number(s) / 3600;

// Simplified city-limit and county outlines (WGS84) for the tracker map.
export function outlines() {
  const q = (url, where, field) => getJson(url, { where, outFields: field, returnGeometry: "true", outSR: "4326", maxAllowableOffset: "0.0015", geometryPrecision: "4", f: "json" });
  const city = q(CITY, "1=1", "CITY_NAME").features.map(f => ({ name: f.attributes.CITY_NAME.trim(), rings: f.geometry.rings }));
  const county = getJson(`${BASE}/Base_Map/General_WKID102100/MapServer/6/query`, { where: "1=1", returnGeometry: "true", outSR: "4326", maxAllowableOffset: "0.0015", geometryPrecision: "4", f: "json" }).features.map(f => f.geometry.rings).flat();
  return { city, county };
}

// Parcel centroid (WGS84) for a situs address, or null.
export function locateAddress(address) {
  const m = String(address ?? "").match(/^(\d+)\s+(?:(?:N|S|E|W|NE|NW|SE|SW)\s+)?(?:Dr\.?\s+)?([A-Za-z][A-Za-z ]*?)(?:\s+(?:Blvd|Rd|Dr|St|Ave|Pky|Pkwy|Way|Ln|Cir|Ct|Hwy|Rte))?\b/i);
  if (!m) return null;
  const { word, ok } = streetMatcher(m[2]);
  const j = getJson(PARCELS, { where: `STREET_NUMBER LIKE '${m[1]}%' AND STREET_NAME LIKE '%${word}%'`, outFields: "PARCEL_ID,ACRES,STREET_NUMBER,STREET_NAME", returnGeometry: "true", outSR: "4326", f: "json" });
  const f = (j.features ?? []).find(f => String(f.attributes.STREET_NUMBER).trim() === m[1] && ok(f.attributes.STREET_NAME));
  if (!f?.geometry?.rings) return null;
  const pts = f.geometry.rings.flat();
  return { lon: +(pts.reduce((t, p) => t + p[0], 0) / pts.length).toFixed(5), lat: +(pts.reduce((t, p) => t + p[1], 0) / pts.length).toFixed(5), parcel: f.attributes.PARCEL_ID.trim(), acres: f.attributes.ACRES };
}
