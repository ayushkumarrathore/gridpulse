const FIREBASE_CONFIG = {
  apiKey: "AIzaSyBmJXqrRf95dbBAT1-nOf0bgWlINFZF910",
  authDomain: "gridpulse-study.firebaseapp.com",
  projectId: "gridpulse-study",
  storageBucket: "gridpulse-study.firebasestorage.app",
  messagingSenderId: "472132811355",
  appId: "1:472132811355:web:23f647d9bd0f3552fd1d7e"
};

const STORAGE_KEY = "gridpulse_v2";
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAYS = ["S","M","T","W","T","F","S"];
const WEEKS = [
  { num: 1, label: "Week 1", head: "#8FAADC", fill: "#3B5998", start: 1, end: 7 },
  { num: 2, label: "Week 2", head: "#C48BA3", fill: "#8E4A67", start: 8, end: 14 },
  { num: 3, label: "Week 3", head: "#8AB8A6", fill: "#3D7A63", start: 15, end: 21 },
  { num: 4, label: "Week 4", head: "#CCA682", fill: "#8C6239", start: 22, end: 28 },
  { num: 5, label: "Week 5", head: "#A39EC0", fill: "#5A5278", start: 29, end: 31 }
];
const PIE_COLORS = ["#3B5998", "#8E4A67", "#3D7A63", "#8C6239", "#5A5278", "#2563EB", "#0F766E", "#B45309"];
const SPANS = [
  { label: "S", val: 4 },
  { label: "M", val: 6 },
  { label: "L", val: 8 },
  { label: "Full", val: 12 }
];
const DEFAULT_LAYOUT = [
  { id: "barChart", type: "barChart", title: "Daily Completion", span: 8, height: null },
  { id: "weeklyDonuts", type: "weeklyDonuts", title: "Weekly Progress", span: 4, height: null },
  { id: "matrix", type: "matrix", title: "Daily Habit Matrix", span: 12, height: null },
  { id: "weeklyHabits", type: "weeklyHabits", title: "Weekly Habits", span: 6, height: null },
  { id: "monthlyHabits", type: "monthlyHabits", title: "Monthly Habits", span: 6, height: null },
  { id: "leaderboard", type: "leaderboard", title: "Top 10 Habits", span: 4, height: null },
  { id: "progressTable", type: "progressTable", title: "Daily Progress Breakdown", span: 8, height: null }
];
const TEMPLATES = {
  blank: {
    daily: Array(8).fill(""),
    weekly: Array(4).fill(""),
    monthly: Array(4).fill("")
  },
  student: {
    daily: ["Core Subject Practice", "Concept Revision", "Mock Test / PYQs", "Lecture Notes Review", "Active Recall", "Distraction-Free Block", "Sleep 7+ Hours", "Plan Tomorrow"],
    weekly: ["Full Mock Test & Analysis", "Revise Weak Topics", "Clear Study Backlog", "Organize Study Notes"],
    monthly: ["Complete Syllabus Checkpoint", "Summary & Formula Sheet", "Error Log Review", "Monthly Assessment"]
  },
  fitness: {
    daily: ["Morning Hydration (2.5L)", "45-Min Workout", "10k Steps / Cardio", "Balanced Whole Meals", "Stretching & Mobility", "No Added Sugar", "Screen-Free Wind Down", "Sleep 8 Hours"],
    weekly: ["Strength Progression Log", "Meal Prep & Groceries", "Active Recovery Walk", "Body Metrics Check-In"],
    monthly: ["Monthly Endurance Test", "Routine & Split Review", "Gear & Shoe Check", "Recovery Week Assessment"]
  },
  productivity: {
    daily: ["Deep Work Block #1", "Deep Work Block #2", "Top 3 Priorities Done", "Inbox Zero", "Read 20 Pages", "Zero Social Scrolling", "Evening Review", "Prep Next Day"],
    weekly: ["Weekly Calendar Audit", "Clear Open Loops", "Skill Learning Session", "Workspace Reset"],
    monthly: ["Monthly Goal Retrospective", "Project Milestones Audit", "Digital Declutter", "Next Month Roadmap"]
  }
};

const CHK_SVG = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.2 6.3L4.8 8.9L9.8 3.3" fill="none" stroke="#FFF" stroke-width="2" stroke-linecap="square"/></svg>';
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const uid = () => "id" + Math.random().toString(36).slice(2, 9);
const mKey = (y, m) => `${y}-${String(m + 1).padStart(2, "0")}`;
const parseKey = (k) => { const [y, m] = k.split("-").map(Number); return { year: y, monthIdx: m - 1 }; };
const dim = (y, m) => new Date(y, m + 1, 0).getDate();
const wkOf = (d) => Math.min(5, Math.floor((d - 1) / 7) + 1);
const clampGoal = (v) => { const n = parseInt(v, 10); return (!Number.isFinite(n) || n < 1) ? 30 : Math.min(31, n); };
const cloneLayout = () => DEFAULT_LAYOUT.map((c) => ({ ...c }));

function todayInfo() {
  const n = new Date();
  return { key: mKey(n.getFullYear(), n.getMonth()), year: n.getFullYear(), monthIdx: n.getMonth(), day: n.getDate() };
}

function makeBlankMonth(tpl) {
  const hasTpl = tpl && Array.isArray(tpl.habits) && tpl.habits.length;
  return {
    habits: hasTpl
      ? tpl.habits.map((h) => ({ id: h.id || uid(), name: String(h.name || ""), goal: clampGoal(h.goal) }))
      : Array.from({ length: 8 }, () => ({ id: uid(), name: "", goal: 30 })),
    checks: {},
    weeklyHabits: hasTpl && Array.isArray(tpl.weeklyHabits)
      ? tpl.weeklyHabits.map((w) => ({ id: w.id || uid(), name: String(w.name || ""), weeks: [false, false, false, false, false] }))
      : Array.from({ length: 4 }, () => ({ id: uid(), name: "", weeks: [false, false, false, false, false] })),
    monthlyHabits: hasTpl && Array.isArray(tpl.monthlyHabits)
      ? tpl.monthlyHabits.map((m) => ({ id: m.id || uid(), name: String(m.name || ""), done: false }))
      : Array.from({ length: 4 }, () => ({ id: uid(), name: "", done: false })),
    updatedAt: 0,
    touched: false
  };
}

function normalizeState(raw) {
  const now = todayInfo();
  const base = {
    currentKey: raw && typeof raw.currentKey === "string" && /^\d{4}-\d{2}$/.test(raw.currentKey) ? raw.currentKey : now.key,
    months: {},
    layout: cloneLayout(),
    updatedAt: Number(raw?.updatedAt) || 0,
    touched: !!raw?.touched
  };
  if (raw && raw.months && typeof raw.months === "object") {
    for (const [k, v] of Object.entries(raw.months)) {
      if (/^\d{4}-\d{2}$/.test(k) && v && typeof v === "object") base.months[k] = normMonth(v);
    }
  }
  if (!base.months[base.currentKey]) base.months[base.currentKey] = makeBlankMonth(null);
  if (Array.isArray(raw?.layout) && raw.layout.length) {
    const seen = new Set();
    const list = [];
    for (const c of raw.layout) {
      if (!c || !c.id || seen.has(c.id)) continue;
      seen.add(c.id);
      const def = DEFAULT_LAYOUT.find((d) => d.id === c.id);
      if (def) {
        list.push({ ...def, span: [4, 6, 8, 12].includes(+c.span) ? +c.span : def.span, height: Number(c.height) >= 150 ? Number(c.height) : null });
      } else if (c.custom) {
        list.push({
          id: String(c.id),
          type: ["pie", "table", "checklist", "notes"].includes(c.type) ? c.type : "notes",
          title: String(c.title || "Custom Card"),
          span: [4, 6, 8, 12].includes(+c.span) ? +c.span : 6,
          height: Number(c.height) >= 150 ? Number(c.height) : null,
          custom: true,
          data: c.data || {}
        });
      }
    }
    for (const d of DEFAULT_LAYOUT) if (!seen.has(d.id)) list.push({ ...d });
    base.layout = list;
  }
  return base;
}

