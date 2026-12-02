// Run one importer. Importers never edit data/projects.mjs: they write candidates and a review
// list (staging/<importer>-<date>.md) of matched projects, value differences and new leads, which
// a person (or Claude) folds into the canonical records by hand.
//
//   node scripts/import.mjs sjrwmd-gis [--since 2024-12-01]         live pull, writes data/erp-leads.json
//   node scripts/import.mjs sjrwmd-export <file.xlsx|csv>          ePermitting Regulatory Search export
//   node scripts/import.mjs costar-export <file.xlsx|csv>          CoStar property list export
//   node scripts/import.mjs fdep-noi [--since 2024-12-01]          FDEP construction NOIs and dewatering permits -> data/noi-leads.json
//   node scripts/import.mjs agendas [--since 2025-06-01] [--until <date>]   city and county agenda items
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { projects } from "../data/projects.mjs";
import { matchRecord } from "../lib/match.mjs";
import { fetchBrevard, toLeads } from "../importers/sjrwmd-gis.mjs";
import { readTable, col, isIndustrial, businessOnly } from "../importers/common.mjs";
import { fetchAgendas, CASE } from "../importers/agendas.mjs";
import { fetchBrevardNois, toNoiLeads } from "../importers/fdep-noi.mjs";
import { parcelAt, cityAt, isIndustrialUse } from "../importers/brevard-gis.mjs";
import { readFileSync } from "node:fs";
import { isIndustrial as industrialName } from "../importers/common.mjs";
import { normName } from "../lib/match.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const [, , which, file] = process.argv;
const opt = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const today = new Date().toISOString().slice(0, 10);

function matchAll(recs) {
  return recs.map(r => {
    const hit = projects.find(p => matchRecord(r, p) || (r.applicant && (p.developer ?? []).some(c => String(c.v).toLowerCase().includes(r.applicant.toLowerCase().replace(/,? llc$/, "")))));
    return { ...r, matched: hit?.id ?? null };
  });
}

function review(name, recs, fields) {
  mkdirSync(join(ROOT, "staging"), { recursive: true });
  const md = [`# ${name} import, ${today}`, ``, `${recs.length} industrial records; ${recs.filter(r => r.matched).length} matched to a project; ${recs.filter(r => !r.matched).length} new.`, ``,
    `## New (not on any project): add a project, or ignore`, ``, ...recs.filter(r => !r.matched).map(r => `- ${fields(r)}`), ``,
    `## Matched: check each value against the project's claims`, ``, ...recs.filter(r => r.matched).map(r => `- ${r.matched}: ${fields(r)}`), ``];
  const out = join(ROOT, "staging", `${name}-${today}.md`);
  writeFileSync(out, md.join("\n"));
  console.log(`review list: ${out}`);
}

