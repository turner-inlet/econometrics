// Planning board and council agendas: industrial land-use items (rezonings, site plans,
// conditional uses, annexations, land-use amendments) from the open agenda APIs.
//
//   CivicClerk (cities):  https://<tenant>.api.civicclerk.com/v1/Events, /v1/Meetings/<agendaId>
//   Legistar (county):    https://webapi.legistar.com/v1/brevardfl/matters
//
// Returns review records only; nothing here edits data/projects.mjs. Vote results come from the
// minutes when the clerk has entered them (passFail on CivicClerk, MatterPassedDate on Legistar).
// West Melbourne, Rockledge and Palm Bay are not on these APIs (CivicPlus / no open API).
import { execFileSync } from "node:child_process";
import { getJson, businessOnly } from "./common.mjs";

export const CIVICCLERK = [
  { tenant: "titusvillefl", city: "Titusville" },
  { tenant: "cocoafl", city: "Cocoa" },
  { tenant: "melbournefl", city: "Melbourne" },
  { tenant: "cocoabeachfl", city: "Cocoa Beach" },
];

// A land-use action, and an industrial signal in its title or staff text.
export const LAND_USE = /rezon|zoning|site plan|conditional use|special exception|small scale|large scale|future land use|comprehensive plan amend|annex|planned (unit|industrial|development)|\bpud\b|\bpid\b|development agreement|binding (site|development)|preliminary plat/i;
export const INDUSTRIAL_TEXT = /industrial|warehous|\bm-1\b|\bm-2\b|\bi-1\b|\biu\b|\biu-1\b|\bpip\b|\bmu-i\b|logistic|distribution (center|facility)|manufactur|flex space|outdoor storage|contractor yard|truck (terminal|parking)/i;
// Clearly not industrial supply.
const NOT_SUPPLY = /self[- ]?storage|mini[- ]?warehouse|residential|single[- ]family|multi[- ]family|townhom|apartment|church|school/i;
// Never supply, whatever zoning the item mentions.
const NEVER = /\bbeer\b|\bwine\b|alcohol|liquor|treatment plant|water plant|\bsigns?\b/i;

const text = html => String(html ?? "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&rsquo;/g, "'").replace(/&[a-z]+;/g, " ").replace(/\s+/g, " ").trim();
const ADDRESS = /\b\d{2,6}\s+(?:[NSEW]\.?\s+)?[A-Z0-9][\w.']*(?:\s+[A-Z][\w.']*){0,3}\s+(?:Road|Rd|Avenue|Ave|Boulevard|Blvd|Drive|Dr|Parkway|Pkwy|Pky|Highway|Hwy|Street|St|Way|Lane|Ln|Circle|Cir|Court|Ct|Place|Pl)\b\.?(?:\s+(?:NE|NW|SE|SW|N|S|E|W)\b)?/;
const PARCEL = /\b\d{2}-\d{2}-\d{2}-[\w*]{2}-[\w*]+-[\w.*]+\b/g;

// Business names only: drop people from "[Role: person, business]" brackets, person-only
// parentheticals and a person-led "X requests ...". Never store individuals' names.
const SUFFIX = /^\s*(llc|l\.l\.c|inc|corp|lp|llp|ltd|p\.?a)\.?\s*$/i;
function businessNames(v) {
  const parts = []; for (const raw of v.split(/;|\band\b(?=\s+[A-Z][a-z]+\s+[A-Z])|,/)) { const t = raw.trim(); if (!t) continue; if (SUFFIX.test(t) && parts.length) parts[parts.length - 1] += ", " + t; else parts.push(t); }
  return parts.filter(x => businessOnly(x)).join("; ");
}
const NAMED_USE = /storage|repair|services|equipment|ventures|construction|systems|outdoor|aerospace|industr|logistic/i;
export function scrub(s) {
  return String(s)
    .replace(/\[([^\]]*)\]/g, (m, inner) => { const k = inner.indexOf(":"); if (k < 0) return businessOnly(inner) ? m : ""; const biz = businessNames(inner.slice(k + 1)); return biz ? `[${inner.slice(0, k).trim()}: ${biz}]` : ""; })
    .replace(/\(([^()]*)\)/g, (m, inner) => (/\d/.test(inner) || businessOnly(inner) || /hearing|district|tabled|quasi|legislative|continued|postpone/i.test(inner) ? m : ""))
    .replace(/^([^()\[\]]*?)\s+(requests?|(?:is|are) requesting|seeks?)(?=\s+(?:a|an|the|to|two|three|four|approval)\b)/, (m, who, verb) => `${businessOnly(who) || NAMED_USE.test(who) || LAND_USE.test(who) ? who : /^are\b/.test(verb) ? "Applicants" : "Applicant"} ${verb}`)
    .replace(/\s+/g, " ").trim();
}

