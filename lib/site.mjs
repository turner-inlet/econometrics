// Renders the interactive tracker page (published as a claude.ai artifact). Generated; the page
// carries its data inline, so rebuild + republish is the whole refresh. Styling follows Inlet's
// McCarley board (navy header, cyan accent, Public Sans, white cards).

export function renderSite(m) {
  const data = {
    asOf: m.asOf,
    stages: m.stages,
    rows: m.rows.map(r => ({
      id: r.id, name: r.name, aliases: r.aliases, developer: r.developer, address: r.address, parcels: r.parcels, city: r.city, cityBasis: r.cityBasis,
      submarket: r.submarket, acres: r.acres, type: r.type, excluded: r.excluded, stage: r.stage, stageMix: r.stageMix,
      sf: r.sf, delivery: r.delivery, notes: r.notes, conflicts: r.conflicts,
      costar: r.costar, notInTotals: r.notInTotals, confidence: r.confidence, confSf: r.confSf, confStage: r.confStage, lastEvidence: r.lastEvidence, stale: r.stale,
      parts: r.allParts.map(p => ({ name: p.name, type: p.type, competitive: p.competitive, stage: p.stage, stageDate: p.stageDate,
        sf: p.sf, sfSrc: p.sfSrc, stageSrc: p.stageSrc, delivery: p.delivery, deliverySrc: p.deliverySrc, q: p.q, qEst: p.qEst, qYearOnly: p.qYearOnly, qOverdue: p.qOverdue,
        entitlement: p.entitlement, recent: r.parts.includes(p), start: p.start,
        inCostar: p.inCostar })),
    })),
    raw: Object.fromEntries(m.raw.map(p => [p.id, { developer: p.developer ?? [], acres: p.acres ?? [], totalSf: p.totalSf ?? [], links: p.links ?? [],
      parts: p.parts.map(x => ({ name: x.name, sf: x.sf ?? [], stage: x.stage ?? [], delivery: x.delivery ?? [], start: x.start ?? [] })) }])),
    specs: m.specs,
    sources: Object.fromEntries(Object.entries(m.sources).map(([k, s]) => [k, { t: s.title, p: s.publisher, u: s.url ?? null, f: s.file ?? null, d: s.asOf, k: s.kind, a: s.access, l: !!s.licensed }])),
    costarQ: m.costarQ,
    commentary: m.commentaryMd.split("\n").filter(l => l.startsWith("- ")).map(l => l.slice(2)),
    recon: { costarUc: m.recon.costarUc }, assumptions: m.assumptions, lags: m.lags, staleMonths: m.staleMonths,
  };
  return TEMPLATE.replace("__DATA__", JSON.stringify(data).replace(/</g, "\\u003c"));
}