if (which === "sjrwmd-gis") {
  const all = fetchBrevard();
  const leads = matchAll(toLeads(all, opt("--since", "2024-12-01")).map(l => ({ ...l, address: null })));
  writeFileSync(join(ROOT, "data/erp-leads.json"), JSON.stringify(leads, null, 1) + "\n");
  console.log(`SJRWMD: ${all.length} Brevard ERP records; ${leads.length} industrial leads written to data/erp-leads.json`);
  review("sjrwmd-gis", leads, r => `${r.permit} ${r.name} (${r.status}${r.decision ? " " + r.decision : ""}, ${r.acres ?? "?"} ac${r.applicant ? ", " + r.applicant : ""}) ${r.link}`);
} else if (which === "sjrwmd-export") {
  const rows = await readTable(file);
  const recs = matchAll(rows.map(r => ({
    permit: col(r, /app.*(no|num)/i, /permit/i), name: col(r, /proj.*n(a)?m/i, /project/i), status: col(r, /stat/i),
    received: col(r, /rec(ei)?v/i), issued: col(r, /issue|decision/i), acres: col(r, /acre/i), applicant: businessOnly(col(r, /applicant|permittee|owner/i)),
    address: col(r, /site|loc|addr/i), parcels: [col(r, /parcel/i)].filter(Boolean),
  })).filter(r => isIndustrial(r.name)));
  review("sjrwmd-export", recs, r => `${r.permit} ${r.name} (${r.status}, received ${r.received ?? "?"}, issued ${r.issued ?? "?"}, ${r.acres ?? "?"} ac)`);
} else if (which === "fdep-noi") {
  // Every construction NOI or dewatering permit since the cut-off, placed on its county parcel;
  // kept when the name or the parcel's land use is industrial, then matched to projects by
  // parcel, address, name, or distance (within 150 m of a mapped project).
  const all = fetchBrevardNois();
  const since = opt("--since", "2024-12-01");
  const geo = JSON.parse(readFileSync(join(ROOT, "data/geo.json"), "utf8")).projects;
  const km = (a, b) => { const R = 6371, r = x => x * Math.PI / 180, dLat = r(b.lat - a.lat), dLon = r(b.lon - a.lon); return 2 * R * Math.asin(Math.sqrt(Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLon / 2) ** 2)); };
  const leads = [];
  for (const l of toNoiLeads(all, since, () => true)) {
    let pc = null; try { pc = parcelAt(l.lon, l.lat); } catch { /* GIS miss */ }
    const use = pc ? `${pc.USE_CODE ?? ""} ${pc.USE_CODE_DESCRIPTION ?? ""}`.trim() : null;
    if (!industrialName(l.name) && !isIndustrialUse(pc?.USE_CODE)) continue;
    let city = null; try { city = cityAt(l.lon, l.lat); } catch { /* GIS miss */ }
    const rec = { ...l, city, parcel: pc?.PARCEL_ID ?? null, parcelAcres: pc?.ACRES ?? null, use, situs: pc ? [pc.STREET_NUMBER, pc.STREET_NAME, pc.STREET_TYPE].filter(Boolean).join(" ") : null };
    const hit = projects.find(p => matchRecord({ name: rec.name, address: rec.situs, parcels: [rec.parcel].filter(Boolean) }, p)) ??
      projects.find(p => geo[p.id] && km(geo[p.id], rec) < 0.15);
    leads.push({ ...rec, matched: hit?.id ?? null });
  }
  writeFileSync(join(ROOT, "data/noi-leads.json"), JSON.stringify(leads, null, 1) + "\n");
  console.log(`FDEP: ${all.length} Brevard construction records; ${leads.length} industrial since ${since} written to data/noi-leads.json`);
  review("fdep-noi", leads, r => `${r.issued} ${r.noi} ${r.name} (${r.kind}, ${r.size}) | ${r.city ?? ""} | parcel ${r.parcel ?? "?"} (${r.parcelAcres ?? "?"} ac, ${r.use ?? "use ?"}) | ${r.situs ?? ""}`);
} else if (which === "agendas") {
  const until = opt("--until", new Date(Date.now() + 45 * 864e5).toISOString().slice(0, 10));
  const { items, errors } = fetchAgendas({ since: opt("--since", "2025-06-01"), until });
  // Match on a case number already in a project's record (e.g. PLAN2026-0009), else a project
  // name or alias that appears in the item text.
  const recs = items.map(r => {
    const cases = r.item.match(CASE) ?? [], it = normName(r.item);
    const hit = projects.find(p => cases.some(c => JSON.stringify(p).includes(c))) ??
      projects.find(p => [p.name, ...(p.aliases ?? [])].some(n => normName(n).length > 10 && it.includes(normName(n))));
    return { ...r, matched: hit?.id ?? null };
  });
  for (const e of errors) console.log(`skipped ${e}`);
  console.log(`agendas: ${recs.length} industrial land-use items (${recs.filter(r => r.result).length} with a recorded result)`);
  review("agendas", recs, r => `${r.date} ${r.jurisdiction}, ${r.body}${r.outline ? " " + r.outline : ""}: ${r.item}${r.ordinance ? " [" + r.ordinance + "]" : ""}${r.result ? " (result: " + r.result + ")" : r.status ? " (status: " + r.status + ")" : ""}${r.address ? " | " + r.address : ""} ${r.link}`);
} else if (which === "costar-export") {
  const rows = await readTable(file);
  const recs = matchAll(rows.map(r => ({
    name: col(r, /property name|building name/i) ?? col(r, /address/i), address: col(r, /^(property )?address/i), city: col(r, /^city/i),
    sf: Number(String(col(r, /rba|building sf|bldg sf/i) ?? "").replace(/[^0-9.]/g, "")) || null,
    status: col(r, /construction status|building status/i), start: col(r, /construction start/i), delivery: col(r, /deliver|year built|complet/i),
    clearHt: col(r, /ceiling|clear/i), docks: col(r, /dock/i), parcels: [col(r, /parcel/i)].filter(Boolean), owner: businessOnly(col(r, /owner/i)),
  })));
  review("costar-export", recs, r => `${r.name} | ${r.address ?? ""}, ${r.city ?? ""} | ${r.sf ?? "?"} SF | ${r.status ?? ""} | start ${r.start ?? "?"} | delivery ${r.delivery ?? "?"} | clear ${r.clearHt ?? "?"} | docks ${r.docks ?? "?"}`);
} else {
  console.log("usage: node scripts/import.mjs <sjrwmd-gis | sjrwmd-export FILE | costar-export FILE> [--since YYYY-MM-DD]");
  process.exit(1);
}
