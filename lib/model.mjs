// Shared vocabulary and the rules that turn source claims into one value per field.
// A project field that carries figures is a list of claims: [{ v, src, est?, basis?, note? }].
// The build shows one preferred claim and flags every disagreement; it never drops a claim.

export const STAGES = ["Proposed", "Approved", "Permitted", "Under Construction", "Delivered"];

export const TYPES = [
  "Spec Warehouse", "Build-to-Suit", "Manufacturing", "Flex", "Aerospace", "IOS", "Office/R&D",
];

// Every jurisdiction the tracker covers, with its submarket. Unincorporated land and
// federal / Space Florida land take their submarket from the project (`area`).
export const JURISDICTIONS = {
  "Titusville": "North",
  "Cocoa": "Central",
  "Rockledge": "Central",
  "Cape Canaveral": "Central",
  "Cocoa Beach": "Central",
  "Melbourne": "South",
  "West Melbourne": "South",
  "Palm Bay": "South",
  "Satellite Beach": "South",
  "Indian Harbour Beach": "South",
  "Melbourne Beach": "South",
  "Malabar": "South",
  "Grant-Valkaria": "South",
  "Palm Shores": "South",
  "Indialantic": "South",
  "Melbourne Village": "South",
  "Unincorporated Brevard": null,
  "Federal / Space Florida": null,
};

export const SUBMARKETS = ["North", "Central", "South", "Spaceport"];

// Source kinds, best first. A claim from a lower number wins when claims disagree;
// ties go to the later as-of date. Government records beat what anyone says about them.
export const SOURCE_TIERS = {
  erp: 1, noi: 1, permit: 1, agenda: 1, bcpao: 1,
  developer: 2,
  costar: 3, broker: 3,
  press: 4,
  web: 5,
};

// Two numeric claims conflict when they differ by more than this share of the larger.
export const CONFLICT_TOLERANCE = 0.03;

export function submarketOf(p) {
  return JURISDICTIONS[p.city] ?? p.area ?? null;
}

// Preferred claim: superseded claims lose to live ones, estimates to stated figures, then best
// tier, then latest as-of. A claim marked `superseded: "<reason>"` stays on the record (never
// deleted) but is only shown as the value when nothing else is left.
export function preferred(claims, sources) {
  // A superseded claim never wins, even when it is the only one: the figure is then blank.
  claims = (claims ?? []).filter(c => !c.superseded);
  if (!claims.length) return null;
  const rank = c => {
    const s = sources[c.src];
    return [c.superseded ? 1 : 0, c.est ? 1 : 0, SOURCE_TIERS[s?.kind] ?? 9, -(Date.parse(s?.asOf) || 0)];
  };
  return [...claims].sort((a, b) => {
    const ra = rank(a), rb = rank(b);
    for (let i = 0; i < ra.length; i++) if (ra[i] !== rb[i]) return ra[i] - rb[i];
    return 0;
  })[0];
}

// A date-ish string as a quarter number (year*4 + q), or a whole year. null if not a date.
export function quarterOf(s) {
  const t = String(s ?? "").toLowerCase();
  const y = t.match(/\b(20\d\d)\b/); if (!y) return null;
  const Y = Number(y[1]) * 4;
  let m;
  if ((m = t.match(/20\d\d-(\d\d)/))) return { q: Y + Math.floor((Number(m[1]) - 1) / 3) };
  if ((m = t.match(/q([1-4])/))) return { q: Y + Number(m[1]) - 1 };
  if (/early/.test(t)) return { q: Y };
  if (/mid/.test(t)) return { q: Y + 1.5 };
  if (/late|end/.test(t)) return { q: Y + 3 };
  return { q: Y + 1.5, yearOnly: true };
}

const WORDS = s => new Set(String(s).toLowerCase().replace(/\(.*?\)/g, " ").split(/[^a-z0-9]+/).filter(w => w.length > 2 && !["llc", "inc", "the", "and", "development", "group", "company", "properties"].includes(w)));

// Pairs of claims that really disagree: numbers beyond tolerance; dates two or more quarters
// apart (a year-only date only conflicts with a different year); names sharing no word.
export function conflicts(claims) {
  if (!claims || claims.length < 2) return [];
  // Compare like with like: estimates, superseded and reconciled (explained) claims are left out,
  // and claims tagged with a different role (developer / owner / applicant) or measure (e.g.
  // "capacity", "parcel") are not the same figure, so they cannot disagree.
  const stated = claims.filter(c => !c.est && !c.superseded && !c.reconciled);
  const out = [];
  for (let i = 0; i < stated.length; i++) {
    for (let j = i + 1; j < stated.length; j++) {
      if ((stated[i].role ?? null) !== (stated[j].role ?? null) || (stated[i].measure ?? null) !== (stated[j].measure ?? null)) continue;
      const a = stated[i].v, b = stated[j].v;
      let differ;
      if (typeof a === "number" && typeof b === "number") differ = Math.abs(a - b) / Math.max(Math.abs(a), Math.abs(b)) > CONFLICT_TOLERANCE;
      else if (quarterOf(a) && quarterOf(b)) {
        const qa = quarterOf(a), qb = quarterOf(b);
        differ = qa.yearOnly || qb.yearOnly ? Math.floor(qa.q / 4) !== Math.floor(qb.q / 4) : Math.abs(qa.q - qb.q) >= 2;
      } else { const A = WORDS(a), B = WORDS(b); differ = ![...A].some(w => B.has(w)); }
      if (differ) out.push([stated[i], stated[j]]);
    }
  }
  return out;
}

// "2027-Q1", "2027-04", "Apr 2027", "2027" -> 2027. Anything else -> null.
export function yearOf(s) {
  const m = String(s ?? "").match(/\b(20\d\d)\b/);
  return m ? Number(m[1]) : null;
}

// How well the sources behind a set of claims hold up. "Read" means the document itself was
// opened, not just a search-result summary; "strong" is a read public record, developer, CoStar or
// broker source. High: a read public record, or two or more sources with one strong.
// Medium: one strong source, or two or more summaries that agree. Low: one summary or press item.
const READ = new Set(["full", "drive", "upload", "api"]);
export const CONFIDENCE = ["Low", "Medium", "High"];
export function sourceConfidence(srcKeys, sources) {
  const keys = [...new Set(srcKeys)].filter(k => sources[k]);
  if (!keys.length) return null;
  const read = k => READ.has(sources[k].access), tier = k => SOURCE_TIERS[sources[k].kind] ?? 9;
  const strong = keys.filter(k => read(k) && tier(k) <= 3);
  if (strong.some(k => tier(k) === 1)) return "High";
  if (keys.length >= 2 && strong.length) return "High";
  if (strong.length || keys.length >= 2) return "Medium";
  return "Low";
}
