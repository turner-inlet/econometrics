// Build every output from data/. Never hand-edit outputs/; edit data/ and rerun.
//   node scripts/build.mjs           validate + write outputs
//   node scripts/build.mjs --check   validate only (exit 1 on errors)
import { writeFileSync, mkdirSync, readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import ExcelJS from "exceljs";
import { projects } from "../data/projects.mjs";
import { sources } from "../data/sources.mjs";
import { benchmarks, costarSupply } from "../data/benchmarks.mjs";
import { gaps } from "../data/gaps.mjs";
import { specs, leaseComps, saleComps } from "../data/specs.mjs";
import { fees, feeSources } from "../data/fees.mjs";
import { HORIZON, STAGE_PROBABILITY, DEFAULT_MONTHS_TO_DELIVERY, COMPETITIVE_TYPES } from "../data/assumptions.mjs";
import { STAGES, JURISDICTIONS, SUBMARKETS, preferred } from "../lib/model.mjs";
import { validate, resolve, pivot, observedLags, STALE_MONTHS } from "../lib/resolve.mjs";
import { renderSite } from "../lib/site.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "outputs");
const AS_OF = "2026-11-30";

const leads = existsSync(join(ROOT, "data/erp-leads.json")) ? JSON.parse(readFileSync(join(ROOT, "data/erp-leads.json"), "utf8")) : [];

const errors = validate({ projects, sources, benchmarks, gaps });
for (const [k, s] of Object.entries(specs)) {
  const id = k.split("|")[0];
  if (!projects.some(p => p.id === id)) errors.push(`specs ${k}: unknown project`);
  for (const cl of Object.values(s).flat()) if (!sources[cl.src]) errors.push(`specs ${k}: unknown source ${cl.src}`);
}
if (errors.length) {
  console.error(`${errors.length} error(s):\n  ` + errors.join("\n  "));
  process.exit(1);
}
if (process.argv.includes("--check")) { console.log(`ok: ${projects.length} projects, ${Object.keys(sources).length} sources`); process.exit(0); }

const { rows, duplicates } = resolve({ projects, sources, asOf: AS_OF });
const lags = observedLags(projects);
const live = rows.filter(r => !r.excluded);
const PIPE = ["Proposed", "Approved", "Permitted", "Under Construction"];

// ---------------------------------------------------------------- derived tables
const fmt = n => n == null ? "" : Math.round(n).toLocaleString("en-US");
const byCity = pivot(rows, r => r.city);
const bySub = pivot(rows, r => r.submarket);
const cityOrder = [...Object.keys(JURISDICTIONS)].filter(k => byCity.has(k));
const subOrder = SUBMARKETS.filter(k => bySub.has(k));

const allParts = live.flatMap(r => r.parts.filter(p => !p.entitlement).map(p => ({ r, p })));
const pipeParts = allParts.filter(x => PIPE.includes(x.p.stage));
const sum = (xs, f = x => x.p.sf ?? 0) => xs.reduce((t, x) => t + f(x), 0);
const totals = {
  pipelineSf: sum(pipeParts),
  pipelineExSpaceportSf: sum(pipeParts.filter(x => x.r.submarket !== "Spaceport")),
  competitiveExSpaceportSf: sum(pipeParts.filter(x => x.r.submarket !== "Spaceport" && x.p.competitive)),
  pipelineProjects: new Set(pipeParts.map(x => x.r.id)).size,
  pipelineNoSf: pipeParts.filter(x => x.p.sf == null).length,
  ucSf: sum(pipeParts.filter(x => x.p.stage === "Under Construction")),
  competitivePipelineSf: sum(pipeParts.filter(x => x.p.competitive)),
  riskWeightedSf: sum(pipeParts, x => (x.p.sf ?? 0) * x.p.probability),
  deliveredSf: sum(allParts.filter(x => x.p.stage === "Delivered")),
  entitledSf: sum(live.flatMap(r => r.parts.filter(p => p.entitlement).map(p => ({ p })))),
};

// Forward view by year: stated vs estimated delivery, raw and risk-weighted, competitive split.
const years = []; for (let y = HORIZON.from; y <= HORIZON.to; y++) years.push(y);
const forward = [...years, "Later / no date"].map(y => {
  const inY = pipeParts.filter(x => (y === "Later / no date" ? (x.p.fwdYear == null || x.p.fwdYear > HORIZON.to) : x.p.fwdYear === y));
  return {
    year: y,
    statedSf: sum(inY.filter(x => !x.p.fwdYearEst)),
    estSf: sum(inY.filter(x => x.p.fwdYearEst)),
    riskSf: sum(inY, x => (x.p.sf ?? 0) * x.p.probability),
    competitiveSf: sum(inY.filter(x => x.p.competitive)),
    captiveSf: sum(inY.filter(x => !x.p.competitive)),
    buildings: inY.length,
  };
});

// Reconcile with CoStar's under-construction total.
const costarUc = benchmarks.find(b => b.src === "costar-sub" && b.metric === "Under construction").value;
const ucParts = pipeParts.filter(x => x.p.stage === "Under Construction");
const ucCostarTracked = ucParts.filter(x => projects.find(p => p.id === x.r.id).parts.find(pp => pp.name === x.p.name)?.sf?.some(c => c.src === "costar-sub"));
const recon = {
  costarUc,
  oursUc: totals.ucSf,
  oursUcCostarTracked: sum(ucCostarTracked),
  oursUcNotInCostar: sum(ucParts.filter(x => !ucCostarTracked.includes(x))),
  notInCostar: ucParts.filter(x => !ucCostarTracked.includes(x)).map(x => `${x.r.name}: ${x.p.name} (${fmt(x.p.sf)} SF)`),
};

// Beyond CoStar: every building is tagged by whether CoStar's report lists it. Records are already
// deduplicated (one per project, CoStar's buildings matched in), so "not in CoStar" adds to CoStar.
const rawPart = (id, name) => projects.find(p => p.id === id).parts.find(pp => pp.name === name);
const inCostar = x => ["sf", "stage", "delivery", "start"].some(kk => (rawPart(x.r.id, x.p.name)?.[kk] ?? []).some(c => c.src === "costar-sub"));
const whyNotCostar = x => x.r.submarket === "Spaceport" ? "Federal / Space Florida land" : !x.p.competitive ? "Owner-user or build-to-suit" : "For lease, not yet in CoStar";
const recentParts = allParts.filter(x => PIPE.includes(x.p.stage) || x.p.stage === "Delivered");
const beyond = {
  byStage: [...PIPE, "Delivered"].map(stg => {
    const inS = recentParts.filter(x => x.p.stage === stg);
    const a = inS.filter(inCostar), b = inS.filter(x => !inCostar(x));
    return { stage: stg, inN: a.length, inSf: sum(a), outN: b.length, outSf: sum(b) };
  }),
  notInCostar: recentParts.filter(x => !inCostar(x))
    .sort((a, b) => STAGES.indexOf(b.p.stage) - STAGES.indexOf(a.p.stage) || (b.p.sf ?? 0) - (a.p.sf ?? 0))
    .map(x => ({ id: x.r.id, project: x.r.name, building: x.p.name, city: x.r.city, type: x.p.type, stage: x.p.stage, sf: x.p.sf, why: whyNotCostar(x), confidence: x.r.confidence })),
  notCounted: [
    ...rows.filter(r => r.excluded).map(r => ({ id: r.id, project: r.name, building: "", stage: r.stage, sf: r.sf, why: "Excluded: " + r.excluded })),
    ...live.flatMap(r => r.parts.filter(p => p.entitlement).map(p => ({ id: r.id, project: r.name, building: p.name, stage: p.stage, sf: p.sf, why: p.sf ? "Entitlement capacity only (no building plan); not added to SF" : "Entitlement or lease with no SF stated" }))),
    ...pipeParts.filter(x => x.p.sf == null).map(x => ({ id: x.r.id, project: x.r.name, building: x.p.name, stage: x.p.stage, sf: null, why: "In the pipeline count, but no SF on record (left blank, not estimated)" })),
  ],
};
beyond.pipe = { inSf: sum(pipeParts.filter(inCostar)), outSf: sum(pipeParts.filter(x => !inCostar(x))) };

const biggest = [...live].map(r => ({ r, sf: r.parts.filter(p => PIPE.includes(p.stage) && !p.entitlement).reduce((t, p) => t + (p.sf ?? 0), 0) }))
  .filter(x => x.sf > 0).sort((a, b) => b.sf - a.sf).slice(0, 10);

const allConflicts = rows.flatMap(r => r.conflicts.map(cf => ({ id: r.id, name: r.name, part: cf.part ?? "", field: cf.field,
  a: `${cf.pair[0].v} (${cf.pair[0].src})`, b: `${cf.pair[1].v} (${cf.pair[1].src})` })));

// Specs per project, resolved to preferred claim.
const specRows = Object.entries(specs).map(([k, s]) => {
  const out = { key: k, id: k.split("|")[0] };
  for (const [f, cl] of Object.entries(s)) { const p = preferred(cl, sources); out[f] = p?.v ?? null; out[f + "Src"] = p?.src ?? null; out[f + "All"] = cl; }
  return out;
});

const commentaryMd = existsSync(join(ROOT, "data/commentary.md")) ? readFileSync(join(ROOT, "data/commentary.md"), "utf8") : "";
const costarQ = JSON.parse(readFileSync(join(ROOT, "data/costar-quarterly.json"), "utf8"));
const noiLeads = existsSync(join(ROOT, "data/noi-leads.json")) ? JSON.parse(readFileSync(join(ROOT, "data/noi-leads.json"), "utf8")) : [];
const geo = existsSync(join(ROOT, "data/geo.json")) ? JSON.parse(readFileSync(join(ROOT, "data/geo.json"), "utf8")) : null;
const model = { asOf: AS_OF, geo, fees, feeSources, costarQ, noiLeads, commentaryMd, costarSupply, raw: projects, specs, rows, duplicates, totals, forward, recon, biggest, allConflicts, specRows, leaseComps, saleComps, lags, beyond, staleMonths: STALE_MONTHS,
  benchmarks, gaps, leads, sources, stages: STAGES, cityOrder, subOrder, byCity, bySub,
  assumptions: { STAGE_PROBABILITY, DEFAULT_MONTHS_TO_DELIVERY, COMPETITIVE_TYPES, HORIZON } };

mkdirSync(join(OUT, "site"), { recursive: true });

// ---------------------------------------------------------------- CSV
const csvCell = v => { const s = v == null ? "" : Array.isArray(v) ? v.join("; ") : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const toCsv = (head, data) => [head.join(","), ...data.map(r => head.map(h => csvCell(r[h])).join(","))].join("\n") + "\n";
const projCols = ["id", "name", "developer", "address", "parcels", "city", "submarket", "acres", "sf", "type", "stage", "stageDate", "stageMix", "delivery", "confidence", "lastEvidence", "stale", "sources", "notes", "excluded"];
writeFileSync(join(OUT, "projects.csv"), toCsv(projCols, rows.map(r => ({ ...r, sf: r.sf, sources: r.sources }))));
const bldgCols = ["id", "project", "building", "address", "city", "submarket", "type", "competitive", "stage", "stageDate", "sf", "sfSrc", "delivery", "deliverySrc", "fwdYear", "fwdYearEst", "probability", "entitlement"];
writeFileSync(join(OUT, "buildings.csv"), toCsv(bldgCols, rows.filter(r => !r.excluded).flatMap(r => r.parts.map(p => ({ id: r.id, project: r.name, building: p.name, city: r.city, submarket: r.submarket, ...p })))));

// ---------------------------------------------------------------- XLSX
const wb = new ExcelJS.Workbook();
wb.creator = "Brevard industrial tracker"; wb.created = new Date(AS_OF);
const sheet = (name, cols, data, widths = {}) => {
  const ws = wb.addWorksheet(name, { views: [{ state: "frozen", ySplit: 1 }] });
  ws.columns = cols.map(c => ({ header: c.h, key: c.k, width: widths[c.k] ?? c.w ?? 14, style: c.num ? { numFmt: c.num } : {} }));
  ws.getRow(1).font = { bold: true };
  data.forEach(d => ws.addRow(d));
  ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: cols.length } };
  return ws;
};
const N = "#,##0";

