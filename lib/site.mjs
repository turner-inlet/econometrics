// Renders the interactive tracker page (published as a claude.ai artifact). Generated; the page
// carries its data inline, so rebuild + republish is the whole refresh. Styling follows Inlet's
// McCarley board (navy header, cyan accent, Public Sans, white cards).

// Equirectangular projection of WGS84 to the map's SVG box, scaled for Brevard's latitude.
function projector(rings, W) {
  const pts = rings.flat();
  const lon0 = Math.min(...pts.map(p => p[0])), lon1 = Math.max(...pts.map(p => p[0]));
  const lat0 = Math.min(...pts.map(p => p[1])), lat1 = Math.max(...pts.map(p => p[1]));
  const kx = Math.cos(28.3 * Math.PI / 180), pad = 10;
  const sc = (W - 2 * pad) / ((lon1 - lon0) * kx);
  const H = Math.round((lat1 - lat0) * sc + 2 * pad);
  return { W, H, xy: (lon, lat) => [+(pad + (lon - lon0) * kx * sc).toFixed(1), +(pad + (lat1 - lat) * sc).toFixed(1)] };
}
const path = (rings, xy) => rings.map(r => "M" + r.map(p => xy(p[0], p[1]).join(",")).join("L") + "Z").join("");

export function renderSite(m) {
  const geo = m.geo;
  let map = null;
  if (geo) {
    const pj = projector(geo.county, 420);
    const cities = geo.city.map(c => {
      const pts = c.rings.flat(), cx = pts.reduce((t, p) => t + p[0], 0) / pts.length, cy = pts.reduce((t, p) => t + p[1], 0) / pts.length;
      return { name: c.name.replace(/\b\w+/g, w => w[0] + w.slice(1).toLowerCase()), d: path(c.rings, pj.xy), at: pj.xy(cx, cy) };
    });
    map = { W: pj.W, H: pj.H, county: path(geo.county, pj.xy), cities,
      pts: Object.fromEntries(Object.entries(geo.projects).map(([id, p]) => [id, { at: pj.xy(p.lon, p.lat), basis: p.basis }])) };
  }
  const data = {
    asOf: m.asOf,
    stages: m.stages,
    map,
    rows: m.rows.map(r => ({
      id: r.id, name: r.name, aliases: r.aliases, developer: r.developer, address: r.address, parcels: r.parcels, city: r.city, cityBasis: r.cityBasis,
      submarket: r.submarket, acres: r.acres, type: r.type, excluded: r.excluded, stage: r.stage, stageMix: r.stageMix,
      sf: r.sf, delivery: r.delivery, notes: r.notes, conflicts: r.conflicts,
      confidence: r.confidence, confSf: r.confSf, confStage: r.confStage, lastEvidence: r.lastEvidence, stale: r.stale,
      parts: r.allParts.map(p => ({ name: p.name, type: p.type, competitive: p.competitive, stage: p.stage, stageDate: p.stageDate,
        sf: p.sf, sfSrc: p.sfSrc, stageSrc: p.stageSrc, delivery: p.delivery, deliverySrc: p.deliverySrc, q: p.q, qEst: p.qEst, qYearOnly: p.qYearOnly, qOverdue: p.qOverdue,
        probability: p.probability, entitlement: p.entitlement, recent: r.parts.includes(p),
        inCostar: (() => { const rp = m.raw.find(x => x.id === r.id)?.parts.find(x => x.name === p.name); return ["sf", "stage", "delivery", "start"].some(kk => (rp?.[kk] ?? []).some(c => c.src === "costar-sub")); })() })),
    })),
    raw: Object.fromEntries(m.raw.map(p => [p.id, { developer: p.developer ?? [], acres: p.acres ?? [], totalSf: p.totalSf ?? [], links: p.links ?? [],
      parts: p.parts.map(x => ({ name: x.name, sf: x.sf ?? [], stage: x.stage ?? [], delivery: x.delivery ?? [], start: x.start ?? [] })) }])),
    specs: m.specs,
    sources: Object.fromEntries(Object.entries(m.sources).map(([k, s]) => [k, { t: s.title, p: s.publisher, u: s.url ?? null, f: s.file ?? null, d: s.asOf, k: s.kind, a: s.access, l: !!s.licensed }])),
    costarQ: m.costarQ,
    commentary: m.commentaryMd.split("\n").filter(l => l.startsWith("- ")).map(l => l.slice(2)),
    recon: m.recon, beyond: m.beyond, benchmarks: m.benchmarks, gaps: m.gaps, leads: m.leads, noiLeads: m.noiLeads,
    fees: m.fees, feeSources: m.feeSources, leaseComps: m.leaseComps, saleComps: m.saleComps, assumptions: m.assumptions, lags: m.lags, staleMonths: m.staleMonths,
  };
  return TEMPLATE.replace("__DATA__", JSON.stringify(data).replace(/</g, "\\u003c"));
}