function normMonth(d) {
  return {
    habits: Array.isArray(d.habits) ? d.habits.map((h) => ({ id: String(h.id || uid()), name: String(h.name ?? ""), goal: clampGoal(h.goal) })) : [],
    checks: d.checks && typeof d.checks === "object" ? d.checks : {},
    weeklyHabits: Array.isArray(d.weeklyHabits) ? d.weeklyHabits.map((w) => ({ id: String(w.id || uid()), name: String(w.name ?? ""), weeks: [0,1,2,3,4].map((i) => !!w.weeks?.[i]) })) : [],
    monthlyHabits: Array.isArray(d.monthlyHabits) ? d.monthlyHabits.map((x) => ({ id: String(x.id || uid()), name: String(x.name ?? ""), done: !!x.done })) : [],
    updatedAt: Number(d.updatedAt) || 0,
    touched: !!d.touched
  };
}

function loadLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return normalizeState(JSON.parse(raw));
  } catch (_) {}
  return normalizeState(null);
}

let state = loadLocal();
const saveLocal = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {} };

function getMonth(key = state.currentKey) {
  if (!state.months[key]) {
    const keys = Object.keys(state.months).sort();
    state.months[key] = makeBlankMonth(keys.length ? state.months[keys[keys.length - 1]] : null);
    saveLocal();
  }
  return state.months[key];
}

const isChecked = (m, id, d) => Array.isArray(m.checks[id]) && m.checks[id].indexOf(d) !== -1;

function habitStats(m, totalDays) {
  return m.habits.map((h, idx) => {
    const set = new Set(Array.isArray(m.checks[h.id]) ? m.checks[h.id] : []);
    let count = 0, best = 0, cur = 0;
    for (let d = 1; d <= totalDays; d++) {
      if (set.has(d)) { count++; cur++; if (cur > best) best = cur; } else { cur = 0; }
    }
    const goal = clampGoal(h.goal);
    const trimmed = h.name.trim();
    return {
      id: h.id, index: idx + 1, name: trimmed || `Habit #${idx + 1}`, hasName: !!trimmed,
      goal, count, pct: goal > 0 ? (count / goal) * 100 : 0, streak: best
    };
  });
}

function donutSvg(pct, size, r, strokeW, color, fontSize, label) {
  const c = size / 2, circ = 2 * Math.PI * r;
  const off = circ * (1 - Math.min(100, Math.max(0, pct)) / 100);
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="${esc(label)}: ${pct.toFixed(1)}%">
    <circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="#E2E8F0" stroke-width="${strokeW}"/>
    <circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${color}" stroke-width="${strokeW}" stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="${off.toFixed(2)}" transform="rotate(-90 ${c} ${c})"/>
    <text x="${c}" y="${c}" text-anchor="middle" dominant-baseline="central" font-size="${fontSize}" font-weight="800" fill="#111827" class="tabular">${pct.toFixed(1)}%</text>
  </svg>`;
}

const chkHtml = (wk, on, lbl) => `<button type="button" class="chk-btn${on ? " checked" : ""}" data-wk="${wk}" aria-pressed="${on}" aria-label="${esc(lbl)}">${CHK_SVG}</button>`;

// --- Header Rendering ---
function renderSelectors() {
  const mSel = $("monthSelect"), ySel = $("yearSelect");
  if (!mSel.options.length) MONTHS.forEach((n, i) => mSel.add(new Option(n, String(i))));
  const { year, monthIdx } = parseKey(state.currentKey);
  ySel.innerHTML = "";
  for (let y = Math.min(2023, year - 2); y <= Math.max(2030, year + 2); y++) ySel.add(new Option(String(y), String(y)));
  mSel.value = String(monthIdx);
  ySel.value = String(year);
}

function renderSummary() {
  const { year, monthIdx } = parseKey(state.currentKey);
  const days = dim(year, monthIdx), m = getMonth();
  const total = m.habits.length * days;
  let done = 0;
  for (const h of m.habits) {
    if (Array.isArray(m.checks[h.id])) for (const d of m.checks[h.id]) if (d >= 1 && d <= days) done++;
  }
  const pct = total > 0 ? (done / total) * 100 : 0;
  $("summaryText").textContent = `${done} / ${total} (${pct.toFixed(1)}%)`;
  $("summaryFill").style.width = `${Math.min(100, pct).toFixed(1)}%`;
  const meta = document.querySelector('[data-card-meta="barChart"]');
  if (meta) meta.textContent = `${MONTHS[monthIdx]} ${year} • Days 1–${days}`;
}

// --- Built-in Card Inner Renderers ---
function renderBarChartHtml() {
  const { year, monthIdx } = parseKey(state.currentKey);
  const days = dim(year, monthIdx), m = getMonth(), nHabits = m.habits.length;
  const W = 868, H = 198, lx = 36, pw = W - lx - 6, ty = 14, ph = 116, cw = pw / days;
  const bw = Math.max(10, Math.min(18, cw - 6));

  let s = `<div class="chart-scroll"><div class="bar-chart-host"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Daily completion bar chart">`;
  [0, 25, 50, 75, 100].forEach((v) => {
    const y = (ty + ph - (v / 100) * ph).toFixed(1);
    s += `<line x1="${lx}" y1="${y}" x2="${W - 6}" y2="${y}" stroke="#E2E8F0"/>`;
    if (v % 50 === 0) s += `<text x="${lx - 6}" y="${(+y + 3).toFixed(1)}" text-anchor="end" font-size="9.5" font-weight="700" fill="#374151">${v}%</text>`;
  });
  for (let d = 1; d <= days; d++) {
    let done = 0;
    for (const h of m.habits) if (isChecked(m, h.id, d)) done++;
    const pct = nHabits > 0 ? (done / nHabits) * 100 : 0;
    const fill = WEEKS[wkOf(d) - 1].fill;
    const cx = lx + (d - 0.5) * cw, bx = (cx - bw / 2).toFixed(1);
    const bh = (pct / 100) * ph, by = (ty + ph - bh).toFixed(1);
    if (d > 1 && (d - 1) % 7 === 0) {
      const sx = (lx + (d - 1) * cw).toFixed(1);
      s += `<line x1="${sx}" y1="${ty}" x2="${sx}" y2="${ty + ph + 46}" stroke="#CBD5E1" stroke-dasharray="2,2"/>`;
    }
    s += `<g><title>Day ${d}: ${done}/${nHabits} (${Math.round(pct)}%)</title>`;
    s += `<rect x="${bx}" y="${ty}" width="${bw.toFixed(1)}" height="${ph}" rx="2" fill="#E2E8F0"/>`;
    if (bh > 0) s += `<rect x="${bx}" y="${by}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="2" fill="${fill}"/>`;
    s += `<text x="${cx.toFixed(1)}" y="${ty + ph + 14}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#111827">${Math.round(pct)}%</text>`;
    s += `<text x="${cx.toFixed(1)}" y="${ty + ph + 27}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#374151">${done}</text>`;
    s += `<text x="${cx.toFixed(1)}" y="${ty + ph + 41}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#374151">${d}</text></g>`;
  }
  return s + "</svg></div></div>";
}