// Summary: city x stage SF and count
{
  const ws = wb.addWorksheet("Summary");
  ws.addRow([`Brevard County industrial pipeline, as of ${AS_OF}`]).font = { bold: true, size: 14 };
  ws.addRow([`Buildings and phases counted once each; entitlement-only capacity and non-industrial (Office/R&D) excluded. Pipeline = Proposed through Under Construction. Delivered = last 36 months.`]);
  ws.addRow([]);
  const block = (title, pv, order) => {
    ws.addRow([title]).font = { bold: true };
    const h = ws.addRow(["", ...STAGES.map(s => `${s} SF`), "Pipeline SF", ...STAGES.map(s => `${s} #`), "Bldgs w/o SF"]); h.font = { bold: true };
    for (const k of [...order, ...[...pv.keys()].filter(k => !order.includes(k))]) {
      const cells = pv.get(k); if (!cells) continue;
      const pipe = PIPE.reduce((t, s) => t + cells[s].sf, 0);
      const r = ws.addRow([k, ...STAGES.map(s => cells[s].sf || null), pipe || null, ...STAGES.map(s => cells[s].n.size || null), STAGES.reduce((t, s) => t + cells[s].unknownSf, 0) || null]);
      for (let i = 2; i <= 7; i++) r.getCell(i).numFmt = N;
    }
    ws.addRow([]);
  };
  block("By city / jurisdiction (SF and project count by stage)", byCity, cityOrder);
  block("By submarket", bySub, subOrder);
  ws.addRow(["Expected delivery by year (pipeline buildings)"]).font = { bold: true };
  ws.addRow(["Year", "SF, stated date", "SF, estimated date", "Risk-weighted SF (est.)", "For lease SF (spec / flex)", "Owner / named user SF", "Buildings"]).font = { bold: true };
  forward.forEach(f => { const r = ws.addRow([f.year, f.statedSf, f.estSf, Math.round(f.riskSf), f.competitiveSf, f.captiveSf, f.buildings]); for (let i = 2; i <= 6; i++) r.getCell(i).numFmt = N; });
  ws.addRow(["Estimated dates and risk weights are Inlet assumptions (data/assumptions.mjs), not sourced figures."]);
  ws.getColumn(1).width = 28; for (let i = 2; i <= 14; i++) ws.getColumn(i).width = 16;
}