// Keep land-use actions whose title or staff text signals industrial use.
export function keep(title, body = "") {
  if (!LAND_USE.test(title)) return false;
  if (NEVER.test(title)) return false;
  if (NOT_SUPPLY.test(title) && !INDUSTRIAL_TEXT.test(title)) return false;
  return INDUSTRIAL_TEXT.test(`${title} ${body}`);
}

export const CASE = /\b(?:[A-Z]{2,5}\s?\d{2,4}-\d{2,5}|\d{2}[ZV]\d{5}|(?:Ordinance|Resolution) No\. \d+-\d{4})\b/g;
const OUTCOME = /(approv\w*|recommend\w* (?:approval|denial)|deni\w*|motion (?:carried|failed|passed)|carried|failed|postpon\w*|continued|tabled|withdrawn)/i;
const fileText = (tenant, fileId) => execFileSync("curl", ["-s", "-m", "120", "-A", "brevard-industrial-tracker", `https://${tenant}.api.civicclerk.com/v1/Meetings/GetMeetingFileStream(fileId=${fileId},plainText=true)`], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });

// Numbered items from a plain-text agenda: "  8. Rezoning Amendment Request ..." up to the next number.
function agendaItems(txt) {
  const clean = txt.replace(/\r/g, "").replace(/\n\s*Page \d+ of \d+[\s\S]*?\d{4}\s*\n/g, "\n");
  const out = []; const re = /^\s{0,12}(\d{1,2}|[A-Z])\.\s+(.+(?:\n(?!\s{0,12}(?:\d{1,2}|[A-Z])\.\s).*)*)/gm;
  let m; while ((m = re.exec(clean))) out.push({ outline: m[1], item: m[2].replace(/\s+/g, " ").trim() });
  return out;
}
// The outcome for a case number from the minutes text, if the clerk has posted minutes.
function outcomeIn(minutes, item) {
  if (!minutes) return null;
  for (const c of new Set(item.match(CASE) ?? [])) {
    const at = minutes.indexOf(c); if (at < 0) continue;
    const win = minutes.slice(at, at + 2500).replace(/\s+/g, " ");
    const o = win.match(OUTCOME); if (o) return `minutes: ${o[1].toLowerCase()}`;
  }
  return null;
}

