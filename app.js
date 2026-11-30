const FIREBASE_CONFIG = {
  apiKey: "AIzaSyBmJXqrRf95dbBAT1-nOf0bgWlINFZF910",
  authDomain: "gridpulse-study.firebaseapp.com",
  projectId: "gridpulse-study",
  storageBucket: "gridpulse-study.firebasestorage.app",
  messagingSenderId: "472132811355",
  appId: "1:472132811355:web:23f647d9bd0f3552fd1d7e"
};
const STATE_KEY = "gridpulse_v2", PREFS_KEY = "gridpulse_prefs_v1";
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAYS = ["S","M","T","W","T","F","S"];
const PIE_COLORS = ["#3B5998","#8E4A67","#3D7A63","#8C6239","#5A5278","#2563EB","#0F766E","#B45309"];
const HDR_SWATCHES = ["#8FAADC","#C48BA3","#8AB8A6","#CCA682","#A39EC0","#E2E8F0"];
const SPANS = [["S",4],["M",6],["L",8],["Full",12]];
const PRESETS = {
  classic: { n:"Classic Pastel Sheet", bg:"#F8FAFC", card:"#FFFFFF", head:"#F1F5F9", bd:"#CBD5E1", bds:"#E2E8F0", ink:"#0F172A", acc:"#3B5998", w:["#3B5998","#8E4A67","#3D7A63","#8C6239","#5A5278"], h:["#8FAADC","#C48BA3","#8AB8A6","#CCA682","#A39EC0"] },
  warm: { n:"Warm Paper Planner", bg:"#FAF6F0", card:"#FFFDF9", head:"#F3ECE1", bd:"#D6CFC2", bds:"#E8E0D2", ink:"#292524", acc:"#9A4D2C", w:["#9A4D2C","#5B6D38","#B47B2B","#7C5A46","#6B5E7A"], h:["#D9A78E","#AEBFA0","#DEC089","#CBB2A3","#B9AFC7"] },
  slate: { n:"High-Contrast Slate", bg:"#FFFFFF", card:"#FFFFFF", head:"#F1F5F9", bd:"#94A3B8", bds:"#CBD5E1", ink:"#000000", acc:"#1D4ED8", w:["#1D4ED8","#BE185D","#047857","#B45309","#4338CA"], h:["#93C5FD","#F9A8D4","#6EE7B7","#FCD34D","#A5B4FC"] },
  night: { n:"Soft Night Mode", bg:"#0F172A", card:"#1E293B", head:"#172033", bd:"#334155", bds:"#283548", ink:"#F8FAFC", acc:"#7FA1D8", w:["#7FA1D8","#C990AA","#7EBAA3","#CCA682","#A8A2C9"], h:["#334E7A","#6E3B54","#2F5E4D","#735130","#494366"] }
};
const FONTS = {
  system: ["System Sans (Clean)","-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif"],
  inter: ["Inter / Geometric","'Inter','Segoe UI','Helvetica Neue',Arial,sans-serif"],
  serif: ["Georgia / Classic Serif","Georgia,'Times New Roman',serif"],
  mono: ["JetBrains Mono / Tabular","'JetBrains Mono','Cascadia Mono',Consolas,monospace"]
};
const DENSITIES = { compact:["15px","27px","3px 6px"], standard:["17px","32px","5px 8px"], spacious:["22px","38px","8px 11px"] };
const CARD_STYLES = { sharp:["2px","1px solid var(--border)","none"], rounded:["10px","1px solid var(--border)","0 2px 8px rgba(0,0,0,0.07)"], borderless:["6px","1px solid transparent","0 1px 3px rgba(0,0,0,0.07)"] };
const DEFAULT_LAYOUT = [
  { id:"barChart", type:"barChart", title:"Daily Completion", span:8, height:null, color:"" },
  { id:"weeklyDonuts", type:"weeklyDonuts", title:"Weekly Progress", span:4, height:null, color:"" },
  { id:"matrix", type:"matrix", title:"Daily Habit Matrix", span:12, height:null, color:"" },
  { id:"weeklyHabits", type:"weeklyHabits", title:"Weekly Habits", span:6, height:null, color:"" },
  { id:"monthlyHabits", type:"monthlyHabits", title:"Monthly Habits", span:6, height:null, color:"" },
  { id:"leaderboard", type:"leaderboard", title:"Top 10 Habits", span:4, height:null, color:"" },
  { id:"progressTable", type:"progressTable", title:"Daily Progress Breakdown", span:8, height:null, color:"" }
];
const TEMPLATES = {
  blank: { d:Array(8).fill(""), w:Array(4).fill(""), m:Array(4).fill("") },
  student: { d:["Core Subject Practice","Concept Revision","Mock Test / PYQs","Lecture Notes Review","Active Recall","Distraction-Free Block","Sleep 7+ Hours","Plan Tomorrow"], w:["Full Mock Test & Analysis","Revise Weak Topics","Clear Study Backlog","Organize Study Notes"], m:["Complete Syllabus Checkpoint","Summary & Formula Sheet","Error Log Review","Monthly Assessment"] },
  fitness: { d:["Morning Hydration (2.5L)","45-Min Workout","10k Steps / Cardio","Balanced Whole Meals","Stretching & Mobility","No Added Sugar","Screen-Free Wind Down","Sleep 8 Hours"], w:["Strength Progression Log","Meal Prep & Groceries","Active Recovery Walk","Body Metrics Check-In"], m:["Monthly Endurance Test","Routine & Split Review","Gear & Shoe Check","Recovery Assessment"] },
  productivity: { d:["Deep Work Block #1","Deep Work Block #2","Top 3 Priorities Done","Inbox Zero","Read 20 Pages","Zero Social Scrolling","Evening Review","Prep Next Day"], w:["Weekly Calendar Audit","Clear Open Loops","Skill Learning Session","Workspace Reset"], m:["Monthly Retrospective","Milestones Audit","Digital Declutter","Next Month Roadmap"] }
};
const CHK_SVG = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.2 6.3L4.8 8.9L9.8 3.3" fill="none" stroke="#FFF" stroke-width="2" stroke-linecap="square"/></svg>';
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const uid = () => "id" + Math.random().toString(36).slice(2, 9);
const mKey = (y, m) => `${y}-${String(m + 1).padStart(2, "0")}`;
const parseKey = (k) => { const [y, m] = k.split("-").map(Number); return { year:y, monthIdx:m - 1 }; };
const dim = (y, m) => new Date(y, m + 1, 0).getDate();
const wkOf = (d) => Math.min(5, Math.floor((d - 1) / 7) + 1);
const clampGoal = (v) => { const n = parseInt(v, 10); return (!Number.isFinite(n) || n < 1) ? 30 : Math.min(31, n); };
const isHex = (c) => /^#[0-9a-f]{6}$/i.test(c || "");
const rgb = (h) => [0,2,4].map((i) => parseInt(h.slice(1 + i, 3 + i), 16));
const mixHex = (a, b, w) => { const [r1,g1,b1] = rgb(a), [r2,g2,b2] = rgb(b), x = (v) => Math.round(v).toString(16).padStart(2,"0"); return `#${x(r1*w+r2*(1-w))}${x(g1*w+g2*(1-w))}${x(b1*w+b2*(1-w))}`; };
const isLight = (h) => { if (!isHex(h)) return true; const [r,g,b] = rgb(h); return (0.299*r + 0.587*g + 0.114*b) > 145; };

// --- Preferences & Theme ---
function defaultPrefs() { const p = PRESETS.classic; return { preset:"classic", accent:p.acc, bg:p.bg, card:p.card, ink:p.ink, border:p.bd, weeks:[...p.w], font:"system", fontSize:13, density:"standard", cardStyle:"sharp", updatedAt:0 }; }
function normPrefs(r) {
  const d = defaultPrefs(); if (!r || typeof r !== "object") return d;
  return {
    preset: PRESETS[r.preset] ? r.preset : "classic",
    accent: isHex(r.accent) ? r.accent : d.accent, bg: isHex(r.bg) ? r.bg : d.bg, card: isHex(r.card) ? r.card : d.card, ink: isHex(r.ink) ? r.ink : d.ink, border: isHex(r.border) ? r.border : d.border,
    weeks: Array.isArray(r.weeks) && r.weeks.length === 5 ? r.weeks.map((c, i) => isHex(c) ? c : d.weeks[i]) : d.weeks,
    font: FONTS[r.font] ? r.font : "system", fontSize: [13,15,17,19].includes(+r.fontSize) ? +r.fontSize : 13,
    density: DENSITIES[r.density] ? r.density : "standard", cardStyle: CARD_STYLES[r.cardStyle] ? r.cardStyle : "sharp", updatedAt: Number(r.updatedAt) || 0
  };
}
let prefs = (() => { try { return normPrefs(JSON.parse(localStorage.getItem(PREFS_KEY))); } catch (_) { return defaultPrefs(); } })();
const savePrefsLocal = () => { try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch (_) {} };