sheet("Projects", [
  { h: "ID", k: "id", w: 9 }, { h: "Project", k: "name", w: 40 }, { h: "Developer / owner", k: "developer", w: 32 }, { h: "Address", k: "address", w: 34 },
  { h: "Parcel ID(s)", k: "parcels", w: 16 }, { h: "City", k: "city", w: 16 }, { h: "Submarket", k: "submarket", w: 11 }, { h: "Acres", k: "acres", w: 8 },
  { h: "Building SF (sum of parts)", k: "sf", w: 14, num: N }, { h: "SF complete?", k: "sfComplete", w: 8 }, { h: "Type", k: "type", w: 15 },
  { h: "Stage (most advanced)", k: "stage", w: 17 }, { h: "Stage date", k: "stageDate", w: 11 }, { h: "Stage mix", k: "stageMix", w: 34 },
  { h: "Expected delivery", k: "delivery", w: 22 }, { h: "Confidence", k: "confidence", w: 11 }, { h: "Newest evidence", k: "lastEvidence", w: 11 }, { h: "Gone quiet?", k: "stale", w: 9 }, { h: "Conflicts", k: "nConf", w: 9 }, { h: "Sources", k: "srcs", w: 40 }, { h: "Notes", k: "notes", w: 80 }, { h: "Excluded", k: "excluded", w: 24 },
], rows.map(r => ({ ...r, parcels: r.parcels.join("; "), nConf: r.conflicts.length || null, srcs: r.sources.join("; ") })));

