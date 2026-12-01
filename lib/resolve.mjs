// Validate the data and resolve every project into display rows. Pure: no file I/O.
import { STAGES, TYPES, JURISDICTIONS, SUBMARKETS, CONFIDENCE, preferred, conflicts, yearOf, submarketOf, quarterOf, sourceConfidence } from "./model.mjs";
import { likelyDuplicates } from "./match.mjs";
import { DEFAULT_MONTHS_TO_DELIVERY, COMPETITIVE_TYPES } from "../data/assumptions.mjs";

const EM_DASH = /[—–]/;

export function validate({ projects, sources, benchmarks = [], gaps = [] }) {
  const errors = [];
  const ids = new Set();
  const checkClaims = (where, claims) => {
    for (const c of claims ?? []) {
      if (!sources[c.src]) errors.push(`${where}: unknown source "${c.src}"`);
      if (c.est && !c.basis) errors.push(`${where}: estimate without a basis`);
      if ("superseded" in c && (typeof c.superseded !== "string" || !c.superseded.trim())) errors.push(`${where}: superseded needs a reason (string)`);
      if ("reconciled" in c && (typeof c.reconciled !== "string" || !c.reconciled.trim())) errors.push(`${where}: reconciled needs a reason (string)`);
      if ("superseded" in c && "reconciled" in c) errors.push(`${where}: a claim is superseded or reconciled, not both`);
    }
  };
  for (const p of projects) {
    const w = p.id ?? p.name;
    if (!p.id) errors.push(`${p.name}: missing id`);
    if (ids.has(p.id)) errors.push(`${w}: duplicate id`);
    ids.add(p.id);
    if (!(p.city in JURISDICTIONS)) errors.push(`${w}: unknown city "${p.city}"`);
    if (JURISDICTIONS[p.city] === null && !SUBMARKETS.includes(p.area)) errors.push(`${w}: ${p.city} needs area ${SUBMARKETS.join("/")}`);
    if (!TYPES.includes(p.type)) errors.push(`${w}: unknown type "${p.type}"`);
    if (!p.parts?.length) errors.push(`${w}: no parts`);
    for (const k of ["developer", "acres", "totalSf"]) checkClaims(`${w}.${k}`, p[k]);
    for (const [i, part] of (p.parts ?? []).entries()) {
      const pw = `${w}.parts[${i}]`;
      if (!part.stage?.length) errors.push(`${pw}: no stage claim`);
      for (const s of part.stage ?? []) if (!STAGES.includes(s.v)) errors.push(`${pw}: bad stage "${s.v}"`);
      for (const k of ["stage", "sf", "delivery", "start"]) checkClaims(`${pw}.${k}`, part[k]);
    }
    for (const d of p.distinctFrom ?? []) if (!projects.some(q => q.id === d)) errors.push(`${w}: distinctFrom unknown id ${d}`);
  }
  for (const b of benchmarks) if (!sources[b.src]) errors.push(`benchmark ${b.metric}: unknown source "${b.src}"`);
  const text = JSON.stringify({ projects, sources, benchmarks, gaps });
  if (EM_DASH.test(text)) errors.push(`em or en dash found near: ${text.slice(Math.max(0, text.search(EM_DASH) - 60), text.search(EM_DASH) + 20)}`);
  return errors;
}

const stageIdx = s => STAGES.indexOf(s);

// Resolve one part: the most advanced evidenced stage wins (a later stage implies the earlier).
function addMonths(d, m) {
  const t = new Date(String(d).length === 7 ? `${d}-15` : d);
  if (isNaN(t)) return null;
  t.setMonth(t.getMonth() + m);
  return t.getFullYear();
}

const qLabel = q => q == null ? null : `${Math.floor(q / 4)}-Q${Math.floor(q % 4) + 1}`;
function addMonthsQ(d, m) {
  const t = new Date(String(d).length === 7 ? `${d}-15` : d);
  if (isNaN(t)) return null;
  t.setMonth(t.getMonth() + m);
  return t.getFullYear() * 4 + Math.floor(t.getMonth() / 3);
}

// "now" for a build is the quarter (and year) holding asOf. Dates that have passed move up to it.
export function nowOf(asOf) {
  const t = new Date(String(asOf).length === 7 ? `${asOf}-15` : asOf);
  return { q: t.getUTCFullYear() * 4 + Math.floor(t.getUTCMonth() / 3), y: t.getUTCFullYear() };
}