function applyPrefs() {
  const s = document.documentElement.style, pr = PRESETS[prefs.preset] || PRESETS.classic, dark = !isLight(prefs.card);
  const [chk, ch, pad] = DENSITIES[prefs.density] || DENSITIES.standard, [rad, bd, sh] = CARD_STYLES[prefs.cardStyle] || CARD_STYLES.sharp;
  const same = prefs.bg === pr.bg && prefs.card === pr.card;
  [["--bg",prefs.bg],["--card",prefs.card],["--head-bg",same?pr.head:mixHex(prefs.card,prefs.ink,0.94)],["--border",prefs.border],["--border-soft",same?pr.bds:mixHex(prefs.card,prefs.border,0.5)],["--ink",prefs.ink],["--charcoal",mixHex(prefs.ink,prefs.card,0.74)],["--accent",prefs.accent],["--wk-ink",dark?"#F8FAFC":"#0F172A"],["--font",(FONTS[prefs.font]||FONTS.system)[1]],["--font-sz",`${prefs.fontSize}px`],["--chk-sz",chk],["--cell-h",ch],["--cell-pad",pad],["--rad",rad],["--card-bd",bd],["--card-sh",sh]].forEach(([k,v]) => s.setProperty(k,v));
  prefs.weeks.forEach((c, i) => { s.setProperty(`--w${i+1}-fill`, c); s.setProperty(`--w${i+1}-head`, c.toLowerCase()===pr.w[i].toLowerCase() ? pr.h[i] : mixHex(c, prefs.card, dark?0.5:0.45)); });
}

// --- Dashboard State ---
function todayInfo() { const n = new Date(); return { key:mKey(n.getFullYear(), n.getMonth()), year:n.getFullYear(), monthIdx:n.getMonth(), day:n.getDate() }; }
function makeBlankMonth(tpl) {
  const has = tpl?.habits?.length;
  return {
    habits: has ? tpl.habits.map((h) => ({ id:h.id || uid(), name:String(h.name || ""), goal:clampGoal(h.goal) })) : Array.from({ length:8 }, () => ({ id:uid(), name:"", goal:30 })),
    checks: {},
    weeklyHabits: has && tpl.weeklyHabits ? tpl.weeklyHabits.map((w) => ({ id:w.id || uid(), name:String(w.name || ""), weeks:[false,false,false,false,false] })) : Array.from({ length:4 }, () => ({ id:uid(), name:"", weeks:[false,false,false,false,false] })),
    monthlyHabits: has && tpl.monthlyHabits ? tpl.monthlyHabits.map((m) => ({ id:m.id || uid(), name:String(m.name || ""), done:false })) : Array.from({ length:4 }, () => ({ id:uid(), name:"", done:false })),
    updatedAt:0, touched:false
  };
}
function normMonth(d) {
  return {
    habits: Array.isArray(d.habits) ? d.habits.map((h) => ({ id:String(h.id || uid()), name:String(h.name ?? ""), goal:clampGoal(h.goal) })) : [],
    checks: d.checks && typeof d.checks === "object" ? d.checks : {},
    weeklyHabits: Array.isArray(d.weeklyHabits) ? d.weeklyHabits.map((w) => ({ id:String(w.id || uid()), name:String(w.name ?? ""), weeks:[0,1,2,3,4].map((i) => !!w.weeks?.[i]) })) : [],
    monthlyHabits: Array.isArray(d.monthlyHabits) ? d.monthlyHabits.map((x) => ({ id:String(x.id || uid()), name:String(x.name ?? ""), done:!!x.done })) : [],
    updatedAt:Number(d.updatedAt) || 0, touched:!!d.touched
  };
}
function normalizeState(raw) {
  const now = todayInfo(), base = { currentKey:raw && /^\d{4}-\d{2}$/.test(raw.currentKey) ? raw.currentKey : now.key, months:{}, layout:DEFAULT_LAYOUT.map((c) => ({ ...c })), updatedAt:Number(raw?.updatedAt) || 0, touched:!!raw?.touched };
  if (raw?.months) for (const [k, v] of Object.entries(raw.months)) if (/^\d{4}-\d{2}$/.test(k) && v) base.months[k] = normMonth(v);
  if (!base.months[base.currentKey]) base.months[base.currentKey] = makeBlankMonth(null);
  if (Array.isArray(raw?.layout) && raw.layout.length) {
    const seen = new Set(), list = [];
    for (const c of raw.layout) {
      if (!c?.id || seen.has(c.id)) continue; seen.add(c.id);
      const def = DEFAULT_LAYOUT.find((d) => d.id === c.id), color = isHex(c.color) ? c.color : "";
      const span = [4,6,8,12].includes(+c.span) ? +c.span : (def?.span || 6), height = Number(c.height) >= 150 ? Number(c.height) : null;
      if (def) list.push({ ...def, title:String(c.title || def.title), span, height, color });
      else list.push({ id:String(c.id), type:String(c.type || "notes"), title:String(c.title || "Custom Card"), span, height, color, custom:!!c.custom, data:c.data || {} });
    }
    base.layout = list;
  }
  return base;
}

let state = (() => { try { return normalizeState(JSON.parse(localStorage.getItem(STATE_KEY))); } catch (_) { return normalizeState(null); } })();
const saveLocal = () => { try { localStorage.setItem(STATE_KEY, JSON.stringify(state)); } catch (_) {} };
function getMonth(key = state.currentKey) {
  if (!state.months[key]) { const ks = Object.keys(state.months).sort(); state.months[key] = makeBlankMonth(ks.length ? state.months[ks[ks.length - 1]] : null); saveLocal(); }
  return state.months[key];
}
const isChecked = (m, id, d) => Array.isArray(m.checks[id]) && m.checks[id].indexOf(d) !== -1;

function habitStats(m, days) {
  return m.habits.map((h, idx) => {
    const set = new Set(m.checks[h.id] || []); let count = 0, best = 0, cur = 0;
    for (let d = 1; d <= days; d++) { if (set.has(d)) { count++; cur++; if (cur > best) best = cur; } else cur = 0; }
    const goal = clampGoal(h.goal), tr = h.name.trim();
    return { id:h.id, index:idx + 1, name:tr || `Habit #${idx + 1}`, hasName:!!tr, goal, count, pct:goal > 0 ? (count / goal) * 100 : 0, streak:best };
  });
}

function donutSvg(pct, sz, r, sw, color, fs, lbl) {
  const c = sz / 2, circ = 2 * Math.PI * r, off = circ * (1 - Math.min(100, Math.max(0, pct)) / 100);
  return `<svg viewBox="0 0 ${sz} ${sz}" width="${sz}" height="${sz}" role="img" aria-label="${esc(lbl)}: ${pct.toFixed(1)}%"><circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="var(--border-soft)" stroke-width="${sw}"/><circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="${off.toFixed(2)}" transform="rotate(-90 ${c} ${c})"/><text x="${c}" y="${c}" text-anchor="middle" dominant-baseline="central" font-size="${fs}" font-weight="800" fill="var(--ink)" class="tabular">${pct.toFixed(1)}%</text></svg>`;
}
const chkHtml = (wk, on, lbl) => `<button type="button" class="chk-btn${on ? " checked" : ""}" data-wk="${wk}" aria-pressed="${on}" aria-label="${esc(lbl)}">${CHK_SVG}</button>`;
const addRowBar = (inpId, ph, act, cls = "") => `<div class="add-row-bar"><input type="text" id="${inpId}" class="input-ctrl" placeholder="${ph}" maxlength="60"><button type="button" class="btn btn-xs ${cls}" data-action="${act}">+ Add Row</button></div>`;
const delBtn = (act, extra) => `<button type="button" class="del-btn" data-action="${act}" ${extra}>&times;</button>`;

function renderSelectors() {
  const mSel = $("monthSelect"), ySel = $("yearSelect");
  if (!mSel.options.length) MONTHS.forEach((n, i) => mSel.add(new Option(n, String(i))));
  const { year, monthIdx } = parseKey(state.currentKey); ySel.innerHTML = "";
  for (let y = Math.min(2023, year - 2); y <= Math.max(2030, year + 2); y++) ySel.add(new Option(String(y), String(y)));
  mSel.value = String(monthIdx); ySel.value = String(year);
}
function renderSummary() {
  const { year, monthIdx } = parseKey(state.currentKey), days = dim(year, monthIdx), m = getMonth(), total = m.habits.length * days;
  let done = 0; for (const h of m.habits) for (const d of (m.checks[h.id] || [])) if (d >= 1 && d <= days) done++;
  const pct = total > 0 ? (done / total) * 100 : 0;
  $("summaryText").textContent = `${done} / ${total} (${pct.toFixed(1)}%)`;
  $("summaryFill").style.width = `${Math.min(100, pct).toFixed(1)}%`;
  document.querySelectorAll('[data-card-meta-type="barChart"]').forEach((el) => { el.textContent = `${MONTHS[monthIdx]} ${year} • Days 1–${days}`; });
}