sheet("Buildings", [
  { h: "ID", k: "id", w: 9 }, { h: "Project", k: "project", w: 34 }, { h: "Building / phase", k: "name", w: 36 }, { h: "City", k: "city", w: 15 },
  { h: "Type", k: "type", w: 15 }, { h: "For lease?", k: "competitive", w: 11 }, { h: "Stage", k: "stage", w: 17 }, { h: "Stage date", k: "stageDate", w: 11 },
  { h: "Stage source", k: "stageSrc", w: 16 }, { h: "SF", k: "sf", w: 11, num: N }, { h: "SF source", k: "sfSrc", w: 16 }, { h: "Delivery", k: "delivery", w: 12 },
  { h: "Delivery source", k: "deliverySrc", w: 16 }, { h: "Forward year", k: "fwdYear", w: 10 }, { h: "Year estimated?", k: "fwdYearEst", w: 10 },
  { h: "Stage probability (assumption)", k: "probability", w: 12 }, { h: "Entitlement only", k: "entitlement", w: 10 },
], rows.filter(r => !r.excluded).flatMap(r => r.allParts.map(p => ({ id: r.id, project: r.name, city: r.city, ...p }))));

sheet("Comparables", [
  { h: "ID", k: "id", w: 9 }, { h: "Project", k: "name", w: 34 }, { h: "City", k: "city", w: 14 }, { h: "Type", k: "type", w: 14 }, { h: "Stage", k: "stage", w: 16 },
  { h: "SF", k: "sf", w: 11, num: N }, { h: "Clear ht (ft)", k: "clearHt", w: 9 }, { h: "Docks", k: "docks", w: 7 }, { h: "Divisible to / min unit SF", k: "div", w: 12, num: N },
  { h: "Asking rent $/SF", k: "askingRent", w: 9 }, { h: "Sale $/SF", k: "salePsf", w: 9 }, { h: "Delivery", k: "delivery", w: 16 }, { h: "Spec notes", k: "specNotes", w: 70 },
], rows.filter(r => !r.excluded && (COMPETITIVE_TYPES.includes(r.type) || specs[r.id])).map(r => {
  const s = specRows.find(x => x.id === r.id) ?? {};
  return { ...r, clearHt: s.clearHt, docks: s.docks, div: s.divisibleTo ?? s.minUnit, askingRent: s.askingRent, salePsf: s.salePsf, specNotes: (s.notesAll ?? []).map(c => c.v).join("; ") };
}));