function resolvePart(part, sources, projectType, now) {
  const stageClaim = [...part.stage].sort((a, b) => stageIdx(b.v) - stageIdx(a.v) || String(b.d).localeCompare(String(a.d)))[0];
  const sf = preferred(part.sf, sources);
  const delivery = preferred(part.delivery, sources);
  const type = part.type ?? projectType;
  const statedYear = yearOf(delivery?.v);
  const estYear = statedYear ?? (DEFAULT_MONTHS_TO_DELIVERY[stageClaim.v] != null && stageClaim.d ? addMonths(stageClaim.d, DEFAULT_MONTHS_TO_DELIVERY[stageClaim.v]) : null);
  return {
    name: part.name, address: part.address ?? null, type,
    competitive: COMPETITIVE_TYPES.includes(type),
    deliveredYear: stageClaim.v === "Delivered" ? yearOf(stageClaim.d) : null,
    // Quarter on the supply chart: delivered = quarter it delivered; otherwise the stated
    // delivery quarter (year-only dates sit in Q4, flagged), else stage date + Inlet lag (est.).
    ...(() => {
      if (stageClaim.v === "Delivered") return { q: qLabel(quarterOf(stageClaim.d)?.q), qEst: false, qYearOnly: false };
      const sq = quarterOf(delivery?.v);
      if (sq) { const q = sq.yearOnly ? Math.floor(sq.q / 4) * 4 + 3 : Math.round(sq.q); return { q: qLabel(Math.max(q, now.q)), qEst: false, qYearOnly: !!sq.yearOnly, qOverdue: q < now.q }; }
      const lag = DEFAULT_MONTHS_TO_DELIVERY[stageClaim.v];
      if (lag != null && stageClaim.d) { const q = addMonthsQ(stageClaim.d, lag); return { q: qLabel(Math.max(q, now.q)), qEst: true, qYearOnly: false, qOverdue: q < now.q }; }
      return { q: null, qEst: false, qYearOnly: false };
    })(),
    fwdYear: stageClaim.v === "Delivered" || estYear == null ? null : Math.max(estYear, now.y),
    overdue: stageClaim.v !== "Delivered" && estYear != null && estYear < now.y,
    fwdYearEst: stageClaim.v !== "Delivered" && statedYear == null && estYear != null,
    stage: stageClaim.v, stageDate: stageClaim.d ?? null, stageSrc: stageClaim.src,
    sf: sf?.v ?? null, sfEst: !!sf?.est, sfSrc: sf?.src ?? null, sfBasis: sf?.basis ?? null,
    start: preferred(part.start, sources)?.v ?? null,
    delivery: delivery?.v ?? null, deliverySrc: delivery?.src ?? null,
    deliveryYear: yearOf(delivery?.v),
    entitlement: !!part.entitlement,
    // Listed in CoStar's report: any claim on this building cites it.
    inCostar: ["sf", "stage", "delivery", "start"].some(k => (part[k] ?? []).some(c => c.src === "costar-sub")),
    conflicts: [
      ...conflicts(part.sf).map(pair => ({ field: "Building SF", pair })),
      ...conflicts(part.delivery).map(pair => ({ field: "Expected delivery", pair })),
    ],
  };
}

