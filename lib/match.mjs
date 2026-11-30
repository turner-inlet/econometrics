// Address / parcel normalization and duplicate detection. Used by the build (to flag
// likely duplicate projects) and by every importer (to match a new record to a project).

const SUFFIX = {
  boulevard: "blvd", blvd: "blvd", avenue: "ave", ave: "ave", street: "st", st: "st",
  road: "rd", rd: "rd", drive: "dr", dr: "dr", parkway: "pky", pkwy: "pky", pky: "pky",
  highway: "hwy", hwy: "hwy", lane: "ln", ln: "ln", court: "ct", ct: "ct", circle: "cir",
  cir: "cir", way: "way", place: "pl", pl: "pl", route: "rte", rte: "rte", trail: "trl",
};
const DIR = { north: "n", south: "s", east: "e", west: "w", northeast: "ne", northwest: "nw", southeast: "se", southwest: "sw" };

export function normAddress(a) {
  if (!a) return "";
  return String(a).toLowerCase()
    .replace(/\bdr\.\s*joe/g, "doctor joe").replace(/\bdrive joe/g, "doctor joe")
    .replace(/[.,#]/g, " ")
    .replace(/\bu\s*s\b/g, "us")
    .split(/\s+/).filter(Boolean)
    .map(w => SUFFIX[w] ?? DIR[w] ?? w)
    .join(" ").trim();
}

// Street without the house number: "6280 Riverfront Center Blvd" -> "riverfront center blvd".
export function streetOf(a) {
  return normAddress(a).replace(/^\d+[a-z]?\s+/, "");
}

// BCPAO parcel IDs come as "24-37-09-00-00001.0-0000.00" or with spaces; keep digits and dots.
export function normParcel(p) {
  return String(p ?? "").toUpperCase().replace(/[^0-9A-Z.]/g, "");
}

export function normName(n) {
  return String(n ?? "").toLowerCase()
    .replace(/\b(phase|ph|bldg|building|llc|inc|the)\b/g, " ")
    .replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
}

function tokens(s) { return new Set(normName(s).split(" ").filter(w => w.length > 2)); }
function jaccard(a, b) {
  const A = tokens(a), B = tokens(b);
  if (!A.size || !B.size) return 0;
  let n = 0; for (const t of A) if (B.has(t)) n++;
  return n / (A.size + B.size - n);
}

// How a record relates to a project: "parcel" | "address" | "name" | null.
// Parcel and full address are certain; street + name similarity is only "likely".
export function matchRecord(rec, project) {
  const rp = (rec.parcels ?? []).map(normParcel).filter(Boolean);
  const pp = (project.parcels ?? []).map(normParcel).filter(Boolean);
  if (rp.some(x => pp.includes(x))) return "parcel";
  const ra = [rec.address, ...(rec.aliases ?? [])].map(normAddress).filter(Boolean);
  const pa = [project.address, ...(project.addresses ?? [])].map(normAddress).filter(Boolean);
  if (ra.some(x => /^\d/.test(x) && pa.includes(x))) return "address";
  const names = [project.name, ...(project.aliases ?? [])];
  if (names.some(n => jaccard(rec.name, n) >= 0.6)) return "name";
  const rs = ra.map(x => x.replace(/^\d+[a-z]?\s+/, ""));
  const ps = pa.map(x => x.replace(/^\d+[a-z]?\s+/, ""));
  if (rs.some(x => x && ps.includes(x)) && names.some(n => jaccard(rec.name, n) >= 0.25)) return "name";
  return null;
}

// Pairs of projects that look like the same thing and are not marked `distinctFrom` each other.
export function likelyDuplicates(projects) {
  const out = [];
  for (let i = 0; i < projects.length; i++) {
    for (let j = i + 1; j < projects.length; j++) {
      const a = projects[i], b = projects[j];
      if ((a.distinctFrom ?? []).includes(b.id) || (b.distinctFrom ?? []).includes(a.id)) continue;
      const how = matchRecord(a, b) ?? matchRecord(b, a);
      if (how) out.push({ a: a.id, b: b.id, how });
    }
  }
  return out;
}