sheet("Not in CoStar", [{ h: "ID", k: "id", w: 9 }, { h: "Project", k: "project", w: 40 }, { h: "Building / phase", k: "building", w: 34 }, { h: "City", k: "city", w: 16 },
  { h: "Type", k: "type", w: 15 }, { h: "Stage", k: "stage", w: 17 }, { h: "SF", k: "sf", w: 11, num: N }, { h: "Why CoStar misses it", k: "why", w: 30 }, { h: "Confidence", k: "confidence", w: 11 }], beyond.notInCostar);
sheet("Not counted", [{ h: "ID", k: "id", w: 9 }, { h: "Project", k: "project", w: 40 }, { h: "Building / phase", k: "building", w: 34 }, { h: "Stage", k: "stage", w: 17 },
  { h: "SF", k: "sf", w: 11, num: N }, { h: "Why it is not in the totals", k: "why", w: 90 }], beyond.notCounted);
sheet("Lease comps", [{ h: "Address", k: "address", w: 46 }, { h: "Type", k: "type", w: 18 }, { h: "SF", k: "sf", num: N }, { h: "Signed", k: "signed" }, { h: "Rent $/SF/yr", k: "rent" }, { h: "Basis", k: "basis" }, { h: "Source", k: "src" }], leaseComps);
sheet("Sale comps", [{ h: "Address", k: "address", w: 46 }, { h: "Type", k: "type", w: 22 }, { h: "Built", k: "built" }, { h: "SF", k: "sf", num: N }, { h: "Sold", k: "sold" }, { h: "Price", k: "price", num: "$#,##0" }, { h: "$/SF", k: "psf" }, { h: "Cap %", k: "cap" }, { h: "Source", k: "src" }], saleComps);
sheet("Benchmarks", [{ h: "Metric", k: "metric", w: 30 }, { h: "Value", k: "value", num: "#,##0.##" }, { h: "Unit", k: "unit" }, { h: "Geography", k: "geography", w: 30 }, { h: "Period", k: "period" }, { h: "Source", k: "src", w: 16 }, { h: "Note", k: "note", w: 50 }], benchmarks);
sheet("Conflicts", [{ h: "ID", k: "id", w: 9 }, { h: "Project", k: "name", w: 36 }, { h: "Building / phase", k: "part", w: 30 }, { h: "Field", k: "field", w: 16 }, { h: "Claim A", k: "a", w: 40 }, { h: "Claim B", k: "b", w: 40 }], allConflicts);
sheet("Likely duplicates", [{ h: "A", k: "a" }, { h: "B", k: "b" }, { h: "Matched on", k: "how" }], duplicates);
sheet("ERP leads", [{ h: "Permit", k: "permit", w: 12 }, { h: "Project name", k: "name", w: 50 }, { h: "Status", k: "status" }, { h: "Rule", k: "rule", w: 22 }, { h: "Decision", k: "decision" }, { h: "Acres", k: "acres" }, { h: "Applicant (business)", k: "applicant", w: 30 }, { h: "Matched project", k: "matched", w: 12 }, { h: "Link", k: "link", w: 60 }], leads);
sheet("Sources", [{ h: "Key", k: "key", w: 18 }, { h: "Kind", k: "kind" }, { h: "As of", k: "asOf", w: 11 }, { h: "Title", k: "title", w: 70 }, { h: "Publisher", k: "publisher", w: 30 }, { h: "Access", k: "access" }, { h: "Licensed", k: "licensed" }, { h: "URL / file", k: "loc", w: 70 }],
  Object.entries(sources).map(([key, s]) => ({ key, ...s, loc: s.url ?? s.file ?? "" })));