export function resolve({ projects, sources, asOf }) {
  const cutoff = new Date(asOf); cutoff.setMonth(cutoff.getMonth() - 36);
  const staleBefore = new Date(asOf); staleBefore.setMonth(staleBefore.getMonth() - STALE_MONTHS);
  const now = nowOf(asOf);
  const rows = projects.map(p => {
    const parts = p.parts.map(x => resolvePart(x, sources, p.type, now));
    const sfKnown = parts.filter(x => x.sf != null);
    const top = [...parts].sort((a, b) => stageIdx(b.stage) - stageIdx(a.stage))[0];
    const dev = preferred(p.developer, sources);
    const acres = preferred(p.acres, sources);
    const srcIds = new Set();
    const addSrc = cs => (cs ?? []).forEach(c => srcIds.add(c.src));
    ["developer", "acres", "totalSf"].forEach(k => addSrc(p[k]));
    p.parts.forEach(x => ["stage", "sf", "delivery", "start"].forEach(k => addSrc(x[k])));
    const stageMix = STAGES.map(s => {
      const inS = parts.filter(x => x.stage === s && !x.entitlement);
      if (!inS.length) return null;
      const sf = inS.reduce((t, x) => t + (x.sf ?? 0), 0);
      return `${s}${sf ? ` ${Math.round(sf / 1000)}k` : ""}`;
    }).filter(Boolean).concat(parts.filter(x => x.entitlement).map(x => `Entitled${x.sf ? ` ${Math.round(x.sf / 1000)}k` : ""}`)).join(" / ");
    const projConflicts = [
      ...parts.flatMap(x => x.conflicts.map(c => ({ ...c, part: x.name }))),
      ...conflicts(p.developer).map(pair => ({ field: "Developer", pair })),
      ...conflicts(p.acres).map(pair => ({ field: "Acres", pair })),
      ...conflicts(p.totalSf).map(pair => ({ field: "Full build-out SF", pair })),
    ];
    // Confidence: the weaker of the sources behind building SF and behind stage (live claims only).
    const live = k => p.parts.flatMap(x => (x[k] ?? []).filter(c => !c.superseded).map(c => c.src));
    const confSf = sourceConfidence(live("sf"), sources), confStage = sourceConfidence(live("stage"), sources);
    const confidence = [confSf, confStage].filter(Boolean).sort((a, b) => CONFIDENCE.indexOf(a) - CONFIDENCE.indexOf(b))[0] ?? "Low";
    // Gone quiet: nothing on the record newer than STALE_MONTHS for a project not yet delivered.
    const lastEvidence = [...srcIds].map(k => sources[k]?.asOf).filter(Boolean).sort().at(-1) ?? null;
    const allDelivered = parts.every(x => x.stage === "Delivered" || x.entitlement);
    const stale = !allDelivered && !p.excluded && lastEvidence != null && new Date(lastEvidence) < staleBefore;
    // A delivered part older than 36 months is history, not context.
    const recentParts = parts.filter(x => x.stage !== "Delivered" || !x.stageDate || new Date(x.stageDate) >= cutoff);
    return {
      id: p.id, name: p.name, aliases: p.aliases ?? [],
      developer: dev?.v ?? null, developerAlt: (p.developer ?? []).filter(c => c !== dev).map(c => c.v),
      address: p.address ?? null, parcels: p.parcels ?? [],
      city: p.city, cityBasis: p.cityBasis ?? null, submarket: submarketOf(p),
      acres: acres?.v ?? null, acresEst: !!acres?.est,
      type: p.type, excluded: p.excluded ?? null,
      stage: top.stage, stageDate: top.stageDate, stageMix,
      sf: sfKnown.length ? sfKnown.reduce((t, x) => t + x.sf, 0) : null,
      sfComplete: sfKnown.length === parts.length,
      sfHasEst: parts.some(x => x.sfEst),
      totalSf: (p.totalSf ?? []).map(c => ({ v: c.v, src: c.src })),
      delivery: parts.map(x => x.delivery).filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join("; ") || null,
      parts: recentParts, allParts: parts,
      conflicts: projConflicts,
      confidence, confSf, confStage, lastEvidence, stale,
      // One register: every project says whether CoStar lists it and, if it is not in the totals, why.
      costar: (() => { const b = parts.filter(x => !x.entitlement); if (!b.length) return null; const n = b.filter(x => x.inCostar).length; return n === b.length ? "Listed" : n ? "Partly listed" : "Not listed"; })(),
      notInTotals: p.excluded ? p.excluded : parts.every(x => x.entitlement) ? (parts.some(x => x.sf) ? "Entitlement capacity only (no building plan)" : "Entitlement or lease, no SF stated") : null,
      sources: [...srcIds],
      notes: p.notes ?? "",
    };
  });
  return { rows, duplicates: likelyDuplicates(projects) };
}

// Months with no new evidence before an undelivered project is flagged for a recheck.
export const STALE_MONTHS = 12;

// Observed months from an earlier stage (or a construction start) to delivery, from parts the
// tracker records as delivered. Used to test the Inlet lags in data/assumptions.mjs.
export function observedLags(projects) {
  const mo = d => { const [y, m] = String(d).split("-").map(Number); return y * 12 + (m || 6) - 1; };
  const out = {};
  for (const p of projects) for (const x of p.parts) {
    const del = x.stage.find(s => s.v === "Delivered" && s.d); if (!del) continue;
    const from = [...x.stage.filter(s => s.v !== "Delivered" && s.d).map(s => [s.v, s.d]),
      ...(x.start ?? []).filter(c => !c.superseded).map(c => ["Under Construction", c.v])];
    const seen = new Set();
    for (const [stage, d] of from) {
      if (!/^20\d\d-\d\d/.test(d) || seen.has(stage)) continue;
      seen.add(stage);
      const m = mo(del.d) - mo(d);
      if (m >= 0) (out[stage] ??= []).push({ id: p.id, part: x.name, from: d, to: del.d, months: m });
    }
  }
  return Object.fromEntries(Object.entries(out).map(([k, xs]) => {
    const ms = xs.map(x => x.months).sort((a, b) => a - b);
    const med = ms.length % 2 ? ms[(ms.length - 1) / 2] : (ms[ms.length / 2 - 1] + ms[ms.length / 2]) / 2;
    return [k, { n: xs.length, median: med, min: ms[0], max: ms.at(-1), cases: xs }];
  }));
}

// SF and count by key(part) x stage over parts of non-excluded projects.
export function pivot(rows, keyOf) {
  const out = new Map();
  for (const r of rows) {
    if (r.excluded) continue;
    for (const part of r.parts) {
      if (part.entitlement) continue;
      const k = keyOf(r, part) ?? "Unassigned";
      if (!out.has(k)) out.set(k, Object.fromEntries(STAGES.map(s => [s, { sf: 0, n: new Set(), unknownSf: 0 }])));
      const cell = out.get(k)[part.stage];
      cell.n.add(r.id);
      if (part.sf != null) cell.sf += part.sf; else cell.unknownSf++;
    }
  }
  return out;
}