function renderWeeklyDonutsHtml() {
  const { year, monthIdx } = parseKey(state.currentKey);
  const days = dim(year, monthIdx), m = getMonth();
  return `<div class="donuts-grid">${WEEKS.map((w) => {
    const end = Math.min(w.end, days), dc = end >= w.start ? end - w.start + 1 : 0;
    const total = m.habits.length * dc;
    let done = 0;
    if (dc > 0) for (const h of m.habits) for (let d = w.start; d <= end; d++) if (isChecked(m, h.id, d)) done++;
    const pct = total > 0 ? (done / total) * 100 : 0;
    return `<div class="donut-item"><div class="donut-tag" style="background:${w.head}">${w.label}</div>${donutSvg(pct, 82, 31, 9, w.fill, 12.5, w.label)}<div class="donut-sub tabular">${done} / ${total}</div></div>`;
  }).join("")}</div>`;
}

function renderMatrixFooterHtml() {
  const { year, monthIdx } = parseKey(state.currentKey);
  const days = dim(year, monthIdx), m = getMonth(), n = m.habits.length;
  let r1 = '<tr><td class="col-num"></td><td class="col-habit foot-label">Completed</td>';
  let r2 = '<tr><td class="col-num"></td><td class="col-habit foot-label">Completion %</td>';
  for (let d = 1; d <= days; d++) {
    let done = 0;
    for (const h of m.habits) if (isChecked(m, h.id, d)) done++;
    r1 += `<td class="col-day tabular">${done}</td>`;
    r2 += `<td class="col-day tabular">${n > 0 ? Math.round((done / n) * 100) : 0}%</td>`;
  }
  return r1 + '<td class="col-del"></td></tr>' + r2 + '<td class="col-del"></td></tr>';
}

function renderMatrixHtml() {
  const { year, monthIdx } = parseKey(state.currentKey);
  const days = dim(year, monthIdx), m = getMonth(), now = todayInfo(), isCur = now.key === state.currentKey;
  let h = `<div class="add-inline"><input type="text" id="newHabitInput" class="input-ctrl" placeholder="Add new daily habit row..." maxlength="60"><button type="button" class="btn btn-accent" data-action="add-daily">+ Add Habit</button></div>`;
  h += '<div class="matrix-scroll"><table class="matrix-table" id="matrixTable"><thead><tr><th class="col-num" rowspan="3">#</th><th class="col-habit" rowspan="3" style="padding:0 10px">Daily Habit</th>';
  for (const w of WEEKS) {
    const end = Math.min(w.end, days);
    if (end >= w.start) h += `<th class="week-hdr wk-${w.num}" colspan="${end - w.start + 1}">${w.label}</th>`;
  }
  h += '<th class="col-del" rowspan="3" title="Delete row">&times;</th></tr><tr>';
  for (let d = 1; d <= days; d++) h += `<th class="col-day day-initial">${DAYS[new Date(year, monthIdx, d).getDay()]}</th>`;
  h += "</tr><tr>";
  for (let d = 1; d <= days; d++) h += `<th class="col-day day-num tabular${isCur && d === now.day ? " is-today" : ""}">${d}</th>`;
  h += "</tr></thead><tbody>";

  if (!m.habits.length) {
    h += `<tr><td class="col-num"></td><td class="col-habit" style="padding:10px;color:#374151;font-weight:600">No rows — add one above</td><td colspan="${days + 1}" class="empty-row">Empty matrix</td></tr>`;
  } else {
    m.habits.forEach((hab, i) => {
      h += `<tr><td class="col-num tabular">${i + 1}</td><td class="col-habit"><div class="habit-cell-wrap"><input type="text" class="habit-edit" data-action="rename-daily" data-id="${esc(hab.id)}" value="${esc(hab.name)}" placeholder="Type habit or goal #${i + 1}..." maxlength="60" aria-label="Daily habit ${i + 1}"></div></td>`;
      for (let d = 1; d <= days; d++) {
        const on = isChecked(m, hab.id, d);
        h += `<td class="col-day day-cell${isCur && d === now.day ? " is-today-col" : ""}" data-action="toggle-day" data-id="${esc(hab.id)}" data-day="${d}">${chkHtml(wkOf(d), on, `${hab.name || `Habit #${i + 1}`}, Day ${d}`)}</td>`;
      }
      h += `<td class="col-del"><button type="button" class="del-btn" data-action="delete-daily" data-id="${esc(hab.id)}" title="Remove row">&times;</button></td></tr>`;
    });
  }
  return h + `</tbody><tfoot id="matrixFoot">${renderMatrixFooterHtml()}</tfoot></table></div>`;
}

function renderWeeklyHabitsHtml() {
  const m = getMonth();
  let h = `<div class="add-inline"><input type="text" id="newWeeklyInput" class="input-ctrl" placeholder="Add weekly goal..." maxlength="60"><button type="button" class="btn" data-action="add-weekly">+ Add</button></div>`;
  h += '<div class="table-wrap"><table class="sheet-table" id="weeklyHabitsTable"><thead><tr><th class="num-col">#</th><th>Weekly Habit</th>';
  WEEKS.forEach((w) => { h += `<th class="center-col wk-${w.num}" style="color:#111827;width:36px">W${w.num}</th>`; });
  h += '<th class="center-col" style="width:28px">&times;</th></tr></thead><tbody>';
  if (!m.weeklyHabits.length) {
    h += '<tr><td colspan="8" class="empty-row">No weekly habits added.</td></tr>';
  } else {
    m.weeklyHabits.forEach((it, i) => {
      const done = Array.isArray(it.weeks) && it.weeks.every(Boolean);
      h += `<tr><td class="num-col tabular">${i + 1}</td><td><input type="text" class="habit-edit${done ? " is-done" : ""}" data-action="rename-weekly" data-id="${esc(it.id)}" value="${esc(it.name)}" placeholder="Weekly goal #${i + 1}..." maxlength="60"></td>`;
      for (let wi = 0; wi < 5; wi++) {
        h += `<td class="center-col" data-action="toggle-weekly" data-id="${esc(it.id)}" data-wi="${wi}" style="cursor:pointer">${chkHtml(wi + 1, !!(it.weeks && it.weeks[wi]), `${it.name || `Weekly goal #${i + 1}`} Week ${wi + 1}`)}</td>`;
      }
      h += `<td class="center-col"><button type="button" class="del-btn" data-action="delete-weekly" data-id="${esc(it.id)}" title="Remove">&times;</button></td></tr>`;
    });
  }
  return h + "</tbody></table></div>";
}

function renderMonthlyHabitsHtml() {
  const m = getMonth();
  let h = `<div class="add-inline"><input type="text" id="newMonthlyInput" class="input-ctrl" placeholder="Add monthly goal..." maxlength="60"><button type="button" class="btn" data-action="add-monthly">+ Add</button></div>`;
  h += '<div class="monthly-habits-body"><div class="monthly-list-wrap"><table class="sheet-table" id="monthlyHabitsTable"><thead><tr><th class="center-col" style="width:36px">Done</th><th>Monthly Habit</th><th class="center-col" style="width:28px">&times;</th></tr></thead><tbody>';
  if (!m.monthlyHabits.length) {
    h += '<tr><td colspan="3" class="empty-row">No monthly habits added.</td></tr>';
  } else {
    m.monthlyHabits.forEach((it, i) => {
      const on = !!it.done;
      h += `<tr><td class="center-col" data-action="toggle-monthly" data-id="${esc(it.id)}" style="cursor:pointer">${chkHtml(3, on, `Complete ${it.name || `Monthly goal #${i + 1}`}`)}</td>`;
      h += `<td><input type="text" class="habit-edit${on ? " is-done" : ""}" data-action="rename-monthly" data-id="${esc(it.id)}" value="${esc(it.name)}" placeholder="Monthly goal #${i + 1}..." maxlength="60"></td>`;
      h += `<td class="center-col"><button type="button" class="del-btn" data-action="delete-monthly" data-id="${esc(it.id)}" title="Remove">&times;</button></td></tr>`;
    });
  }
  const total = m.monthlyHabits.length, done = m.monthlyHabits.filter((x) => !!x.done).length;
  const pct = total > 0 ? (done / total) * 100 : 0;
  h += `</tbody></table></div><div class="monthly-donut-panel">${donutSvg(pct, 104, 40, 11, "#3D7A63", 15, "Monthly habits")}
    <div class="monthly-stats tabular">
      <div class="stat-line"><span>Completed</span><strong>${done}</strong></div>
      <div class="stat-line"><span>Incomplete</span><strong>${total - done}</strong></div>
      <div class="stat-line"><span>Total Habits</span><strong>${total}</strong></div>
    </div></div></div>`;
  return h;
}