function renderBarChartHtml() {
  const { year, monthIdx } = parseKey(state.currentKey), days = dim(year, monthIdx), m = getMonth(), nh = m.habits.length;
  const W = 868, H = 198, lx = 36, pw = W - lx - 6, ty = 14, ph = 116, cw = pw / days, bw = Math.max(10, Math.min(18, cw - 6));
  let s = `<div class="chart-scroll"><div class="bar-chart-host"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Daily completion bar chart">`;
  [0,25,50,75,100].forEach((v) => { const y = (ty + ph - (v / 100) * ph).toFixed(1); s += `<line x1="${lx}" y1="${y}" x2="${W - 6}" y2="${y}" stroke="var(--border-soft)"/>${v % 50 === 0 ? `<text x="${lx - 6}" y="${(+y + 3).toFixed(1)}" text-anchor="end" font-size="9.5" font-weight="700" fill="var(--charcoal)">${v}%</text>` : ""}`; });
  for (let d = 1; d <= days; d++) {
    let done = 0; for (const h of m.habits) if (isChecked(m, h.id, d)) done++;
    const pct = nh > 0 ? (done / nh) * 100 : 0, cx = lx + (d - 0.5) * cw, bx = (cx - bw / 2).toFixed(1), bh = (pct / 100) * ph, by = (ty + ph - bh).toFixed(1);
    if (d > 1 && (d - 1) % 7 === 0) s += `<line x1="${(lx + (d - 1) * cw).toFixed(1)}" y1="${ty}" x2="${(lx + (d - 1) * cw).toFixed(1)}" y2="${ty + ph + 46}" stroke="var(--border)" stroke-dasharray="2,2"/>`;
    s += `<g><title>Day ${d}: ${done}/${nh} (${Math.round(pct)}%)</title><rect x="${bx}" y="${ty}" width="${bw.toFixed(1)}" height="${ph}" rx="2" fill="var(--border-soft)"/>${bh > 0 ? `<rect x="${bx}" y="${by}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="2" fill="${prefs.weeks[wkOf(d) - 1]}"/>` : ""}<text x="${cx.toFixed(1)}" y="${ty + ph + 14}" text-anchor="middle" font-size="8.5" font-weight="700" fill="var(--ink)">${Math.round(pct)}%</text><text x="${cx.toFixed(1)}" y="${ty + ph + 27}" text-anchor="middle" font-size="8.5" font-weight="700" fill="var(--charcoal)">${done}</text><text x="${cx.toFixed(1)}" y="${ty + ph + 41}" text-anchor="middle" font-size="8.5" font-weight="700" fill="var(--charcoal)">${d}</text></g>`;
  }
  return s + "</svg></div></div>";
}

function renderWeeklyDonutsHtml() {
  const { year, monthIdx } = parseKey(state.currentKey), days = dim(year, monthIdx), m = getMonth();
  return `<div class="donuts-grid">${[1,2,3,4,5].map((wn) => {
    const st = (wn - 1) * 7 + 1, en = Math.min(wn === 5 ? 31 : wn * 7, days), dc = en >= st ? en - st + 1 : 0, tot = m.habits.length * dc;
    let done = 0; if (dc > 0) for (const h of m.habits) for (let d = st; d <= en; d++) if (isChecked(m, h.id, d)) done++;
    return `<div class="donut-item"><div class="donut-tag wk-${wn}">Week ${wn}</div>${donutSvg(tot > 0 ? (done / tot) * 100 : 0, 82, 31, 9, prefs.weeks[wn - 1], 12.5, `Week ${wn}`)}<div class="donut-sub tabular">${done} / ${tot}</div></div>`;
  }).join("")}</div>`;
}

function renderMatrixFooterHtml() {
  const { year, monthIdx } = parseKey(state.currentKey), days = dim(year, monthIdx), m = getMonth(), n = m.habits.length;
  let r1 = '<tr><td class="col-num"></td><td class="col-habit foot-label">Completed</td>', r2 = '<tr><td class="col-num"></td><td class="col-habit foot-label">Completion %</td>';
  for (let d = 1; d <= days; d++) {
    let done = 0; for (const h of m.habits) if (isChecked(m, h.id, d)) done++;
    r1 += `<td class="col-day tabular">${done}</td>`; r2 += `<td class="col-day tabular">${n > 0 ? Math.round((done / n) * 100) : 0}%</td>`;
  }
  return r1 + '<td class="col-del"></td></tr>' + r2 + '<td class="col-del"></td></tr>';
}

function renderMatrixHtml() {
  const { year, monthIdx } = parseKey(state.currentKey), days = dim(year, monthIdx), m = getMonth(), now = todayInfo(), isCur = now.key === state.currentKey;
  let h = '<div class="matrix-scroll"><table class="matrix-table" id="matrixTable"><thead><tr><th class="col-num" rowspan="3">#</th><th class="col-habit" rowspan="3" style="padding:0 10px">Daily Habit</th>';
  for (let wn = 1; wn <= 5; wn++) { const st = (wn - 1) * 7 + 1, en = Math.min(wn === 5 ? 31 : wn * 7, days); if (en >= st) h += `<th class="wk-${wn}" colspan="${en - st + 1}">Week ${wn}</th>`; }
  h += '<th class="col-del" rowspan="3">&times;</th></tr><tr>';
  for (let d = 1; d <= days; d++) h += `<th class="col-day day-initial">${DAYS[new Date(year, monthIdx, d).getDay()]}</th>`;
  h += '</tr><tr>';
  for (let d = 1; d <= days; d++) h += `<th class="col-day day-num tabular${isCur && d === now.day ? " is-today" : ""}">${d}</th>`;
  h += '</tr></thead><tbody>';
  h += m.habits.length ? m.habits.map((hab, i) => {
    let cells = "";
    for (let d = 1; d <= days; d++) cells += `<td class="col-day day-cell${isCur && d === now.day ? " is-today-col" : ""}" data-action="toggle-day" data-id="${esc(hab.id)}" data-day="${d}">${chkHtml(wkOf(d), isChecked(m, hab.id, d), `Day ${d}`)}</td>`;
    return `<tr><td class="col-num tabular">${i + 1}</td><td class="col-habit"><div class="habit-cell-wrap"><input type="text" class="habit-edit" data-action="rename-daily" data-id="${esc(hab.id)}" value="${esc(hab.name)}" placeholder="Type habit or goal #${i + 1}..." maxlength="60"></div></td>${cells}<td class="col-del">${delBtn("delete-daily",`data-id="${esc(hab.id)}"`)}</td></tr>`;
  }).join("") : `<tr><td class="col-num"></td><td class="col-habit" style="padding:10px;font-weight:600">No rows</td><td colspan="${days + 1}" class="empty-row">Add a row below</td></tr>`;
  return h + `</tbody><tfoot id="matrixFoot">${renderMatrixFooterHtml()}</tfoot></table></div>${addRowBar("newHabitInput","New daily habit or goal...","add-daily","btn-accent")}`;
}

function renderWeeklyHabitsHtml() {
  const m = getMonth();
  const rows = m.weeklyHabits.length ? m.weeklyHabits.map((it, i) =>
    `<tr><td class="num-col tabular">${i + 1}</td><td><input type="text" class="habit-edit${it.weeks?.every(Boolean) ? " is-done" : ""}" data-action="rename-weekly" data-id="${esc(it.id)}" value="${esc(it.name)}" placeholder="Weekly goal #${i + 1}..." maxlength="60"></td>` +
    [0,1,2,3,4].map((wi) => `<td class="center-col" data-action="toggle-weekly" data-id="${esc(it.id)}" data-wi="${wi}" style="cursor:pointer">${chkHtml(wi + 1, !!it.weeks?.[wi], `W${wi + 1}`)}</td>`).join("") +
    `<td class="center-col">${delBtn("delete-weekly",`data-id="${esc(it.id)}"`)}</td></tr>`
  ).join("") : '<tr><td colspan="8" class="empty-row">No weekly habits added.</td></tr>';
  return `<div class="table-wrap"><table class="sheet-table"><thead><tr><th class="num-col">#</th><th>Weekly Habit</th>${[1,2,3,4,5].map((w) => `<th class="center-col wk-${w}" style="width:36px">W${w}</th>`).join("")}<th class="center-col" style="width:28px">&times;</th></tr></thead><tbody>${rows}</tbody></table></div>${addRowBar("newWeeklyInput","New weekly goal...","add-weekly")}`;
}

function renderMonthlyHabitsHtml() {
  const m = getMonth(), tot = m.monthlyHabits.length, done = m.monthlyHabits.filter((x) => !!x.done).length;
  const rows = m.monthlyHabits.length ? m.monthlyHabits.map((it, i) =>
    `<tr><td class="center-col" data-action="toggle-monthly" data-id="${esc(it.id)}" style="cursor:pointer">${chkHtml(3, !!it.done, `Monthly ${i + 1}`)}</td><td><input type="text" class="habit-edit${it.done ? " is-done" : ""}" data-action="rename-monthly" data-id="${esc(it.id)}" value="${esc(it.name)}" placeholder="Monthly goal #${i + 1}..." maxlength="60"></td><td class="center-col">${delBtn("delete-monthly",`data-id="${esc(it.id)}"`)}</td></tr>`
  ).join("") : '<tr><td colspan="3" class="empty-row">No monthly habits added.</td></tr>';
  return `<div class="monthly-habits-body"><div class="monthly-list-wrap"><table class="sheet-table"><thead><tr><th class="center-col" style="width:36px">Done</th><th>Monthly Habit</th><th class="center-col" style="width:28px">&times;</th></tr></thead><tbody>${rows}</tbody></table></div><div class="monthly-donut-panel">${donutSvg(tot > 0 ? (done / tot) * 100 : 0, 100, 38, 11, prefs.weeks[2], 14, "Monthly habits")}<div class="monthly-stats tabular"><div class="stat-line"><span>Completed</span><strong>${done}</strong></div><div class="stat-line"><span>Incomplete</span><strong>${tot - done}</strong></div><div class="stat-line"><span>Total</span><strong>${tot}</strong></div></div></div></div>${addRowBar("newMonthlyInput","New monthly goal...","add-monthly")}`;
}

