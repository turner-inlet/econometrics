// Shared importer helpers: industrial classification, business-name filter, file readers.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import ExcelJS from "exceljs";

// Industrial by name. Covers every industrial type: warehouse / distribution / logistics, flex,
// manufacturing / fabrication, aerospace / hangar / MRO, IOS / truck / equipment yards, cold storage.
export const INDUSTRIAL = /warehouse|distribut|logistic|industr|\bcommerce\b|business (center|park)|flex|manufactur|fabricat|factory|\bplant\b|truss|aggregate|concrete|asphalt|machin|aero|space exploration|space force|spaceport|rocket|launch|satellite (facility|processing|factory|integration)|hangar|\bmro\b|assembly|processing (facility|center)|outdoor storage|\bios\b|truck|equipment|contractor yard|cold storage|freezer|depot|recycl|innovation park|exploration park|blue origin|spacex|relativity|lockheed|northrop|l3harris|amazon|kuiper|firefly|astrotech/i;
// Names that match a keyword above but are not industrial supply.
export const NOT_INDUSTRIAL = /self[- ]?storage|mini[- ]?storage|church|school|apartment|residential|subdivision|single family|restoration|shoreline|culvert|dredg|seawall|dock\b|boat ramp|park and ride|space coast (high|middle)|credit union|surgery|irrigation|water (main|distribution)|plant city|treatment plant|wtp\b|wwtp/i;

export const isIndustrial = name => INDUSTRIAL.test(name ?? "") && !NOT_INDUSTRIAL.test(name ?? "");

// Keep an applicant / owner only when it reads as a business or public body; never a person.
const BUSINESS = /\b(llc|l\.l\.c|inc|corp|corporation|company|co\.|lp|llp|ltd|partners|group|holdings|development|properties|investments|enterprises|trust|authority|district|county|city of|town of|state|university|foundation|association|bank|capital|realty|industries|technologies|logistics|aerospace|space)\b/i;
export const businessOnly = s => (s && BUSINESS.test(s) ? s.trim() : null);

// HTTPS GET through the environment's proxy (curl honors HTTPS_PROXY and the CA bundle).
export function getJson(url, params = {}) {
  const args = ["-s", "-m", "180", "-G", "-A", "brevard-industrial-tracker", url];
  for (const [k, v] of Object.entries(params)) args.push("--data-urlencode", `${k}=${v}`);
  return JSON.parse(execFileSync("curl", args, { encoding: "utf8", maxBuffer: 256 * 1024 * 1024 }));
}

// Read a CSV or XLSX export into an array of objects keyed by header.
export async function readTable(file) {
  if (/\.xlsx?$/i.test(file)) {
    const wb = new ExcelJS.Workbook(); await wb.xlsx.readFile(file);
    const ws = wb.worksheets[0]; const rows = [];
    let head = null;
    ws.eachRow((row) => {
      const vals = row.values.slice(1).map(v => (v && typeof v === "object" && "text" in v ? v.text : v instanceof Date ? v.toISOString().slice(0, 10) : v));
      if (!head) { head = vals.map(v => String(v ?? "").trim()); return; }
      rows.push(Object.fromEntries(head.map((h, i) => [h, vals[i] ?? null])));
    });
    return rows;
  }
  return parseCsv(readFileSync(file, "utf8"));
}

export function parseCsv(text) {
  const rows = []; let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') q = false; else cell += ch; }
    else if (ch === '"') q = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") { if (ch === "\r" && text[i + 1] === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; }
    else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows.filter(r => r.some(c => c !== ""));
  return body.map(r => Object.fromEntries(head.map((h, i) => [h.trim(), r[i] ?? null])));
}

// Pick the first column whose header matches one of the patterns.
export const col = (row, ...pats) => {
  for (const p of pats) for (const k of Object.keys(row)) if (p.test(k)) return row[k];
  return null;
};