function renderLeaderboardHtml() {
  const { year, monthIdx } = parseKey(state.currentKey);
  const stats = habitStats(getMonth(), dim(year, monthIdx)).filter((s) => s.hasName || s.count > 0);
  const top = [...stats].sort((a, b) => b.pct - a.pct || b.count - a.count || a.index - b.index).slice(0, 10);
  const over = stats.filter((s) => s.pct >= 100 && s.count > 0).length;
  let h = '<div class="table-wrap"><table class="sheet-table"><thead><tr><th class="num-col">Rank</th><th>Habit</th><th class="right-col" style="width:70px">Count</th><th class="right-col" style="width:66px">Done %</th></tr></thead><tbody>';
  h += top.length ? top.map((s, i) => `<tr><td class="num-col tabular"><span class="rank-badge${i < 3 ? " top3" : ""}">${i + 1}</span></td><td data-lb-name="${esc(s.id)}">${esc(s.name)}</td><td class="right-col tabular" style="color:#374151;font-weight:600">${s.count} / ${s.goal}</td><td class="right-col tabular" style="font-weight:800">${s.pct.toFixed(1)}%</td></tr>`).join("")
    : '<tr><td colspan="4" class="empty-row">Type habits in the matrix to rank them.</td></tr>';
  return h + `</tbody></table></div><div class="card-foot" id="leaderboardFoot">Over 100% on ${over} habit${over === 1 ? "" : "s"} &mdash; keep going!</div>`;
}

function renderProgressTableHtml() {
  const { year, monthIdx } = parseKey(state.currentKey);
  const stats = habitStats(getMonth(), dim(year, monthIdx));
  let h = '<div class="table-wrap"><table class="sheet-table" id="progressTable"><thead><tr><th class="num-col">#</th><th>Habit</th><th class="center-col" style="width:62px">Goal</th><th>Percentage</th><th class="right-col" style="width:68px">Count</th><th class="right-col" style="width:94px">Longest Streak</th></tr></thead><tbody>';
  h += stats.length ? stats.map((s) => `<tr data-prog-row="${esc(s.id)}">
    <td class="num-col tabular">${s.index}</td>
    <td data-prog-name="${esc(s.id)}" class="${s.hasName ? "" : "muted-name"}">${esc(s.name)}</td>
    <td class="center-col"><input type="number" class="goal-input tabular" data-action="edit-goal" data-id="${esc(s.id)}" value="${s.goal}" min="1" max="31"></td>
    <td><div class="pct-bar-wrap"><div class="pct-track"><div class="pct-fill${s.pct >= 100 ? " over" : ""}" style="width:${Math.min(100, s.pct).toFixed(1)}%"></div></div><span class="pct-text tabular">${s.pct.toFixed(1)}%</span></div></td>
    <td class="right-col tabular" data-prog-count="${esc(s.id)}">${s.count} / ${s.goal}</td>
    <td class="right-col tabular" style="font-weight:800">${s.streak} d</td></tr>`).join("")
    : '<tr><td colspan="6" class="empty-row">No daily rows tracked.</td></tr>';
  return h + "</tbody></table></div>";
}

// --- Custom Card Renderers ---
function pieSvgHtml(slices, mode) {
  const valid = slices.map((s, i) => ({ ...s, val: Math.max(0, Number(s.value) || 0), color: PIE_COLORS[i % PIE_COLORS.length] }));
  const total = valid.reduce((a, b) => a + b.val, 0);
  const size = 152, c = 76, r = 64, ir = mode === "donut" ? 36 : 0;
  let svg = `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Custom chart">`;
  if (total <= 0) {
    svg += `<circle cx="${c}" cy="${c}" r="${r}" fill="#E2E8F0"/>`;
    if (ir) svg += `<circle cx="${c}" cy="${c}" r="${ir}" fill="#FFF"/>`;
    svg += `<text x="${c}" y="${c}" text-anchor="middle" dominant-baseline="central" font-size="11" font-weight="700" fill="#374151">No data</text>`;
    return svg + "</svg>";
  }
  const nonZero = valid.filter((s) => s.val > 0);
  if (nonZero.length === 1) {
    svg += `<circle cx="${c}" cy="${c}" r="${r}" fill="${nonZero[0].color}"/>`;
  } else {
    let ang = -Math.PI / 2;
    for (const s of nonZero) {
      const da = (s.val / total) * Math.PI * 2;
      const x1 = c + r * Math.cos(ang), y1 = c + r * Math.sin(ang);
      const x2 = c + r * Math.cos(ang + da), y2 = c + r * Math.sin(ang + da);
      const large = da > Math.PI ? 1 : 0;
      svg += `<path d="M ${c} ${c} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z" fill="${s.color}"><title>${esc(s.label)}: ${s.val}</title></path>`;
      ang += da;
    }
  }
  if (ir) {
    svg += `<circle cx="${c}" cy="${c}" r="${ir}" fill="#FFF"/>`;
    svg += `<text x="${c}" y="${c}" text-anchor="middle" dominant-baseline="central" font-size="13" font-weight="800" fill="#111827" class="tabular">${total}</text>`;
  }
  return svg + "</svg>";
}