function renderLeaderboardHtml() {
  const { year, monthIdx } = parseKey(state.currentKey), stats = habitStats(getMonth(), dim(year, monthIdx)).filter((s) => s.hasName || s.count > 0);
  const top = [...stats].sort((a, b) => b.pct - a.pct || b.count - a.count || a.index - b.index).slice(0, 10), over = stats.filter((s) => s.pct >= 100 && s.count > 0).length;
  const rows = top.length ? top.map((s, i) => `<tr><td class="num-col tabular"><span class="rank-badge${i < 3 ? " top3" : ""}">${i + 1}</span></td><td>${esc(s.name)}</td><td class="right-col tabular">${s.count} / ${s.goal}</td><td class="right-col tabular" style="font-weight:800">${s.pct.toFixed(1)}%</td></tr>`).join("") : '<tr><td colspan="4" class="empty-row">Type habits in the matrix to rank them.</td></tr>';
  return `<div class="table-wrap"><table class="sheet-table"><thead><tr><th class="num-col">Rank</th><th>Habit</th><th class="right-col" style="width:68px">Count</th><th class="right-col" style="width:64px">Done %</th></tr></thead><tbody>${rows}</tbody></table></div><div class="card-foot">Over 100% on ${over} habit${over === 1 ? "" : "s"} &mdash; keep going!</div>`;
}

function renderProgressTableHtml() {
  const { year, monthIdx } = parseKey(state.currentKey), stats = habitStats(getMonth(), dim(year, monthIdx));
  const rows = stats.length ? stats.map((s) => `<tr data-prog-row="${esc(s.id)}"><td class="num-col tabular">${s.index}</td><td data-prog-name="${esc(s.id)}" class="${s.hasName ? "" : "muted-name"}">${esc(s.name)}</td><td class="center-col"><input type="number" class="goal-input tabular" data-action="edit-goal" data-id="${esc(s.id)}" value="${s.goal}" min="1" max="31"></td><td><div class="pct-bar-wrap"><div class="pct-track"><div class="pct-fill${s.pct >= 100 ? " over" : ""}" style="width:${Math.min(100, s.pct).toFixed(1)}%"></div></div><span class="pct-text tabular">${s.pct.toFixed(1)}%</span></div></td><td class="right-col tabular" data-prog-count="${esc(s.id)}">${s.count} / ${s.goal}</td><td class="right-col tabular" style="font-weight:800">${s.streak} d</td></tr>`).join("") : '<tr><td colspan="6" class="empty-row">No daily rows tracked.</td></tr>';
  return `<div class="table-wrap"><table class="sheet-table" id="progressTable"><thead><tr><th class="num-col">#</th><th>Habit</th><th class="center-col" style="width:60px">Goal</th><th>Percentage</th><th class="right-col" style="width:66px">Count</th><th class="right-col" style="width:88px">Streak</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

function pieSvgHtml(slices, mode) {
  const valid = slices.map((s, i) => ({ ...s, val:Math.max(0, Number(s.value) || 0), color:PIE_COLORS[i % PIE_COLORS.length] })), tot = valid.reduce((a, b) => a + b.val, 0), sz = 148, c = 74, r = 62, ir = mode === "donut" ? 34 : 0;
  let svg = `<svg viewBox="0 0 ${sz} ${sz}" width="${sz}" height="${sz}" role="img" aria-label="Custom chart">`;
  if (tot <= 0) return `${svg}<circle cx="${c}" cy="${c}" r="${r}" fill="var(--border-soft)"/>${ir ? `<circle cx="${c}" cy="${c}" r="${ir}" fill="var(--card)"/>` : ""}<text x="${c}" y="${c}" text-anchor="middle" dominant-baseline="central" font-size="11" font-weight="700" fill="var(--charcoal)">No data</text></svg>`;
  const nz = valid.filter((s) => s.val > 0);
  if (nz.length === 1) svg += `<circle cx="${c}" cy="${c}" r="${r}" fill="${nz[0].color}"/>`;
  else {
    let ang = -Math.PI / 2;
    for (const s of nz) { const da = (s.val / tot) * Math.PI * 2; svg += `<path d="M ${c} ${c} L ${(c + r * Math.cos(ang)).toFixed(2)} ${(c + r * Math.sin(ang)).toFixed(2)} A ${r} ${r} 0 ${da > Math.PI ? 1 : 0} 1 ${(c + r * Math.cos(ang + da)).toFixed(2)} ${(c + r * Math.sin(ang + da)).toFixed(2)} Z" fill="${s.color}"><title>${esc(s.label)}: ${s.val}</title></path>`; ang += da; }
  }
  return `${svg}${ir ? `<circle cx="${c}" cy="${c}" r="${ir}" fill="var(--card)"/><text x="${c}" y="${c}" text-anchor="middle" dominant-baseline="central" font-size="13" font-weight="800" fill="var(--ink)" class="tabular">${tot}</text>` : ""}</svg>`;
}

function renderCustomCardBody(card) {
  const d = card.data || {}, cid = esc(card.id);
  if (card.type === "pie") {
    const sl = d.slices || [], mode = d.mode === "pie" ? "pie" : "donut", tot = sl.reduce((a, b) => a + Math.max(0, Number(b.value) || 0), 0);
    return `<div class="card-toolbar-sub"><button type="button" class="btn btn-xs" data-action="pie-mode" data-card="${cid}">Style: ${mode === "donut" ? "Donut" : "Pie"}</button><button type="button" class="btn btn-xs" data-action="pie-add" data-card="${cid}">+ Slice</button></div><div class="pie-card-body"><div data-pie-svg="${cid}">${pieSvgHtml(sl, mode)}</div><div class="pie-legend">${sl.map((s, idx) => { const val = Math.max(0, Number(s.value) || 0); return `<div class="pie-legend-row"><span class="pie-swatch" style="background:${PIE_COLORS[idx % PIE_COLORS.length]}"></span><input type="text" class="pie-lbl-inp" data-action="pie-lbl" data-card="${cid}" data-idx="${idx}" value="${esc(s.label)}"><input type="number" class="pie-val-inp tabular" data-action="pie-val" data-card="${cid}" data-idx="${idx}" value="${val}" min="0" step="any"><span class="pie-pct tabular" data-pie-pct="${cid}-${idx}">${(tot > 0 ? (val / tot) * 100 : 0).toFixed(0)}%</span>${delBtn("pie-del",`data-card="${cid}" data-idx="${idx}"`)}</div>`; }).join("")}</div></div>`;
  }
  if (card.type === "table") {
    const hd = d.headers?.length ? d.headers : ["Col 1","Col 2"], rows = d.rows || [["",""]];
    return `<div class="table-wrap"><table class="sheet-table"><thead><tr>${hd.map((x, ci) => `<th><div style="display:flex;align-items:center;gap:2px"><input type="text" class="habit-edit" style="font-weight:800" data-action="tbl-hdr" data-card="${cid}" data-ci="${ci}" value="${esc(x)}">${delBtn("tbl-del-col",`data-card="${cid}" data-ci="${ci}"`)}</div></th>`).join("")}<th style="width:28px" class="center-col">&times;</th></tr></thead><tbody>${rows.map((r, ri) => `<tr>${hd.map((_, ci) => `<td><input type="text" class="habit-edit" data-action="tbl-cell" data-card="${cid}" data-ri="${ri}" data-ci="${ci}" value="${esc(r[ci] ?? "")}" placeholder="..."></td>`).join("")}<td class="center-col">${delBtn("tbl-del-row",`data-card="${cid}" data-ri="${ri}"`)}</td></tr>`).join("")}</tbody></table></div><div class="add-row-bar"><button type="button" class="btn btn-xs" data-action="tbl-add-row" data-card="${cid}">+ Add Row</button><button type="button" class="btn btn-xs" data-action="tbl-add-col" data-card="${cid}">+ Add Col</button></div>`;
  }
  if (card.type === "checklist") {
    const items = d.items || [], done = items.filter((x) => !!x.done).length, pct = items.length ? (done / items.length) * 100 : 0;
    return `<div class="table-wrap"><table class="sheet-table"><tbody>${items.length ? items.map((it, idx) => `<tr><td class="center-col" style="width:34px;cursor:pointer" data-action="chk-toggle" data-card="${cid}" data-idx="${idx}">${chkHtml(1, !!it.done, it.text || "Item")}</td><td><input type="text" class="habit-edit${it.done ? " is-done" : ""}" data-action="chk-rename" data-card="${cid}" data-idx="${idx}" value="${esc(it.text)}" placeholder="Task..."></td><td class="center-col" style="width:28px">${delBtn("chk-del",`data-card="${cid}" data-idx="${idx}"`)}</td></tr>`).join("") : '<tr><td colspan="3" class="empty-row">No items yet.</td></tr>'}</tbody></table></div><div class="add-row-bar"><input type="text" class="input-ctrl" id="chkAdd-${cid}" placeholder="New checklist item..." maxlength="80"><button type="button" class="btn btn-xs" data-action="chk-add" data-card="${cid}">+ Add Row</button><span class="tabular" style="margin-left:auto">${done}/${items.length} (${pct.toFixed(0)}%)</span></div>`;
  }
  return `<textarea class="notes-area" data-action="notes-edit" data-card="${cid}" placeholder="Write quick targets, formulas, or reminders...">${esc(d.text || "")}</textarea>`;
}

const renderCardBodyContent = (c) => ({ barChart:renderBarChartHtml, weeklyDonuts:renderWeeklyDonutsHtml, matrix:renderMatrixHtml, weeklyHabits:renderWeeklyHabitsHtml, monthlyHabits:renderMonthlyHabitsHtml, leaderboard:renderLeaderboardHtml, progressTable:renderProgressTableHtml }[c.type] || (() => renderCustomCardBody(c)))();

// --- Clean Card Grid & Scalable Three-Dot (⋮) Menu ---
let editingTitleId = null;

function renderGrid() {
  const { year, monthIdx } = parseKey(state.currentKey), days = dim(year, monthIdx);
  $("dashboardGrid").innerHTML = state.layout.map((c) => {
    const cid = esc(c.id), hs = c.height ? `height:${c.height}px;` : "", hdr = c.color ? `background:${c.color};color:${isLight(c.color) ? "#0F172A" : "#F8FAFC"};` : "";
    const meta = c.type === "barChart" ? `${MONTHS[monthIdx]} ${year} • Days 1–${days}` : c.type === "weeklyDonuts" ? "Weeks 1–5" : "";
    const titleEl = editingTitleId === c.id
      ? `<input type="text" class="card-title-input" id="titleEdit-${cid}" data-action="rename-card" data-card="${cid}" value="${esc(c.title)}" maxlength="50">`
      : `<span class="card-title-txt" data-action="dbl-rename" data-card="${cid}" title="Double-click or use ⋮ to rename">${esc(c.title)}</span>`;
    return `<section class="widget-card" data-card-id="${cid}" data-span="${c.span}" style="grid-column:span ${c.span};${hs}">
      <div class="card-head" style="${hdr}">
        <div class="card-head-left">
          <span class="drag-handle" data-drag-handle="${cid}" title="Drag to reorder">&#8942;&#8942;</span>
          ${titleEl}
          ${meta ? `<span class="card-meta tabular" data-card-meta-type="${esc(c.type)}">${esc(meta)}</span>` : ""}
        </div>
        <button type="button" class="card-dots-btn" data-action="card-menu" data-card="${cid}" aria-haspopup="menu" title="Card options">&#8942;</button>
      </div>
      <div class="card-body" data-card-body="${cid}">${renderCardBodyContent(c)}</div>
    </section>`;
  }).join("");
  if (editingTitleId) {
    const inp = $(`titleEdit-${editingTitleId}`);
    if (inp) { inp.focus(); inp.select(); }
  }
}

function refreshByType(type) {
  state.layout.filter((c) => c.type === type).forEach((c) => {
    const b = document.querySelector(`[data-card-body="${CSS.escape(c.id)}"]`);
    if (b) b.innerHTML = renderCardBodyContent(c);
  });
}
function refreshCardBody(cid) { const c = state.layout.find((x) => x.id === cid), b = document.querySelector(`[data-card-body="${CSS.escape(cid)}"]`); if (c && b) b.innerHTML = renderCardBodyContent(c); }
function refreshAnalytics() {
  renderSummary(); refreshByType("barChart"); refreshByType("weeklyDonuts");
  document.querySelectorAll("#matrixFoot").forEach((f) => { f.innerHTML = renderMatrixFooterHtml(); });
  refreshByType("leaderboard"); refreshByType("progressTable");
}
function renderAll() { renderSelectors(); renderGrid(); renderSummary(); }

// --- Menu / Popover Manager (Only 1 Open at a Time) ---
let activeCardMenuId = null;

function closeAllMenus() {
  $("moreMenu").hidden = true;
  $("moreBtn").setAttribute("aria-expanded", "false");
  $("profilePopover").hidden = true;
  $("accountPillBtn").setAttribute("aria-expanded", "false");
  $("cardMenuPortal").hidden = true;
  activeCardMenuId = null;
}

function openCardMenu(cid, anchorEl) {
  const wasSame = activeCardMenuId === cid && !$("cardMenuPortal").hidden;
  closeAllMenus();
  if (wasSame) return;
  const c = state.layout.find((x) => x.id === cid); if (!c) return;
  activeCardMenuId = cid;
  const portal = $("cardMenuPortal"), ecid = esc(cid);
  portal.innerHTML = `
    <button type="button" class="menu-item" data-cmenu="rename" data-card="${ecid}">&#9998; Rename Card</button>
    <div class="menu-section">
      <div class="menu-sub-lbl">Card Width</div>
      <div class="size-group">${SPANS.map(([l, v]) => `<button type="button" class="size-btn${c.span === v ? " active" : ""}" data-cmenu="span" data-span="${v}" data-card="${ecid}">${l}</button>`).join("")}</div>
    </div>
    <div class="menu-section">
      <div class="menu-sub-lbl">Header Color</div>
      <div class="swatch-row">
        <button type="button" class="swatch-btn${!c.color ? " active" : ""}" data-cmenu="color" data-color="" data-card="${ecid}" title="Default">&#8634;</button>
        ${HDR_SWATCHES.map((sw) => `<button type="button" class="swatch-btn${c.color === sw ? " active" : ""}" style="background:${sw}" data-cmenu="color" data-color="${sw}" data-card="${ecid}" title="${sw}"></button>`).join("")}
        <input type="color" class="card-color-pick" data-cmenu-color="${ecid}" value="${c.color || prefs.card}" title="Custom color">
      </div>
    </div>
    <button type="button" class="menu-item" data-cmenu="duplicate" data-card="${ecid}">&#10697; Duplicate Card</button>
    <hr class="menu-div">
    <button type="button" class="menu-item danger" data-cmenu="delete" data-card="${ecid}">&#128465; Delete Card</button>`;
  portal.hidden = false;
  const r = anchorEl.getBoundingClientRect(), pw = portal.offsetWidth || 232, ph = portal.offsetHeight || 240;
  const left = Math.max(8, Math.min(window.innerWidth - pw - 8, r.right - pw));
  const top = r.bottom + ph + 8 > window.innerHeight ? Math.max(8, r.top - ph - 4) : r.bottom + 4;
  portal.style.left = `${left}px`;
  portal.style.top = `${top}px`;
}