sheet("Gaps", [{ h: "Source", k: "source", w: 36 }, { h: "Status", k: "status" }, { h: "Host", k: "host", w: 40 }, { h: "What happened", k: "detail", w: 70 }, { h: "What to request", k: "ask", w: 80 }], gaps);
sheet("Assumptions", [{ h: "Stage", k: "s", w: 20 }, { h: "Probability of delivery", k: "p" }, { h: "Months to delivery if undated", k: "m" },
  { h: "Observed median months (tracker)", k: "om" }, { h: "Observed range", k: "or", w: 12 }, { h: "Observed buildings", k: "on" }],
  STAGES.map(s => ({ s, p: STAGE_PROBABILITY[s], m: DEFAULT_MONTHS_TO_DELIVERY[s] ?? "", om: lags[s]?.median ?? "", or: lags[s] ? `${lags[s].min} to ${lags[s].max}` : "", on: lags[s]?.n ?? "" })));

await wb.xlsx.writeFile(join(OUT, "brevard-industrial-pipeline.xlsx"));

// ---------------------------------------------------------------- Markdown
const commentary = existsSync(join(ROOT, "data/commentary.md")) ? readFileSync(join(ROOT, "data/commentary.md"), "utf8").trim() : "";
const md = [];
md.push(`# Brevard Industrial Pipeline`, ``, `As of ${AS_OF}. Generated by \`node scripts/build.mjs\` from \`data/\`; do not edit.`, ``);
md.push(`## Totals`, ``,
  `| Measure | SF |`, `| --- | ---: |`,
  `| Pipeline (Proposed through Under Construction), buildings with known SF | ${fmt(totals.pipelineSf)} |`,
  `| of which outside the Spaceport (federal / Space Florida land) | ${fmt(totals.pipelineExSpaceportSf)} |`,
  `| of which Under Construction | ${fmt(totals.ucSf)} |`,
  `| of which for lease to any tenant (spec warehouse and flex) | ${fmt(totals.competitivePipelineSf)} |`,
  `| Risk-weighted pipeline (estimate, Inlet stage probabilities) | ${fmt(totals.riskWeightedSf)} |`,
  `| Delivered, last 36 months | ${fmt(totals.deliveredSf)} |`,
  `| Entitled capacity with no building plan (not in totals) | ${fmt(totals.entitledSf)} |`, ``,
  `${totals.pipelineProjects} projects in the pipeline; ${totals.pipelineNoSf} pipeline buildings or phases have no SF on record (flagged, not estimated).`, ``);