function renderCustomCardBody(card) {
  const d = card.data || {};
  if (card.type === "pie") {
    const slices = Array.isArray(d.slices) ? d.slices : [];
    const mode = d.mode === "pie" ? "pie" : "donut";
    const total = slices.reduce((a, b) => a + Math.max(0, Number(b.value) || 0), 0);
    return `<div class="card-toolbar-sub">
        <button type="button" class="btn btn-xs" data-action="pie-mode" data-card="${esc(card.id)}">Style: ${mode === "donut" ? "Donut" : "Pie"}</button>
        <button type="button" class="btn btn-xs" data-action="pie-add" data-card="${esc(card.id)}">+ Slice</button>
      </div>
      <div class="pie-card-body">
        <div data-pie-svg="${esc(card.id)}">${pieSvgHtml(slices, mode)}</div>
        <div class="pie-legend">${slices.map((s, idx) => {
          const val = Math.max(0, Number(s.value) || 0), pct = total > 0 ? (val / total) * 100 : 0;
          return `<div class="pie-legend-row">
            <span class="pie-swatch" style="background:${PIE_COLORS[idx % PIE_COLORS.length]}"></span>
            <input type="text" class="pie-lbl-inp" data-action="pie-lbl" data-card="${esc(card.id)}" data-idx="${idx}" value="${esc(s.label)}" placeholder="Label">
            <input type="number" class="pie-val-inp tabular" data-action="pie-val" data-card="${esc(card.id)}" data-idx="${idx}" value="${val}" min="0" step="any">
            <span class="pie-pct tabular" data-pie-pct="${esc(card.id)}-${idx}">${pct.toFixed(0)}%</span>
            <button type="button" class="del-btn" data-action="pie-del" data-card="${esc(card.id)}" data-idx="${idx}" title="Remove">&times;</button>
          </div>`;
        }).join("")}</div>
      </div>`;
  }
  if (card.type === "table") {
    const headers = Array.isArray(d.headers) && d.headers.length ? d.headers : ["Col 1", "Col 2"];
    const rows = Array.isArray(d.rows) ? d.rows : [["", ""]];
    return `<div class="card-toolbar-sub">
        <button type="button" class="btn btn-xs" data-action="tbl-add-row" data-card="${esc(card.id)}">+ Row</button>
        <button type="button" class="btn btn-xs" data-action="tbl-add-col" data-card="${esc(card.id)}">+ Col</button>
      </div>
      <div class="table-wrap"><table class="sheet-table"><thead><tr>${headers.map((hd, ci) =>
        `<th><input type="text" class="habit-edit" style="font-weight:800" data-action="tbl-hdr" data-card="${esc(card.id)}" data-ci="${ci}" value="${esc(hd)}" placeholder="Header"></th>`
      ).join("")}<th style="width:28px" class="center-col">&times;</th></tr></thead><tbody>${rows.map((r, ri) =>
        `<tr>${headers.map((_, ci) =>
          `<td><input type="text" class="habit-edit" data-action="tbl-cell" data-card="${esc(card.id)}" data-ri="${ri}" data-ci="${ci}" value="${esc(r[ci] ?? "")}" placeholder="..."></td>`
        ).join("")}<td class="center-col"><button type="button" class="del-btn" data-action="tbl-del-row" data-card="${esc(card.id)}" data-ri="${ri}">&times;</button></td></tr>`
      ).join("")}</tbody></table></div>`;
  }
  if (card.type === "checklist") {
    const items = Array.isArray(d.items) ? d.items : [];
    const done = items.filter((x) => !!x.done).length, pct = items.length ? (done / items.length) * 100 : 0;
    return `<div class="add-inline"><input type="text" class="input-ctrl" id="chkAdd-${esc(card.id)}" placeholder="Add checklist item..." maxlength="80"><button type="button" class="btn" data-action="chk-add" data-card="${esc(card.id)}">+ Add</button></div>
      <div class="table-wrap"><table class="sheet-table"><tbody>${items.length ? items.map((it, idx) =>
        `<tr><td class="center-col" style="width:34px;cursor:pointer" data-action="chk-toggle" data-card="${esc(card.id)}" data-idx="${idx}">${chkHtml(1, !!it.done, it.text || "Item")}</td>
        <td><input type="text" class="habit-edit${it.done ? " is-done" : ""}" data-action="chk-rename" data-card="${esc(card.id)}" data-idx="${idx}" value="${esc(it.text)}" placeholder="Task..."></td>
        <td class="center-col" style="width:28px"><button type="button" class="del-btn" data-action="chk-del" data-card="${esc(card.id)}" data-idx="${idx}">&times;</button></td></tr>`
      ).join("") : '<tr><td colspan="3" class="empty-row">No items yet.</td></tr>'}</tbody></table></div>
      <div class="card-foot tabular">${done} / ${items.length} completed (${pct.toFixed(0)}%)</div>`;
  }
  return `<textarea class="notes-area" data-action="notes-edit" data-card="${esc(card.id)}" placeholder="Write quick targets, formulas, or daily reminders...">${esc(d.text || "")}</textarea>`;
}

function renderCardBodyContent(card) {
  switch (card.type) {
    case "barChart": return renderBarChartHtml();
    case "weeklyDonuts": return renderWeeklyDonutsHtml();
    case "matrix": return renderMatrixHtml();
    case "weeklyHabits": return renderWeeklyHabitsHtml();
    case "monthlyHabits": return renderMonthlyHabitsHtml();
    case "leaderboard": return renderLeaderboardHtml();
    case "progressTable": return renderProgressTableHtml();
    default: return renderCustomCardBody(card);
  }
}

function renderGrid() {
  const { year, monthIdx } = parseKey(state.currentKey);
  const days = dim(year, monthIdx);
  $("dashboardGrid").innerHTML = state.layout.map((card) => {
    const hStyle = card.height ? `height:${card.height}px;` : "";
    const meta = card.type === "barChart" ? `${MONTHS[monthIdx]} ${year} • Days 1–${days}`
      : card.type === "weeklyDonuts" ? "Weeks 1–5"
      : card.type === "leaderboard" ? "Ranked by %"
      : card.type === "progressTable" ? "Editable Goal"
      : "";
    const titleEl = card.custom
      ? `<input type="text" class="card-title-input" data-action="rename-card" data-card="${esc(card.id)}" value="${esc(card.title)}" maxlength="50" aria-label="Card title">`
      : `<h2 class="card-title">${esc(card.title)}</h2>`;
    const sizes = SPANS.map((s) => `<button type="button" class="size-btn${card.span === s.val ? " active" : ""}" data-action="resize-card" data-card="${esc(card.id)}" data-span="${s.val}" title="Set width ${s.label}">${s.label}</button>`).join("");
    const delBtn = card.custom ? `<button type="button" class="del-btn" data-action="delete-card" data-card="${esc(card.id)}" title="Delete custom card">&times;</button>` : "";

    return `<section class="widget-card" data-card-id="${esc(card.id)}" data-span="${card.span}" style="grid-column:span ${card.span};${hStyle}">
      <div class="card-head">
        <div class="card-head-left">
          <span class="drag-handle" data-drag-handle="${esc(card.id)}" title="Drag to reorder">&#8942;&#8942;</span>
          ${titleEl}
          ${meta ? `<span class="card-meta tabular" data-card-meta="${esc(card.id)}">${esc(meta)}</span>` : ""}
        </div>
        <div class="card-head-right">
          <div class="size-group" role="group" aria-label="Card width">${sizes}</div>
          ${delBtn}
        </div>
      </div>
      <div class="card-body" data-card-body="${esc(card.id)}">${renderCardBodyContent(card)}</div>
    </section>`;
  }).join("");
}

function refreshCardBody(cardId) {
  const card = state.layout.find((c) => c.id === cardId);
  const body = document.querySelector(`[data-card-body="${CSS.escape(cardId)}"]`);
  if (card && body) body.innerHTML = renderCardBodyContent(card);
}

function refreshAnalytics() {
  renderSummary();
  refreshCardBody("barChart");
  refreshCardBody("weeklyDonuts");
  const foot = $("matrixFoot");
  if (foot) foot.innerHTML = renderMatrixFooterHtml();
  refreshCardBody("leaderboard");
  refreshCardBody("progressTable");
}

function renderAll() {
  renderSelectors();
  renderGrid();
  renderSummary();
}

// --- Firebase Sync (/users/{uid}/dashboard/state) ---
const fb = { ready: false, auth: null, db: null, user: null, unsub: null, fs: null, am: null };
let syncTimer = null, applyingRemote = false;

function setSync(st, txt) {
  $("syncBadge").setAttribute("data-state", st);
  $("syncText").textContent = txt;
}

function scheduleSync() {
  if (!fb.ready || !fb.user || applyingRemote) return;
  setSync("syncing", "Syncing...");
  clearTimeout(syncTimer);
  syncTimer = setTimeout(pushStateCloud, 550);
}

async function pushStateCloud() {
  if (!fb.ready || !fb.user) return;
  try {
    await fb.fs.setDoc(fb.fs.doc(fb.db, "users", fb.user.uid, "dashboard", "state"), {
      currentKey: state.currentKey,
      months: state.months,
      layout: state.layout,
      updatedAt: state.updatedAt || Date.now(),
      touched: true
    });
    setSync("synced", "Synced");
  } catch (_) {
    setSync("error", "Offline");
  }
}

function subscribeDashboard() {
  if (fb.unsub) { fb.unsub(); fb.unsub = null; }
  if (!fb.ready || !fb.user) return;
  const ref = fb.fs.doc(fb.db, "users", fb.user.uid, "dashboard", "state");
  fb.unsub = fb.fs.onSnapshot(ref, (snap) => {
    if (!snap.exists()) {
      if (state.touched) pushStateCloud(); else setSync("synced", "Synced");
      return;
    }
    const cloud = normalizeState(snap.data());
    cloud.touched = true;
    if (!state.touched || cloud.updatedAt > (state.updatedAt || 0)) {
      applyingRemote = true;
      state = cloud;
      saveLocal();
      renderAll();
      applyingRemote = false;
      setSync("synced", "Synced");
    } else if ((state.updatedAt || 0) > cloud.updatedAt) {
      pushStateCloud();
    } else {
      setSync("synced", "Synced");
    }
  }, () => setSync("error", "Offline"));
}