// --- Theme & Style Drawer ---
function renderThemeDrawer() {
  const seg = (arr, attr, cur) => `<div class="seg-row">${arr.map(([v, l]) => `<button type="button" class="btn${cur === v ? " active" : ""}" ${attr}="${v}">${l}</button>`).join("")}</div>`;
  $("themeBody").innerHTML = `
    <div class="cust-sec"><div class="cust-sec-title">Preset Themes</div><div class="preset-grid">${Object.entries(PRESETS).map(([k, p]) => `<button type="button" class="btn preset-btn${prefs.preset === k ? " active" : ""}" data-pref-preset="${k}"><span>${esc(p.n)}</span><span class="preset-swatches">${[p.bg,p.card,p.w[0],p.w[1],p.w[2]].map((c) => `<span style="background:${c}"></span>`).join("")}</span></button>`).join("")}</div></div>
    <div class="cust-sec"><div class="cust-sec-title">Colors</div><div class="color-grid">${[["accent","Accent"],["bg","Page Bg"],["card","Card Surface"],["ink","Primary Text"],["border","Grid Border"]].map(([k,l]) => `<label class="color-field"><span>${l}</span><input type="color" data-pref-c="${k}" value="${prefs[k]}"></label>`).join("")}</div></div>
    <div class="cust-sec"><div class="cust-sec-title">Week 1–5 Accents</div><div class="wk-swatches">${prefs.weeks.map((c, i) => `<label class="wk-sw-item"><span>W${i + 1}</span><input type="color" data-pref-wk="${i}" value="${c}"></label>`).join("")}</div></div>
    <div class="cust-sec"><div class="cust-sec-title">Font Family</div><select id="prefFontSel" class="select-ctrl full">${Object.entries(FONTS).map(([k, f]) => `<option value="${k}"${prefs.font === k ? " selected" : ""}>${esc(f[0])}</option>`).join("")}</select></div>
    <div class="cust-sec"><div class="cust-sec-title">Text Size</div>${seg([[13,"Small 13px"],[15,"Med 15px"],[17,"Large 17px"],[19,"XL 19px"]],"data-pref-sz",prefs.fontSize)}</div>
    <div class="cust-sec"><div class="cust-sec-title">Grid &amp; Checkbox Density</div>${seg([["compact","Compact"],["standard","Standard"],["spacious","Spacious"]],"data-pref-den",prefs.density)}</div>
    <div class="cust-sec" style="border:none"><div class="cust-sec-title">Card Design Style</div>${seg([["sharp","Sharp Sheet"],["rounded","Soft Rounded"],["borderless","Borderless"]],"data-pref-style",prefs.cardStyle)}</div>`;
}