const TEMPLATE = String.raw`<title>Brevard Industrial Pipeline</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Public+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap">
<style>
/* Layout: Inlet board look. Navy header, then a filter bar and three tabs: supply by quarter (bars open the buildings), map and projects, sources. */
:root{
  --navy:#0a2538; --bg:#ffffff; --col:#eeeeec; --surface:#ffffff;
  --ink:#12293a; --muted:#54626b; --faint:#8a959c; --border:#dcdbd8;
  --accent:#3cadd1; --accent-ink:#1c7fa0; --hdr-ink:#eef3f4; --hdr-soft:#aebdc4; --hdr-accent:#3cadd1;
  --s0:#c9d6dd; --s1:#93b7c8; --s2:#4f9cbb; --s3:#1c7fa0; --s4:#b58a2a;
  --cs-del:#12293a; --cs-abs:#c0533f; --vac:#b8862b; --land:#f4f4f2; --city:#e4eef2; --cityline:#b9cfd8;
  --warn:#b8862b; --warn-soft:#f8eed8; --bad:#c0533f; --bad-soft:#f7e1dc; --ok:#37886a;
  --shadow:0 1px 2px rgba(10,37,56,.10),0 3px 10px rgba(10,37,56,.06);
  --mono:"IBM Plex Mono",ui-monospace,monospace;
}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){
  --navy:#0d2b40; --bg:#06151f; --col:#0e2431; --surface:#143040; --ink:#e9eef1; --muted:#93a6ae; --faint:#6a7c85; --border:#213847;
  --accent:#3cadd1; --accent-ink:#5cc3e0; --s0:#2c4655; --s1:#3f6f86; --s2:#3f97b8; --s3:#5cc3e0; --s4:#d3aa47;
  --cs-del:#e9eef1; --cs-abs:#d6715a; --vac:#d9b04a; --land:#0e2431; --city:#16384a; --cityline:#2a5367;
  --warn:#d9b04a; --warn-soft:#33290f; --bad:#d6715a; --bad-soft:#3a1d17; --ok:#55a986; --shadow:0 1px 2px rgba(0,0,0,.4),0 3px 12px rgba(0,0,0,.3); color-scheme:dark}}
:root[data-theme="dark"]{
  --navy:#0d2b40; --bg:#06151f; --col:#0e2431; --surface:#143040; --ink:#e9eef1; --muted:#93a6ae; --faint:#6a7c85; --border:#213847;
  --accent:#3cadd1; --accent-ink:#5cc3e0; --s0:#2c4655; --s1:#3f6f86; --s2:#3f97b8; --s3:#5cc3e0; --s4:#d3aa47;
  --cs-del:#e9eef1; --cs-abs:#d6715a; --vac:#d9b04a; --land:#0e2431; --city:#16384a; --cityline:#2a5367;
  --warn:#d9b04a; --warn-soft:#33290f; --bad:#d6715a; --bad-soft:#3a1d17; --ok:#55a986; --shadow:0 1px 2px rgba(0,0,0,.4),0 3px 12px rgba(0,0,0,.3); color-scheme:dark}
*{box-sizing:border-box}
body{background:var(--bg);color:var(--ink);font-family:"Public Sans",system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:14px;line-height:1.46;margin:0}
body::before{content:"";position:fixed;inset:0 0 auto;height:env(safe-area-inset-top,0px);z-index:30;background:var(--navy)}
header.top{position:sticky;top:env(safe-area-inset-top,0px);z-index:20;background:radial-gradient(120% 140% at 88% -20%,rgba(60,173,209,.26),transparent 60%),var(--navy);border-bottom:3px solid var(--accent);padding-block:15px;margin-bottom:16px}
.top-inner,.wrap{max-width:1280px;margin:0 auto;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}
.top-inner{display:flex;flex-wrap:wrap;gap:4px 14px;align-items:center}
.eyebrow{font-size:.63rem;font-weight:600;letter-spacing:.24em;text-transform:uppercase;color:var(--hdr-accent);margin:0}
h1{font-size:1.4rem;font-weight:600;letter-spacing:-.005em;color:var(--hdr-ink);margin:0}
.asof{margin-left:auto;font-size:.75rem;color:var(--hdr-soft);text-align:right}
.hsub{flex-basis:100%;color:var(--hdr-soft);font-size:.82rem;margin:6px 0 0;max-width:80ch}
.wrap{padding-block:0 50px}
h2{font-size:.78rem;font-weight:700;margin:0 0 8px;text-transform:uppercase;letter-spacing:.08em;color:var(--accent-ink)}
.note{color:var(--muted);font-size:13px}
.tag{font-size:11.5px;color:var(--muted)}
.num{font-family:var(--mono);font-variant-numeric:tabular-nums}
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin-bottom:14px}
.tile{background:var(--surface);border:1px solid var(--border);border-radius:8px;box-shadow:var(--shadow);padding:12px 14px;display:flex;flex-direction:column;gap:2px;min-width:0}
.tile .k{font-size:.68rem;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:var(--muted)}
.tile .v{font-family:var(--mono);font-size:22px}
.tile .n{font-size:12px;color:var(--muted)}
.bar{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;margin-bottom:6px}
.fg{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.sel{display:inline-flex;align-items:center;gap:6px}.sel>span{font-size:.68rem;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:var(--muted)}
.est{color:var(--faint);font-style:italic}.chk{display:inline-flex;align-items:center;gap:6px;font-size:13px;color:var(--ink);cursor:pointer}.chk input{width:15px;height:15px;accent-color:var(--accent-ink)}
.sel select{font:inherit;font-size:13px;padding:5px 8px;border:1px solid var(--border);border-radius:6px;background:var(--surface);color:var(--ink)}
.fg>span{font-size:.68rem;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:var(--muted)}
.chip{font:inherit;font-size:12.5px;font-weight:600;border:1px solid var(--border);background:var(--surface);color:var(--ink);border-radius:999px;padding:4px 11px;cursor:pointer}
.chip[aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:#06151f}
.chip:focus-visible,button:focus-visible,input:focus-visible,tr:focus-visible,.seg:focus-visible,.dot:focus-visible,.col:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
input[type=search]{font:inherit;font-size:13px;padding:6px 11px;border:1px solid var(--border);background:var(--surface);color:var(--ink);border-radius:999px;width:230px;max-width:100%}
.tabs{display:flex;gap:6px;border-bottom:1px solid var(--border);margin:8px 0 16px;overflow-x:auto}
.tab{flex:0 0 auto;font:inherit;font-size:.9rem;font-weight:600;cursor:pointer;color:var(--muted);background:transparent;border:0;border-bottom:3px solid transparent;padding:9px 14px;margin-bottom:-1px;border-radius:6px 6px 0 0}
.tab:hover{color:var(--ink);background:var(--col)}
.tab[aria-selected="true"]{color:var(--accent-ink);border-bottom-color:var(--accent)}
.card{background:var(--surface);border:1px solid var(--border);border-radius:8px;box-shadow:var(--shadow);padding:14px 16px;min-width:0}
.grid2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px}
@media (max-width:900px){.grid2{grid-template-columns:minmax(0,1fr)}}
.legend{display:flex;flex-wrap:wrap;gap:12px;font-size:12px;color:var(--muted);margin:6px 0 8px}
.legend i{display:inline-block;width:11px;height:11px;margin-right:5px;vertical-align:-1px;border-radius:2px}
.chartwrap{overflow-x:auto}
svg text{fill:var(--muted);font-family:var(--mono);font-size:11px}
svg .clabel{font-family:"Public Sans",system-ui,sans-serif;font-size:10.5px;fill:var(--faint)}
.seg,.dot{cursor:pointer}
.seg:hover{stroke:var(--ink);stroke-width:1.5}
.dot:hover{stroke:var(--ink);stroke-width:2}
.col{cursor:pointer;fill:transparent}
.col:hover{fill:var(--col)}
.col.sel{fill:var(--col)}
.tbl{overflow-x:auto;border:1px solid var(--border);border-radius:8px;background:var(--surface)}
table{border-collapse:collapse;width:100%;font-size:13px}
th,td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--border);vertical-align:top}
tr:last-child td{border-bottom:0}
th{font-size:.68rem;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);font-weight:700;background:var(--surface);cursor:pointer;white-space:nowrap}
td.r,th.r{text-align:right}.pill .sm{display:none}
@media (max-width:640px){#p-map th:nth-child(2),#p-map td:nth-child(2),#p-map th:nth-child(3),#p-map td:nth-child(3),#p-map th:nth-child(5),#p-map td:nth-child(5),#p-map th:nth-child(6),#p-map td:nth-child(6),#p-map th:nth-child(8),#p-map td:nth-child(8){display:none}#p-map tr.wsep td{display:table-cell}#p-map th,#p-map td{padding:8px 5px}#p-map table{font-size:12px}#p-map .num{font-size:11.5px}#p-map td .pill{max-width:64px}#p-map .pill .lg{display:none}#p-map .pill .sm{display:inline}#p-map td .pill{white-space:normal;text-align:center;font-size:10px;padding:2px 6px}}
tr.click{cursor:pointer}
tr.click:hover{background:var(--col)}
.pill{display:inline-block;font-size:11px;font-weight:600;padding:2px 8px;border-radius:999px;white-space:nowrap;border:1px solid transparent}
.st-Proposed,.st-Approved,.st-Permitted{background:var(--s0);color:var(--ink)}
.st-Under{background:var(--s3);color:#fff}.st-Delivered{background:var(--s4);color:#fff}.st-Entitled{border-color:var(--faint);color:var(--muted)}
.flag{background:var(--warn-soft);color:var(--warn)}.conf-High{border-color:var(--border);color:var(--muted)}.conf-Medium{border-color:var(--faint);color:var(--ink)}.conf-Low{background:var(--warn-soft);color:var(--warn)}
tr.dim td{color:var(--faint);background:var(--col)}tr.dim td:first-child{box-shadow:inset 4px 0 0 var(--faint)}tr.dim b{font-weight:500;color:var(--muted)}tr.dim .tag{color:var(--faint)}tr.dim:hover td{background:var(--border)}
tr.wsep td{background:var(--surface);color:var(--muted);font-size:.68rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;padding-top:14px;border-bottom:1px solid var(--faint)}
.claims li.sup .val{text-decoration:line-through;color:var(--faint)}.flag.bad{background:var(--bad-soft);color:var(--bad)}
.drawer{position:fixed;top:0;right:0;bottom:0;width:min(620px,100%);background:var(--surface);border-left:3px solid var(--accent);overflow-y:auto;z-index:40;
  padding:calc(16px + env(safe-area-inset-top,0px)) max(18px,env(safe-area-inset-right,0px)) calc(30px + env(safe-area-inset-bottom,0px)) 18px;box-shadow:-12px 0 30px rgba(10,37,56,.25)}
.drawer h3{font-size:1.25rem;font-weight:600;margin:0 34px 4px 0}
.drawer .close{position:absolute;top:calc(12px + env(safe-area-inset-top,0px));right:max(14px,env(safe-area-inset-right,0px));font:inherit;font-size:18px;background:none;border:1px solid var(--border);border-radius:6px;color:var(--ink);width:32px;height:32px;cursor:pointer}
.field{border-top:1px solid var(--border);padding:8px 0}
.field>.fk{font-size:.68rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--muted)}
.claims{list-style:none;margin:4px 0 0;padding:0;display:flex;flex-direction:column;gap:3px}
.claims li{display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}
.claims .val{font-weight:500}.claims .val.n{font-family:var(--mono);font-weight:400}
.claims .cn{flex-basis:100%;margin-top:-2px}
.dsum{margin:8px 0 4px;font-size:13px}
.claims .win::before{content:"\2713 ";color:var(--ok)}
.src{font-size:12px;color:var(--accent-ink);text-decoration:none;border-bottom:1px dotted var(--accent-ink)}
.src.nolink{color:var(--muted);border:none}
.part{border:1px solid var(--border);border-radius:6px;padding:8px 10px;margin-top:8px}
.part h4{margin:0 0 4px;font-size:13px}
.scrim{position:fixed;inset:0;background:rgba(6,21,31,.35);z-index:39}
.callout{border:1px solid var(--border);border-left:4px solid var(--accent);border-radius:6px;padding:7px 12px;background:var(--surface);margin:10px 0;font-size:13px}
.callout.bad{border-left-color:var(--bad);background:var(--bad-soft)}
details{margin-top:16px}
summary{cursor:pointer;font-size:.78rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--accent-ink)}
.read li{margin-bottom:6px}
@media (max-width:560px){header.top{padding-block:9px}h1{font-size:1.1rem}.eyebrow{font-size:.56rem}}
@media (prefers-reduced-motion:no-preference){.drawer{animation:in .18s ease-out}@keyframes in{from{transform:translateX(30px);opacity:.6}}}
</style>
<header class="top"><div class="top-inner">
  <h1>Brevard Industrial Pipeline</h1>
  <div class="asof" title="Includes CoStar and LBR data licensed to Inlet">As of <span id="asof"></span> · Internal use</div>
</div></header>
<div class="wrap">
<div class="tiles" id="tiles"></div>
<div class="bar">
  <div class="fg" id="subs"></div>
  <div class="fg" id="comp"></div>
  <input type="search" id="q" placeholder="Search project, developer, city" aria-label="Search projects">
</div>
<section id="p-supply"></section>
<section id="p-map" style="margin-top:16px"></section>
<section id="p-read" style="margin-top:16px"></section>
</div>
<div id="drawer-root"></div>
<script>
const D = __DATA__;
const STAGES = D.stages, PIPE = STAGES.slice(0, 4);
const SUBS = ["North", "Central", "South", "Spaceport"];
const st = { sub: new Set(["North", "Central", "South", "Spaceport"]), fed: true, use: "", cs: "", watch: false, q: "", view: "costar", sel: null, sort: ["sf", -1] };
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fmt = n => n == null ? "" : Math.round(n).toLocaleString("en-US");
const k = n => n == null ? "" : Math.abs(n) >= 1e6 ? (n / 1e6).toFixed(1) + "M" : Math.abs(n) >= 1e3 ? Math.round(n / 1e3) + "k" : String(Math.round(n));
const stClass = s => "st-" + String(s).split(" ")[0];
const confPill = r => '<span class="pill conf-' + r.confidence + '" title="Sources behind SF: ' + (r.confSf || "none") + "; behind stage: " + (r.confStage || "none") + '">' + r.confidence + " confidence</span>";
const quietPill = r => r.stale ? ' <span class="pill flag" title="No source newer than ' + D.staleMonths + ' months">quiet since ' + esc(r.lastEvidence) + "</span>" : "";

// One table: one row per project. Clicking a chart column filters it to that quarter's buildings.
const LAG_TIP = "No date stated: stage date plus an assumed " + Object.entries(D.assumptions.DEFAULT_MONTHS_TO_DELIVERY).map(([a, b]) => b + " mo if " + a.toLowerCase()).join(", ");
// Long stage names get a short form that only shows on phones (CSS swaps them).
const shortStage = sg => sg === "Under Construction" ? '<span class="lg">Under Construction</span><span class="sm">Under constr.</span>' : esc(sg);
const shortWhy = t => { const s0 = String(t || ""); return /^Entitlement/.test(s0) ? "No building plan yet" : s0.split(":")[0]; };
function startOf(r, ps) {
  const stated = [...new Set(ps.map(p => p.start).filter(Boolean))].sort();
  if (stated.length) return esc(stated.join("; "));
  const raw = D.raw[r.id]?.parts || [];
  const uc = ps.filter(p => p.stage === "Under Construction").flatMap(p => ((raw.find(x => x.name === p.name) || {}).stage || []).filter(c => c.v === "Under Construction" && c.d).map(c => c.d)).sort();
  return uc.length ? '<span class="est" title="No start date stated; a source shows it under construction by this date">by ' + esc(uc[0]) + "</span>" : "";
}
function delivOf(ps) {
  // One line per group: delivered buildings as a date or range with a count, then pending ones.
  const span = ds => { const u = [...new Set(ds)].sort(); return u.length === 1 ? u[0] : u[0] + " to " + u[u.length - 1]; };
  const del = ps.filter(p => p.stage === "Delivered").map(p => p.delivery || p.stageDate).filter(Boolean);
  const pend = ps.filter(p => p.stage !== "Delivered");
  const stated = pend.map(p => p.delivery).filter(Boolean);
  const estQ = pend.filter(p => !p.delivery && p.q && p.qEst).map(p => p.q.replace("-", " "));
  const due = ps.some(p => p.qOverdue) ? ' <span class="pill flag bad" title="Stated date has passed; not confirmed delivered">past due</span>' : "";
  const out = [];
  if (del.length) out.push(esc(span(del)) + (ps.length > 1 ? ' <span class="tag">(' + del.length + " delivered)</span>" : ""));
  if (stated.length) out.push(esc(span(stated)) + (del.length && pend.length ? ' <span class="tag">(' + pend.length + " pending)</span>" : ""));
  else if (estQ.length) out.push('<span class="est" title="' + esc(LAG_TIP) + '">' + esc(span(estQ)) + " est.</span>" + (del.length ? ' <span class="tag">(' + pend.length + " pending)</span>" : ""));
  return out.join("<br>") + due;
}
const tok = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
// Three colours: planned (proposed, approved, permitted), under construction, delivered.
const stageVar = s => ["--s1", "--s1", "--s1", "--s3", "--s4"][STAGES.indexOf(s)];
const GROUPS = [["Delivered", "--s4"], ["Under construction", "--s3"], ["Planned (proposed, approved or permitted)", "--s1"]];
const groupLegend = round => GROUPS.map(([l, v]) => '<span><i style="background:' + tok(v) + (round ? ";border-radius:50%" : "") + '"></i>' + l + "</span>").join("");
$("#asof").textContent = D.asOf;

// "Now" is the quarter holding the as-of date, so a quarterly refresh moves the view with it.
const TODAYQ = Number(D.asOf.slice(0, 4)) * 4 + Math.floor((Number(D.asOf.slice(5, 7)) - 1) / 3);
const Q0 = 2021 * 4, Q1 = Math.max(2030 * 4 + 3, TODAYQ + 15);
const qIdx = q => q ? Number(q.slice(0, 4)) * 4 + Number(q.slice(-1)) - 1 : null;
const qLab = i => Math.floor(i / 4) + " Q" + (i % 4 + 1);
const qKey = i => Math.floor(i / 4) + "-Q" + (i % 4 + 1);

// Observed lags from buildings this tracker records as delivered, next to the assumed ones.
function lagNote() {
  const L = D.lags || {}, ks = Object.keys(L);
  if (!ks.length) return "no delivered buildings with earlier dates yet to check these against";
  return "observed so far: " + ks.map(kk => kk + " to delivery median " + L[kk].median + " mo (" + L[kk].min + " to " + L[kk].max + ", " + L[kk].n + " building" + (L[kk].n > 1 ? "s" : "") + ")").join("; ") + "; too few to replace the assumptions yet";
}
function srcLink(key) {
  const s = D.sources[key]; if (!s) return esc(key);
  const label = esc(s.p) + ", " + esc(s.d) + (s.a === "snippet" ? " (summary)" : "") + (s.l ? " (licensed)" : "");
  return s.u ? '<a class="src" href="' + esc(s.u) + '" target="_blank" rel="noopener" title="' + esc(s.t) + '">' + label + "</a>"
             : '<span class="src nolink" title="' + esc(s.t + (s.f ? " | " + s.f : "")) + '">' + label + "</span>";
}
const placeOk = r => st.sub.has(r.submarket) && (st.fed || r.submarket !== "Spaceport");
function rowsF() {
  const q = st.q.toLowerCase();
  return D.rows.filter(r => !r.excluded && placeOk(r) && (!q || [r.name, r.developer, r.city, r.address, ...(r.aliases || [])].join(" ").toLowerCase().includes(q)));
}
// Two plain splits: who the space is for (for lease vs built for a user) and whether CoStar lists it.
const partOk = p => !p.entitlement && (!st.use || (st.use === "lease") === p.competitive) && (!st.cs || (st.cs === "in") === p.inCostar);
function partsF(rows) { return rows.flatMap(r => r.parts.filter(partOk).map(p => ({ r, p }))); }
// Watch-list projects (not counted) with a building SF: drawn hatched on the chart when the
// watch list is included, so the chart and the table always list the same projects.
function watchF() {
  if (!st.watch) return [];
  const q = st.q.toLowerCase();
  return D.rows.filter(r => r.excluded && placeOk(r) && (!q || [r.name, r.developer, r.city, r.address, ...(r.aliases || [])].join(" ").toLowerCase().includes(q)))
    .flatMap(r => r.parts.filter(partOk).map(p => ({ r, p, watch: true })));
}
const sumSf = xs => xs.reduce((t, x) => t + (x.p.sf || 0), 0);

// Demand yardstick: CoStar's average annual net absorption over the actual (not forecast) quarters.
const ABS_YR = (() => { const a = Object.entries(D.costarQ.net_absorption_ksf).filter(([q]) => q < D.costarQ.forecastFrom).map(([, v]) => v); return a.reduce((t, v) => t + v, 0) / a.length * 4 * 1000; })();
function renderTiles() {
  const parts = partsF(rowsF()), pipe = parts.filter(x => PIPE.includes(x.p.stage));
  // Next 8 quarters = the current quarter (Q4 2026) through Q3 2028.
  const next8 = pipe.filter(x => { const i = qIdx(x.p.q); return i != null && i <= TODAYQ + 7; });
  const estSf = sumSf(next8.filter(x => x.p.qEst));
  const leaseNext8 = sumSf(next8.filter(x => x.p.competitive));
  const leaseUc8 = sumSf(next8.filter(x => x.p.competitive && x.p.stage === "Under Construction"));
  const tiles = [
    ["Pipeline", sumSf(pipe), k(sumSf(pipe.filter(x => x.p.competitive))) + " for lease, " + k(sumSf(pipe.filter(x => !x.p.competitive))) + " built for a user; " + new Set(pipe.map(x => x.r.id)).size + " projects"],
    ["Under construction", sumSf(pipe.filter(x => x.p.stage === "Under Construction")), "CoStar county total: " + fmt(D.recon.costarUc)],
    ["Due in the next 8 quarters", sumSf(next8), qLab(TODAYQ) + " to " + qLab(TODAYQ + 7) + "; " + k(estSf) + " of it on estimated dates"],
    ["For lease, next 8 quarters", leaseNext8, st.sub.size >= 3 ? (leaseNext8 / ABS_YR).toFixed(1) + " years of demand at CoStar's average net absorption (" + k(ABS_YR) + " SF a year since 2021). Under construction only: " + k(leaseUc8) + ", " + (leaseUc8 / ABS_YR).toFixed(1) + " years" : "Demand (CoStar absorption) is county-wide; set Submarket to All to compare"],
  ];
  $("#tiles").innerHTML = tiles.map(([a, v, n]) => '<div class="tile"><span class="k">' + a + '</span><span class="v">' + fmt(v) + ' <span class="tag">SF</span></span><span class="n">' + esc(n) + "</span></div>").join("");
}
function renderBar() {
  const chip = (g, v, on, l, t) => '<button class="chip" data-g="' + g + '" data-v="' + esc(v) + '" aria-pressed="' + on + '"' + (t ? ' title="' + esc(t) + '"' : "") + '>' + esc(l ?? v) + "</button>";
  const sel = (id, label, cur, opts, tip) => '<label class="sel" title="' + esc(tip) + '"><span>' + label + '</span><select id="' + id + '">' + opts.map(([v, l]) => '<option value="' + esc(v) + '"' + (v === cur ? " selected" : "") + ">" + esc(l) + "</option>").join("") + "</select></label>";
  const subCur = st.sub.size >= 3 ? "" : [...st.sub][0];
  $("#subs").innerHTML = sel("f-sub", "Submarket", subCur, [["", "All"], ...SUBS.filter(x => x !== "Spaceport").map(x => [x, x])], "North, Central or South Brevard") +
    '<label class="chk" title="Federal and Space Florida land at Kennedy Space Center and Cape Canaveral (SpaceX, Blue Origin, All Points)"><input type="checkbox" id="f-fed"' + (st.fed ? " checked" : "") + "> Include federal land (Spaceport)</label>" +
    '<label class="chk" title="Announcements, leases and entitlements with no building plan, and exclusions (for example office space). Kept on the record and shown dimmed in the table, never added to any total or the chart."><input type="checkbox" id="f-watch"' + (st.watch ? " checked" : "") + "> Include watch list (" + D.rows.filter(r => r.notInTotals).length + ", not counted)</label>";
  $("#comp").innerHTML = sel("f-use", "Space", st.use, [["", "All"], ["lease", "For lease"], ["user", "Built for a user"]], "For lease: built to lease to any tenant (spec warehouse, flex). Built for a user: owner-built plants and build-to-suits for a named tenant.") +
    sel("f-cs", "CoStar", st.cs, [["", "All"], ["in", "Listed"], ["out", "Not listed"]], "Whether CoStar's report lists the building. Not listed adds to CoStar's totals.");
}
document.addEventListener("click", e => {
  const b = e.target.closest(".chip");
  if (b) {
    const g = b.dataset.g, v = b.dataset.v;
    if (g === "view") st.view = v;
    return renderAll();
  }
  const seg = e.target.closest(".seg,.dot"); if (seg) return openDrawer(seg.dataset.id);
  const col = e.target.closest(".col"); if (col) { const qn = Number(col.dataset.q); st.sel = st.sel === qn ? null : qn; renderPanel(); return $("#p-map").scrollIntoView({ behavior: "smooth", block: "start" }); }
  if (e.target.closest("#clr-q")) { e.preventDefault(); st.sel = null; return renderPanel(); }
  const tr = e.target.closest("tr.click"); if (tr) return openDrawer(tr.dataset.id);
  const h = e.target.closest("th[data-sort]"); if (h) { const kk = h.dataset.sort; st.sort = [kk, st.sort[0] === kk ? -st.sort[1] : (kk === "sf" ? -1 : 1)]; return renderMap(); }
  if (e.target.id === "scrim" || e.target.id === "close") closeDrawer();
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape") closeDrawer();
  if (e.key === "Enter" && e.target.matches("tr.click, .seg, .dot")) openDrawer(e.target.dataset.id);
  if (e.key === "Enter" && e.target.matches(".col")) { const qn = Number(e.target.dataset.q); st.sel = st.sel === qn ? null : qn; renderPanel(); }
});
$("#q").addEventListener("input", e => { st.q = e.target.value; renderTiles(); renderPanel(); });
document.addEventListener("change", e => {
  const t = e.target;
  if (t.id === "f-sub") st.sub = new Set(t.value ? [t.value] : SUBS);
  else if (t.id === "f-fed") st.fed = t.checked;
  else if (t.id === "f-watch") st.watch = t.checked;
  else if (t.id === "f-use") st.use = t.value;
  else if (t.id === "f-cs") st.cs = t.value;
  else return;
  renderAll();
});

// ------------------------------------------------------------------ Supply over time
function renderSupply() {
  const parts = partsF(rowsF()).concat(watchF()).filter(x => x.p.q);
  const cum = st.view === "cum", WK = "Watch list";
  const byQ = new Map();
  for (const x of parts) { const i = qIdx(x.p.q); if (i == null || i < Q0 || i > Q1) continue; if (!byQ.has(i)) byQ.set(i, []); byQ.get(i).push(x); }
  const order = s => STAGES.length - STAGES.indexOf(s);
  const w = x => x.p.sf || 0;
  const nQ = Q1 - Q0 + 1, W = 1200, L = 60, R = 50, T = 22, B = 54, H = 434, slot = (W - L - R) / nQ;
  const stageTot = i => { const o = {}; (byQ.get(i) || []).forEach(x => { const kk = x.watch ? WK : x.p.stage; o[kk] = (o[kk] || 0) + w(x); }); return o; };
  const cumTot = []; { const run = {}; for (let i = Q0; i <= Q1; i++) { const o = stageTot(i); for (const s of [...STAGES, WK]) run[s] = (run[s] || 0) + (o[s] || 0); cumTot.push({ ...run }); } }
  const cq = D.costarQ, csDel = i => cq.net_deliveries_ksf[qKey(i)] != null ? cq.net_deliveries_ksf[qKey(i)] * 1000 : null, csAbs = i => cq.net_absorption_ksf[qKey(i)] != null ? cq.net_absorption_ksf[qKey(i)] * 1000 : null;
  const showCs = st.view === "costar";
  let maxV = 1, minV = 0;
  for (let i = Q0; i <= Q1; i++) {
    const tot = cum ? Object.values(cumTot[i - Q0]).reduce((a, b) => a + b, 0) : (byQ.get(i) || []).reduce((t, x) => t + w(x), 0);
    maxV = Math.max(maxV, tot);
    if (showCs) { maxV = Math.max(maxV, csDel(i) || 0, csAbs(i) || 0); minV = Math.min(minV, csAbs(i) || 0); }
  }
  const nice = v => { const p = Math.pow(10, Math.floor(Math.log10(v))); return Math.ceil(v / p * 2) / 2 * p; };
  maxV = nice(maxV); if (minV < 0) minV = -nice(-minV);
  const y = v => T + (H - T - B) * (maxV - v) / (maxV - minV);
  let s = '<svg viewBox="0 0 ' + W + " " + H + '" width="100%" style="min-width:840px" role="img" aria-label="Industrial SF by quarter"><defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="' + tok("--surface") + '"/><line x1="0" y1="0" x2="0" y2="6" stroke="' + tok("--muted") + '" stroke-width="2.5"/></pattern></defs>';
  for (let yr = 2021; yr <= 2030; yr += 2) s += '<rect x="' + (L + (yr * 4 - Q0) * slot) + '" y="' + T + '" width="' + slot * 4 + '" height="' + (H - T - B) + '" fill="' + tok("--col") + '" opacity=".55"/>';
  // Round gridlines anchored at zero (e.g. every 250k).
  const raw = (maxV - minV) / 6, p10 = Math.pow(10, Math.floor(Math.log10(raw))), step = [1, 2, 2.5, 5, 10].map(m => m * p10).find(m => m >= raw);
  maxV = Math.ceil(maxV / step) * step; minV = Math.floor(minV / step) * step;
  for (let v = minV; v <= maxV + 1; v += step) s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="' + (Math.abs(v) < 1 ? tok("--muted") : tok("--border")) + '"/><text x="' + (L - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + k(v) + "</text>";
  // Quarter labels under every column, year below, a tick at each year boundary.
  const selQ = st.sel;
  for (let i = Q0; i <= Q1; i++) {
    const xc = L + (i - Q0 + 0.5) * slot, on = selQ === i;
    s += '<text x="' + xc + '" y="' + (H - B + 14) + '" text-anchor="middle" style="font-size:9.5px;' + (on ? "fill:" + tok("--accent-ink") + ";font-weight:700" : "") + '">Q' + (i % 4 + 1) + "</text>";
  }
  for (let yr = 2021; yr <= 2031; yr++) { const xt = L + (yr * 4 - Q0) * slot; s += '<line x1="' + xt + '" x2="' + xt + '" y1="' + (H - B) + '" y2="' + (H - B + 34) + '" stroke="' + tok("--border") + '"/>'; }
  for (let yr = 2021; yr <= 2030; yr++) s += '<text x="' + (L + (yr * 4 - Q0 + 2) * slot) + '" y="' + (H - B + 32) + '" text-anchor="middle" style="font-size:12px;font-weight:600;fill:' + tok("--ink") + '">' + yr + "</text>";
  const tx = L + (TODAYQ - Q0) * slot;
  s += '<line x1="' + tx + '" x2="' + tx + '" y1="' + T + '" y2="' + (H - B) + '" stroke="' + tok("--ink") + '" stroke-dasharray="4 3"/><text x="' + (tx + 5) + '" y="' + (T - 6) + '" style="fill:' + tok("--ink") + ';font-weight:600">Today | forecast and pipeline</text>';
  const bw = showCs ? slot * 0.5 : slot * 0.72, cw = slot * 0.16;
  for (let i = Q0; i <= Q1; i++) {
    const xs = L + (i - Q0) * slot, xb = xs + slot * 0.08;
    s += '<rect class="col' + (st.sel === i ? " sel" : "") + '" data-q="' + i + '" tabindex="0" x="' + xs + '" y="' + T + '" width="' + slot + '" height="' + (H - T - B) + '"><title>' + qLab(i) + ": click to list its buildings</title></rect>";
    let acc = 0;
    if (cum) {
      const o = cumTot[i - Q0];
      for (const sg of [...[...STAGES].sort((a, b) => order(b) - order(a)), WK]) { const v = o[sg] || 0; if (!v) continue; s += '<rect x="' + xb + '" y="' + y(acc + v) + '" width="' + bw + '" height="' + Math.max(0.5, y(acc) - y(acc + v)) + '" fill="' + (sg === WK ? "url(#hatch)" : tok(stageVar(sg))) + '"' + (sg === WK ? ' stroke="' + tok("--muted") + '" stroke-width=".6"' : "") + ' pointer-events="none"/>'; acc += v; }
    } else {
      const xsP = (byQ.get(i) || []).slice().sort((a, b) => (a.watch ? 1 : 0) - (b.watch ? 1 : 0) || order(b.p.stage) - order(a.p.stage) || (b.p.sf || 0) - (a.p.sf || 0));
      for (const x of xsP) {
        const v = w(x); if (!v) continue;
        const hh = Math.max(0.8, y(acc) - y(acc + v));
        s += '<rect class="seg" tabindex="0" data-id="' + x.r.id + '" x="' + xb + '" y="' + y(acc + v) + '" width="' + bw + '" height="' + hh + '" fill="' + (x.watch ? "url(#hatch)" : tok(stageVar(x.p.stage))) + '" stroke="' + (x.watch ? tok("--muted") : tok("--surface")) + '" stroke-width=".6"><title>' + esc(x.r.name + ": " + x.p.name + "\n" + fmt(x.p.sf) + " SF, " + x.p.stage + (x.watch ? ", watch list: not counted (" + shortWhy(x.r.notInTotals) + ")" : "") + (x.p.qEst ? ", date estimated" : "") + (x.p.competitive ? ", for lease" : ", built for a user")) + "</title></rect>";
        acc += v;
      }
      if (showCs) {
        const d = csDel(i), a = csAbs(i), xc = xb + bw + slot * 0.04;
        if (d) s += '<rect x="' + xc + '" y="' + y(Math.max(0, d)) + '" width="' + cw + '" height="' + Math.abs(y(0) - y(d)) + '" fill="none" stroke="' + tok("--cs-del") + '" stroke-width="1.2" pointer-events="none"/>';
        if (a) s += '<rect x="' + (xc + cw + 1) + '" y="' + y(Math.max(0, a)) + '" width="' + cw + '" height="' + Math.abs(y(0) - y(a)) + '" fill="' + tok("--cs-abs") + '" opacity=".8" pointer-events="none"/>';
      }
    }
  }
  s += "</svg>";
  const legend = '<div class="legend">' + groupLegend(false) +
    (st.watch ? '<span><i style="border:1px solid ' + tok("--muted") + ';background-image:repeating-linear-gradient(45deg,' + tok("--muted") + ' 0 2px,transparent 2px 5px)"></i>Watch list (not counted)</span>' : "") +
    (showCs ? '<span><i style="border:1.5px solid ' + tok("--cs-del") + '"></i>CoStar net deliveries</span><span><i style="background:' + tok("--cs-abs") + '"></i>CoStar net absorption</span>' : "") + "</div>";
  const ctl = (v, l, t) => '<button class="chip" data-g="view" data-v="' + v + '" aria-pressed="' + (st.view === v) + '" title="' + esc(t) + '">' + l + "</button>";
  const tot = i => (byQ.get(i) || []).reduce((t, x) => t + (x.p.sf || 0), 0);
  const read = D.commentary.length ? '<div class="card"><h2>The read</h2><ul class="read" style="margin:0;padding-left:18px;font-size:13.5px">' + D.commentary.map(l => "<li>" + esc(l).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>") + "</li>").join("") + "</ul></div>" : "";
  $("#p-read").innerHTML = read;
  $("#p-supply").innerHTML = '<div class="card"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:center"><h2 style="margin:0">Industrial SF by quarter: delivered, under way and planned</h2><div class="fg">' +
    ctl("q", "By quarter", "SF delivering in each quarter") + ctl("costar", "By quarter vs CoStar", "Adds CoStar's net deliveries and net absorption for each quarter") + ctl("cum", "Cumulative", "Running total of SF from 2021 on") + "</div></div>" + legend + '<div class="chartwrap">' + s + "</div>" +
    '<p class="note">Each bar is made of the actual buildings in that quarter: the quarter delivered for finished buildings, otherwise the stated delivery date, or the stage date plus an Inlet lag when none is stated (' + Object.entries(D.assumptions.DEFAULT_MONTHS_TO_DELIVERY).map(([a, b]) => a + " " + b + " mo").join(", ") + "; " + lagNote() + "). Click a segment to open its project, or a column to list its buildings. CoStar bars are read from CoStar's chart image (approximate) and are one view, not the truth: CoStar leaves out owner-built and federal-land plants. Delivered history covers the last 36 months, but the tracker is missing most 2024 deliveries (about 130k SF per CoStar), so trust the CoStar bars for 2024.</p></div>";
}

// ------------------------------------------------------------------ Map and projects
function renderMap() {
  // The register: counted projects; the watch list (not counted, with the reason) only when asked.
  const q = st.q.toLowerCase();
  const rows = D.rows.filter(r => placeOk(r) && (!q || [r.name, r.developer, r.city, r.address, ...(r.aliases || [])].join(" ").toLowerCase().includes(q)));
  const kq = st.sel == null ? null : qKey(st.sel);
  const inQ = p => kq == null || p.q === kq;
  const list = rows.map(r => { const ps = r.parts.filter(p => p.recent && partOk(p) && inQ(p)); return { r, ps, out: !!r.notInTotals, sf: ps.reduce((t, p) => t + (p.sf || 0), 0), unk: ps.some(p => p.sf == null) }; })
    .filter(x => kq == null ? ((!st.use && !st.cs) || x.r.parts.some(partOk)) : x.ps.length);
  const nWatch = list.filter(x => x.out).length;
  const shown = st.watch ? list.filter(x => !x.out || kq == null || x.ps.length) : list.filter(x => !x.out);
  const cq = D.costarQ, nB = shown.reduce((t, x) => t + x.ps.length, 0);
  const qNote = kq == null ? "" : '<div class="callout" style="margin:0 0 10px"><b>' + qLab(st.sel) + ": " + fmt(shown.reduce((t, x) => t + x.sf, 0)) + " SF in " + nB + " building" + (nB === 1 ? "" : "s") + "</b> (" + shown.length + " project" + (shown.length === 1 ? "" : "s") + "). CoStar this quarter: net deliveries " + (cq.net_deliveries_ksf[kq] != null ? "about " + fmt(cq.net_deliveries_ksf[kq] * 1000) + " SF" : "none shown") + ", net absorption " + (cq.net_absorption_ksf[kq] != null ? "about " + fmt(cq.net_absorption_ksf[kq] * 1000) + " SF" : "none shown") + ", vacancy " + (cq.vacancy_pct[kq] ?? "n/a") + "%" + (st.sel >= TODAYQ ? " (forecast)" : "") + '. <a href="#" id="clr-q">Show all quarters</a></div>';
  const [key, dir] = st.sort;
  const val = x => key === "sf" ? x.sf : key === "stage" ? STAGES.indexOf(x.r.stage) : String(x.r[key] ?? "").toLowerCase();
  shown.sort((a, b) => (a.out - b.out) || (val(a) > val(b) ? 1 : val(a) < val(b) ? -1 : 0) * dir);
  const th = (kk, l, cls = "") => '<th class="' + cls + '" data-sort="' + kk + '">' + l + (key === kk ? (dir > 0 ? " ▲" : " ▼") : "") + "</th>";
  $("#p-map").innerHTML = '<div class="card"><h2>Projects</h2>' + qNote +
    '<div><p class="note" style="margin-top:0;display:flex;flex-wrap:wrap;gap:12px;align-items:center"><span>' + shown.filter(x => !x.out).length + " projects" + (st.watch && nWatch ? " plus " + nWatch + " on the watch list (not counted)" : "") + ". Click a row for its full record" + (kq == null ? ", or a chart column to see one quarter" : "") + ".</span></p>" +
    '<div class="tbl"><table><thead><tr>' + th("name", "Project") + th("city", "City") + th("type", "Space") + th("sf", "SF", "r") + th("costar", "CoStar") + "<th>Start</th>" + th("delivery", "Delivery") + "<th>Flags</th>" + th("stage", "Stage", "r") + "</tr></thead><tbody>" +
    shown.map(({ r, ps, sf, unk, out }, ix) => (out && (ix === 0 || !shown[ix - 1].out) ? '<tr class="wsep"><td colspan="9">Watch list: on the record, not counted in any total or tile</td></tr>' : "") + '<tr class="click' + (out ? " dim" : "") + '" tabindex="0" data-id="' + r.id + '"><td><b>' + esc(r.name) + '</b><div class="tag">' + esc((r.developer ? r.developer + " | " : "") + (r.address || "")) + (kq != null ? '<div class="tag">' + esc(ps.map(p => p.name).join("; ")) + "</div>" : "") + "</div></td><td>" + esc(r.city) + "</td><td>" + (r.parts.some(p => p.competitive) ? "For lease" : "Built for a user") + '<div class="tag">' + esc(r.type) + '</div></td><td class="r num">' + (sf ? fmt(sf) : "") + (unk && !out ? ' <span class="pill flag">SF n/a</span>' : "") + "</td><td>" + esc(r.costar || "") + '</td><td class="tag">' + startOf(r, ps.length ? ps : r.parts.filter(p => p.recent && !p.entitlement)) + '</td><td class="tag">' + delivOf(ps.length ? ps : r.parts.filter(p => p.recent && !p.entitlement)) + "</td><td>" +
      (out ? '<span class="tag" title="' + esc(r.notInTotals) + '">' + esc(shortWhy(r.notInTotals)) + "</span>" : (r.confidence === "Low" ? confPill(r) + " " : "") + (r.conflicts.length ? '<span class="pill flag bad">' + r.conflicts.length + " conflict" + (r.conflicts.length > 1 ? "s" : "") + "</span>" : "") + quietPill(r)) + "</td><td class=\"r\">" + (out ? '<span class="pill">Watch list</span>' : "<span class=\"pill " + stClass(kq != null && ps.length ? ps[0].stage : r.stage) + "\">" + shortStage(kq != null && ps.length ? ps[0].stage : r.stage) + "</span>") + "</td></tr>").join("") + "</tbody></table></div></div></div>";
}

// ------------------------------------------------------------------ Drawer: the canonical record
function claimList(claims, fmtV, win) {
  if (!claims || !claims.length) return '<div class="tag">No source states this. Left blank.</div>';
  return '<ul class="claims">' + claims.map(c => '<li class="' + (c.superseded ? "sup" : win && c.src === win.src && String(c.v) === String(win.v) ? "win" : "") + '"><span class="val' + (typeof c.v === "number" || /^\d{4}(-|$)/.test(String(c.v)) ? " n" : "") + '">' + esc(fmtV ? fmtV(c.v) : c.v) + "</span>" + (c.d ? ' <span class="tag num">' + esc(c.d) + "</span>" : "") + srcLink(c.src) + (c.note ? ' <span class="tag cn">' + esc(c.note) + "</span>" : "") + (c.superseded ? ' <span class="tag cn">superseded: ' + esc(c.superseded) + "</span>" : "") + (c.reconciled ? ' <span class="tag cn">explained difference: ' + esc(c.reconciled) + "</span>" : "") + (c.role ? ' <span class="pill">' + esc(c.role) + "</span>" : "") + (c.measure ? ' <span class="pill">' + esc(c.measure) + "</span>" : "") + "</li>").join("") + "</ul>";
}
function openDrawer(id) {
  const r = D.rows.find(x => x.id === id), raw = D.raw[id], sp = D.specs[id]; if (!r) return;
  const field = (l, h) => '<div class="field"><div class="fk">' + l + "</div>" + h + "</div>";
  const parts = r.parts.map((p, i) => { const rp = raw.parts[i];
    return '<div class="part"><h4>' + esc(p.name) + ' <span class="pill ' + (p.entitlement ? "st-Entitled" : stClass(p.stage)) + '">' + (p.entitlement ? "Entitlement only" : esc(p.stage)) + '</span> <span class="tag">' + (p.competitive ? "for lease" : "built for a user") + (p.q ? " | chart quarter " + esc(p.q) + (p.qEst ? " (estimated)" : "") : "") + "</span></h4>" +
      field("Building SF", claimList(rp.sf, v => fmt(v) + " SF", { src: p.sfSrc, v: p.sf })) + field("Stage evidence", claimList(rp.stage, null, { src: p.stageSrc, v: p.stage })) +
      (rp.start.length ? field("Construction start", claimList(rp.start)) : "") + field("Expected delivery", claimList(rp.delivery, null, { src: p.deliverySrc, v: p.delivery }) + (p.qOverdue ? '<div class="pill flag bad">Stated date has passed; not confirmed delivered</div>' : "")) + "</div>"; }).join("");
  const specL = { clearHt: "Clear height (ft)", docks: "Docks", divisibleTo: "Divisible to (SF)", minUnit: "Smallest unit (SF)", officeSf: "Office SF", askingRent: "Asking rent ($/SF/yr)", salePsf: "Sale price ($/SF)", loading: "Loading", notes: "Notes" };
  const conf = r.conflicts.length ? '<div class="callout bad"><b>Sources disagree:</b><ul class="tag" style="margin:4px 0 0;padding-left:18px">' + r.conflicts.map(c => { const fv = v => typeof v === "number" ? fmt(v) + (/SF/.test(c.field) ? " SF" : /Acres/i.test(c.field) ? " ac" : "") : v; return "<li>" + esc((c.part ? c.part + ", " : "") + c.field) + ": " + esc(fv(c.pair[0].v)) + " (" + srcLink(c.pair[0].src) + ") vs " + esc(fv(c.pair[1].v)) + " (" + srcLink(c.pair[1].src) + ")</li>"; }).join("") + "</ul></div>" : "";
  const cp = r.parts.filter(p => !p.entitlement), csf = cp.reduce((t, p) => t + (p.sf || 0), 0), nNo = cp.filter(p => p.sf == null).length;
  const mix = STAGES.map(sg => [sg, cp.filter(p => p.stage === sg)]).filter(([, a]) => a.length).map(([sg, a]) => a.length + " " + sg.toLowerCase()).join(", ");
  const summ = '<div class="dsum">' + (r.notInTotals ? "<b>Watch list, not counted:</b> " + esc(r.notInTotals) : "<b>" + (csf ? fmt(csf) + " SF" : "SF not stated") + "</b> in " + cp.length + " building" + (cp.length === 1 ? "" : "s") + " or phase" + (cp.length === 1 ? "" : "s") + (mix ? " (" + esc(mix) + ")" : "") + (nNo && csf ? "; " + nNo + " with no SF on record" : "") + (r.parts.some(p => p.entitlement) ? "; plus entitlement-only capacity, not counted" : "")) + "</div>";
  $("#drawer-root").innerHTML = '<div class="scrim" id="scrim"></div><aside class="drawer" role="dialog" aria-modal="true" aria-label="' + esc(r.name) + '"><button class="close" id="close" aria-label="Close">×</button>' +
    '<div class="tag">' + esc(r.id + " | " + r.city + " | " + r.submarket) + "</div><h3>" + esc(r.name) + "</h3><div>" + confPill(r) + quietPill(r) + '</div>' + summ + (r.aliases?.length ? '<div class="tag">Also known as: ' + esc(r.aliases.join("; ")) + "</div>" : "") +
    conf +
    field("Developer / owner", claimList(raw.developer)) + field("Address and parcel", esc(r.address || "") + (r.parcels?.length ? '<div class="num tag">Parcel ' + esc(r.parcels.join("; ")) + "</div>" : "") + (r.cityBasis ? '<div class="tag">City basis: ' + esc(r.cityBasis) + "</div>" : "")) +
    field("Type", esc(r.type)) + field("Acres", claimList(raw.acres, v => v + " ac")) + (raw.totalSf.length ? field("Full build-out SF (as stated)", claimList(raw.totalSf, v => fmt(v) + " SF")) : "") +
    '<h2 style="margin-top:14px">Buildings and phases</h2>' + parts + (sp ? '<h2 style="margin-top:14px">Specs</h2>' + Object.entries(sp).map(([kk, cl]) => field(specL[kk] || kk, claimList(cl, v => typeof v === "number" && v >= 1000 ? fmt(v) : v))).join("") : "") +
    (r.notes ? '<h2 style="margin-top:14px">Notes</h2><p class="note">' + esc(r.notes) + "</p>" : "") +
    (raw.links.length ? field("Records", raw.links.map(u => '<a class="src" href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(u) + "</a>").join("<br>")) : "") + "</aside>";
  $("#close").focus();
}
function closeDrawer() { $("#drawer-root").innerHTML = ""; }

function renderPanel() { renderSupply(); renderMap(); }
function renderAll() { renderTiles(); renderBar(); renderPanel(); }
renderAll();
</script>
`;