async function initFirebase() {
  try {
    const [appMod, am, fs] = await Promise.all([
      import("https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js"),
      import("https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js")
    ]);
    const app = appMod.initializeApp(FIREBASE_CONFIG);
    fb.auth = am.getAuth(app); fb.db = fs.getFirestore(app); fb.am = am; fb.fs = fs; fb.ready = true;
    am.onAuthStateChanged(fb.auth, (user) => {
      fb.user = user || null;
      const pill = $("accountPill"), avatar = $("userAvatar"), initial = $("userInitial");
      const signIn = $("signInBtn"), signOut = $("signOutBtn");
      if (user) {
        $("userEmail").textContent = user.email || user.displayName || "Account";
        if (user.photoURL) {
          avatar.src = user.photoURL; avatar.referrerPolicy = "no-referrer"; avatar.hidden = false; initial.hidden = true;
        } else {
          initial.textContent = (user.email || user.displayName || "U")[0].toUpperCase();
          initial.hidden = false; avatar.hidden = true;
        }
        pill.hidden = false; signOut.hidden = false; signIn.hidden = true;
        setSync("syncing", "Connecting...");
        subscribeDashboard();
      } else {
        if (fb.unsub) { fb.unsub(); fb.unsub = null; }
        pill.hidden = true; signOut.hidden = true; signIn.hidden = false;
        setSync("local", "Local Only");
      }
    });
  } catch (_) {
    setSync("local", "Local Only");
  }
}

function touch(m) {
  const now = Date.now();
  if (m) { m.updatedAt = now; m.touched = true; }
  state.updatedAt = now;
  state.touched = true;
  saveLocal();
  scheduleSync();
}

function switchMonth(k) {
  state.currentKey = k;
  getMonth(k);
  saveLocal();
  renderAll();
}

function applyTemplate(tplKey) {
  const tpl = TEMPLATES[tplKey];
  if (!tpl) return;
  const m = getMonth();
  const hasChecks = Object.values(m.checks).some((a) => Array.isArray(a) && a.length > 0);
  if (hasChecks && !confirm("Replace current month's habits with this template? Existing checks will be cleared.")) return;
  m.habits = tpl.daily.map((name) => ({ id: uid(), name, goal: 30 }));
  m.checks = {};
  m.weeklyHabits = tpl.weekly.map((name) => ({ id: uid(), name, weeks: [false, false, false, false, false] }));
  m.monthlyHabits = tpl.monthly.map((name) => ({ id: uid(), name, done: false }));
  touch(m);
  renderAll();
}

// --- Custom Card Builder Modal ---
function renderBuilderFields(type) {
  const host = $("builderFields");
  if (type === "pie") {
    host.innerHTML = `<div class="field-row"><label class="field-label">Chart Style</label>
        <select id="bldPieMode" class="select-ctrl full"><option value="donut">Donut Ring</option><option value="pie">Solid Pie</option></select></div>
      <div class="field-row"><label class="field-label">Slices (Label &amp; Value)</label>
        <div id="bldSlices">
          <div class="slice-row"><input type="text" class="input-ctrl" placeholder="Category A" value="Focus"><input type="number" class="input-ctrl" value="50" min="0"><button type="button" class="del-btn" data-bld-del>&times;</button></div>
          <div class="slice-row" style="margin-top:6px"><input type="text" class="input-ctrl" placeholder="Category B" value="Practice"><input type="number" class="input-ctrl" value="30" min="0"><button type="button" class="del-btn" data-bld-del>&times;</button></div>
          <div class="slice-row" style="margin-top:6px"><input type="text" class="input-ctrl" placeholder="Category C" value="Review"><input type="number" class="input-ctrl" value="20" min="0"><button type="button" class="del-btn" data-bld-del>&times;</button></div>
        </div>
        <button type="button" id="bldAddSlice" class="btn btn-xs" style="margin-top:6px;align-self:flex-start">+ Add Slice</button></div>`;
  } else if (type === "table") {
    host.innerHTML = `<div class="field-grid">
      <div class="field-row"><label class="field-label" for="bldRows">Rows</label><input type="number" id="bldRows" class="input-ctrl full" value="4" min="1" max="15"></div>
      <div class="field-row"><label class="field-label" for="bldCols">Columns</label><input type="number" id="bldCols" class="input-ctrl full" value="3" min="1" max="8"></div></div>`;
  } else if (type === "checklist") {
    host.innerHTML = `<div class="field-row"><label class="field-label" for="bldChkItems">Initial Items (one per line)</label>
      <textarea id="bldChkItems" class="modal-textarea" placeholder="Task 1&#10;Task 2&#10;Task 3"></textarea></div>`;
  } else {
    host.innerHTML = `<div class="field-row"><label class="field-label" for="bldNotes">Initial Notes</label>
      <textarea id="bldNotes" class="modal-textarea" placeholder="Write reminders or formulas..."></textarea></div>`;
  }
}

function openModal() {
  $("customCardTitle").value = "";
  $("customCardType").value = "pie";
  $("customCardSpan").value = "6";
  renderBuilderFields("pie");
  $("cardModal").hidden = false;
  $("customCardTitle").focus();
}

function createCustomCard() {
  const type = $("customCardType").value;
  const span = +$("customCardSpan").value || 6;
  const title = $("customCardTitle").value.trim() || { pie: "Custom Chart", table: "Custom Table", checklist: "Custom Checklist", notes: "Quick Notes" }[type];
  let data = {};
  if (type === "pie") {
    const mode = $("bldPieMode").value;
    const slices = [...$("bldSlices").querySelectorAll(".slice-row")].map((r) => {
      const [l, v] = r.querySelectorAll("input");
      return { id: uid(), label: l.value.trim() || "Slice", value: Math.max(0, Number(v.value) || 0) };
    });
    data = { mode, slices: slices.length ? slices : [{ id: uid(), label: "Item 1", value: 100 }] };
  } else if (type === "table") {
    const rCnt = Math.max(1, Math.min(15, parseInt($("bldRows").value, 10) || 4));
    const cCnt = Math.max(1, Math.min(8, parseInt($("bldCols").value, 10) || 3));
    data = {
      headers: Array.from({ length: cCnt }, (_, i) => `Column ${i + 1}`),
      rows: Array.from({ length: rCnt }, () => Array(cCnt).fill(""))
    };
  } else if (type === "checklist") {
    const lines = $("bldChkItems").value.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    data = { items: lines.map((text) => ({ id: uid(), text, done: false })) };
  } else {
    data = { text: $("bldNotes").value };
  }
  state.layout.push({ id: uid(), type, title, span, height: null, custom: true, data });
  touch(null);
  $("cardModal").hidden = true;
  renderGrid();
}

// --- Pointer Drag-and-Drop & Resize Tracking ---
let drag = null;
let resizeTrack = null;