// --- Firebase Sync ---
const fb = { ready:false, auth:null, db:null, user:null, unsubS:null, unsubP:null, fs:null, am:null };
let syncT = null, prefT = null, remoteLock = false;
function setSync(st, txt) {
  $("syncDot").setAttribute("data-state", st);
  $("profDot").setAttribute("data-state", st);
  $("syncText").textContent = txt;
}
function scheduleSync() {
  if (!fb.ready || !fb.user || remoteLock) return;
  setSync("syncing", "Syncing..."); clearTimeout(syncT);
  syncT = setTimeout(async () => {
    try { await fb.fs.setDoc(fb.fs.doc(fb.db, "users", fb.user.uid, "dashboard", "state"), { ...state, touched:true }); setSync("synced", "Synced to Cloud"); }
    catch (_) { setSync("error", "Offline"); }
  }, 500);
}
function schedulePrefSync() {
  if (!fb.ready || !fb.user || remoteLock) return;
  clearTimeout(prefT);
  prefT = setTimeout(async () => { try { await fb.fs.setDoc(fb.fs.doc(fb.db, "users", fb.user.uid, "dashboard", "preferences"), prefs); } catch (_) {} }, 400);
}
function subscribeCloud() {
  fb.unsubS?.(); fb.unsubP?.(); if (!fb.ready || !fb.user) return;
  const u = fb.user.uid;
  fb.unsubS = fb.fs.onSnapshot(fb.fs.doc(fb.db, "users", u, "dashboard", "state"), (snap) => {
    if (!snap.exists()) { if (state.touched) scheduleSync(); else setSync("synced", "Synced to Cloud"); return; }
    const cl = normalizeState(snap.data()); cl.touched = true;
    if (!state.touched || cl.updatedAt > (state.updatedAt || 0)) { remoteLock = true; state = cl; saveLocal(); renderAll(); remoteLock = false; setSync("synced", "Synced to Cloud"); }
    else if ((state.updatedAt || 0) > cl.updatedAt) scheduleSync(); else setSync("synced", "Synced to Cloud");
  }, () => setSync("error", "Offline"));
  fb.unsubP = fb.fs.onSnapshot(fb.fs.doc(fb.db, "users", u, "dashboard", "preferences"), (snap) => {
    if (!snap.exists()) { if (prefs.updatedAt) schedulePrefSync(); return; }
    const cp = normPrefs(snap.data());
    if (!prefs.updatedAt || cp.updatedAt > prefs.updatedAt) { remoteLock = true; prefs = cp; savePrefsLocal(); applyPrefs(); renderAll(); if (!$("themeDrawer").hidden) renderThemeDrawer(); remoteLock = false; }
  });
}
async function initFirebase() {
  try {
    const [appMod, am, fs] = await Promise.all([import("https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js"), import("https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js"), import("https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js")]);
    const app = appMod.initializeApp(FIREBASE_CONFIG); fb.auth = am.getAuth(app); fb.db = fs.getFirestore(app); fb.am = am; fb.fs = fs; fb.ready = true;
    am.onAuthStateChanged(fb.auth, (user) => {
      fb.user = user || null; const wrap = $("accountWrap"), av = $("userAvatar"), ini = $("userInitial");
      if (user) {
        $("profName").textContent = user.displayName || "Signed In";
        $("profEmail").textContent = user.email || "";
        if (user.photoURL) { av.src = user.photoURL; av.referrerPolicy = "no-referrer"; av.hidden = false; ini.hidden = true; }
        else { ini.textContent = (user.email || user.displayName || "U")[0].toUpperCase(); ini.hidden = false; av.hidden = true; }
        $("signInBtn").hidden = true; wrap.hidden = false; setSync("syncing", "Connecting..."); subscribeCloud();
      } else {
        fb.unsubS?.(); fb.unsubP?.(); closeAllMenus();
        wrap.hidden = true; $("signInBtn").hidden = false; setSync("local", "Local Only");
      }
    });
  } catch (_) {}
}

const touch = (m) => { const now = Date.now(); if (m) { m.updatedAt = now; m.touched = true; } state.updatedAt = now; state.touched = true; saveLocal(); scheduleSync(); };
const touchPrefs = () => { prefs.updatedAt = Date.now(); savePrefsLocal(); applyPrefs(); schedulePrefSync(); };
const switchMonth = (k) => { state.currentKey = k; getMonth(k); saveLocal(); renderAll(); };

let undoSnap = null, toastT = null;
const showUndo = (msg, snap) => { undoSnap = snap; $("toastMsg").textContent = msg; $("undoToast").hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { $("undoToast").hidden = true; undoSnap = null; }, 6000); };

function renderBuilderFields(type) {
  const h = $("builderFields");
  if (type === "pie") h.innerHTML = `<div class="field-row"><label class="field-label">Chart Style</label><select id="bldPieMode" class="select-ctrl full"><option value="donut">Donut Ring</option><option value="pie">Solid Pie</option></select></div><div class="field-row"><label class="field-label">Slices</label><div id="bldSlices"><div class="slice-row"><input type="text" class="input-ctrl" value="Focus"><input type="number" class="input-ctrl" value="50" min="0">${delBtn("bld-del","data-bld-del")}</div><div class="slice-row" style="margin-top:6px"><input type="text" class="input-ctrl" value="Practice"><input type="number" class="input-ctrl" value="30" min="0">${delBtn("bld-del","data-bld-del")}</div></div><button type="button" id="bldAddSlice" class="btn btn-xs" style="margin-top:6px;align-self:flex-start">+ Add Slice</button></div>`;
  else if (type === "table") h.innerHTML = `<div class="field-grid"><div class="field-row"><label class="field-label" for="bldRows">Rows</label><input type="number" id="bldRows" class="input-ctrl full" value="4" min="1" max="15"></div><div class="field-row"><label class="field-label" for="bldCols">Columns</label><input type="number" id="bldCols" class="input-ctrl full" value="3" min="1" max="8"></div></div>`;
  else h.innerHTML = `<div class="field-row"><label class="field-label" for="bldTxt">${type === "checklist" ? "Initial Items (one per line)" : "Initial Notes"}</label><textarea id="bldTxt" class="modal-textarea" placeholder="${type === "checklist" ? "Task 1\nTask 2" : "Write notes..."}"></textarea></div>`;
}

function openModal() {
  closeAllMenus();
  const present = new Set(state.layout.map((c) => c.id)), missing = DEFAULT_LAYOUT.filter((d) => !present.has(d.id)), box = $("restoreBuiltinsBox");
  box.hidden = !missing.length;
  box.innerHTML = missing.length ? `<div class="field-label">Restore Deleted Built-in Cards</div><div class="restore-pills">${missing.map((d) => `<button type="button" class="btn btn-xs" data-restore-id="${esc(d.id)}">+ ${esc(d.title)}</button>`).join("")}</div>` : "";
  $("customCardTitle").value = ""; $("customCardType").value = "pie"; $("customCardSpan").value = "6";
  renderBuilderFields("pie"); $("cardModal").hidden = false; $("customCardTitle").focus();
}

function createCustomCard() {
  const type = $("customCardType").value, span = +$("customCardSpan").value || 6, title = $("customCardTitle").value.trim() || { pie:"Custom Chart", table:"Custom Table", checklist:"Custom Checklist", notes:"Quick Notes" }[type];
  let data = {};
  if (type === "pie") {
    const sl = [...$("bldSlices").querySelectorAll(".slice-row")].map((r) => { const [l,v] = r.querySelectorAll("input"); return { id:uid(), label:l.value.trim() || "Slice", value:Math.max(0, Number(v.value) || 0) }; });
    data = { mode:$("bldPieMode").value, slices:sl.length ? sl : [{ id:uid(), label:"Item", value:100 }] };
  } else if (type === "table") {
    const rc = Math.max(1, Math.min(15, +$("bldRows").value || 4)), cc = Math.max(1, Math.min(8, +$("bldCols").value || 3));
    data = { headers:Array.from({ length:cc }, (_, i) => `Column ${i + 1}`), rows:Array.from({ length:rc }, () => Array(cc).fill("")) };
  } else if (type === "checklist") data = { items:$("bldTxt").value.split(/\r?\n/).map((s) => s.trim()).filter(Boolean).map((text) => ({ id:uid(), text, done:false })) };
  else data = { text:$("bldTxt").value };
  state.layout.push({ id:uid(), type, title, span, height:null, color:"", custom:true, data });
  touch(null); $("cardModal").hidden = true; renderGrid();
}

function initGridDnD() {
  const grid = $("dashboardGrid"); let drag = null, resz = null;
  grid.addEventListener("pointerdown", (e) => {
    const h = e.target.closest("[data-drag-handle]");
    if (h) { e.preventDefault(); closeAllMenus(); const id = h.getAttribute("data-drag-handle"), src = grid.querySelector(`[data-card-id="${CSS.escape(id)}"]`); if (src) { drag = { id, src, tgt:null }; src.classList.add("is-dragging"); } return; }
    const ce = e.target.closest(".widget-card"); if (ce) resz = { id:ce.getAttribute("data-card-id"), el:ce, h:ce.style.height };
  });
  window.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const over = document.elementsFromPoint(e.clientX, e.clientY).find((el) => el.classList?.contains("widget-card")), oid = over?.getAttribute("data-card-id") || null;
    if (drag.tgt && drag.tgt !== oid) grid.querySelector(`[data-card-id="${CSS.escape(drag.tgt)}"]`)?.classList.remove("is-drop-target");
    drag.tgt = oid && oid !== drag.id ? oid : null;
    if (drag.tgt) over.classList.add("is-drop-target");
  });
  const end = () => {
    if (drag) {
      drag.src.classList.remove("is-dragging");
      if (drag.tgt) {
        grid.querySelector(`[data-card-id="${CSS.escape(drag.tgt)}"]`)?.classList.remove("is-drop-target");
        const f = state.layout.findIndex((c) => c.id === drag.id), t = state.layout.findIndex((c) => c.id === drag.tgt);
        if (f !== -1 && t !== -1 && f !== t) { const [mv] = state.layout.splice(f, 1); state.layout.splice(t, 0, mv); touch(null); renderGrid(); }
      }
      drag = null;
    }
    if (resz) {
      const { id, el, h } = resz; resz = null;
      if (el.isConnected && el.style.height && el.style.height !== h) {
        const card = state.layout.find((c) => c.id === id), nh = parseInt(el.style.height, 10);
        if (card && Number.isFinite(nh) && nh >= 150) { card.height = nh; touch(null); }
      }
    }
  };
  window.addEventListener("pointerup", end); window.addEventListener("pointercancel", end);
}

