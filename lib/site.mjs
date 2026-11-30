// Renders the interactive tracker page (published as a claude.ai artifact). Generated; the page
// carries its data inline, so a rebuild + republish is the whole refresh.

export function renderSite(m) {
  const data = {
    asOf: m.asOf,
    stages: m.stages,
    rows: m.rows.map(r => ({
      id: r.id, name: r.name, aliases: r.aliases, developer: r.developer, address: r.address, city: r.city, cityBasis: r.cityBasis,
      submarket: r.submarket, acres: r.acres, type: r.type, excluded: r.excluded, stage: r.stage, stageDate: r.stageDate, stageMix: r.stageMix,
      sf: r.sf, sfComplete: r.sfComplete, delivery: r.delivery, notes: r.notes, sources: r.sources, conflicts: r.conflicts,
      parts: r.allParts.map(p => ({ name: p.name, address: p.address, type: p.type, competitive: p.competitive, stage: p.stage, stageDate: p.stageDate,
        stageSrc: p.stageSrc, sf: p.sf, sfSrc: p.sfSrc, delivery: p.delivery, deliverySrc: p.deliverySrc, fwdYear: p.fwdYear, fwdYearEst: p.fwdYearEst,
        overdue: p.overdue, deliveredYear: p.deliveredYear, probability: p.probability, entitlement: p.entitlement, recent: r.parts.includes(p) })),
    })),
    raw: Object.fromEntries(m.raw.map(p => [p.id, { developer: p.developer ?? [], acres: p.acres ?? [], totalSf: p.totalSf ?? [], links: p.links ?? [],
      parts: p.parts.map(x => ({ name: x.name, sf: x.sf ?? [], stage: x.stage ?? [], delivery: x.delivery ?? [], start: x.start ?? [] })) }])),
    specs: m.specs,
    sources: Object.fromEntries(Object.entries(m.sources).map(([k, s]) => [k, { t: s.title, p: s.publisher, u: s.url ?? null, f: s.file ?? null, d: s.asOf, k: s.kind, a: s.access, l: !!s.licensed }])),
    costarSupply: m.costarSupply, commentary: m.commentaryMd.split("\n").filter(l => l.startsWith("- ")).map(l => l.slice(2)), totals: m.totals, forward: m.forward, recon: m.recon, benchmarks: m.benchmarks, gaps: m.gaps, leads: m.leads,
    leaseComps: m.leaseComps, saleComps: m.saleComps, assumptions: m.assumptions,
  };
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return TEMPLATE.replace("__DATA__", json);
}