function initGridDnD() {
  const grid = $("dashboardGrid");
  grid.addEventListener("pointerdown", (e) => {
    const handle = e.target.closest("[data-drag-handle]");
    if (handle) {
      e.preventDefault();
      const id = handle.getAttribute("data-drag-handle");
      const srcEl = grid.querySelector(`[data-card-id="${CSS.escape(id)}"]`);
      if (!srcEl) return;
      drag = { id, srcEl, targetId: null };
      srcEl.classList.add("is-dragging");
      return;
    }
    const cardEl = e.target.closest(".widget-card");
    if (cardEl) {
      resizeTrack = { id: cardEl.getAttribute("data-card-id"), el: cardEl, h: cardEl.style.height };
    }
  });

  window.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const els = document.elementsFromPoint(e.clientX, e.clientY);
    const over = els.find((el) => el.classList && el.classList.contains("widget-card"));
    const overId = over ? over.getAttribute("data-card-id") : null;
    if (drag.targetId && drag.targetId !== overId) {
      const prev = grid.querySelector(`[data-card-id="${CSS.escape(drag.targetId)}"]`);
      if (prev) prev.classList.remove("is-drop-target");
    }
    drag.targetId = overId && overId !== drag.id ? overId : null;
    if (drag.targetId) over.classList.add("is-drop-target");
  });

  const endPointer = () => {
    if (drag) {
      drag.srcEl.classList.remove("is-dragging");
      if (drag.targetId) {
        const tgt = grid.querySelector(`[data-card-id="${CSS.escape(drag.targetId)}"]`);
        if (tgt) tgt.classList.remove("is-drop-target");
        const from = state.layout.findIndex((c) => c.id === drag.id);
        const to = state.layout.findIndex((c) => c.id === drag.targetId);
        if (from !== -1 && to !== -1 && from !== to) {
          const [moved] = state.layout.splice(from, 1);
          state.layout.splice(to, 0, moved);
          touch(null);
          renderGrid();
        }
      }
      drag = null;
    }
    if (resizeTrack) {
      const { id, el, h } = resizeTrack;
      resizeTrack = null;
      if (el.isConnected && el.style.height && el.style.height !== h) {
        const card = state.layout.find((c) => c.id === id);
        const newH = parseInt(el.style.height, 10);
        if (card && Number.isFinite(newH) && newH >= 150) {
          card.height = newH;
          touch(null);
        }
      }
    }
  };
  window.addEventListener("pointerup", endPointer);
  window.addEventListener("pointercancel", endPointer);
}