md.push(`## By city and stage (SF)`, ``, `| City | ${STAGES.join(" | ")} | Pipeline |`, `| --- | ${STAGES.map(() => "---:").join(" | ")} | ---: |`);
for (const k of cityOrder) { const c = byCity.get(k); md.push(`| ${k} | ${STAGES.map(s => c[s].sf ? fmt(c[s].sf) : (c[s].n.size ? "n/a" : "")).join(" | ")} | ${fmt(PIPE.reduce((t, s) => t + c[s].sf, 0))} |`); }
md.push(``, `## Expected deliveries by year`, ``, `| Year | Stated date SF | Estimated date SF | Risk-weighted SF | For lease SF | Owner / named user SF |`, `| --- | ---: | ---: | ---: | ---: | ---: |`);
forward.forEach(f => md.push(`| ${f.year} | ${fmt(f.statedSf)} | ${fmt(f.estSf)} | ${fmt(f.riskSf)} | ${fmt(f.competitiveSf)} | ${fmt(f.captiveSf)} |`));
md.push(``, `## Biggest pipeline projects`, ``, `| Project | City | Pipeline SF | Stage mix |`, `| --- | --- | ---: | --- |`);
biggest.forEach(x => md.push(`| ${x.r.name} | ${x.r.city} | ${fmt(x.sf)} | ${x.r.stageMix} |`));
const conf = Object.fromEntries(["High", "Medium", "Low"].map(c => [c, live.filter(r => r.confidence === c)]));
const pipeSfOf = r => r.parts.filter(p => PIPE.includes(p.stage) && !p.entitlement).reduce((t, p) => t + (p.sf ?? 0), 0);
const recheck = live.filter(r => r.stale || (r.confidence === "Low" && pipeSfOf(r) > 0)).sort((a, b) => pipeSfOf(b) - pipeSfOf(a));
md.push(``, `## Confidence and recheck list`, ``,
  `Confidence is the weaker of the sources behind a project's SF and its stage: High = a public record we read, or two or more sources with one we read; Medium = one source we read, or two or more summaries; Low = a single search summary or press item. Projects: ${conf.High.length} High, ${conf.Medium.length} Medium, ${conf.Low.length} Low (pipeline SF ${fmt(conf.Low.reduce((t, r) => t + pipeSfOf(r), 0))} on Low).`, ``,
  `Recheck first (Low confidence with pipeline SF, or no new source in ${STALE_MONTHS} months):`, ``,
  `| Project | Pipeline SF | Confidence | Newest evidence | Why |`, `| --- | ---: | --- | --- | --- |`,
  ...recheck.map(r => `| ${r.name} | ${fmt(pipeSfOf(r))} | ${r.confidence} | ${r.lastEvidence ?? ""} | ${[r.confidence === "Low" ? "thin sourcing" : "", r.stale ? "gone quiet" : ""].filter(Boolean).join("; ")} |`), ``,
  `## Delivery lags: assumed vs observed`, ``,
  `| From stage | Assumed months | Observed median | Range | Buildings |`, `| --- | ---: | ---: | --- | ---: |`,
  ...PIPE.map(s => `| ${s} | ${DEFAULT_MONTHS_TO_DELIVERY[s] ?? ""} | ${lags[s]?.median ?? ""} | ${lags[s] ? `${lags[s].min} to ${lags[s].max}` : ""} | ${lags[s]?.n ?? 0} |`), ``,
  `Observed = months from a stage date or construction start to delivery, for buildings recorded as delivered. Too few cases to replace the assumptions yet; add stage and start dates when recording deliveries so this fills in.`);