function bindEvents() {
  $("prevMonthBtn").addEventListener("click", () => { const { year, monthIdx } = parseKey(state.currentKey), d = new Date(year, monthIdx - 1, 1); switchMonth(mKey(d.getFullYear(), d.getMonth())); });
  $("nextMonthBtn").addEventListener("click", () => { const { year, monthIdx } = parseKey(state.currentKey), d = new Date(year, monthIdx + 1, 1); switchMonth(mKey(d.getFullYear(), d.getMonth())); });
  $("todayBtn").addEventListener("click", () => switchMonth(todayInfo().key));
  ["monthSelect","yearSelect"].forEach((id) => $(id).addEventListener("change", () => switchMonth(mKey(+$("yearSelect").value, +$("monthSelect").value))));

  // Popover toggles & global dismiss
  $("accountPillBtn").addEventListener("click", (e) => {
    e.stopPropagation();
    const open = $("profilePopover").hidden;
    closeAllMenus();
    $("profilePopover").hidden = !open;
    $("accountPillBtn").setAttribute("aria-expanded", String(open));
  });
  $("moreBtn").addEventListener("click", (e) => {
    e.stopPropagation();
    const open = $("moreMenu").hidden;
    closeAllMenus();
    $("moreMenu").hidden = !open;
    $("moreBtn").setAttribute("aria-expanded", String(open));
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".menu-pop") && !e.target.closest("#moreBtn") && !e.target.closest("#accountPillBtn") && !e.target.closest('[data-action="card-menu"]')) {
      closeAllMenus();
    }
  });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closeAllMenus(); $("cardModal").hidden = true; $("themeDrawer").hidden = true; }
  });

  // More Options menu actions
  $("moreMenu").addEventListener("click", (e) => {
    const mBtn = e.target.closest("[data-more]"), tplBtn = e.target.closest("[data-tpl]");
    if (mBtn) {
      const act = mBtn.dataset.more; closeAllMenus();
      if (act === "theme") { $("themeDrawer").hidden = false; renderThemeDrawer(); }
      else if (act === "export") { const blob = new Blob([JSON.stringify({ app:"GridPulse", version:2, exportedAt:new Date().toISOString(), state, prefs }, null, 2)], { type:"application/json" }), url = URL.createObjectURL(blob), a = document.createElement("a"); a.href = url; a.download = `gridpulse-backup-${new Date().toISOString().slice(0,10)}.json`; a.click(); URL.revokeObjectURL(url); }
      else if (act === "import") $("importFile").click();
      else if (act === "reset") { state.layout = [...DEFAULT_LAYOUT.map((c) => ({ ...c })), ...state.layout.filter((c) => c.custom).map((c) => ({ ...c, height:null }))]; touch(null); renderGrid(); }
    } else if (tplBtn) {
      const tpl = TEMPLATES[tplBtn.dataset.tpl]; closeAllMenus(); if (!tpl) return;
      const m = getMonth();
      if (Object.values(m.checks).some((a) => a?.length) && !confirm("Replace current month's habits with this template?")) return;
      m.habits = tpl.d.map((name) => ({ id:uid(), name, goal:30 })); m.checks = {};
      m.weeklyHabits = tpl.w.map((name) => ({ id:uid(), name, weeks:[false,false,false,false,false] }));
      m.monthlyHabits = tpl.m.map((name) => ({ id:uid(), name, done:false }));
      touch(m); renderAll();
    }
  });

  $("importFile").addEventListener("change", (e) => {
    const file = e.target.files[0]; e.target.value = ""; if (!file) return; const r = new FileReader();
    r.onload = () => { try { const p = JSON.parse(String(r.result || "")), rs = p.state || p; if (!rs?.months) return alert("Invalid backup."); state = normalizeState({ ...rs, updatedAt:Date.now(), touched:true }); Object.values(state.months).forEach((m) => { m.touched = true; }); if (p.prefs) { prefs = normPrefs({ ...p.prefs, updatedAt:Date.now() }); savePrefsLocal(); applyPrefs(); schedulePrefSync(); } saveLocal(); renderAll(); scheduleSync(); } catch (_) { alert("Invalid JSON."); } };
    r.readAsText(file);
  });

  $("signInBtn").addEventListener("click", async () => { if (!fb.ready) return alert("Firebase initializing."); try { await fb.am.signInWithPopup(fb.auth, new fb.am.GoogleAuthProvider()); } catch (_) { setSync("error", "Auth cancelled"); if (location.protocol === "file:") alert("Requires HTTP/HTTPS."); } });
  $("signOutBtn").addEventListener("click", () => { closeAllMenus(); if (fb.ready && fb.auth) fb.am.signOut(fb.auth); });

  // Theme Drawer
  $("closeThemeBtn").addEventListener("click", () => { $("themeDrawer").hidden = true; });
  $("resetThemeBtn").addEventListener("click", () => { prefs = defaultPrefs(); touchPrefs(); renderThemeDrawer(); renderGrid(); });
  $("themeBody").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.prefPreset) { const p = PRESETS[b.dataset.prefPreset]; if (p) { prefs = { ...prefs, preset:b.dataset.prefPreset, accent:p.acc, bg:p.bg, card:p.card, ink:p.ink, border:p.bd, weeks:[...p.w] }; touchPrefs(); renderThemeDrawer(); renderGrid(); } }
    else if (b.dataset.prefSz) { prefs.fontSize = +b.dataset.prefSz; touchPrefs(); renderThemeDrawer(); }
    else if (b.dataset.prefDen) { prefs.density = b.dataset.prefDen; touchPrefs(); renderThemeDrawer(); }
    else if (b.dataset.prefStyle) { prefs.cardStyle = b.dataset.prefStyle; touchPrefs(); renderThemeDrawer(); }
  });
  $("themeBody").addEventListener("input", (e) => {
    const el = e.target;
    if (el.dataset.prefC) { prefs[el.dataset.prefC] = el.value; touchPrefs(); }
    else if (el.dataset.prefWk !== undefined) { prefs.weeks[+el.dataset.prefWk] = el.value; touchPrefs(); refreshByType("barChart"); refreshByType("weeklyDonuts"); refreshByType("monthlyHabits"); }
  });
  $("themeBody").addEventListener("change", (e) => { if (e.target.id === "prefFontSel") { prefs.font = e.target.value; touchPrefs(); } });

  // Add Card Modal & Undo
  $("addCardBtn").addEventListener("click", openModal);
  $("closeModalBtn").addEventListener("click", () => { $("cardModal").hidden = true; });
  $("cancelModalBtn").addEventListener("click", () => { $("cardModal").hidden = true; });
  $("cardModal").addEventListener("click", (e) => { if (e.target.id === "cardModal") $("cardModal").hidden = true; });
  $("createCardBtn").addEventListener("click", createCustomCard);
  $("customCardType").addEventListener("change", (e) => renderBuilderFields(e.target.value));
  $("restoreBuiltinsBox").addEventListener("click", (e) => { const def = DEFAULT_LAYOUT.find((d) => d.id === e.target.getAttribute("data-restore-id")); if (def) { state.layout.push({ ...def }); touch(null); $("cardModal").hidden = true; renderGrid(); } });
  $("builderFields").addEventListener("click", (e) => {
    if (e.target.id === "bldAddSlice") { const div = document.createElement("div"); div.className = "slice-row"; div.style.marginTop = "6px"; div.innerHTML = `<input type="text" class="input-ctrl" placeholder="Label"><input type="number" class="input-ctrl" value="10" min="0">${delBtn("bld-del","data-bld-del")}`; $("bldSlices").appendChild(div); }
    else if (e.target.hasAttribute("data-bld-del") && $("bldSlices").querySelectorAll(".slice-row").length > 1) e.target.closest(".slice-row").remove();
  });
  $("undoBtn").addEventListener("click", () => { if (undoSnap) { state.layout = undoSnap; undoSnap = null; $("undoToast").hidden = true; touch(null); renderGrid(); } });

  // Card 3-dot Portal Menu Events
  $("cardMenuPortal").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cmenu]"); if (!btn) return;
    const act = btn.dataset.cmenu, cid = btn.dataset.card, idx = state.layout.findIndex((c) => c.id === cid);
    if (idx === -1) return;
    const card = state.layout[idx];
    if (act === "rename") {
      closeAllMenus(); editingTitleId = cid; renderGrid();
    } else if (act === "span") {
      card.span = +btn.dataset.span; touch(null); closeAllMenus(); renderGrid();
    } else if (act === "color") {
      card.color = btn.dataset.color; touch(null); closeAllMenus(); renderGrid();
    } else if (act === "duplicate") {
      const clone = JSON.parse(JSON.stringify(card));
      clone.id = uid(); clone.title = `${card.title} (Copy)`;
      state.layout.splice(idx + 1, 0, clone); touch(null); closeAllMenus(); renderGrid();
    } else if (act === "delete") {
      const snap = state.layout.map((x) => ({ ...x })), rem = state.layout.splice(idx, 1)[0];
      closeAllMenus(); touch(null); renderGrid(); showUndo(`Removed "${rem.title}"`, snap);
    }
  });
  $("cardMenuPortal").addEventListener("input", (e) => {
    const cid = e.target.getAttribute("data-cmenu-color"); if (!cid) return;
    const c = state.layout.find((x) => x.id === cid); if (!c) return;
    c.color = e.target.value; touch(null);
    const hd = document.querySelector(`[data-card-id="${CSS.escape(cid)}"] .card-head`);
    if (hd) { hd.style.background = c.color; hd.style.color = isLight(c.color) ? "#0F172A" : "#F8FAFC"; }
  });

  // Grid Interactions
  const grid = $("dashboardGrid");
  grid.addEventListener("click", (e) => {
    const el = e.target.closest("[data-action]"); if (!el) return;
    const act = el.getAttribute("data-action"), id = el.getAttribute("data-id"), cid = el.getAttribute("data-card"), m = getMonth();
    if (act === "card-menu") { e.stopPropagation(); openCardMenu(cid, el); }
    else if (act === "toggle-day") {
      const d = +el.getAttribute("data-day"), arr = Array.isArray(m.checks[id]) ? m.checks[id] : (m.checks[id] = []), i = arr.indexOf(d), on = i === -1;
      if (on) arr.push(d); else arr.splice(i, 1);
      const b = el.querySelector(".chk-btn"); if (b) { b.classList.toggle("checked", on); b.setAttribute("aria-pressed", String(on)); }
      touch(m); refreshAnalytics();
    } else if (act === "add-daily" || act === "add-weekly" || act === "add-monthly") {
      const cfg = { "add-daily":["newHabitInput","habits",{ goal:30 },()=>refreshAnalytics()], "add-weekly":["newWeeklyInput","weeklyHabits",{ weeks:[false,false,false,false,false] }], "add-monthly":["newMonthlyInput","monthlyHabits",{ done:false }] }[act];
      const n = $(cfg[0])?.value.trim(); if (!n) return;
      m[cfg[1]].push({ id:uid(), name:n, ...cfg[2] }); touch(m);
      refreshByType(act === "add-daily" ? "matrix" : cfg[1]); cfg[3]?.();
    } else if (act === "delete-daily" || act === "delete-weekly" || act === "delete-monthly") {
      const k = act === "delete-daily" ? "habits" : act === "delete-weekly" ? "weeklyHabits" : "monthlyHabits";
      m[k] = m[k].filter((x) => x.id !== id); if (k === "habits") delete m.checks[id];
      touch(m); refreshByType(k === "habits" ? "matrix" : k); if (k === "habits") refreshAnalytics();
    } else if (act === "toggle-weekly" || act === "toggle-monthly") {
      const k = act === "toggle-weekly" ? "weeklyHabits" : "monthlyHabits", it = m[k].find((x) => x.id === id);
      if (it) { if (act === "toggle-weekly") it.weeks[+el.getAttribute("data-wi")] = !it.weeks[+el.getAttribute("data-wi")]; else it.done = !it.done; touch(m); refreshByType(k); }
    } else if (act.startsWith("pie-") || act.startsWith("tbl-") || act.startsWith("chk-")) {
      const c = state.layout.find((x) => x.id === cid); if (!c) return; const d = c.data || (c.data = {});
      if (act === "pie-mode") d.mode = d.mode === "pie" ? "donut" : "pie";
      else if (act === "pie-add") (d.slices || (d.slices = [])).push({ id:uid(), label:"Slice", value:10 });
      else if (act === "pie-del" && d.slices.length > 1) d.slices.splice(+el.getAttribute("data-idx"), 1);
      else if (act === "tbl-add-row") (d.rows || (d.rows = [])).push(Array(d.headers?.length || 2).fill(""));
      else if (act === "tbl-add-col") { (d.headers || (d.headers = [])).push(`Col ${d.headers.length + 1}`); (d.rows || []).forEach((r) => r.push("")); }
      else if (act === "tbl-del-col" && d.headers.length > 1) { const ci = +el.getAttribute("data-ci"); d.headers.splice(ci, 1); (d.rows || []).forEach((r) => r.splice(ci, 1)); }
      else if (act === "tbl-del-row" && d.rows.length > 1) d.rows.splice(+el.getAttribute("data-ri"), 1);
      else if (act === "chk-add") { const txt = $(`chkAdd-${cid}`)?.value.trim(); if (!txt) return; (d.items || (d.items = [])).push({ id:uid(), text:txt, done:false }); }
      else if (act === "chk-toggle") { const it = d.items?.[+el.getAttribute("data-idx")]; if (it) it.done = !it.done; }
      else if (act === "chk-del") d.items?.splice(+el.getAttribute("data-idx"), 1);
      touch(null); refreshCardBody(cid);
    }
  });

  grid.addEventListener("dblclick", (e) => {
    const el = e.target.closest('[data-action="dbl-rename"]');
    if (el) { editingTitleId = el.dataset.card; renderGrid(); }
  });

  grid.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    if (e.target.getAttribute("data-action") === "rename-card") { editingTitleId = null; renderGrid(); return; }
    const map = { newHabitInput:"add-daily", newWeeklyInput:"add-weekly", newMonthlyInput:"add-monthly" };
    if (map[e.target.id]) grid.querySelector(`[data-action="${map[e.target.id]}"]`)?.click();
    else if (e.target.id?.startsWith("chkAdd-")) grid.querySelector(`[data-action="chk-add"][data-card="${CSS.escape(e.target.id.slice(7))}"]`)?.click();
  });

  grid.addEventListener("focusout", (e) => {
    if (e.target.getAttribute("data-action") === "rename-card") { editingTitleId = null; renderGrid(); }
  });

  grid.addEventListener("input", (e) => {
    const inp = e.target, act = inp.getAttribute("data-action"); if (!act) return;
    const id = inp.getAttribute("data-id"), cid = inp.getAttribute("data-card"), m = getMonth();
    if (act === "rename-daily" || act === "rename-weekly" || act === "rename-monthly") {
      const k = act === "rename-daily" ? "habits" : act === "rename-weekly" ? "weeklyHabits" : "monthlyHabits";
      const it = m[k].find((x) => x.id === id); if (!it) return; it.name = inp.value; touch(m);
      if (k === "habits") { document.querySelectorAll(`[data-prog-name="${CSS.escape(id)}"]`).forEach((pr) => { pr.textContent = it.name.trim() || `Habit #${m.habits.indexOf(it) + 1}`; pr.classList.toggle("muted-name", !it.name.trim()); }); refreshByType("leaderboard"); }
    } else if (act === "edit-goal") {
      const raw = parseInt(inp.value, 10); if (!Number.isFinite(raw) || raw < 1) return;
      const h = m.habits.find((x) => x.id === id); if (!h) return; h.goal = Math.min(31, raw); touch(m);
      const { year, monthIdx } = parseKey(state.currentKey), s = habitStats(m, dim(year, monthIdx)).find((x) => x.id === id);
      if (s) document.querySelectorAll(`[data-prog-row="${CSS.escape(id)}"]`).forEach((row) => {
        row.querySelector(".pct-fill").style.width = `${Math.min(100, s.pct).toFixed(1)}%`;
        row.querySelector(".pct-fill").classList.toggle("over", s.pct >= 100);
        row.querySelector(".pct-text").textContent = `${s.pct.toFixed(1)}%`;
        row.querySelector(`[data-prog-count="${CSS.escape(id)}"]`).textContent = `${s.count} / ${s.goal}`;
      });
      refreshByType("leaderboard");
    } else if (act === "rename-card") { const c = state.layout.find((x) => x.id === cid); if (c) { c.title = inp.value; touch(null); } }
    else if (act === "notes-edit") { const c = state.layout.find((x) => x.id === cid); if (c) { (c.data || (c.data = {})).text = inp.value; touch(null); } }
    else if (act === "pie-lbl" || act === "pie-val") {
      const c = state.layout.find((x) => x.id === cid), sl = c?.data?.slices?.[+inp.getAttribute("data-idx")]; if (!sl) return;
      if (act === "pie-lbl") sl.label = inp.value; else sl.value = Math.max(0, Number(inp.value) || 0); touch(null);
      const sv = document.querySelector(`[data-pie-svg="${CSS.escape(cid)}"]`); if (sv) sv.innerHTML = pieSvgHtml(c.data.slices, c.data.mode);
      const tot = c.data.slices.reduce((a, b) => a + Math.max(0, Number(b.value) || 0), 0);
      c.data.slices.forEach((s, i) => { const el = document.querySelector(`[data-pie-pct="${CSS.escape(cid)}-${i}"]`); if (el) el.textContent = `${(tot > 0 ? (Math.max(0, Number(s.value) || 0) / tot) * 100 : 0).toFixed(0)}%`; });
    } else if (act === "tbl-hdr") { const c = state.layout.find((x) => x.id === cid); if (c?.data?.headers) { c.data.headers[+inp.getAttribute("data-ci")] = inp.value; touch(null); } }
    else if (act === "tbl-cell") { const c = state.layout.find((x) => x.id === cid), r = c?.data?.rows?.[+inp.getAttribute("data-ri")]; if (r) { r[+inp.getAttribute("data-ci")] = inp.value; touch(null); } }
    else if (act === "chk-rename") { const c = state.layout.find((x) => x.id === cid), it = c?.data?.items?.[+inp.getAttribute("data-idx")]; if (it) { it.text = inp.value; touch(null); } }
  });
  grid.addEventListener("change", (e) => {
    if (e.target.getAttribute("data-action") === "edit-goal") {
      const m = getMonth(), h = m.habits.find((x) => x.id === e.target.getAttribute("data-id"));
      if (h) { h.goal = clampGoal(e.target.value); e.target.value = String(h.goal); touch(m); refreshByType("leaderboard"); refreshByType("progressTable"); }
    }
  });
}

applyPrefs(); renderAll(); bindEvents(); initGridDnD(); initFirebase();