// --- Delegated Event Wiring ---
function bindEvents() {
  $("prevMonthBtn").addEventListener("click", () => {
    const { year, monthIdx } = parseKey(state.currentKey), d = new Date(year, monthIdx - 1, 1);
    switchMonth(mKey(d.getFullYear(), d.getMonth()));
  });
  $("nextMonthBtn").addEventListener("click", () => {
    const { year, monthIdx } = parseKey(state.currentKey), d = new Date(year, monthIdx + 1, 1);
    switchMonth(mKey(d.getFullYear(), d.getMonth()));
  });
  $("todayBtn").addEventListener("click", () => switchMonth(todayInfo().key));
  ["monthSelect", "yearSelect"].forEach((id) => $(id).addEventListener("change", () => switchMonth(mKey(+$("yearSelect").value, +$("monthSelect").value))));

  $("templateSelect").addEventListener("change", (e) => {
    const v = e.target.value;
    e.target.value = "";
    if (v) applyTemplate(v);
  });

  $("addCardBtn").addEventListener("click", openModal);
  $("closeModalBtn").addEventListener("click", () => { $("cardModal").hidden = true; });
  $("cancelModalBtn").addEventListener("click", () => { $("cardModal").hidden = true; });
  $("cardModal").addEventListener("click", (e) => { if (e.target.id === "cardModal") $("cardModal").hidden = true; });
  window.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("cardModal").hidden) $("cardModal").hidden = true; });
  $("createCardBtn").addEventListener("click", createCustomCard);
  $("customCardType").addEventListener("change", (e) => renderBuilderFields(e.target.value));
  $("builderFields").addEventListener("click", (e) => {
    if (e.target.id === "bldAddSlice") {
      const div = document.createElement("div");
      div.className = "slice-row";
      div.style.marginTop = "6px";
      div.innerHTML = '<input type="text" class="input-ctrl" placeholder="Label"><input type="number" class="input-ctrl" value="10" min="0"><button type="button" class="del-btn" data-bld-del>&times;</button>';
      $("bldSlices").appendChild(div);
    } else if (e.target.hasAttribute("data-bld-del")) {
      const rows = $("bldSlices").querySelectorAll(".slice-row");
      if (rows.length > 1) e.target.closest(".slice-row").remove();
    }
  });

  $("resetLayoutBtn").addEventListener("click", () => {
    const custom = state.layout.filter((c) => c.custom).map((c) => ({ ...c, height: null }));
    state.layout = [...cloneLayout(), ...custom];
    touch(null);
    renderGrid();
  });

  $("exportBtn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify({ app: "GridPulse", version: 2, exportedAt: new Date().toISOString(), currentKey: state.currentKey, months: state.months, layout: state.layout }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = `gridpulse-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click(); URL.revokeObjectURL(url);
  });
  $("importBtn").addEventListener("click", () => $("importFile").click());
  $("importFile").addEventListener("change", (e) => {
    const file = e.target.files[0]; e.target.value = "";
    if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const p = JSON.parse(String(r.result || ""));
        if (!p?.months || typeof p.months !== "object") return alert("Invalid GridPulse JSON backup file.");
        state = normalizeState({ ...p, updatedAt: Date.now(), touched: true });
        for (const k of Object.keys(state.months)) state.months[k].touched = true;
        saveLocal(); renderAll(); scheduleSync();
      } catch (_) { alert("Could not parse JSON backup file."); }
    };
    r.readAsText(file);
  });

  $("signInBtn").addEventListener("click", async () => {
    if (!fb.ready) return alert("Firebase is still initializing. Please try again.");
    try { await fb.am.signInWithPopup(fb.auth, new fb.am.GoogleAuthProvider()); }
    catch (_) {
      setSync("error", "Auth cancelled");
      if (location.protocol === "file:") alert("Google Sign-In requires HTTP/HTTPS (Vercel or localhost).");
    }
  });
  $("signOutBtn").addEventListener("click", () => { if (fb.ready && fb.auth) fb.am.signOut(fb.auth); });

  const grid = $("dashboardGrid");

  grid.addEventListener("click", (e) => {
    const el = e.target.closest("[data-action]");
    if (!el) return;
    const act = el.getAttribute("data-action"), id = el.getAttribute("data-id"), cid = el.getAttribute("data-card"), m = getMonth();

    if (act === "resize-card") {
      const card = state.layout.find((c) => c.id === cid), span = +el.getAttribute("data-span");
      if (card && [4, 6, 8, 12].includes(span)) { card.span = span; touch(null); renderGrid(); }
    } else if (act === "delete-card") {
      state.layout = state.layout.filter((c) => c.id !== cid); touch(null); renderGrid();
    } else if (act === "toggle-day") {
      const day = +el.getAttribute("data-day"), arr = Array.isArray(m.checks[id]) ? m.checks[id] : (m.checks[id] = []);
      const i = arr.indexOf(day), on = i === -1;
      if (on) arr.push(day); else arr.splice(i, 1);
      const btn = el.querySelector(".chk-btn");
      if (btn) { btn.classList.toggle("checked", on); btn.setAttribute("aria-pressed", String(on)); }
      touch(m); refreshAnalytics();
    } else if (act === "add-daily") {
      const inp = $("newHabitInput"), name = inp?.value.trim();
      if (!name) return;
      m.habits.push({ id: uid(), name, goal: 30 });
      touch(m); refreshCardBody("matrix"); refreshAnalytics();
    } else if (act === "delete-daily") {
      m.habits = m.habits.filter((h) => h.id !== id); delete m.checks[id];
      touch(m); refreshCardBody("matrix"); refreshAnalytics();
    } else if (act === "add-weekly") {
      const inp = $("newWeeklyInput"), name = inp?.value.trim();
      if (!name) return;
      m.weeklyHabits.push({ id: uid(), name, weeks: [false, false, false, false, false] });
      touch(m); refreshCardBody("weeklyHabits");
    } else if (act === "toggle-weekly") {
      const item = m.weeklyHabits.find((x) => x.id === id);
      if (item) { item.weeks[+el.getAttribute("data-wi")] = !item.weeks[+el.getAttribute("data-wi")]; touch(m); refreshCardBody("weeklyHabits"); }
    } else if (act === "delete-weekly") {
      m.weeklyHabits = m.weeklyHabits.filter((x) => x.id !== id); touch(m); refreshCardBody("weeklyHabits");
    } else if (act === "add-monthly") {
      const inp = $("newMonthlyInput"), name = inp?.value.trim();
      if (!name) return;
      m.monthlyHabits.push({ id: uid(), name, done: false });
      touch(m); refreshCardBody("monthlyHabits");
    } else if (act === "toggle-monthly") {
      const item = m.monthlyHabits.find((x) => x.id === id);
      if (item) { item.done = !item.done; touch(m); refreshCardBody("monthlyHabits"); }
    } else if (act === "delete-monthly") {
      m.monthlyHabits = m.monthlyHabits.filter((x) => x.id !== id); touch(m); refreshCardBody("monthlyHabits");
    } else if (act.startsWith("pie-") || act.startsWith("tbl-") || act.startsWith("chk-")) {
      const card = state.layout.find((c) => c.id === cid);
      if (!card) return;
      const d = card.data || (card.data = {});
      if (act === "pie-mode") d.mode = d.mode === "pie" ? "donut" : "pie";
      else if (act === "pie-add") (d.slices || (d.slices = [])).push({ id: uid(), label: "New Slice", value: 10 });
      else if (act === "pie-del" && d.slices.length > 1) d.slices.splice(+el.getAttribute("data-idx"), 1);
      else if (act === "tbl-add-row") (d.rows || (d.rows = [])).push(Array((d.headers || []).length || 2).fill(""));
      else if (act === "tbl-add-col") { (d.headers || (d.headers = [])).push(`Col ${d.headers.length + 1}`); (d.rows || []).forEach((r) => r.push("")); }
      else if (act === "tbl-del-row" && d.rows.length > 1) d.rows.splice(+el.getAttribute("data-ri"), 1);
      else if (act === "chk-add") {
        const inp = $(`chkAdd-${cid}`), text = inp?.value.trim();
        if (!text) return;
        (d.items || (d.items = [])).push({ id: uid(), text, done: false });
      }
      else if (act === "chk-toggle") { const it = d.items?.[+el.getAttribute("data-idx")]; if (it) it.done = !it.done; }
      else if (act === "chk-del") d.items?.splice(+el.getAttribute("data-idx"), 1);
      touch(null); refreshCardBody(cid);
    }
  });

  grid.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    if (e.target.id === "newHabitInput") grid.querySelector('[data-action="add-daily"]')?.click();
    else if (e.target.id === "newWeeklyInput") grid.querySelector('[data-action="add-weekly"]')?.click();
    else if (e.target.id === "newMonthlyInput") grid.querySelector('[data-action="add-monthly"]')?.click();
    else if (e.target.id?.startsWith("chkAdd-")) {
      const cid = e.target.id.slice(7);
      grid.querySelector(`[data-action="chk-add"][data-card="${CSS.escape(cid)}"]`)?.click();
    }
  });

  grid.addEventListener("input", (e) => {
    const inp = e.target, act = inp.getAttribute("data-action");
    if (!act) return;
    const id = inp.getAttribute("data-id"), cid = inp.getAttribute("data-card"), m = getMonth();

    if (act === "rename-daily") {
      const h = m.habits.find((x) => x.id === id);
      if (!h) return;
      h.name = inp.value; touch(m);
      const { year, monthIdx } = parseKey(state.currentKey);
      const idx = m.habits.indexOf(h), label = h.name.trim() || `Habit #${idx + 1}`;
      const pr = document.querySelector(`[data-prog-name="${CSS.escape(id)}"]`);
      if (pr) { pr.textContent = label; pr.classList.toggle("muted-name", !h.name.trim()); }
      refreshCardBody("leaderboard");
    } else if (act === "rename-weekly") {
      const item = m.weeklyHabits.find((x) => x.id === id); if (item) { item.name = inp.value; touch(m); }
    } else if (act === "rename-monthly") {
      const item = m.monthlyHabits.find((x) => x.id === id); if (item) { item.name = inp.value; touch(m); }
    } else if (act === "edit-goal") {
      const raw = parseInt(inp.value, 10); if (!Number.isFinite(raw) || raw < 1) return;
      const h = m.habits.find((x) => x.id === id); if (!h) return;
      h.goal = Math.min(31, raw); touch(m);
      const { year, monthIdx } = parseKey(state.currentKey);
      const s = habitStats(m, dim(year, monthIdx)).find((x) => x.id === id);
      const row = document.querySelector(`[data-prog-row="${CSS.escape(id)}"]`);
      if (s && row) {
        row.querySelector(".pct-fill").style.width = `${Math.min(100, s.pct).toFixed(1)}%`;
        row.querySelector(".pct-fill").classList.toggle("over", s.pct >= 100);
        row.querySelector(".pct-text").textContent = `${s.pct.toFixed(1)}%`;
        row.querySelector(`[data-prog-count="${CSS.escape(id)}"]`).textContent = `${s.count} / ${s.goal}`;
      }
      refreshCardBody("leaderboard");
    } else if (act === "rename-card") {
      const card = state.layout.find((c) => c.id === cid); if (card) { card.title = inp.value; touch(null); }
    } else if (act === "notes-edit") {
      const card = state.layout.find((c) => c.id === cid); if (card) { (card.data || (card.data = {})).text = inp.value; touch(null); }
    } else if (act === "pie-lbl" || act === "pie-val") {
      const card = state.layout.find((c) => c.id === cid), idx = +inp.getAttribute("data-idx");
      const sl = card?.data?.slices?.[idx]; if (!sl) return;
      if (act === "pie-lbl") sl.label = inp.value; else sl.value = Math.max(0, Number(inp.value) || 0);
      touch(null);
      const svgHost = document.querySelector(`[data-pie-svg="${CSS.escape(cid)}"]`);
      if (svgHost) svgHost.innerHTML = pieSvgHtml(card.data.slices, card.data.mode);
      const total = card.data.slices.reduce((a, b) => a + Math.max(0, Number(b.value) || 0), 0);
      card.data.slices.forEach((s, i) => {
        const el = document.querySelector(`[data-pie-pct="${CSS.escape(cid)}-${i}"]`);
        if (el) el.textContent = `${(total > 0 ? ((Math.max(0, Number(s.value) || 0) / total) * 100) : 0).toFixed(0)}%`;
      });
    } else if (act === "tbl-hdr") {
      const card = state.layout.find((c) => c.id === cid); if (card?.data?.headers) { card.data.headers[+inp.getAttribute("data-ci")] = inp.value; touch(null); }
    } else if (act === "tbl-cell") {
      const card = state.layout.find((c) => c.id === cid), ri = +inp.getAttribute("data-ri"), ci = +inp.getAttribute("data-ci");
      if (card?.data?.rows?.[ri]) { card.data.rows[ri][ci] = inp.value; touch(null); }
    } else if (act === "chk-rename") {
      const card = state.layout.find((c) => c.id === cid), it = card?.data?.items?.[+inp.getAttribute("data-idx")];
      if (it) { it.text = inp.value; touch(null); }
    }
  });

  grid.addEventListener("change", (e) => {
    const inp = e.target;
    if (inp.getAttribute("data-action") === "edit-goal") {
      const m = getMonth(), h = m.habits.find((x) => x.id === inp.getAttribute("data-id"));
      if (h) { h.goal = clampGoal(inp.value); inp.value = String(h.goal); touch(m); refreshCardBody("leaderboard"); refreshCardBody("progressTable"); }
    }
  });
}

renderAll();
bindEvents();
initGridDnD();
initFirebase();