const TEMPLATE = String.raw`<title>Brevard Industrial Pipeline</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wght@500;700;800&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap">
<style>
/* Layout: a survey-sheet ledger. Summary band, filter rail, then tabbed panels; a drawer opens a project's canonical record with every source. */
:root{
  --bg:#f3f2ee; --panel:#fbfaf7; --ink:#1d2326; --muted:#5d666b; --rule:#d9d6cd; --accent:#1f5f7a; --accent-soft:#dcebf1;
  --s0:#c9d3d8; --s1:#9fb7c4; --s2:#6f97ab; --s3:#2f6f8c; --s4:#7a6a55;
  --warn:#9a5a00; --warn-soft:#fbecd3; --bad:#9b2c2c; --bad-soft:#f7dede; --ok:#2e6b45;
  --display:"Archivo",system-ui,sans-serif; --body:"IBM Plex Sans",system-ui,sans-serif; --mono:"IBM Plex Mono",ui-monospace,monospace;
}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){
  --bg:#14191b; --panel:#1b2124; --ink:#e6e8e6; --muted:#9aa4a8; --rule:#2e373b; --accent:#7cc0dc; --accent-soft:#1d3742;
  --s0:#3a474d; --s1:#4f6b78; --s2:#5f8ea4; --s3:#86bdd6; --s4:#b8a586;
  --warn:#f0b05a; --warn-soft:#3b2d16; --bad:#f08a8a; --bad-soft:#3d1f1f; --ok:#7fcf9c; color-scheme:dark}}
:root[data-theme="dark"]{
  --bg:#14191b; --panel:#1b2124; --ink:#e6e8e6; --muted:#9aa4a8; --rule:#2e373b; --accent:#7cc0dc; --accent-soft:#1d3742;
  --s0:#3a474d; --s1:#4f6b78; --s2:#5f8ea4; --s3:#86bdd6; --s4:#b8a586;
  --warn:#f0b05a; --warn-soft:#3b2d16; --bad:#f08a8a; --bad-soft:#3d1f1f; --ok:#7fcf9c; color-scheme:dark}
*{box-sizing:border-box}
body{background:var(--bg);color:var(--ink);font-family:var(--body);font-size:14px;line-height:1.45}
.wrap{max-width:1280px;margin:0 auto;padding-block:20px 60px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}
header{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:12px;border-bottom:2px solid var(--ink);padding-bottom:10px}
h1{font-family:var(--display);font-weight:800;font-size:clamp(22px,3.2vw,32px);letter-spacing:-.01em;margin:0;text-wrap:balance}
.sub{color:var(--muted);font-size:13px}
.num{font-family:var(--mono);font-variant-numeric:tabular-nums}
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:1px;background:var(--rule);border:1px solid var(--rule);margin:16px 0}
.tile{background:var(--panel);padding:12px 14px;display:flex;flex-direction:column;gap:2px;min-width:0}
.tile .k{font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:var(--muted)}
.tile .v{font-family:var(--mono);font-size:22px;font-weight:500}
.tile .n{font-size:12px;color:var(--muted)}
.filters{display:flex;flex-wrap:wrap;gap:14px 22px;align-items:center;padding:10px 0;border-bottom:1px solid var(--rule)}
.fg{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.fg>span{font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:var(--muted);margin-right:2px}
.chip{font:inherit;font-size:12px;border:1px solid var(--rule);background:var(--panel);color:var(--ink);border-radius:3px;padding:3px 9px;cursor:pointer}
.chip[aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:var(--bg)}
.chip:focus-visible,button:focus-visible,input:focus-visible,tr:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
input[type=search]{font:inherit;font-size:13px;padding:5px 9px;border:1px solid var(--rule);background:var(--panel);color:var(--ink);border-radius:3px;min-width:200px}
nav.tabs{display:flex;gap:2px;margin-top:18px;border-bottom:1px solid var(--ink);overflow-x:auto}
nav.tabs button{font:inherit;font-family:var(--display);font-weight:700;font-size:13px;background:none;border:none;color:var(--muted);padding:8px 12px;cursor:pointer;border-bottom:3px solid transparent;white-space:nowrap}
nav.tabs button[aria-selected="true"]{color:var(--ink);border-bottom-color:var(--accent)}
section.panel{padding-top:16px}
.grid2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:20px}
@media (max-width:860px){.grid2{grid-template-columns:minmax(0,1fr)}}
h2{font-family:var(--display);font-size:15px;font-weight:700;margin:0 0 8px;text-transform:uppercase;letter-spacing:.04em}
.card{background:var(--panel);border:1px solid var(--rule);padding:14px;min-width:0}
.legend{display:flex;flex-wrap:wrap;gap:10px;font-size:12px;color:var(--muted);margin-bottom:6px}
.legend i{display:inline-block;width:10px;height:10px;margin-right:4px;vertical-align:-1px}
svg text{fill:var(--muted);font-family:var(--mono);font-size:11px}
svg .lbl{fill:var(--ink);font-family:var(--body);font-size:12px}
.tbl{overflow-x:auto;border:1px solid var(--rule);background:var(--panel)}
table{border-collapse:collapse;width:100%;font-size:13px}
th,td{text-align:left;padding:7px 9px;border-bottom:1px solid var(--rule);vertical-align:top}
th{font-size:11px;text-transform:uppercase;letter-spacing:.05em;color:var(--muted);font-weight:600;background:var(--panel);position:sticky;top:0;cursor:pointer;white-space:nowrap}
td.r,th.r{text-align:right}
tbody tr.click{cursor:pointer}
tbody tr.click:hover{background:var(--accent-soft)}
.pill{display:inline-block;font-size:11px;padding:1px 7px;border-radius:9px;white-space:nowrap;border:1px solid transparent}
.st-Proposed{background:var(--s0);color:var(--ink)}.st-Approved{background:var(--s1);color:var(--ink)}.st-Permitted{background:var(--s2);color:#fff}
.st-Under{background:var(--s3);color:var(--bg)}.st-Delivered{background:var(--s4);color:var(--bg)}.st-Entitled{background:transparent;border-color:var(--muted);color:var(--muted)}
.flag{background:var(--warn-soft);color:var(--warn)}.flag.bad{background:var(--bad-soft);color:var(--bad)}
.tag{font-size:11px;color:var(--muted)}
.drawer{position:fixed;top:0;right:0;bottom:0;width:min(620px,100%);background:var(--panel);border-left:2px solid var(--ink);overflow-y:auto;z-index:20;
  padding:calc(16px + env(safe-area-inset-top,0px)) max(18px,env(safe-area-inset-right,0px)) calc(30px + env(safe-area-inset-bottom,0px)) 18px;box-shadow:-12px 0 30px rgba(0,0,0,.18)}
.drawer h3{font-family:var(--display);font-size:20px;margin:0 30px 4px 0}
.drawer .close{position:absolute;top:calc(12px + env(safe-area-inset-top,0px));right:max(14px,env(safe-area-inset-right,0px));font:inherit;font-size:18px;background:none;border:1px solid var(--rule);color:var(--ink);width:30px;height:30px;cursor:pointer}
.field{border-top:1px solid var(--rule);padding:8px 0}
.field>.fk{font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:var(--muted)}
.claims{list-style:none;margin:4px 0 0;padding:0;display:flex;flex-direction:column;gap:3px}
.claims li{display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}
.claims .val{font-family:var(--mono)}
.claims .win::before{content:"\2713 ";color:var(--ok)}
.src{font-size:12px;color:var(--accent);text-decoration:none;border-bottom:1px dotted var(--accent)}
.src.nolink{color:var(--muted);border:none}
.part{border:1px solid var(--rule);padding:8px 10px;margin-top:8px}
.part h4{margin:0 0 4px;font-size:13px}
.note{font-size:13px;color:var(--muted);margin:6px 0}
.scrim{position:fixed;inset:0;background:rgba(0,0,0,.25);z-index:19}
.muted{color:var(--muted)}
.callout{border-left:3px solid var(--accent);padding:6px 12px;background:var(--accent-soft);margin:10px 0;font-size:13px}
.small{font-size:12px}
@media (prefers-reduced-motion:no-preference){.drawer{animation:in .18s ease-out}@keyframes in{from{transform:translateX(30px);opacity:.6}}}
</style>
<div class="wrap">
<header>
  <div><h1>Brevard Industrial Pipeline</h1>
  <div class="sub">Future industrial supply by city and stage. One record per project; every figure keeps its sources. As of <span id="asof"></span>.</div></div>
  <div class="sub small">CoStar and LBR figures are licensed to Inlet: internal use only.</div>
</header>
<div class="tiles" id="tiles"></div>
<div class="filters" id="filters"></div>
<nav class="tabs" role="tablist" id="tabs"></nav>
<section class="panel" id="p-overview"></section>
<section class="panel" id="p-projects" hidden></section>
<section class="panel" id="p-forward" hidden></section>
<section class="panel" id="p-comps" hidden></section>
<section class="panel" id="p-recon" hidden></section>
<section class="panel" id="p-sources" hidden></section>
</div>
<div id="drawer-root"></div>
<script>
const D = __DATA__;
const STAGES = D.stages, PIPE = STAGES.slice(0, 4);
const SUBS = ["North", "Central", "South", "Spaceport"];
const TYPES = [...new Set(D.rows.map(r => r.type))];
const st = { sub: new Set(SUBS.filter(s => s !== "Spaceport")), stage: new Set(STAGES), compOnly: false, q: "", risk: false, sort: ["sf", -1], tab: "overview" };
try { const t = localStorage.getItem("bip-tab"); if (t) st.tab = t; } catch (e) {}
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fmt = n => n == null ? "" : Math.round(n).toLocaleString("en-US");
const k = n => n == null ? "" : n >= 1e6 ? (n / 1e6).toFixed(2) + "M" : n >= 1e3 ? Math.round(n / 1e3) + "k" : String(n);
const stClass = s => "st-" + String(s).split(" ")[0];
const stageColor = s => getComputedStyle(document.documentElement).getPropertyValue(["--s0", "--s1", "--s2", "--s3", "--s4"][STAGES.indexOf(s)]).trim();
$("#asof").textContent = D.asOf;

function srcLink(key) {
  const s = D.sources[key]; if (!s) return esc(key);
  const label = esc(s.p) + ", " + esc(s.d) + (s.a === "snippet" ? " (summary)" : "") + (s.l ? " (licensed)" : "");
  return s.u ? '<a class="src" href="' + esc(s.u) + '" target="_blank" rel="noopener" title="' + esc(s.t) + '">' + label + "</a>"
             : '<span class="src nolink" title="' + esc(s.t + (s.f ? " | " + s.f : "")) + '">' + label + "</span>";
}

// Parts that pass the filters (entitlement capacity never counts toward SF).
function visibleRows() {
  const q = st.q.toLowerCase();
  return D.rows.filter(r => !r.excluded && SUBS.includes(r.submarket) && st.sub.has(r.submarket) &&
    (!q || [r.name, r.developer, r.city, r.address, ...(r.aliases || [])].join(" ").toLowerCase().includes(q)));
}
function visibleParts(rows) {
  return rows.flatMap(r => r.parts.filter(p => p.recent && !p.entitlement && st.stage.has(p.stage) && (!st.compOnly || p.competitive)).map(p => ({ r, p })));
}
const sumSf = xs => xs.reduce((t, x) => t + (x.p.sf || 0), 0);

function renderTiles() {
  const parts = visibleParts(visibleRows());
  const pipe = parts.filter(x => PIPE.includes(x.p.stage));
  const tiles = [
    ["Pipeline SF", sumSf(pipe), pipe.filter(x => x.p.sf == null).length + " bldgs with no SF on record"],
    ["Under construction", sumSf(pipe.filter(x => x.p.stage === "Under Construction")), "CoStar county UC: " + fmt(D.recon.costarUc)],
    ["Competitive (spec + flex)", sumSf(pipe.filter(x => x.p.competitive)), "leasable space you would compete with"],
    ["Risk-weighted (est.)", pipe.reduce((t, x) => t + (x.p.sf || 0) * x.p.probability, 0), "Inlet stage odds; see Five-year tab"],
    ["Delivered, 36 mo", sumSf(parts.filter(x => x.p.stage === "Delivered")), "context"],
    ["Projects", new Set(pipe.map(x => x.r.id)).size, "in pipeline under these filters"],
  ];
  $("#tiles").innerHTML = tiles.map(([kk, v, n]) => '<div class="tile"><span class="k">' + kk + '</span><span class="v">' + (kk === "Projects" ? v : fmt(v)) + '</span><span class="n">' + esc(n) + "</span></div>").join("");
}

function renderFilters() {
  const chip = (grp, val, on, label) => '<button class="chip" data-g="' + grp + '" data-v="' + esc(val) + '" aria-pressed="' + on + '">' + esc(label ?? val) + "</button>";
  $("#filters").innerHTML =
    '<div class="fg"><span>Submarket</span>' + SUBS.map(s => chip("sub", s, st.sub.has(s), s === "Spaceport" ? "Spaceport (federal land)" : s)).join("") + "</div>" +
    '<div class="fg"><span>Stage</span>' + STAGES.map(s => chip("stage", s, st.stage.has(s))).join("") + "</div>" +
    '<div class="fg">' + chip("comp", "1", st.compOnly, "Competitive only (spec + flex)") + "</div>" +
    '<div class="fg"><input type="search" id="q" placeholder="Search project, developer, city" value="' + esc(st.q) + '" aria-label="Search projects"></div>';
}
document.addEventListener("click", e => {
  const b = e.target.closest(".chip"); if (!b) return;
  const g = b.dataset.g, v = b.dataset.v;
  if (g === "sub" || g === "stage") { const set = st[g]; set.has(v) ? set.delete(v) : set.add(v); }
  if (g === "comp") st.compOnly = !st.compOnly;
  if (g === "risk") st.risk = !st.risk;
  renderAll();
});
document.addEventListener("input", e => { if (e.target.id === "q") { st.q = e.target.value; renderTiles(); renderPanels(); } });

const TABS = [["overview", "By city and stage"], ["projects", "Projects"], ["forward", "Past, today, future"], ["comps", "Comparables"], ["recon", "Vs. CoStar and brokers"], ["sources", "Sources and gaps"]];
function renderTabs() {
  $("#tabs").innerHTML = TABS.map(([id, l]) => '<button role="tab" data-tab="' + id + '" aria-selected="' + (st.tab === id) + '">' + l + "</button>").join("");
  TABS.forEach(([id]) => $("#p-" + id).hidden = st.tab !== id);
}
$("#tabs").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; st.tab = b.dataset.tab; try { localStorage.setItem("bip-tab", st.tab); } catch (e) {} renderTabs(); renderPanels(); });

// Horizontal stacked bars: one row per key, segments by stage.
function stackedBars(groups, keys, segColor, width) {
  const W = width, rowH = 26, left = 150, right = 70, max = Math.max(1, ...groups.map(g => keys.reduce((t, s) => t + (g.v[s] || 0), 0)));
  const H = groups.length * rowH + 24, scale = (W - left - right) / max;
  let out = '<svg viewBox="0 0 ' + W + " " + H + '" width="100%" role="img" aria-label="Stacked bar chart">';
  const ticks = 4; for (let i = 0; i <= ticks; i++) { const x = left + (W - left - right) * i / ticks; out += '<line x1="' + x + '" x2="' + x + '" y1="0" y2="' + (H - 18) + '" stroke="var(--rule)"/><text x="' + x + '" y="' + (H - 4) + '" text-anchor="middle">' + k(max * i / ticks) + "</text>"; }
  groups.forEach((g, i) => {
    const y = i * rowH + 4; let x = left, tot = 0;
    out += '<text class="lbl" x="' + (left - 8) + '" y="' + (y + 14) + '" text-anchor="end">' + esc(g.label) + "</text>";
    keys.forEach(s => { const v = g.v[s] || 0; if (!v) return; const w = v * scale; out += '<rect x="' + x + '" y="' + y + '" width="' + Math.max(1, w) + '" height="18" fill="' + segColor(s) + '"><title>' + esc(g.label + ", " + s + ": " + fmt(v) + " SF") + "</title></rect>"; x += w; tot += v; });
    out += '<text x="' + (x + 6) + '" y="' + (y + 14) + '">' + k(tot) + "</text>";
  });
  return out + "</svg>";
}

function renderOverview() {
  const parts = visibleParts(visibleRows());
  const by = (keyOf) => { const m = new Map(); parts.forEach(x => { const kk = keyOf(x); if (!m.has(kk)) m.set(kk, {}); const o = m.get(kk); o[x.p.stage] = (o[x.p.stage] || 0) + (x.p.sf || 0); }); return m; };
  const cities = by(x => x.r.city), subs = by(x => x.r.submarket);
  const toGroups = (m, order) => [...m.entries()].map(([label, v]) => ({ label, v })).sort((a, b) => order ? order.indexOf(a.label) - order.indexOf(b.label) : STAGES.reduce((t, s) => t + (b.v[s] || 0), 0) - STAGES.reduce((t, s) => t + (a.v[s] || 0), 0));
  const legend = '<div class="legend">' + STAGES.filter(s => st.stage.has(s)).map(s => '<span><i style="background:' + stageColor(s) + '"></i>' + s + "</span>").join("") + "</div>";
  const stages = STAGES.filter(s => st.stage.has(s));
  // Table: city x stage with counts
  const cnt = new Map(); parts.forEach(x => { const kk = x.r.city; if (!cnt.has(kk)) cnt.set(kk, {}); const o = cnt.get(kk); (o[x.p.stage] = o[x.p.stage] || new Set()).add(x.r.id); });
  const unk = new Map(); parts.filter(x => x.p.sf == null).forEach(x => unk.set(x.r.city, (unk.get(x.r.city) || 0) + 1));
  const rowsH = toGroups(cities).map(g => "<tr><td>" + esc(g.label) + "</td>" + stages.map(s => '<td class="r num">' + (g.v[s] ? fmt(g.v[s]) : (cnt.get(g.label)?.[s] ? '<span class="tag">SF n/a</span>' : "")) + (cnt.get(g.label)?.[s] ? ' <span class="tag">(' + cnt.get(g.label)[s].size + ")</span>" : "") + "</td>").join("") +
    '<td class="r num"><b>' + fmt(PIPE.reduce((t, s) => t + (st.stage.has(s) ? g.v[s] || 0 : 0), 0)) + "</b></td><td class=\"r\">" + (unk.get(g.label) ? '<span class="pill flag">' + unk.get(g.label) + "</span>" : "") + "</td></tr>").join("");
  const read = '<div class="card" style="margin-bottom:20px"><h2>The read</h2><ul class="small" style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:6px">' + D.commentary.map(l => "<li>" + esc(l).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>") + "</li>").join("") + '</ul><p class="tag" style="margin:8px 0 0">Excludes the Spaceport unless stated. Hand-written from the ' + esc(D.asOf) + " build.</p></div>";
  $("#p-overview").innerHTML = read +
    '<div class="grid2"><div class="card"><h2>SF by city and stage</h2>' + legend + stackedBars(toGroups(cities), stages, stageColor, 620) + "</div>" +
    '<div class="card"><h2>SF by submarket</h2>' + legend + stackedBars(toGroups(subs, SUBS), stages, stageColor, 620) +
    '<p class="note">North = Titusville; Central = Cocoa, Rockledge, Cape Canaveral, Cocoa Beach; South = Melbourne, West Melbourne, Palm Bay and the beach and south towns; Spaceport = federal and Space Florida land (KSC, Cape Canaveral SFS, Exploration Park), outside local permitting and almost all owner-built. Spaceport is off by default.</p></div></div>' +
    '<h2 style="margin-top:20px">City x stage table <span class="tag">(project count in parentheses)</span></h2><div class="tbl"><table><thead><tr><th>City</th>' + stages.map(s => '<th class="r">' + s + "</th>").join("") + '<th class="r">Pipeline</th><th class="r">Bldgs w/o SF</th></tr></thead><tbody>' + rowsH + "</tbody></table></div>" +
    '<p class="note">Counted per building or phase, so a phased park appears once per stage it has reached and is never double counted. Entitlement-only capacity (for example the 3.54M SF Innovation Park Phase III master plan) is listed on its project but never added to SF.</p>';
}

function renderProjects() {
  const rows = visibleRows();
  const allowed = new Set(visibleParts(rows).map(x => x.r.id));
  const list = rows.filter(r => allowed.has(r.id) || (st.stage.size === STAGES.length && !st.compOnly)).map(r => {
    const ps = r.parts.filter(p => p.recent && !p.entitlement && st.stage.has(p.stage) && (!st.compOnly || p.competitive));
    return { r, sf: ps.reduce((t, p) => t + (p.sf || 0), 0), unk: ps.some(p => p.sf == null) };
  });
  const [key, dir] = st.sort;
  const val = x => key === "sf" ? x.sf : key === "stage" ? STAGES.indexOf(x.r.stage) : key === "conf" ? x.r.conflicts.length : String(x.r[key] ?? "").toLowerCase();
  list.sort((a, b) => (val(a) > val(b) ? 1 : val(a) < val(b) ? -1 : 0) * dir);
  const th = (kk, l, cls = "") => '<th class="' + cls + '" data-sort="' + kk + '">' + l + (key === kk ? (dir > 0 ? " ▲" : " ▼") : "") + "</th>";
  $("#p-projects").innerHTML = '<p class="note">' + list.length + " projects. Click a row for the canonical record: every field with every source, buildings, specs and conflicts.</p>" +
    '<div class="tbl"><table><thead><tr>' + th("name", "Project") + th("city", "City") + th("developer", "Developer / owner") + th("type", "Type") + th("stage", "Stage") + th("sf", "SF (filtered)", "r") + th("delivery", "Delivery") + th("conf", "Flags", "r") + "</tr></thead><tbody>" +
    list.map(({ r, sf, unk }) => '<tr class="click" tabindex="0" data-id="' + r.id + '"><td><b>' + esc(r.name) + '</b><div class="tag">' + esc(r.id) + " " + esc(r.address || "") + "</div></td><td>" + esc(r.city) + "</td><td>" + esc(r.developer || "") + "</td><td>" + esc(r.type) + '</td><td><span class="pill ' + stClass(r.stage) + '">' + esc(r.stage) + '</span><div class="tag">' + esc(r.stageMix) + '</div></td><td class="r num">' + (sf ? fmt(sf) : "") + (unk ? ' <span class="pill flag">SF n/a</span>' : "") + "</td><td class=\"small\">" + esc(r.delivery || "") + '</td><td class="r">' + (r.conflicts.length ? '<span class="pill flag bad">' + r.conflicts.length + " conflict" + (r.conflicts.length > 1 ? "s" : "") + "</span>" : "") + "</td></tr>").join("") +
    "</tbody></table></div>";
}
document.addEventListener("click", e => { const h = e.target.closest("th[data-sort]"); if (!h) return; const kk = h.dataset.sort; st.sort = [kk, st.sort[0] === kk ? -st.sort[1] : (kk === "sf" ? -1 : 1)]; renderProjects(); });
document.addEventListener("click", e => { const tr = e.target.closest("tr.click"); if (tr) openDrawer(tr.dataset.id); });
document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.matches("tr.click")) openDrawer(e.target.dataset.id); if (e.key === "Escape") closeDrawer(); });

function claimList(claims, fmtV, winner) {
  if (!claims || !claims.length) return '<div class="muted small">No source states this. Left blank.</div>';
  return '<ul class="claims">' + claims.map(c => '<li class="' + (winner && c.src === winner && String(c.v) === String(winner.v ?? c.v) ? "win" : "") + '"><span class="val">' + esc(fmtV ? fmtV(c.v) : c.v) + "</span>" + srcLink(c.src) + (c.note ? ' <span class="tag">' + esc(c.note) + "</span>" : "") + (c.est ? ' <span class="pill flag">estimate: ' + esc(c.basis) + "</span>" : "") + (c.d ? ' <span class="tag">' + esc(c.d) + "</span>" : "") + "</li>").join("") + "</ul>";
}
function openDrawer(id) {
  const r = D.rows.find(x => x.id === id), raw = D.raw[id], sp = D.specs[id];
  const field = (label, html) => '<div class="field"><div class="fk">' + label + "</div>" + html + "</div>";
  const parts = r.parts.map((p, i) => {
    const rp = raw.parts[i];
    return '<div class="part"><h4>' + esc(p.name) + ' <span class="pill ' + (p.entitlement ? "st-Entitled" : stClass(p.stage)) + '">' + (p.entitlement ? "Entitlement only" : esc(p.stage)) + "</span>" + (p.competitive ? ' <span class="tag">competitive</span>' : ' <span class="tag">captive</span>') + (!p.recent ? ' <span class="tag">delivered over 36 mo ago</span>' : "") + "</h4>" +
      field("Building SF", claimList(rp.sf, v => fmt(v) + " SF", { src: p.sfSrc, v: p.sf })) +
      field("Stage evidence", claimList(rp.stage, null, { src: p.stageSrc, v: p.stage })) +
      (rp.start.length ? field("Construction start", claimList(rp.start)) : "") +
      field("Expected delivery", claimList(rp.delivery, null, { src: p.deliverySrc, v: p.delivery }) + (p.fwdYearEst ? '<div class="pill flag">Forward year ' + p.fwdYear + " is an estimate (stage date + Inlet lag assumption)</div>" : "") + (p.overdue ? '<div class="pill flag bad">Stated date has passed; not confirmed delivered</div>' : "")) + "</div>";
  }).join("");
  const specHtml = sp ? Object.entries(sp).map(([kk, cl]) => field({ clearHt: "Clear height (ft)", docks: "Docks", divisibleTo: "Divisible to (SF)", minUnit: "Smallest unit (SF)", officeSf: "Office SF", askingRent: "Asking rent ($/SF/yr)", salePsf: "Sale price ($/SF)", loading: "Loading", notes: "Notes", depth: "Depth (ft)" }[kk] || kk, claimList(cl))).join("") : '<div class="muted small">No specs on record yet.</div>';
  const conf = r.conflicts.length ? '<div class="callout" style="border-color:var(--bad);background:var(--bad-soft)"><b>Sources disagree:</b><ul class="small" style="margin:4px 0 0;padding-left:18px">' + r.conflicts.map(c => "<li>" + esc((c.part ? c.part + ", " : "") + c.field) + ": " + esc(c.pair[0].v) + " (" + srcLink(c.pair[0].src) + ") vs " + esc(c.pair[1].v) + " (" + srcLink(c.pair[1].src) + ")</li>").join("") + "</ul></div>" : "";
  $("#drawer-root").innerHTML = '<div class="scrim" id="scrim"></div><aside class="drawer" role="dialog" aria-modal="true" aria-label="' + esc(r.name) + '"><button class="close" id="close" aria-label="Close">×</button>' +
    '<div class="tag">' + esc(r.id) + " | " + esc(r.city) + " | " + esc(r.submarket) + '</div><h3>' + esc(r.name) + "</h3>" + (r.aliases?.length ? '<div class="tag">Also known as: ' + esc(r.aliases.join("; ")) + "</div>" : "") +
    (r.excluded ? '<div class="callout">Excluded from totals: ' + esc(r.excluded) + "</div>" : "") + conf +
    field("Developer / owner", claimList(raw.developer)) +
    field("Address", esc(r.address || "") + (r.cityBasis ? '<div class="tag">City basis: ' + esc(r.cityBasis) + "</div>" : "")) +
    field("Type", esc(r.type)) +
    field("Acres", claimList(raw.acres, v => v + " ac")) +
    (raw.totalSf.length ? field("Full build-out SF (as stated)", claimList(raw.totalSf, v => fmt(v) + " SF")) : "") +
    '<h2 style="margin-top:14px">Buildings and phases</h2>' + parts +
    '<h2 style="margin-top:14px">Specs</h2>' + specHtml +
    (r.notes ? '<h2 style="margin-top:14px">Notes</h2><p class="note">' + esc(r.notes) + "</p>" : "") +
    (raw.links.length ? field("Records", raw.links.map(u => '<a class="src" href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(u) + "</a>").join("<br>")) : "") +
    "</aside>";
  $("#close").focus();
}
function closeDrawer() { $("#drawer-root").innerHTML = ""; }
document.addEventListener("click", e => { if (e.target.id === "scrim" || e.target.id === "close") closeDrawer(); });

function renderForward() {
  const parts = visibleParts(visibleRows()).filter(x => PIPE.includes(x.p.stage));
  const H = D.assumptions.HORIZON, years = []; for (let y = H.from; y <= H.to; y++) years.push(y);
  const keys = ["Competitive, stated date", "Competitive, est. date", "Captive, stated date", "Captive, est. date"];
  const colors = { "Competitive, stated date": "var(--s3)", "Competitive, est. date": "var(--s2)", "Captive, stated date": "var(--s4)", "Captive, est. date": "var(--s1)" };
  const g = [...years.map(String), "No date"].map(y => ({ label: y, v: {} }));
  parts.forEach(x => {
    const lab = x.p.fwdYear && x.p.fwdYear <= H.to ? String(x.p.fwdYear) : "No date";
    const kk = (x.p.competitive ? "Competitive" : "Captive") + (x.p.fwdYearEst || !x.p.fwdYear ? ", est. date" : ", stated date");
    const o = g.find(z => z.label === lab).v; o[kk] = (o[kk] || 0) + (x.p.sf || 0) * (st.risk ? x.p.probability : 1);
  });
  const P = D.assumptions.STAGE_PROBABILITY, L = D.assumptions.DEFAULT_MONTHS_TO_DELIVERY;
  const sched = parts.filter(x => x.p.sf).sort((a, b) => (a.p.fwdYear || 9999) - (b.p.fwdYear || 9999) || b.p.sf - a.p.sf);
  const allP = visibleParts(visibleRows());
  const Y0 = 2021, Y1 = H.to, yrs = []; for (let y = Y0; y <= Y1; y++) yrs.push(y);
  const tl = yrs.map(y => ({ y, del: allP.filter(x => x.p.stage === "Delivered" && x.p.deliveredYear === y).reduce((t, x) => t + (x.p.sf || 0), 0),
    fut: parts.filter(x => x.p.fwdYear === y).reduce((t, x) => t + (x.p.sf || 0) * (st.risk ? x.p.probability : 1), 0),
    cs: (D.costarSupply.find(c => c.year === y) || {}) }));
  const TW = 900, TH = 260, l = 60, rr = 20, top = 16, bot = 34, mx = Math.max(1, ...tl.map(t => Math.max(t.del + t.fut, t.cs.sf || 0)));
  const bw = (TW - l - rr) / yrs.length, ys = v => top + (TH - top - bot) * (1 - v / mx);
  let tsvg = '<svg viewBox="0 0 ' + TW + " " + TH + '" width="100%" role="img" aria-label="Deliveries by year, past and future">';
  for (let i = 0; i <= 4; i++) { const v = mx * i / 4; tsvg += '<line x1="' + l + '" x2="' + (TW - rr) + '" y1="' + ys(v) + '" y2="' + ys(v) + '" stroke="var(--rule)"/><text x="' + (l - 6) + '" y="' + (ys(v) + 4) + '" text-anchor="end">' + k(v) + "</text>"; }
  const todayX = l + bw * (2026 - Y0) + bw * (11 / 12);
  tsvg += '<line x1="' + todayX + '" x2="' + todayX + '" y1="' + top + '" y2="' + (TH - bot) + '" stroke="var(--ink)" stroke-dasharray="3 3"/><text class="lbl" x="' + (todayX - 4) + '" y="' + (TH - bot - 6) + '" text-anchor="end">today</text>';
  tl.forEach((t, i) => {
    const x = l + i * bw + bw * 0.18, w = bw * 0.64;
    if (t.del) tsvg += '<rect x="' + x + '" y="' + ys(t.del) + '" width="' + w + '" height="' + (ys(0) - ys(t.del)) + '" fill="var(--s4)"><title>' + t.y + " delivered (tracker): " + fmt(t.del) + " SF</title></rect>";
    if (t.fut) tsvg += '<rect x="' + x + '" y="' + ys(t.del + t.fut) + '" width="' + w + '" height="' + (ys(t.del) - ys(t.del + t.fut)) + '" fill="var(--s3)"><title>' + t.y + " pipeline (tracker" + (st.risk ? ", risk-weighted" : "") + "): " + fmt(t.fut) + " SF</title></rect>";
    tsvg += '<text x="' + (l + i * bw + bw / 2) + '" y="' + (TH - bot + 16) + '" text-anchor="middle">' + t.y + "</text>";
  });
  const pts = tl.filter(t => t.cs.sf != null).map((t, i) => [l + (t.y - Y0) * bw + bw / 2, ys(t.cs.sf), t]);
  tsvg += '<polyline fill="none" stroke="var(--accent)" stroke-width="2" points="' + pts.map(p => p[0] + "," + p[1]).join(" ") + '"/>';
  pts.forEach(p => tsvg += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="' + (p[2].cs.kind === "forecast" ? "var(--panel)" : "var(--accent)") + '" stroke="var(--accent)" stroke-width="2"><title>' + p[2].y + " CoStar net inventory growth (" + p[2].cs.kind + "): " + fmt(p[2].cs.sf) + " SF</title></circle>");
  tsvg += "</svg>";
  const timeline = '<div class="card" style="margin-bottom:20px"><h2>Past, today, future: SF delivered per year</h2><div class="legend"><span><i style="background:var(--s4)"></i>Delivered (tracker, buildings on record)</span><span><i style="background:var(--s3)"></i>Pipeline by expected year (tracker)</span><span><i style="background:var(--accent);border-radius:50%"></i>CoStar net inventory growth: filled = actual, hollow = forecast</span></div>' + tsvg +
    '<p class="note">The tracker only records buildings delivered in the last 36 months, so years before 2024 rely on the CoStar line. CoStar is net of demolitions and only covers buildings it tracks (not federal-land plants). The 2026 CoStar point is year to date.</p></div>';
  $("#p-forward").innerHTML = timeline + '<div class="card"><h2>Expected deliveries by year</h2><div class="fg" style="margin-bottom:8px"><button class="chip" data-g="risk" data-v="1" aria-pressed="' + st.risk + '">Risk-weight by stage</button></div>' +
    '<div class="legend">' + keys.map(kk => '<span><i style="background:' + colors[kk] + '"></i>' + kk + "</span>").join("") + "</div>" + stackedBars(g, keys, kk => colors[kk], 900) +
    '<p class="note">Stated dates come from a source. Where a building has no stated date, its year is estimated from its stage date plus an Inlet lag (' + Object.entries(L).map(([s, m]) => s + " " + m + " mo").join(", ") + "). Risk weights are Inlet assumptions, not sourced: " + Object.entries(P).map(([s, p]) => s + " " + Math.round(p * 100) + "%").join(", ") + ". Edit them in data/assumptions.mjs. Past-due stated dates roll into " + H.from + ". Competitive = spec warehouse and flex; captive = owner-user, build-to-suit and aerospace plants.</p></div>" +
    '<h2 style="margin-top:20px">Delivery schedule</h2><div class="tbl"><table><thead><tr><th>Year</th><th>Project</th><th>Building</th><th>City</th><th>Stage</th><th class="r">SF</th><th class="r">Odds</th><th>Type</th></tr></thead><tbody>' +
    sched.map(x => '<tr class="click" data-id="' + x.r.id + '"><td class="num">' + (x.p.fwdYear ? x.p.fwdYear + (x.p.fwdYearEst ? " (est.)" : "") : "no date") + (x.p.overdue ? ' <span class="pill flag bad">overdue</span>' : "") + "</td><td>" + esc(x.r.name) + "</td><td class=\"small\">" + esc(x.p.name) + "</td><td>" + esc(x.r.city) + '</td><td><span class="pill ' + stClass(x.p.stage) + '">' + esc(x.p.stage) + '</span></td><td class="r num">' + fmt(x.p.sf) + '</td><td class="r num">' + Math.round(x.p.probability * 100) + "%</td><td>" + (x.p.competitive ? "Competitive" : "Captive") + "</td></tr>").join("") + "</tbody></table></div>";
}

function renderComps() {
  const rows = visibleRows().filter(r => r.parts.some(p => p.competitive) || D.specs[r.id]);
  const pick = (id, kk) => { const c = D.specs[id]?.[kk]; return c && c.length ? c[0].v : ""; };
  $("#p-comps").innerHTML = '<p class="note">New and planned buildings that compete with a spec industrial project, with the specs sources state. Click a row for every claim and source.</p>' +
    '<div class="tbl"><table><thead><tr><th>Project</th><th>City</th><th>Type</th><th>Stage</th><th class="r">SF</th><th class="r">Clear ht</th><th class="r">Docks</th><th class="r">Divisible / min unit</th><th class="r">Rent / sale</th><th>Delivery</th></tr></thead><tbody>' +
    rows.map(r => '<tr class="click" data-id="' + r.id + '"><td><b>' + esc(r.name) + "</b></td><td>" + esc(r.city) + "</td><td>" + esc(r.type) + '</td><td><span class="pill ' + stClass(r.stage) + '">' + esc(r.stage) + '</span></td><td class="r num">' + fmt(r.sf) + '</td><td class="r num">' + (pick(r.id, "clearHt") ? pick(r.id, "clearHt") + "'" : "") + '</td><td class="r num">' + pick(r.id, "docks") + '</td><td class="r num">' + fmt(pick(r.id, "divisibleTo") || pick(r.id, "minUnit") || null) + '</td><td class="r num">' + (pick(r.id, "askingRent") ? "$" + pick(r.id, "askingRent") + "/SF" : pick(r.id, "salePsf") ? "$" + pick(r.id, "salePsf") + "/SF sale" : "") + "</td><td class=\"small\">" + esc(r.delivery || "") + "</td></tr>").join("") + "</tbody></table></div>" +
    '<div class="grid2" style="margin-top:20px"><div><h2>Lease comps, Q3 2026</h2><div class="tbl"><table><thead><tr><th>Address</th><th>Type</th><th class="r">SF</th><th>Signed</th><th class="r">Rent</th></tr></thead><tbody>' +
    D.leaseComps.map(c => "<tr><td>" + esc(c.address) + "</td><td>" + esc(c.type) + '</td><td class="r num">' + fmt(c.sf) + "</td><td>" + esc(c.signed) + '</td><td class="r num">' + (typeof c.rent === "number" ? "$" + c.rent.toFixed(2) + " " + c.basis : esc(c.rent)) + "</td></tr>").join("") + '</tbody></table></div><p class="note">Source: ' + srcLink("lbr-q3") + "</p></div>" +
    '<div><h2>Sale comps, 2026</h2><div class="tbl"><table><thead><tr><th>Address</th><th>Type</th><th class="r">SF</th><th>Sold</th><th class="r">$/SF</th><th class="r">Cap</th></tr></thead><tbody>' +
    D.saleComps.map(c => "<tr><td>" + esc(c.address) + '<div class="tag">' + srcLink(c.src) + "</div></td><td>" + esc(c.type) + '</td><td class="r num">' + fmt(c.sf) + "</td><td>" + esc(c.sold) + '</td><td class="r num">$' + c.psf + '</td><td class="r num">' + (c.cap ? c.cap.toFixed(2) + "%" : "") + "</td></tr>").join("") + "</tbody></table></div></div></div>";
}

function renderRecon() {
  const R = D.recon;
  const listed = 2181841, unlisted = R.costarUc - listed;
  $("#p-recon").innerHTML = '<div class="grid2"><div class="card"><h2>Under construction: tracker vs CoStar</h2><div class="tbl"><table><tbody>' +
    '<tr><td>CoStar county total under construction</td><td class="r num">' + fmt(R.costarUc) + "</td></tr>" +
    '<tr><td>CoStar buildings listed individually in the report</td><td class="r num">' + fmt(listed) + "</td></tr>" +
    '<tr><td class="tag">CoStar UC SF not itemized in the report</td><td class="r num">' + fmt(unlisted) + "</td></tr>" +
    '<tr><td>Less: Eyster Commons Bldgs 2 to 8 double listed (counted once here)</td><td class="r num">-93,632</td></tr>' +
    '<tr><td>Less: Launch Commerce Center at developer 137,000 SF (CoStar 175,000)</td><td class="r num">-38,000</td></tr>' +
    '<tr><td><b>Tracker, CoStar-listed buildings</b></td><td class="r num"><b>' + fmt(R.oursUcCostarTracked) + "</b></td></tr>" +
    '<tr><td>Plus: owner-user and federal-land buildings CoStar does not track</td><td class="r num">' + fmt(R.oursUcNotInCostar) + "</td></tr>" +
    '<tr><td><b>Tracker under construction, all</b></td><td class="r num"><b>' + fmt(R.oursUc) + "</b></td></tr></tbody></table></div>" +
    '<ul class="small">' + R.notInCostar.map(s => "<li>" + esc(s) + "</li>").join("") + "</ul></div>" +
    '<div class="card"><h2>Broker and CoStar benchmarks</h2><div class="tbl"><table><thead><tr><th>Metric</th><th class="r">Value</th><th>Period</th><th>Source</th></tr></thead><tbody>' +
    D.benchmarks.map(b => "<tr><td>" + esc(b.metric) + (b.note ? '<div class="tag">' + esc(b.note) + "</div>" : "") + '</td><td class="r num">' + (b.unit === "SF" ? fmt(b.value) : b.unit === "%" ? b.value + "%" : "$" + b.value) + "</td><td>" + esc(b.period) + "</td><td>" + srcLink(b.src) + "</td></tr>").join("") + "</tbody></table></div>" +
    '<p class="note">Under construction rose from about 148k SF (mid-2025) to 2.2M SF (CoStar, Nov 2026): the pipeline is new. CoStar forecasts 1.2M SF of net inventory growth in 2028, the peak year.</p></div></div>';
}

function renderSources() {
  const used = new Set(D.rows.flatMap(r => r.sources));
  $("#p-sources").innerHTML = '<div class="grid2"><div><h2>Source gaps and what to request</h2>' +
    D.gaps.map(g => '<div class="card" style="margin-bottom:8px"><b>' + esc(g.source) + '</b> <span class="pill ' + (g.status === "used" ? "st-Delivered" : g.status === "partial" ? "flag" : "flag bad") + '">' + esc(g.status) + '</span><p class="small">' + esc(g.detail) + '</p><p class="small"><b>Next:</b> ' + esc(g.ask) + "</p></div>").join("") + "</div>" +
    '<div><h2>SJRWMD ERP leads to verify</h2><p class="note">Industrial-looking ERPs from the SJRWMD layer that are pending or recently decided. Matched leads already sit on a project record.</p><div class="tbl"><table><thead><tr><th>Permit</th><th>Name</th><th>Status</th><th class="r">Acres</th><th>Project</th></tr></thead><tbody>' +
    D.leads.map(l => '<tr><td class="num"><a class="src" href="' + esc(l.link) + '" target="_blank" rel="noopener">' + esc(l.permit) + "</a></td><td>" + esc(l.name) + "</td><td>" + esc(l.status) + (l.decision ? '<div class="tag">' + esc(l.decision) + "</div>" : "") + '</td><td class="r num">' + (l.acres ?? "") + "</td><td>" + esc(l.matched || "") + "</td></tr>").join("") + "</tbody></table></div>" +
    '<h2 style="margin-top:20px">Sources (' + Object.keys(D.sources).length + ')</h2><div class="tbl"><table><thead><tr><th>Source</th><th>Kind</th><th>Read as</th></tr></thead><tbody>' +
    Object.entries(D.sources).sort((a, b) => b[1].d.localeCompare(a[1].d)).map(([kk, s]) => "<tr><td>" + srcLink(kk) + '<div class="tag">' + esc(s.t) + "</div></td><td>" + esc(s.k) + "</td><td>" + esc(s.a) + (used.has(kk) ? "" : ' <span class="tag">(benchmark / spec only)</span>') + "</td></tr>").join("") + "</tbody></table></div></div></div>";
}

function renderPanels() {
  ({ overview: renderOverview, projects: renderProjects, forward: renderForward, comps: renderComps, recon: renderRecon, sources: renderSources })[st.tab]();
}
function renderAll() { renderTiles(); renderFilters(); renderTabs(); renderPanels(); }
renderAll();
</script>
`;