function civicClerk({ tenant, city }, since, until) {
  const base = `https://${tenant}.api.civicclerk.com/v1`;
  // The API pages at 15 events: follow @odata.nextLink to the end.
  const ev = [];
  let page = getJson(`${base}/Events`, {
    $filter: `startDateTime ge ${since}T00:00:00Z and startDateTime le ${until}T23:59:59Z and agendaId gt 0`,
    $orderby: "startDateTime desc", $top: "500",
  });
  for (let n = 0; n < 100; n++) {
    ev.push(...(page.value ?? []));
    if (!page["@odata.nextLink"]) break;
    page = getJson(page["@odata.nextLink"]);
  }
  const out = [];
  for (const e of ev) {
    if (/cancel/i.test(e.eventName) || !/planning|zoning|council|commission|board of adjust|local planning/i.test(e.eventName)) continue;
    const link = `https://${tenant}.portal.civicclerk.com/event/${e.id}/overview`, date = e.startDateTime.slice(0, 10);
    const files = e.publishedFiles ?? [];
    const minF = files.find(f => /minutes/i.test(f.type)), agF = files.find(f => f.type === "Agenda");
    let minutes = null; if (minF) { try { minutes = fileText(tenant, minF.fileId); } catch { /* minutes not readable */ } }
    const found = [];
    let m; try { m = getJson(`${base}/Meetings/${e.agendaId}`); } catch { m = { items: [] }; }
    const walk = items => { for (const it of items ?? []) {
      if (!it.isSection) {
        const name = text(it.agendaObjectItemName), body = text(`${it.agendaObjectItemDescription ?? ""} ${it.agendaObjectItemHtmlContent ?? ""} ${it.recommendedActions ?? ""}`);
        if (name && keep(name, body)) found.push({ outline: it.agendaObjectItemOutlineNumberFull ?? it.agendaObjectItemOutlineNumber ?? "", item: name, body,
          ordinance: it.ordinanceFormattedNumber || it.resolutionFormattedNumber || null, result: it.passFail ? String(it.passFail) : null });
      }
      walk(it.childItems);
    } };
    walk(m.items);
    // Some boards publish only the agenda document: read its plain text instead.
    if (!found.length && agF) {
      let t = ""; try { t = fileText(tenant, agF.fileId); } catch { /* no text */ }
      for (const a of agendaItems(t)) if (keep(a.item)) found.push({ ...a, body: "", ordinance: null, result: null });
    }
    for (const f of found) {
      const all = `${f.item} ${f.body}`;
      out.push({
        source: "CivicClerk", jurisdiction: city, body: e.eventName, date, item: scrub(f.item).slice(0, 700), outline: f.outline,
        ordinance: f.ordinance, result: (f.result && f.result !== "0" ? f.result : null) || outcomeIn(minutes, all),
        address: (f.item.match(ADDRESS) ?? f.body.match(ADDRESS) ?? [null])[0],
        parcels: [...new Set([...all.matchAll(PARCEL)].map(x => x[0]))], link,
      });
    }
  }
  return out;
}

function legistar(since) {
  const rows = getJson("https://webapi.legistar.com/v1/brevardfl/matters", {
    $filter: `MatterAgendaDate ge datetime'${since}'`, $orderby: "MatterAgendaDate desc", $top: "1000",
  });
  return rows.filter(r => keep(text(r.MatterTitle))).map(r => {
    const name = scrub(text(r.MatterTitle));
    return {
      source: "Legistar", jurisdiction: "Brevard County", body: r.MatterBodyName, date: (r.MatterAgendaDate ?? r.MatterIntroDate ?? "").slice(0, 10), item: name,
      outline: r.MatterFile ?? "", ordinance: r.MatterEnactmentNumber || null,
      result: r.MatterPassedDate ? `passed ${r.MatterPassedDate.slice(0, 10)}` : null, status: r.MatterStatusName || null,
      address: (name.match(ADDRESS) ?? [null])[0], parcels: [...new Set([...name.matchAll(PARCEL)].map(x => x[0]))],
      link: `https://brevardfl.legistar.com/LegislationDetail.aspx?ID=${r.MatterId}&GUID=${r.MatterGuid}`,
    };
  });
}

export function fetchAgendas({ since, until }) {
  const out = [], errors = [];
  for (const t of CIVICCLERK) { try { out.push(...civicClerk(t, since, until)); } catch (e) { errors.push(`${t.city}: ${e.message.split("\n")[0]}`); } }
  try { out.push(...legistar(since)); } catch (e) { errors.push(`Brevard County (Legistar): ${e.message.split("\n")[0]}`); }
  out.sort((a, b) => b.date.localeCompare(a.date));
  return { items: out, errors };
}