md.push(``, `## Beyond CoStar`, ``,
  `Each building is counted once. Of the ${fmt(totals.pipelineSf)} SF pipeline, ${fmt(beyond.pipe.inSf)} SF is in CoStar's report and ${fmt(beyond.pipe.outSf)} SF is not (adds to CoStar).`, ``,
  `| Stage | In CoStar (bldgs) | In CoStar SF | Not in CoStar (bldgs) | Not in CoStar SF |`, `| --- | ---: | ---: | ---: | ---: |`,
  ...beyond.byStage.map(b => `| ${b.stage}${b.stage === "Delivered" ? " (last 36 mo)" : ""} | ${b.inN} | ${fmt(b.inSf)} | ${b.outN} | ${fmt(b.outSf)} |`), ``,
  `Not in CoStar:`, ``, `| Project | Building | City | Stage | SF | Why CoStar misses it |`, `| --- | --- | --- | --- | ---: | --- |`,
  ...beyond.notInCostar.map(x => `| ${x.project} | ${x.building} | ${x.city} | ${x.stage} | ${x.sf == null ? "unknown" : fmt(x.sf)} | ${x.why} |`), ``,
  `Not counted in the totals (kept on the record):`, ``, `| Project | Building | Stage | SF | Why |`, `| --- | --- | --- | ---: | --- |`,
  ...beyond.notCounted.map(x => `| ${x.project} | ${x.building} | ${x.stage} | ${x.sf == null ? "" : fmt(x.sf)} | ${x.why} |`));
md.push(``, `## Reconciliation with CoStar under construction`, ``,
  `- CoStar under construction: ${fmt(recon.costarUc)} SF.`,
  `- This tracker, under construction: ${fmt(recon.oursUc)} SF, of which ${fmt(recon.oursUcCostarTracked)} SF are buildings CoStar also lists and ${fmt(recon.oursUcNotInCostar)} SF are owner-user and federal-land buildings CoStar does not track:`,
  ...recon.notInCostar.map(s => `  - ${s}`),
  `- Known differences on CoStar-listed buildings: Eyster Commons is counted once (CoStar lists the park and its Buildings 2 to 8 separately, +93,632 SF); Launch Commerce Center uses the developer's 137,000 SF (CoStar 175,000).`, ``);
if (commentary) md.push(`## Read`, ``, commentary, ``);
md.push(`## Conflicts between sources (${allConflicts.length})`, ``, ...allConflicts.map(c => `- ${c.name}${c.part ? `, ${c.part}` : ""}: ${c.field}: ${c.a} vs ${c.b}`), ``);
writeFileSync(join(OUT, "summary.md"), md.join("\n"));

const g = [`# Source Gaps and Requests`, ``, `As of ${AS_OF}. Generated from \`data/gaps.mjs\`.`, ``];
for (const x of gaps) g.push(`## ${x.source}`, ``, `- Status: ${x.status}`, `- Host: ${x.host}`, `- What happened: ${x.detail}`, `- Next step: ${x.ask}`, ``);
writeFileSync(join(OUT, "gaps.md"), g.join("\n"));

// ---------------------------------------------------------------- Site (artifact)
writeFileSync(join(OUT, "site/index.html"), renderSite(model));

const text = readFileSync(join(OUT, "summary.md"), "utf8") + readFileSync(join(OUT, "site/index.html"), "utf8");
if (/[—–]/.test(text)) { console.error("em or en dash in output"); process.exit(1); }
console.log(`built: ${rows.length} projects; pipeline ${fmt(totals.pipelineSf)} SF; UC ${fmt(totals.ucSf)} SF; ${allConflicts.length} conflicts; ${duplicates.length} likely duplicates`);
if (duplicates.length) console.log("likely duplicates (merge, or mark distinctFrom):", duplicates.map(d => `${d.a}~${d.b} (${d.how})`).join(", "));