const TEMPLATE = String.raw`<title>Brevard Industrial Pipeline</title>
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
.asof{margin-left:auto;font-size:.72rem;color:var(--hdr-accent);letter-spacing:.05em;text-align:right}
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
.mapgrid{display:grid;grid-template-columns:minmax(0,440px) minmax(0,1fr);gap:16px;align-items:start}
@media (max-width:900px){.grid2,.mapgrid{grid-template-columns:minmax(0,1fr)}}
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
td.r,th.r{text-align:right}
tr.click{cursor:pointer}
tr.click:hover{background:var(--col)}
.pill{display:inline-block;font-size:11px;font-weight:600;padding:2px 8px;border-radius:999px;white-space:nowrap;border:1px solid transparent}
.st-Proposed,.st-Approved,.st-Permitted{background:var(--s0);color:var(--ink)}
.st-Under{background:var(--s3);color:#fff}.st-Delivered{background:var(--s4);color:#fff}.st-Entitled{border-color:var(--faint);color:var(--muted)}
.flag{background:var(--warn-soft);color:var(--warn)}.conf-High{border-color:var(--border);color:var(--muted)}.conf-Medium{border-color:var(--faint);color:var(--ink)}.conf-Low{background:var(--warn-soft);color:var(--warn)}
.claims li.sup .val{text-decoration:line-through;color:var(--faint)}.flag.bad{background:var(--bad-soft);color:var(--bad)}
.drawer{position:fixed;top:0;right:0;bottom:0;width:min(620px,100%);background:var(--surface);border-left:3px solid var(--accent);overflow-y:auto;z-index:40;
  padding:calc(16px + env(safe-area-inset-top,0px)) max(18px,env(safe-area-inset-right,0px)) calc(30px + env(safe-area-inset-bottom,0px)) 18px;box-shadow:-12px 0 30px rgba(10,37,56,.25)}
.drawer h3{font-size:1.25rem;font-weight:600;margin:0 34px 4px 0}
.drawer .close{position:absolute;top:calc(12px + env(safe-area-inset-top,0px));right:max(14px,env(safe-area-inset-right,0px));font:inherit;font-size:18px;background:none;border:1px solid var(--border);border-radius:6px;color:var(--ink);width:32px;height:32px;cursor:pointer}
.field{border-top:1px solid var(--border);padding:8px 0}
.field>.fk{font-size:.68rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--muted)}
.claims{list-style:none;margin:4px 0 0;padding:0;display:flex;flex-direction:column;gap:3px}
.claims li{display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}
.claims .val{font-family:var(--mono)}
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
  <div><p class="eyebrow">Inlet | Industrial supply</p><h1>Brevard Industrial Pipeline</h1></div>
  <div class="asof">As of <span id="asof"></span><br>CoStar and LBR data licensed to Inlet: internal use</div>
  <p class="hsub">Every known industrial project in Brevard County, by quarter, city and stage. One record per project; every number keeps its sources.</p>
</div></header>
<div class="wrap">
<div class="tiles" id="tiles"></div>
<div class="bar">
  <div class="fg" id="subs"></div>
  <div class="fg" id="comp"></div>
  <input type="search" id="q" placeholder="Search project, developer, city" aria-label="Search projects">
</div>
<nav class="tabs" role="tablist" id="tabs"></nav>
<section id="p-supply"></section>
<section id="p-map" hidden></section>
<section id="p-sources" hidden></section>
</div>
<div id="drawer-root"></div>
<script>
const D = __DATA__;
const STAGES = D.stages, PIPE = STAGES.slice(0, 4);
const SUBS = ["North", "Central", "South", "Spaceport"];
const st = { sub: new Set(["North", "Central", "South", "Spaceport"]), use: "", cs: "", q: "", risk: false, cum: false, costar: true, vac: false, sel: null, tab: "supply", sort: ["sf", -1] };
try { const t = localStorage.getItem("bip-tab3"); if (["supply", "map", "sources"].includes(t)) st.tab = t; } catch (e) {}
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fmt = n => n == null ? "" : Math.round(n).toLocaleString("en-US");
const k = n => n == null ? "" : Math.abs(n) >= 1e6 ? (n / 1e6).toFixed(1) + "M" : Math.abs(n) >= 1e3 ? Math.round(n / 1e3) + "k" : String(Math.round(n));
const stClass = s => "st-" + String(s).split(" ")[0];
const confPill = r => '<span class="pill conf-' + r.confidence + '" title="Sources behind SF: ' + (r.confSf || "none") + "; behind stage: " + (r.confStage || "none") + '">' + r.confidence + " confidence</span>";
const quietPill = r => r.stale ? ' <span class="pill flag" title="No source newer than ' + D.staleMonths + ' months">quiet since ' + esc(r.lastEvidence) + "</span>" : "";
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
function rowsF() {
  const q = st.q.toLowerCase();
  return D.rows.filter(r => !r.excluded && st.sub.has(r.submarket) && (!q || [r.name, r.developer, r.city, r.address, ...(r.aliases || [])].join(" ").toLowerCase().includes(q)));
}
// Two plain splits: who the space is for (for lease vs built for a user) and whether CoStar lists it.
const partOk = p => !p.entitlement && (!st.use || (st.use === "lease") === p.competitive) && (!st.cs || (st.cs === "in") === p.inCostar);
function partsF(rows) { return rows.flatMap(r => r.parts.filter(partOk).map(p => ({ r, p }))); }
const sumSf = xs => xs.reduce((t, x) => t + (x.p.sf || 0), 0);

function renderTiles() {
  const parts = partsF(rowsF()), pipe = parts.filter(x => PIPE.includes(x.p.stage));
  // Next 8 quarters = the current quarter (Q4 2026) through Q3 2028.
  const next8 = pipe.filter(x => { const i = qIdx(x.p.q); return i != null && i <= TODAYQ + 7; });
  const risk = pipe.reduce((t, x) => t + (x.p.sf || 0) * x.p.probability, 0);
  const estSf = sumSf(next8.filter(x => x.p.qEst));
  const tiles = [
    ["Pipeline", sumSf(pipe), k(sumSf(pipe.filter(x => x.p.competitive))) + " for lease, " + k(sumSf(pipe.filter(x => !x.p.competitive))) + " built for a user; " + new Set(pipe.map(x => x.r.id)).size + " projects"],
    ["Under construction", sumSf(pipe.filter(x => x.p.stage === "Under Construction")), "CoStar county total: " + fmt(D.recon.costarUc)],
    ["Due in the next 8 quarters", sumSf(next8), qLab(TODAYQ) + " to " + qLab(TODAYQ + 7) + "; " + k(estSf) + " of it on estimated dates"],
  ];
  $("#tiles").innerHTML = tiles.map(([a, v, n]) => '<div class="tile"><span class="k">' + a + '</span><span class="v">' + fmt(v) + ' <span class="tag">SF</span></span><span class="n">' + esc(n) + "</span></div>").join("");
}
const TABS = [["supply", "Supply over time"], ["map", "Map and projects"], ["sources", "Sources and notes"]];
function renderBar() {
  const chip = (g, v, on, l, t) => '<button class="chip" data-g="' + g + '" data-v="' + esc(v) + '" aria-pressed="' + on + '"' + (t ? ' title="' + esc(t) + '"' : "") + '>' + esc(l ?? v) + "</button>";
  const sel = (id, label, cur, opts, tip) => '<label class="sel" title="' + esc(tip) + '"><span>' + label + '</span><select id="' + id + '">' + opts.map(([v, l]) => '<option value="' + esc(v) + '"' + (v === cur ? " selected" : "") + ">" + esc(l) + "</option>").join("") + "</select></label>";
  const subCur = st.sub.size === SUBS.length ? "" : [...st.sub][0];
  $("#subs").innerHTML = sel("f-sub", "Submarket", subCur, [["", "All"], ...SUBS.map(s => [s, s === "Spaceport" ? "Spaceport (federal land)" : s])], "North, Central and South Brevard, or federal / Space Florida land");
  $("#comp").innerHTML = sel("f-use", "Space", st.use, [["", "All"], ["lease", "For lease"], ["user", "Built for a user"]], "For lease: built to lease to any tenant (spec warehouse, flex). Built for a user: owner-built plants and build-to-suits for a named tenant.") +
    sel("f-cs", "CoStar", st.cs, [["", "All"], ["in", "Listed"], ["out", "Not listed"]], "Whether CoStar's report lists the building. Not listed adds to CoStar's totals.");
  $("#tabs").innerHTML = TABS.map(([id, l]) => '<button class="tab" role="tab" data-tab="' + id + '" aria-selected="' + (st.tab === id) + '">' + l + "</button>").join("");
  TABS.forEach(([id]) => $("#p-" + id).hidden = st.tab !== id);
}
document.addEventListener("click", e => {
  const b = e.target.closest(".chip");
  if (b) {
    const g = b.dataset.g, v = b.dataset.v;
    if (g === "risk") st.risk = !st.risk;
    if (g === "cum") st.cum = !st.cum;
    if (g === "costar") st.costar = !st.costar;
    if (g === "vac") st.vac = !st.vac;
    return renderAll();
  }
  const t = e.target.closest(".tab");
  if (t) { st.tab = t.dataset.tab; try { localStorage.setItem("bip-tab3", st.tab); } catch (er) {} return renderAll(); }
  const seg = e.target.closest(".seg,.dot"); if (seg) return openDrawer(seg.dataset.id);
  const col = e.target.closest(".col"); if (col) { st.sel = Number(col.dataset.q); return renderSupply(); }
  const tr = e.target.closest("tr.click"); if (tr) return openDrawer(tr.dataset.id);
  const h = e.target.closest("th[data-sort]"); if (h) { const kk = h.dataset.sort; st.sort = [kk, st.sort[0] === kk ? -st.sort[1] : (kk === "sf" ? -1 : 1)]; return renderMap(); }
  if (e.target.id === "scrim" || e.target.id === "close") closeDrawer();
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape") closeDrawer();
  if (e.key === "Enter" && e.target.matches("tr.click, .seg, .dot")) openDrawer(e.target.dataset.id);
  if (e.key === "Enter" && e.target.matches(".col")) { st.sel = Number(e.target.dataset.q); renderSupply(); }
});
$("#q").addEventListener("input", e => { st.q = e.target.value; renderTiles(); renderPanel(); });
document.addEventListener("change", e => {
  const t = e.target;
  if (t.id === "f-sub") st.sub = new Set(t.value ? [t.value] : SUBS);
  else if (t.id === "f-use") st.use = t.value;
  else if (t.id === "f-cs") st.cs = t.value;
  else return;
  renderAll();
});

// ------------------------------------------------------------------ Supply over time
function renderSupply() {
  const parts = partsF(rowsF()).filter(x => x.p.q);
  const byQ = new Map();
  for (const x of parts) { const i = qIdx(x.p.q); if (i == null || i < Q0 || i > Q1) continue; if (!byQ.has(i)) byQ.set(i, []); byQ.get(i).push(x); }
  const order = s => STAGES.length - STAGES.indexOf(s);
  const w = x => (x.p.sf || 0) * (st.risk && x.p.stage !== "Delivered" ? x.p.probability : 1);
  const nQ = Q1 - Q0 + 1, W = 1200, L = 60, R = 50, T = 22, B = 54, H = 434, slot = (W - L - R) / nQ;
  const stageTot = i => { const o = {}; (byQ.get(i) || []).forEach(x => o[x.p.stage] = (o[x.p.stage] || 0) + w(x)); return o; };
  const cumTot = []; { const run = {}; for (let i = Q0; i <= Q1; i++) { const o = stageTot(i); for (const s of STAGES) run[s] = (run[s] || 0) + (o[s] || 0); cumTot.push({ ...run }); } }
  const cq = D.costarQ, csDel = i => cq.net_deliveries_ksf[qKey(i)] != null ? cq.net_deliveries_ksf[qKey(i)] * 1000 : null, csAbs = i => cq.net_absorption_ksf[qKey(i)] != null ? cq.net_absorption_ksf[qKey(i)] * 1000 : null;
  const showCs = st.costar && !st.cum;
  let maxV = 1, minV = 0;
  for (let i = Q0; i <= Q1; i++) {
    const tot = st.cum ? Object.values(cumTot[i - Q0]).reduce((a, b) => a + b, 0) : (byQ.get(i) || []).reduce((t, x) => t + w(x), 0);
    maxV = Math.max(maxV, tot);
    if (showCs) { maxV = Math.max(maxV, csDel(i) || 0, csAbs(i) || 0); minV = Math.min(minV, csAbs(i) || 0); }
  }
  const nice = v => { const p = Math.pow(10, Math.floor(Math.log10(v))); return Math.ceil(v / p * 2) / 2 * p; };
  maxV = nice(maxV); if (minV < 0) minV = -nice(-minV);
  const y = v => T + (H - T - B) * (maxV - v) / (maxV - minV);
  let s = '<svg viewBox="0 0 ' + W + " " + H + '" width="100%" style="min-width:840px" role="img" aria-label="Industrial SF by quarter">';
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
    if (st.cum) {
      const o = cumTot[i - Q0];
      for (const sg of [...STAGES].sort((a, b) => order(b) - order(a))) { const v = o[sg] || 0; if (!v) continue; s += '<rect x="' + xb + '" y="' + y(acc + v) + '" width="' + bw + '" height="' + Math.max(0.5, y(acc) - y(acc + v)) + '" fill="' + tok(stageVar(sg)) + '" pointer-events="none"/>'; acc += v; }
    } else {
      const xsP = (byQ.get(i) || []).slice().sort((a, b) => order(b.p.stage) - order(a.p.stage) || (b.p.sf || 0) - (a.p.sf || 0));
      for (const x of xsP) {
        const v = w(x); if (!v) continue;
        const hh = Math.max(0.8, y(acc) - y(acc + v));
        s += '<rect class="seg" tabindex="0" data-id="' + x.r.id + '" x="' + xb + '" y="' + y(acc + v) + '" width="' + bw + '" height="' + hh + '" fill="' + tok(stageVar(x.p.stage)) + '" stroke="' + tok("--surface") + '" stroke-width=".6"><title>' + esc(x.r.name + ": " + x.p.name + "\n" + fmt(x.p.sf) + " SF, " + x.p.stage + (x.p.qEst ? ", date estimated" : "") + (x.p.competitive ? ", for lease" : ", built for a user")) + "</title></rect>";
        acc += v;
      }
      if (showCs) {
        const d = csDel(i), a = csAbs(i), xc = xb + bw + slot * 0.04;
        if (d) s += '<rect x="' + xc + '" y="' + y(Math.max(0, d)) + '" width="' + cw + '" height="' + Math.abs(y(0) - y(d)) + '" fill="none" stroke="' + tok("--cs-del") + '" stroke-width="1.2" pointer-events="none"/>';
        if (a) s += '<rect x="' + (xc + cw + 1) + '" y="' + y(Math.max(0, a)) + '" width="' + cw + '" height="' + Math.abs(y(0) - y(a)) + '" fill="' + tok("--cs-abs") + '" opacity=".8" pointer-events="none"/>';
      }
    }
  }
  if (showCs && st.vac) {
    const vq = Object.entries(D.costarQ.vacancy_pct).map(([q, v]) => [qIdx(q), v]).filter(([i]) => i >= Q0 && i <= Q1).sort((a, b) => a[0] - b[0]);
    const vy = v => T + (H - T - B) * (7 - v) / 7;
    s += '<polyline fill="none" stroke="' + tok("--vac") + '" stroke-width="2.2" points="' + vq.map(([i, v]) => (L + (i - Q0 + 0.5) * slot) + "," + vy(v)).join(" ") + '" pointer-events="none"/>';
    for (let v = 1; v <= 7; v += 1) s += '<text x="' + (W - R + 6) + '" y="' + (vy(v) + 4) + '" style="fill:' + tok("--vac") + '">' + v + "%</text>";
  }
  s += "</svg>";
  const legend = '<div class="legend">' + groupLegend(false) +
    (showCs ? '<span><i style="border:1.5px solid ' + tok("--cs-del") + '"></i>CoStar net deliveries</span><span><i style="background:' + tok("--cs-abs") + '"></i>CoStar net absorption</span>' + (st.vac ? '<span><i style="background:' + tok("--vac") + ';height:3px;vertical-align:3px"></i>CoStar vacancy (right axis)</span>' : "") : "") + "</div>";
  const ctl = (g, on, l) => '<button class="chip" data-g="' + g + '" data-v="1" aria-pressed="' + on + '">' + l + "</button>";
  const tot = i => (byQ.get(i) || []).reduce((t, x) => t + (x.p.sf || 0), 0);
  const selI = st.sel ?? [...byQ.keys()].filter(i => i > TODAYQ).sort((a, b) => tot(b) - tot(a))[0] ?? TODAYQ;
  const sel = (byQ.get(selI) || []).slice().sort((a, b) => (b.p.sf || 0) - (a.p.sf || 0)), kq = qKey(selI);
  const detail = '<div class="card" style="margin-top:14px"><h2>' + qLab(selI) + ": " + fmt(sumSf(sel)) + " SF in " + sel.length + " building" + (sel.length === 1 ? "" : "s") + "</h2>" +
    '<p class="tag" style="margin:0 0 8px">' + (st.sel == null ? "Busiest upcoming quarter shown; click any column to change. " : "") + "CoStar this quarter: net deliveries " + (cq.net_deliveries_ksf[kq] != null ? "about " + fmt(cq.net_deliveries_ksf[kq] * 1000) + " SF" : "none shown") + ", net absorption " + (cq.net_absorption_ksf[kq] != null ? "about " + fmt(cq.net_absorption_ksf[kq] * 1000) + " SF" : "none shown") + ", vacancy " + (cq.vacancy_pct[kq] ?? "n/a") + "%" + (selI >= TODAYQ ? " (forecast)" : "") + ".</p>" +
    (sel.length ? '<div class="tbl"><table><thead><tr><th>Project</th><th>Building</th><th>City</th><th>Stage</th><th class="r">SF</th><th>Date basis</th><th>Use</th></tr></thead><tbody>' +
    sel.map(x => '<tr class="click" tabindex="0" data-id="' + x.r.id + '"><td><b>' + esc(x.r.name) + '</b></td><td class="tag">' + esc(x.p.name) + "</td><td>" + esc(x.r.city) + '</td><td><span class="pill ' + stClass(x.p.stage) + '">' + esc(x.p.stage) + '</span></td><td class="r num">' + (x.p.sf ? fmt(x.p.sf) : '<span class="pill flag">unknown</span>') + '</td><td class="tag">' + (x.p.stage === "Delivered" ? "delivered" : x.p.qEst ? "estimated (stage + lag)" : x.p.qYearOnly ? "year only" : "stated") + (x.p.qOverdue ? ' <span class="pill flag bad">past due</span>' : "") + "</td><td>" + (x.p.competitive ? "For lease" : "Built for a user") + "</td></tr>").join("") + "</tbody></table></div>" : '<p class="note">No tracked buildings in this quarter.</p>') + "</div>";
  const cities = {}; partsF(rowsF()).filter(x => x.p.recent).forEach(x => { const o = cities[x.r.city] = cities[x.r.city] || { _n: {} }; o[x.p.stage] = (o[x.p.stage] || 0) + (x.p.sf || 0); (o._n[x.p.stage] = o._n[x.p.stage] || new Set()).add(x.r.id); });
  const cityTbl = '<details open><summary>Totals by city and stage (SF, project count)</summary><div class="tbl" style="margin-top:8px"><table><thead><tr><th>City</th>' + STAGES.map(sg => '<th class="r">' + sg + "</th>").join("") + '<th class="r">Pipeline</th></tr></thead><tbody>' +
    Object.entries(cities).sort((a, b) => PIPE.reduce((t, sg) => t + (b[1][sg] || 0), 0) - PIPE.reduce((t, sg) => t + (a[1][sg] || 0), 0)).map(([c, o]) => "<tr><td>" + esc(c) + "</td>" + STAGES.map(sg => '<td class="r num">' + (o[sg] ? fmt(o[sg]) : o._n[sg] ? '<span class="tag">SF n/a</span>' : "") + (o._n[sg] ? ' <span class="tag">(' + o._n[sg].size + ")</span>" : "") + "</td>").join("") + '<td class="r num"><b>' + fmt(PIPE.reduce((t, sg) => t + (o[sg] || 0), 0)) + "</b></td></tr>").join("") + "</tbody></table></div></details>";
  $("#p-supply").innerHTML = '<div class="card"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:center"><h2 style="margin:0">Industrial SF by quarter: delivered, under way and planned</h2><div class="fg">' +
    ctl("cum", st.cum, "Cumulative") + ctl("risk", st.risk, "Risk-weight") + ctl("costar", st.costar, "CoStar overlay") + (st.costar && !st.cum ? ctl("vac", st.vac, "Vacancy") : "") + "</div></div>" + legend + '<div class="chartwrap">' + s + "</div>" +
    '<p class="note">Each bar is made of the actual buildings in that quarter: the quarter delivered for finished buildings, otherwise the stated delivery date, or the stage date plus an Inlet lag when none is stated (' + Object.entries(D.assumptions.DEFAULT_MONTHS_TO_DELIVERY).map(([a, b]) => a + " " + b + " mo").join(", ") + "; " + lagNote() + "). Click a segment to open its project, or a column to list its buildings. CoStar bars and the optional vacancy line are read from CoStar's chart image (approximate) and are one view, not the truth: CoStar leaves out owner-built and federal-land plants. Delivered history goes back to late 2023.</p></div>" + detail + cityTbl;
}

// ------------------------------------------------------------------ Map and projects
function renderMap() {
  const rows = rowsF();
  const list = rows.map(r => { const ps = r.parts.filter(p => p.recent && partOk(p)); return { r, sf: ps.reduce((t, p) => t + (p.sf || 0), 0), unk: ps.some(p => p.sf == null), pipe: ps.filter(p => PIPE.includes(p.stage)).reduce((t, p) => t + (p.sf || 0), 0) }; }).filter(x => (!st.use && !st.cs) || x.r.parts.some(partOk));
  const M = D.map;
  let mapSvg = "";
  if (M) {
    mapSvg = '<svg viewBox="0 0 ' + M.W + " " + M.H + '" width="100%" role="img" aria-label="Map of projects"><path d="' + M.county + '" fill="' + tok("--land") + '" stroke="' + tok("--faint") + '" stroke-width="1"/>' +
      M.cities.map(c => '<path d="' + c.d + '" fill="' + tok("--city") + '" stroke="' + tok("--cityline") + '" stroke-width=".8"><title>' + esc(c.name) + "</title></path>").join("") +
      M.cities.filter(c => ["Titusville", "Cocoa", "Rockledge", "Melbourne", "West Melbourne", "Palm Bay", "Cape Canaveral", "Malabar"].includes(c.name)).map(c => '<text class="clabel" x="' + (c.at[0] + 8) + '" y="' + c.at[1] + '">' + esc(c.name) + "</text>").join("");
    const maxSf = Math.max(1, ...list.map(x => x.sf));
    for (const x of list.slice().sort((a, b) => b.sf - a.sf)) {
      const p = M.pts[x.r.id]; if (!p) continue;
      const r = 4 + 16 * Math.sqrt((x.sf || 0) / maxSf);
      const comp = x.r.parts.some(pp => pp.competitive);
      mapSvg += '<circle class="dot" tabindex="0" data-id="' + x.r.id + '" cx="' + p.at[0] + '" cy="' + p.at[1] + '" r="' + r.toFixed(1) + '" fill="' + tok(stageVar(x.r.stage)) + '" fill-opacity=".85" stroke="' + tok("--surface") + '" stroke-width="1.2"><title>' + esc(x.r.name + " (" + x.r.city + ")\n" + (x.sf ? fmt(x.sf) + " SF" : "SF unknown") + ", " + x.r.stage + (comp ? ", for lease" : ", built for a user")) + "</title></circle>";
    }
    mapSvg += "</svg>";
  }
  const unmapped = list.filter(x => !M || !M.pts[x.r.id]);
  const [key, dir] = st.sort;
  const val = x => key === "sf" ? x.sf : key === "stage" ? STAGES.indexOf(x.r.stage) : String(x.r[key] ?? "").toLowerCase();
  list.sort((a, b) => (val(a) > val(b) ? 1 : val(a) < val(b) ? -1 : 0) * dir);
  const sp = (id, kk) => { const c = D.specs[id]?.[kk]; return c && c.length ? c[0].v : ""; };
  const th = (kk, l, cls = "") => '<th class="' + cls + '" data-sort="' + kk + '">' + l + (key === kk ? (dir > 0 ? " ▲" : " ▼") : "") + "</th>";
  $("#p-map").innerHTML = '<div class="mapgrid"><div class="card"><h2>Where the projects are</h2><div class="legend">' + groupLegend(true) + "</div>" + mapSvg +
    '<p class="tag">Dot size is SF; colour is stage. Click a dot to open the project. Shaded areas are city limits (Brevard County GIS). ' + unmapped.length + " projects have no mappable address yet (mostly federal land and unnamed sites): " + esc(unmapped.map(x => x.r.name).slice(0, 8).join("; ")) + (unmapped.length > 8 ? "; and more" : "") + ".</p></div>" +
    '<div><p class="note" style="margin-top:0">' + list.length + " projects. Click a row for its full record: every source for every figure, buildings, specs and conflicts.</p>" +
    '<div class="tbl"><table><thead><tr>' + th("name", "Project") + th("city", "City") + th("type", "Space") + th("stage", "Stage") + th("sf", "SF", "r") + '<th class="r">Clear ht</th>' + th("delivery", "Delivery") + "<th>Flags</th></tr></thead><tbody>" +
    list.map(({ r, sf, unk }) => '<tr class="click" tabindex="0" data-id="' + r.id + '"><td><b>' + esc(r.name) + '</b><div class="tag">' + esc((r.developer ? r.developer + " | " : "") + (r.address || "")) + "</div></td><td>" + esc(r.city) + "</td><td>" + (r.parts.some(p => p.competitive) ? "For lease" : "Built for a user") + '<div class="tag">' + esc(r.type) + '</div></td><td><span class="pill ' + stClass(r.stage) + '">' + esc(r.stage) + '</span><div class="tag">' + esc(r.stageMix) + '</div></td><td class="r num">' + (sf ? fmt(sf) : "") + (unk ? ' <span class="pill flag">SF n/a</span>' : "") + '</td><td class="r num">' + (sp(r.id, "clearHt") ? sp(r.id, "clearHt") + "'" : "") + '</td><td class="tag">' + esc(r.delivery || "") + "</td><td>" + (r.confidence === "Low" ? confPill(r) + " " : "") + (r.conflicts.length ? '<span class="pill flag bad">' + r.conflicts.length + " conflict" + (r.conflicts.length > 1 ? "s" : "") + "</span>" : "") + quietPill(r) + "</td></tr>").join("") + "</tbody></table></div></div></div>" +
    '<div class="grid2" style="margin-top:16px"><div class="card"><h2>Lease comps, Q3 2026</h2><div class="tbl"><table><thead><tr><th>Address</th><th>Type</th><th class="r">SF</th><th>Signed</th><th class="r">Rent</th></tr></thead><tbody>' +
    D.leaseComps.map(c => "<tr><td>" + esc(c.address) + "</td><td>" + esc(c.type) + '</td><td class="r num">' + fmt(c.sf) + "</td><td>" + esc(c.signed) + '</td><td class="r num">' + (typeof c.rent === "number" ? "$" + c.rent.toFixed(2) + " " + c.basis : esc(c.rent)) + "</td></tr>").join("") + '</tbody></table></div><p class="tag">Source: ' + srcLink("lbr-q3") + "</p></div>" +
    '<div class="card"><h2>Sale comps, 2026</h2><div class="tbl"><table><thead><tr><th>Address</th><th>Type</th><th class="r">SF</th><th>Sold</th><th class="r">$/SF</th><th class="r">Cap</th></tr></thead><tbody>' +
    D.saleComps.map(c => "<tr><td>" + esc(c.address) + "</td><td>" + esc(c.type) + '</td><td class="r num">' + fmt(c.sf) + "</td><td>" + esc(c.sold) + '</td><td class="r num">$' + c.psf + '</td><td class="r num">' + (c.cap ? c.cap.toFixed(2) + "%" : "") + "</td></tr>").join("") + "</tbody></table></div></div></div>";
}

// ------------------------------------------------------------------ Beyond CoStar (whole county, not filtered)
function beyondCard() {
  const B = D.beyond, sfc = v => v == null ? '<span class="pill flag">unknown</span>' : fmt(v);
  const tr = (x, cols) => '<tr class="click" tabindex="0" data-id="' + x.id + '">' + cols.map(c => "<td" + (c[1] ? ' class="' + c[1] + '"' : "") + ">" + c[0] + "</td>").join("") + "</tr>";
  return '<div class="card" style="margin-top:16px"><h2>Beyond CoStar</h2><p class="note" style="margin-top:0">Each building is counted once. Of the pipeline, <b>' + fmt(B.pipe.inSf) + " SF</b> is in CoStar's report and <b>" + fmt(B.pipe.outSf) + " SF</b> is not, so it adds to CoStar's figures. Whole county; the filters above do not apply here.</p>" +
    '<div class="tbl"><table><thead><tr><th>Stage</th><th class="r">In CoStar</th><th class="r">SF</th><th class="r">Not in CoStar</th><th class="r">SF</th></tr></thead><tbody>' +
    B.byStage.map(b => "<tr><td>" + esc(b.stage) + (b.stage === "Delivered" ? ' <span class="tag">last 36 mo</span>' : "") + '</td><td class="r num">' + b.inN + '</td><td class="r num">' + fmt(b.inSf) + '</td><td class="r num">' + b.outN + '</td><td class="r num"><b>' + fmt(b.outSf) + "</b></td></tr>").join("") + "</tbody></table></div>" +
    '<details style="margin-top:10px"><summary>Buildings not in CoStar (' + B.notInCostar.length + ')</summary><div class="tbl" style="margin-top:8px"><table><thead><tr><th>Project</th><th>City</th><th>Stage</th><th class="r">SF</th><th>Why CoStar misses it</th></tr></thead><tbody>' +
    B.notInCostar.map(x => tr(x, [["<b>" + esc(x.project) + '</b><div class="tag">' + esc(x.building) + "</div>"], [esc(x.city)], ['<span class="pill ' + stClass(x.stage) + '">' + esc(x.stage) + "</span>"], [sfc(x.sf), "r num"], [esc(x.why) + (x.confidence === "Low" ? ' <span class="pill conf-Low">Low confidence</span>' : ""), "tag"]])).join("") + "</tbody></table></div></details>" +
    '<details style="margin-top:6px"><summary>Not counted in the totals (' + B.notCounted.length + ')</summary><div class="tbl" style="margin-top:8px"><table><thead><tr><th>Project</th><th>Stage</th><th class="r">SF</th><th>Why</th></tr></thead><tbody>' +
    B.notCounted.map(x => tr(x, [["<b>" + esc(x.project) + "</b>" + (x.building ? '<div class="tag">' + esc(x.building) + "</div>" : "")], [esc(x.stage)], [x.sf == null ? "" : fmt(x.sf), "r num"], [esc(x.why), "tag"]])).join("") + "</tbody></table></div></details></div>";
}

// ------------------------------------------------------------------ Sources and notes
function renderSources() {
  const R = D.recon;
  const g = D.gaps.map(x => '<tr><td><b>' + esc(x.source) + '</b><div class="tag">' + esc(x.host) + '</div></td><td><span class="pill ' + (x.status === "used" ? "st-Under" : x.status === "partial" || x.status === "next" ? "flag" : "flag bad") + '">' + esc(x.status === "site-refuses" ? "site refuses scripts" : x.status) + '</span></td><td class="tag">' + esc(x.detail) + '</td><td class="tag">' + esc(x.ask) + "</td></tr>").join("");
  const leadRows = [...D.noiLeads.filter(l => l.city !== "Unincorporated Brevard" || /blue|space|launch|hangar|kuiper/i.test(l.name)).map(l => ({ id: l.noi, name: l.name, what: "FDEP construction NOI, " + l.size, date: l.issued, where: (l.city || "") + (l.situs && l.situs !== "UNKNOWN" ? ", " + l.situs : ""), m: l.matched })),
    ...D.leads.map(l => ({ id: l.permit, name: l.name, what: "SJRWMD ERP, " + (l.status || ""), date: l.decision || "pending", where: (l.acres ? l.acres + " ac" : ""), link: l.link, m: l.matched }))];
  $("#p-sources").innerHTML =
    '<div class="card"><h2>The read</h2><ul class="read" style="margin:0;padding-left:18px;font-size:13.5px">' + D.commentary.map(l => "<li>" + esc(l).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>") + "</li>").join("") + "</ul></div>" +
    beyondCard() +
    '<div class="grid2" style="margin-top:16px"><div class="card"><h2>Under construction vs CoStar</h2><div class="tbl"><table><tbody>' +
    '<tr><td>CoStar county total</td><td class="r num">' + fmt(R.costarUc) + "</td></tr>" +
    '<tr><td class="tag">Less: Eyster Commons Bldgs 2 to 8, listed twice by CoStar</td><td class="r num">-93,632</td></tr>' +
    '<tr><td class="tag">Less: Launch Commerce Center at the developer’s 137,000 SF (CoStar 175,000)</td><td class="r num">-38,000</td></tr>' +
    '<tr><td class="tag">Less: CoStar SF not itemized in its report</td><td class="r num">-13,376</td></tr>' +
    '<tr><td><b>Tracker, buildings CoStar also lists</b></td><td class="r num"><b>' + fmt(R.oursUcCostarTracked) + "</b></td></tr>" +
    '<tr><td class="tag">Plus: owner-built and federal-land buildings CoStar does not track</td><td class="r num">' + fmt(R.oursUcNotInCostar) + "</td></tr>" +
    '<tr><td><b>Tracker under construction</b></td><td class="r num"><b>' + fmt(R.oursUc) + "</b></td></tr></tbody></table></div></div>" +
    '<div class="card"><h2>Market benchmarks</h2><div class="tbl"><table><tbody>' + D.benchmarks.map(b => "<tr><td>" + esc(b.metric) + '<div class="tag">' + esc(b.period + "; " + b.geography) + '</div></td><td class="r num">' + (b.unit === "SF" ? fmt(b.value) : b.unit === "%" ? b.value + "%" : "$" + b.value) + "</td><td>" + srcLink(b.src) + "</td></tr>").join("") + "</tbody></table></div></div></div>" +
    '<div class="card" style="margin-top:16px"><h2>Impact fees on new industrial space</h2><p class="tag">County impact fees exempt industrial uses; city fees vary. Verify against the adopted resolution before underwriting.</p><div class="tbl"><table><thead><tr><th>Jurisdiction</th><th>Fee</th><th>Use</th><th>Rate (per 1,000 SF unless noted)</th><th>Effective</th><th>Note</th></tr></thead><tbody>' +
    D.fees.map(f => "<tr><td>" + esc(f.j) + "</td><td>" + esc(f.fee) + "</td><td>" + esc(f.use) + '</td><td class="num">' + esc(f.rate) + "</td><td>" + esc(f.eff) + '</td><td class="tag">' + esc(f.note) + ' <a class="src" href="' + esc(D.feeSources[f.src].u) + '" target="_blank" rel="noopener">source</a></td></tr>').join("") + "</tbody></table></div></div>" +
    '<div class="card" style="margin-top:16px"><h2>Permit leads (SJRWMD and FDEP)</h2><p class="tag">Industrial-looking records from public permit layers. Matched leads already sit on a project (click to open); the rest are leads to check.</p><div class="tbl"><table><thead><tr><th>Record</th><th>Name</th><th>What</th><th>Date</th><th>Where</th><th>Project</th></tr></thead><tbody>' +
    leadRows.map(l => "<tr" + (l.m ? ' class="click" tabindex="0" data-id="' + l.m + '"' : "") + '><td class="num">' + (l.link ? '<a class="src" href="' + esc(l.link) + '" target="_blank" rel="noopener">' + esc(l.id) + "</a>" : esc(l.id)) + "</td><td>" + esc(l.name) + '</td><td class="tag">' + esc(l.what) + "</td><td>" + esc(l.date) + '</td><td class="tag">' + esc(l.where) + "</td><td>" + esc(l.m || "") + "</td></tr>").join("") + "</tbody></table></div></div>" +
    '<div class="card" style="margin-top:16px"><h2>Source coverage</h2><div class="tbl"><table><thead><tr><th>Source</th><th>Status</th><th>What happened</th><th>Next step</th></tr></thead><tbody>' + g + "</tbody></table></div>" +
    '<p class="tag">"Site refuses scripts" means the network is open but the website rejects automated requests. The tracker does not work around that; it asks for the records instead.</p></div>' +
    '<details><summary>All sources (' + Object.keys(D.sources).length + ')</summary><div class="tbl" style="margin-top:8px"><table><tbody>' + Object.entries(D.sources).sort((a, b) => b[1].d.localeCompare(a[1].d)).map(([kk, s]) => "<tr><td>" + srcLink(kk) + '<div class="tag">' + esc(s.t) + "</div></td><td>" + esc(s.k) + "</td></tr>").join("") + "</tbody></table></div></details>";
}

// ------------------------------------------------------------------ Drawer: the canonical record
function claimList(claims, fmtV, win) {
  if (!claims || !claims.length) return '<div class="tag">No source states this. Left blank.</div>';
  return '<ul class="claims">' + claims.map(c => '<li class="' + (c.superseded ? "sup" : win && c.src === win.src && String(c.v) === String(win.v) ? "win" : "") + '"><span class="val">' + esc(fmtV ? fmtV(c.v) : c.v) + "</span>" + srcLink(c.src) + (c.note ? ' <span class="tag">' + esc(c.note) + "</span>" : "") + (c.superseded ? ' <span class="tag">superseded: ' + esc(c.superseded) + "</span>" : "") + (c.d ? ' <span class="tag">' + esc(c.d) + "</span>" : "") + "</li>").join("") + "</ul>";
}
function openDrawer(id) {
  const r = D.rows.find(x => x.id === id), raw = D.raw[id], sp = D.specs[id]; if (!r) return;
  const field = (l, h) => '<div class="field"><div class="fk">' + l + "</div>" + h + "</div>";
  const parts = r.parts.map((p, i) => { const rp = raw.parts[i];
    return '<div class="part"><h4>' + esc(p.name) + ' <span class="pill ' + (p.entitlement ? "st-Entitled" : stClass(p.stage)) + '">' + (p.entitlement ? "Entitlement only" : esc(p.stage)) + '</span> <span class="tag">' + (p.competitive ? "for lease" : "built for a user") + (p.q ? " | chart quarter " + esc(p.q) + (p.qEst ? " (estimated)" : "") : "") + "</span></h4>" +
      field("Building SF", claimList(rp.sf, v => fmt(v) + " SF", { src: p.sfSrc, v: p.sf })) + field("Stage evidence", claimList(rp.stage, null, { src: p.stageSrc, v: p.stage })) +
      (rp.start.length ? field("Construction start", claimList(rp.start)) : "") + field("Expected delivery", claimList(rp.delivery, null, { src: p.deliverySrc, v: p.delivery }) + (p.qOverdue ? '<div class="pill flag bad">Stated date has passed; not confirmed delivered</div>' : "")) + "</div>"; }).join("");
  const specL = { clearHt: "Clear height (ft)", docks: "Docks", divisibleTo: "Divisible to (SF)", minUnit: "Smallest unit (SF)", officeSf: "Office SF", askingRent: "Asking rent ($/SF/yr)", salePsf: "Sale price ($/SF)", loading: "Loading", notes: "Notes" };
  const conf = r.conflicts.length ? '<div class="callout bad"><b>Sources disagree:</b><ul class="tag" style="margin:4px 0 0;padding-left:18px">' + r.conflicts.map(c => "<li>" + esc((c.part ? c.part + ", " : "") + c.field) + ": " + esc(c.pair[0].v) + " (" + srcLink(c.pair[0].src) + ") vs " + esc(c.pair[1].v) + " (" + srcLink(c.pair[1].src) + ")</li>").join("") + "</ul></div>" : "";
  $("#drawer-root").innerHTML = '<div class="scrim" id="scrim"></div><aside class="drawer" role="dialog" aria-modal="true" aria-label="' + esc(r.name) + '"><button class="close" id="close" aria-label="Close">×</button>' +
    '<div class="tag">' + esc(r.id + " | " + r.city + " | " + r.submarket) + "</div><h3>" + esc(r.name) + "</h3><div>" + confPill(r) + quietPill(r) + '</div>' + (r.aliases?.length ? '<div class="tag">Also known as: ' + esc(r.aliases.join("; ")) + "</div>" : "") +
    (r.excluded ? '<div class="callout">Excluded from totals: ' + esc(r.excluded) + "</div>" : "") + conf +
    field("Developer / owner", claimList(raw.developer)) + field("Address and parcel", esc(r.address || "") + (r.parcels?.length ? '<div class="num tag">Parcel ' + esc(r.parcels.join("; ")) + "</div>" : "") + (r.cityBasis ? '<div class="tag">City basis: ' + esc(r.cityBasis) + "</div>" : "")) +
    field("Type", esc(r.type)) + field("Acres", claimList(raw.acres, v => v + " ac")) + (raw.totalSf.length ? field("Full build-out SF (as stated)", claimList(raw.totalSf, v => fmt(v) + " SF")) : "") +
    '<h2 style="margin-top:14px">Buildings and phases</h2>' + parts + (sp ? '<h2 style="margin-top:14px">Specs</h2>' + Object.entries(sp).map(([kk, cl]) => field(specL[kk] || kk, claimList(cl))).join("") : "") +
    (r.notes ? '<h2 style="margin-top:14px">Notes</h2><p class="note">' + esc(r.notes) + "</p>" : "") +
    (raw.links.length ? field("Records", raw.links.map(u => '<a class="src" href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(u) + "</a>").join("<br>")) : "") + "</aside>";
  $("#close").focus();
}
function closeDrawer() { $("#drawer-root").innerHTML = ""; }

function renderPanel() { ({ supply: renderSupply, map: renderMap, sources: renderSources })[st.tab](); }
function renderAll() { renderTiles(); renderBar(); renderPanel(); }
renderAll();
</script>
`;
