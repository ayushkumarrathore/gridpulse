const FIREBASE_CONFIG = {
  apiKey: "AIzaSyBmJXqrRf95dbBAT1-nOf0bgWlINFZF910",
  authDomain: "gridpulse-study.firebaseapp.com",
  projectId: "gridpulse-study",
  storageBucket: "gridpulse-study.firebasestorage.app",
  messagingSenderId: "472132811355",
  appId: "1:472132811355:web:23f647d9bd0f3552fd1d7e"
};

const STORAGE_KEY = "gridpulse_v1";
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAYS = ["S","M","T","W","T","F","S"];
const WEEKS = [
  { num: 1, label: "Week 1", head: "#9EB3D8", fill: "#5B7DB1", start: 1, end: 7 },
  { num: 2, label: "Week 2", head: "#C99BB0", fill: "#A86B86", start: 8, end: 14 },
  { num: 3, label: "Week 3", head: "#9EC2B3", fill: "#5F947E", start: 15, end: 21 },
  { num: 4, label: "Week 4", head: "#D4B499", fill: "#B08562", start: 22, end: 28 },
  { num: 5, label: "Week 5", head: "#B5B0CC", fill: "#7D769E", start: 29, end: 31 }
];
const DEF_DAILY = [
  "Maths PYQs & NCERT", "Science Revision", "PW Udaan Lecture", "SST / English / Hindi",
  "Review Class Notes", "No Instagram / Distractions", "1-Hr Cycling / Workout",
  "8 Glasses of Water", "Plan Next Day", "Sleep 7+ Hours"
];
const DEF_WEEKLY = [
  "Sunday Mock Test & Analysis", "Revise Weak Chapters", "Clear Study Backlog",
  "Organize Notes & Desk", "Outdoor / Family Time"
];
const DEF_MONTHLY = [
  "Complete 1 Full Syllabus Sample Paper", "Finish Monthly Formula Sheet",
  "Update Subject Error Log", "Digital Declutter & Backup"
];
const CHK_SVG = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.2 6.3L4.8 8.9L9.8 3.3" fill="none" stroke="#FFF" stroke-width="2" stroke-linecap="square"/></svg>';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const uid = () => "h" + Math.random().toString(36).slice(2, 9);
const mKey = (y, m) => `${y}-${String(m + 1).padStart(2, "0")}`;
const parseKey = (k) => { const [y, m] = k.split("-").map(Number); return { year: y, monthIdx: m - 1 }; };
const dim = (y, m) => new Date(y, m + 1, 0).getDate();
const wkOf = (d) => Math.min(5, Math.floor((d - 1) / 7) + 1);
const clampGoal = (v) => { const n = parseInt(v, 10); return (!Number.isFinite(n) || n < 1) ? 30 : Math.min(31, n); };

function todayInfo() {
  const n = new Date();
  return { key: mKey(n.getFullYear(), n.getMonth()), year: n.getFullYear(), monthIdx: n.getMonth(), day: n.getDate() };
}

function makeDefaultMonth(tpl) {
  return {
    habits: (tpl?.habits?.length ? tpl.habits : DEF_DAILY.map((name, i) => ({ id: `d${i + 1}`, name, goal: 30 })))
      .map((h) => ({ id: h.id || uid(), name: h.name, goal: clampGoal(h.goal) })),
    checks: {},
    weeklyHabits: (tpl?.weeklyHabits?.length ? tpl.weeklyHabits : DEF_WEEKLY.map((name, i) => ({ id: `w${i + 1}`, name })))
      .map((w) => ({ id: w.id || uid(), name: w.name, weeks: [false, false, false, false, false] })),
    monthlyHabits: (tpl?.monthlyHabits?.length ? tpl.monthlyHabits : DEF_MONTHLY.map((name, i) => ({ id: `m${i + 1}`, name })))
      .map((m) => ({ id: m.id || uid(), name: m.name, done: false })),
    updatedAt: 0,
    touched: false
  };
}

function loadState() {
  const now = todayInfo();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      if (p && typeof p === "object" && p.months) {
        if (!p.currentKey) p.currentKey = now.key;
        return p;
      }
    }
  } catch (_) {}
  return { currentKey: now.key, months: { [now.key]: makeDefaultMonth(null) } };
}

let state = loadState();
const saveState = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {} };

function getMonth(key = state.currentKey) {
  if (!state.months[key]) {
    const keys = Object.keys(state.months).sort();
    state.months[key] = makeDefaultMonth(keys.length ? state.months[keys[keys.length - 1]] : null);
    saveState();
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
    return { id: h.id, index: idx + 1, name: h.name, goal, count, pct: goal > 0 ? (count / goal) * 100 : 0, streak: best };
  });
}

/** Shared inline SVG donut ring generator. */
function donutSvg(pct, size, r, strokeW, color, fontSize, label) {
  const c = size / 2;
  const circ = 2 * Math.PI * r;
  const off = circ * (1 - Math.min(100, Math.max(0, pct)) / 100);
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="${esc(label)}: ${pct.toFixed(1)}%">
    <circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="#ECEFF3" stroke-width="${strokeW}"/>
    <circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${color}" stroke-width="${strokeW}" stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="${off.toFixed(2)}" transform="rotate(-90 ${c} ${c})"/>
    <text x="${c}" y="${c}" text-anchor="middle" dominant-baseline="central" font-size="${fontSize}" font-weight="700" fill="#2C333A" class="tabular">${pct.toFixed(1)}%</text>
  </svg>`;
}

const chkHtml = (wk, on, lbl) => `<button type="button" class="chk-btn${on ? " checked" : ""}" data-wk="${wk}" aria-pressed="${on}" aria-label="${esc(lbl)}">${CHK_SVG}</button>`;

function renderSelectors() {
  const mSel = $("monthSelect"), ySel = $("yearSelect");
  if (!mSel.options.length) {
    MONTHS.forEach((n, i) => mSel.add(new Option(n, String(i))));
  }
  const { year, monthIdx } = parseKey(state.currentKey);
  ySel.innerHTML = "";
  for (let y = Math.min(2023, year - 2); y <= Math.max(2030, year + 2); y++) {
    ySel.add(new Option(String(y), String(y)));
  }
  mSel.value = String(monthIdx);
  ySel.value = String(year);
}

function renderSummary() {
  const { year, monthIdx } = parseKey(state.currentKey);
  const days = dim(year, monthIdx), m = getMonth();
  const total = m.habits.length * days;
  let done = 0;
  for (const h of m.habits) {
    if (Array.isArray(m.checks[h.id])) {
      for (const d of m.checks[h.id]) if (d >= 1 && d <= days) done++;
    }
  }
  const pct = total > 0 ? (done / total) * 100 : 0;
  $("summaryText").textContent = `${done} / ${total} (${pct.toFixed(1)}%)`;
  $("summaryFill").style.width = `${Math.min(100, pct).toFixed(1)}%`;
  $("chartMeta").textContent = `${MONTHS[monthIdx]} ${year} • Days 1–${days}`;
}

function renderBarChart() {
  const { year, monthIdx } = parseKey(state.currentKey);
  const days = dim(year, monthIdx), m = getMonth(), nHabits = m.habits.length;
  const W = 868, H = 198, lx = 34, pw = W - lx - 6, ty = 14, ph = 116, cw = pw / days;
  const bw = Math.max(10, Math.min(18, cw - 6));

  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Daily completion bar chart">`;
  [0, 25, 50, 75, 100].forEach((v) => {
    const y = (ty + ph - (v / 100) * ph).toFixed(1);
    s += `<line x1="${lx}" y1="${y}" x2="${W - 6}" y2="${y}" stroke="#EAECEF"/>`;
    if (v % 50 === 0) s += `<text x="${lx - 5}" y="${(+y + 3).toFixed(1)}" text-anchor="end" font-size="9" fill="#6B7785">${v}%</text>`;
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
      s += `<line x1="${sx}" y1="${ty}" x2="${sx}" y2="${ty + ph + 46}" stroke="#E3E6EB" stroke-dasharray="2,2"/>`;
    }
    s += `<g><title>Day ${d}: ${done}/${nHabits} (${Math.round(pct)}%)</title>`;
    s += `<rect x="${bx}" y="${ty}" width="${bw.toFixed(1)}" height="${ph}" rx="2" fill="#F2F4F7"/>`;
    if (bh > 0) s += `<rect x="${bx}" y="${by}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="2" fill="${fill}"/>`;
    s += `<text x="${cx.toFixed(1)}" y="${ty + ph + 14}" text-anchor="middle" font-size="8.5" font-weight="600" fill="#2C333A">${Math.round(pct)}%</text>`;
    s += `<text x="${cx.toFixed(1)}" y="${ty + ph + 27}" text-anchor="middle" font-size="8.5" fill="#6B7785">${done}</text>`;
    s += `<text x="${cx.toFixed(1)}" y="${ty + ph + 41}" text-anchor="middle" font-size="8.5" font-weight="600" fill="#6B7785">${d}</text></g>`;
  }
  $("dailyBarChart").innerHTML = s + "</svg>";
}

function renderWeeklyDonuts() {
  const { year, monthIdx } = parseKey(state.currentKey);
  const days = dim(year, monthIdx), m = getMonth();
  $("weeklyDonuts").innerHTML = WEEKS.map((w) => {
    const end = Math.min(w.end, days), dc = end >= w.start ? end - w.start + 1 : 0;
    const total = m.habits.length * dc;
    let done = 0;
    if (dc > 0) for (const h of m.habits) for (let d = w.start; d <= end; d++) if (isChecked(m, h.id, d)) done++;
    const pct = total > 0 ? (done / total) * 100 : 0;
    return `<div class="donut-item"><div class="donut-tag" style="background:${w.head}">${w.label}</div>${donutSvg(pct, 84, 32, 9, w.fill, 12.5, w.label)}<div class="donut-sub tabular">${done} / ${total}</div></div>`;
  }).join("");
}

function renderMatrix() {
  const { year, monthIdx } = parseKey(state.currentKey);
  const days = dim(year, monthIdx), m = getMonth(), now = todayInfo(), isCur = now.key === state.currentKey;

  let h = '<thead><tr><th class="col-num" rowspan="3">#</th><th class="col-habit" rowspan="3" style="padding:0 10px">Daily Habit</th>';
  for (const w of WEEKS) {
    const end = Math.min(w.end, days);
    if (end >= w.start) h += `<th class="week-hdr wk-${w.num}" colspan="${end - w.start + 1}">${w.label}</th>`;
  }
  h += '<th class="col-del" rowspan="3" title="Delete habit">&times;</th></tr><tr>';
  for (let d = 1; d <= days; d++) h += `<th class="col-day day-initial">${DAYS[new Date(year, monthIdx, d).getDay()]}</th>`;
  h += "</tr><tr>";
  for (let d = 1; d <= days; d++) h += `<th class="col-day day-num tabular${isCur && d === now.day ? " is-today" : ""}">${d}</th>`;
  h += "</tr></thead><tbody>";

  if (!m.habits.length) {
    h += `<tr><td class="col-num"></td><td class="col-habit" style="padding:10px;color:#6B7785">No habits yet — add one above</td><td colspan="${days + 1}" class="empty-row">Empty matrix</td></tr>`;
  } else {
    m.habits.forEach((hab, i) => {
      h += `<tr><td class="col-num tabular">${i + 1}</td><td class="col-habit"><div class="habit-cell-wrap"><input type="text" class="habit-edit" data-action="rename-daily" data-id="${esc(hab.id)}" value="${esc(hab.name)}" maxlength="60" aria-label="Habit ${i + 1}"></div></td>`;
      for (let d = 1; d <= days; d++) {
        const on = isChecked(m, hab.id, d);
        h += `<td class="col-day day-cell${isCur && d === now.day ? " is-today-col" : ""}" data-action="toggle-day" data-id="${esc(hab.id)}" data-day="${d}">${chkHtml(wkOf(d), on, `${hab.name}, Day ${d}`)}</td>`;
      }
      h += `<td class="col-del"><button type="button" class="del-btn" data-action="delete-daily" data-id="${esc(hab.id)}" title="Remove habit" aria-label="Delete ${esc(hab.name)}">&times;</button></td></tr>`;
    });
  }
  $("matrixTable").innerHTML = h + '</tbody><tfoot id="matrixFoot"></tfoot>';
  renderMatrixFooter();
}

function renderMatrixFooter() {
  const foot = $("matrixFoot");
  if (!foot) return;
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
  foot.innerHTML = r1 + '<td class="col-del"></td></tr>' + r2 + '<td class="col-del"></td></tr>';
}

function renderWeeklyHabits() {
  const m = getMonth();
  let h = '<thead><tr><th class="num-col">#</th><th>Weekly Habit</th>';
  WEEKS.forEach((w) => { h += `<th class="center-col wk-${w.num}" style="color:#1E252B;width:36px">W${w.num}</th>`; });
  h += '<th class="center-col" style="width:28px">&times;</th></tr></thead><tbody>';

  if (!m.weeklyHabits.length) {
    h += '<tr><td colspan="8" class="empty-row">No weekly habits added.</td></tr>';
  } else {
    m.weeklyHabits.forEach((it, i) => {
      const done = Array.isArray(it.weeks) && it.weeks.every(Boolean);
      h += `<tr><td class="num-col tabular">${i + 1}</td><td><input type="text" class="habit-edit${done ? " is-done" : ""}" data-action="rename-weekly" data-id="${esc(it.id)}" value="${esc(it.name)}" maxlength="60" aria-label="Weekly habit ${i + 1}"></td>`;
      for (let wi = 0; wi < 5; wi++) {
        h += `<td class="center-col" data-action="toggle-weekly" data-id="${esc(it.id)}" data-wi="${wi}" style="cursor:pointer">${chkHtml(wi + 1, !!(it.weeks && it.weeks[wi]), `${it.name} Week ${wi + 1}`)}</td>`;
      }
      h += `<td class="center-col"><button type="button" class="del-btn" data-action="delete-weekly" data-id="${esc(it.id)}" title="Remove">&times;</button></td></tr>`;
    });
  }
  $("weeklyHabitsTable").innerHTML = h + "</tbody>";
}

function renderMonthlyHabits() {
  const m = getMonth();
  let h = '<thead><tr><th class="center-col" style="width:32px">Done</th><th>Monthly Habit</th><th class="center-col" style="width:28px">&times;</th></tr></thead><tbody>';
  if (!m.monthlyHabits.length) {
    h += '<tr><td colspan="3" class="empty-row">No monthly habits added.</td></tr>';
  } else {
    m.monthlyHabits.forEach((it, i) => {
      const on = !!it.done;
      h += `<tr><td class="center-col" data-action="toggle-monthly" data-id="${esc(it.id)}" style="cursor:pointer">${chkHtml(3, on, `Complete ${it.name}`)}</td>`;
      h += `<td><input type="text" class="habit-edit${on ? " is-done" : ""}" data-action="rename-monthly" data-id="${esc(it.id)}" value="${esc(it.name)}" maxlength="60" aria-label="Monthly habit ${i + 1}"></td>`;
      h += `<td class="center-col"><button type="button" class="del-btn" data-action="delete-monthly" data-id="${esc(it.id)}" title="Remove">&times;</button></td></tr>`;
    });
  }
  $("monthlyHabitsTable").innerHTML = h + "</tbody>";

  const total = m.monthlyHabits.length, done = m.monthlyHabits.filter((x) => !!x.done).length;
  const pct = total > 0 ? (done / total) * 100 : 0;
  $("monthlyDonutPanel").innerHTML = `${donutSvg(pct, 104, 40, 11, "#5F947E", 15, "Monthly habits")}
    <div class="monthly-stats tabular">
      <div class="stat-line"><span>Completed</span><strong>${done}</strong></div>
      <div class="stat-line"><span>Incomplete</span><strong>${total - done}</strong></div>
      <div class="stat-line"><span>Total Habits</span><strong>${total}</strong></div>
    </div>`;
}

function renderLeaderboard() {
  const { year, monthIdx } = parseKey(state.currentKey);
  const stats = habitStats(getMonth(), dim(year, monthIdx));
  const top = [...stats].sort((a, b) => b.pct - a.pct || b.count - a.count || a.index - b.index).slice(0, 10);
  const over = stats.filter((s) => s.pct >= 100 && s.count > 0).length;

  let h = '<thead><tr><th class="num-col">Rank</th><th>Habit</th><th class="right-col" style="width:74px">Count</th><th class="right-col" style="width:68px">Done %</th></tr></thead><tbody>';
  h += top.length ? top.map((s, i) => `<tr><td class="num-col tabular"><span class="rank-badge${i < 3 ? " top3" : ""}">${i + 1}</span></td><td data-lb-name="${esc(s.id)}">${esc(s.name)}</td><td class="right-col tabular" style="color:#6B7785">${s.count} / ${s.goal}</td><td class="right-col tabular" style="font-weight:700">${s.pct.toFixed(1)}%</td></tr>`).join("")
    : '<tr><td colspan="4" class="empty-row">No habits to rank.</td></tr>';
  $("leaderboardTable").innerHTML = h + "</tbody>";
  $("leaderboardFoot").textContent = `Over 100% on ${over} habit${over === 1 ? "" : "s"} — keep going!`;
}

function renderProgressTable() {
  const { year, monthIdx } = parseKey(state.currentKey);
  const stats = habitStats(getMonth(), dim(year, monthIdx));
  let h = '<thead><tr><th class="num-col">#</th><th>Habit</th><th class="center-col" style="width:62px">Goal</th><th>Percentage</th><th class="right-col" style="width:68px">Count</th><th class="right-col" style="width:94px">Longest Streak</th></tr></thead><tbody>';
  h += stats.length ? stats.map((s) => `<tr data-prog-row="${esc(s.id)}">
    <td class="num-col tabular">${s.index}</td>
    <td data-prog-name="${esc(s.id)}">${esc(s.name)}</td>
    <td class="center-col"><input type="number" class="goal-input tabular" data-action="edit-goal" data-id="${esc(s.id)}" value="${s.goal}" min="1" max="31" aria-label="Goal days for ${esc(s.name)}"></td>
    <td><div class="pct-bar-wrap"><div class="pct-track"><div class="pct-fill${s.pct >= 100 ? " over" : ""}" style="width:${Math.min(100, s.pct).toFixed(1)}%"></div></div><span class="pct-text tabular">${s.pct.toFixed(1)}%</span></div></td>
    <td class="right-col tabular" data-prog-count="${esc(s.id)}">${s.count} / ${s.goal}</td>
    <td class="right-col tabular" style="font-weight:600">${s.streak} d</td></tr>`).join("")
    : '<tr><td colspan="6" class="empty-row">No daily habits tracked.</td></tr>';
  $("progressTable").innerHTML = h + "</tbody>";
}

function renderAnalyticsOnly() {
  renderSummary();
  renderBarChart();
  renderWeeklyDonuts();
  renderMatrixFooter();
  renderLeaderboard();
  renderProgressTable();
}

function renderAll() {
  renderSelectors();
  renderMatrix();
  renderWeeklyHabits();
  renderMonthlyHabits();
  renderAnalyticsOnly();
}

// --- Firebase Sync ---
const fb = { ready: false, auth: null, db: null, user: null, unsub: null, fs: null, am: null };
let syncTimer = null, applyingRemote = false;

function setSync(st, txt) {
  $("syncStatus").setAttribute("data-state", st);
  $("syncText").textContent = txt;
}

function scheduleSync(key = state.currentKey) {
  if (!fb.ready || !fb.user || applyingRemote) return;
  setSync("syncing", "Syncing...");
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => pushCloud(key), 550);
}

async function pushCloud(key) {
  if (!fb.ready || !fb.user) return;
  try {
    const m = getMonth(key);
    await fb.fs.setDoc(fb.fs.doc(fb.db, "users", fb.user.uid, "months", key), {
      habits: m.habits, checks: m.checks, weeklyHabits: m.weeklyHabits, monthlyHabits: m.monthlyHabits, updatedAt: m.updatedAt || Date.now()
    });
    setSync("synced", "Synced");
  } catch (_) { setSync("error", "Sync Error"); }
}

function normCloud(d) {
  return {
    habits: Array.isArray(d.habits) ? d.habits.map((h) => ({ id: String(h.id || uid()), name: String(h.name || "Habit"), goal: clampGoal(h.goal) })) : [],
    checks: d.checks && typeof d.checks === "object" ? d.checks : {},
    weeklyHabits: Array.isArray(d.weeklyHabits) ? d.weeklyHabits.map((w) => ({ id: String(w.id || uid()), name: String(w.name || "Weekly Habit"), weeks: [0,1,2,3,4].map((i) => !!w.weeks?.[i]) })) : [],
    monthlyHabits: Array.isArray(d.monthlyHabits) ? d.monthlyHabits.map((x) => ({ id: String(x.id || uid()), name: String(x.name || "Monthly Habit"), done: !!x.done })) : [],
    updatedAt: Number(d.updatedAt) || Date.now(),
    touched: true
  };
}

function subscribeMonth() {
  if (fb.unsub) { fb.unsub(); fb.unsub = null; }
  if (!fb.ready || !fb.user) return;
  const key = state.currentKey;
  fb.unsub = fb.fs.onSnapshot(fb.fs.doc(fb.db, "users", fb.user.uid, "months", key), (snap) => {
    const local = getMonth(key);
    if (!snap.exists()) {
      if (local.touched) pushCloud(key); else setSync("synced", "Synced");
      return;
    }
    const cloud = normCloud(snap.data());
    if (!local.touched || cloud.updatedAt > (local.updatedAt || 0)) {
      applyingRemote = true;
      state.months[key] = cloud;
      saveState();
      renderAll();
      applyingRemote = false;
      setSync("synced", "Synced");
    } else if ((local.updatedAt || 0) > cloud.updatedAt) {
      pushCloud(key);
    } else {
      setSync("synced", "Synced");
    }
  }, () => setSync("error", "Offline / Error"));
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
      const badge = $("userBadge"), btn = $("authBtn");
      if (user) {
        badge.textContent = user.displayName || user.email || "Signed in";
        badge.hidden = false; btn.textContent = "Sign Out"; btn.className = "btn btn-ghost";
        setSync("syncing", "Connecting..."); subscribeMonth();
      } else {
        if (fb.unsub) { fb.unsub(); fb.unsub = null; }
        badge.hidden = true; btn.textContent = "Sign in with Google"; btn.className = "btn btn-primary";
        setSync("local", "Local Only");
      }
    });
  } catch (_) { setSync("local", "Local Only"); }
}

function touch(m) { m.updatedAt = Date.now(); m.touched = true; saveState(); scheduleSync(); }

function switchMonth(k) {
  state.currentKey = k;
  getMonth(k);
  saveState();
  renderAll();
  if (fb.ready && fb.user) { setSync("syncing", "Loading..."); subscribeMonth(); }
}

function bindAdd(btnId, inputId, fn) {
  $(btnId).addEventListener("click", fn);
  $(inputId).addEventListener("keydown", (e) => { if (e.key === "Enter") fn(); });
}

function bindEvents() {
  $("prevMonthBtn").addEventListener("click", () => {
    const { year, monthIdx } = parseKey(state.currentKey);
    const d = new Date(year, monthIdx - 1, 1);
    switchMonth(mKey(d.getFullYear(), d.getMonth()));
  });
  $("nextMonthBtn").addEventListener("click", () => {
    const { year, monthIdx } = parseKey(state.currentKey);
    const d = new Date(year, monthIdx + 1, 1);
    switchMonth(mKey(d.getFullYear(), d.getMonth()));
  });
  $("todayBtn").addEventListener("click", () => switchMonth(todayInfo().key));
  ["monthSelect", "yearSelect"].forEach((id) => $(id).addEventListener("change", () => switchMonth(mKey(+$("yearSelect").value, +$("monthSelect").value))));

  bindAdd("addHabitBtn", "newHabitInput", () => {
    const inp = $("newHabitInput"), name = inp.value.trim();
    if (!name) return;
    const m = getMonth(); m.habits.push({ id: uid(), name, goal: 30 }); inp.value = "";
    touch(m); renderAll();
  });
  bindAdd("addWeeklyBtn", "newWeeklyInput", () => {
    const inp = $("newWeeklyInput"), name = inp.value.trim();
    if (!name) return;
    const m = getMonth(); m.weeklyHabits.push({ id: uid(), name, weeks: [false, false, false, false, false] }); inp.value = "";
    touch(m); renderWeeklyHabits();
  });
  bindAdd("addMonthlyBtn", "newMonthlyInput", () => {
    const inp = $("newMonthlyInput"), name = inp.value.trim();
    if (!name) return;
    const m = getMonth(); m.monthlyHabits.push({ id: uid(), name, done: false }); inp.value = "";
    touch(m); renderMonthlyHabits();
  });

  $("exportBtn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify({ app: "GridPulse", version: 1, exportedAt: new Date().toISOString(), currentKey: state.currentKey, months: state.months }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = `gridpulse-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click(); URL.revokeObjectURL(url);
  });
  $("importBtn").addEventListener("click", () => $("importFile").click());
  $("importFile").addEventListener("change", (e) => {
    const file = e.target.files[0]; e.target.value = "";
    if (!file) return;
    const r = new FileReader();
    r.onload = async () => {
      try {
        const p = JSON.parse(String(r.result || ""));
        if (!p?.months || typeof p.months !== "object") return alert("Invalid GridPulse JSON backup file.");
        for (const [k, v] of Object.entries(p.months)) {
          if (/^\d{4}-\d{2}$/.test(k) && v && typeof v === "object") {
            state.months[k] = { ...normCloud(v), updatedAt: Date.now(), touched: true };
          }
        }
        if (p.currentKey && state.months[p.currentKey]) state.currentKey = p.currentKey;
        saveState(); renderAll();
        if (fb.ready && fb.user) { setSync("syncing", "Syncing backup..."); for (const k of Object.keys(state.months)) await pushCloud(k); }
      } catch (_) { alert("Could not parse JSON backup file."); }
    };
    r.readAsText(file);
  });

  $("authBtn").addEventListener("click", async () => {
    if (!fb.ready) return alert("Firebase is still initializing. Please try again.");
    if (fb.user) return fb.am.signOut(fb.auth);
    try { await fb.am.signInWithPopup(fb.auth, new fb.am.GoogleAuthProvider()); }
    catch (_) {
      setSync("error", "Auth cancelled/blocked");
      if (location.protocol === "file:") alert("Google Sign-In requires HTTP/HTTPS (e.g. Vercel or localhost), not file://.");
    }
  });

  $("matrixTable").addEventListener("click", (e) => {
    const el = e.target.closest("[data-action]");
    if (!el) return;
    const act = el.getAttribute("data-action"), id = el.getAttribute("data-id"), m = getMonth();
    if (act === "toggle-day") {
      const day = +el.getAttribute("data-day"), arr = Array.isArray(m.checks[id]) ? m.checks[id] : (m.checks[id] = []);
      const i = arr.indexOf(day), on = i === -1;
      if (on) arr.push(day); else arr.splice(i, 1);
      const btn = el.querySelector(".chk-btn");
      if (btn) { btn.classList.toggle("checked", on); btn.setAttribute("aria-pressed", String(on)); }
      touch(m); renderAnalyticsOnly();
    } else if (act === "delete-daily") {
      m.habits = m.habits.filter((h) => h.id !== id); delete m.checks[id];
      touch(m); renderAll();
    }
  });

  $("matrixTable").addEventListener("input", (e) => {
    const inp = e.target.closest('input[data-action="rename-daily"]');
    if (!inp) return;
    const id = inp.getAttribute("data-id"), m = getMonth(), h = m.habits.find((x) => x.id === id);
    if (!h) return;
    h.name = inp.value; touch(m);
    const lb = document.querySelector(`[data-lb-name="${CSS.escape(id)}"]`); if (lb) lb.textContent = h.name;
    const pr = document.querySelector(`[data-prog-name="${CSS.escape(id)}"]`); if (pr) pr.textContent = h.name;
  });

  $("weeklyHabitsTable").addEventListener("click", (e) => {
    const el = e.target.closest("[data-action]");
    if (!el) return;
    const act = el.getAttribute("data-action"), id = el.getAttribute("data-id"), m = getMonth();
    if (act === "toggle-weekly") {
      const item = m.weeklyHabits.find((x) => x.id === id);
      if (item) { item.weeks[+el.getAttribute("data-wi")] = !item.weeks[+el.getAttribute("data-wi")]; touch(m); renderWeeklyHabits(); }
    } else if (act === "delete-weekly") {
      m.weeklyHabits = m.weeklyHabits.filter((x) => x.id !== id); touch(m); renderWeeklyHabits();
    }
  });

  $("monthlyHabitsTable").addEventListener("click", (e) => {
    const el = e.target.closest("[data-action]");
    if (!el) return;
    const act = el.getAttribute("data-action"), id = el.getAttribute("data-id"), m = getMonth();
    if (act === "toggle-monthly") {
      const item = m.monthlyHabits.find((x) => x.id === id);
      if (item) { item.done = !item.done; touch(m); renderMonthlyHabits(); }
    } else if (act === "delete-monthly") {
      m.monthlyHabits = m.monthlyHabits.filter((x) => x.id !== id); touch(m); renderMonthlyHabits();
    }
  });

  [["weeklyHabitsTable", "weeklyHabits", "rename-weekly"], ["monthlyHabitsTable", "monthlyHabits", "rename-monthly"]].forEach(([tid, key, act]) => {
    $(tid).addEventListener("input", (e) => {
      const inp = e.target.closest(`input[data-action="${act}"]`);
      if (!inp) return;
      const m = getMonth(), item = m[key].find((x) => x.id === inp.getAttribute("data-id"));
      if (item) { item.name = inp.value; touch(m); }
    });
  });

  $("progressTable").addEventListener("input", (e) => {
    const inp = e.target.closest('input[data-action="edit-goal"]');
    if (!inp) return;
    const raw = parseInt(inp.value, 10);
    if (!Number.isFinite(raw) || raw < 1) return;
    const id = inp.getAttribute("data-id"), m = getMonth(), h = m.habits.find((x) => x.id === id);
    if (!h) return;
    h.goal = Math.min(31, raw); touch(m);
    const { year, monthIdx } = parseKey(state.currentKey);
    const s = habitStats(m, dim(year, monthIdx)).find((x) => x.id === id);
    const row = document.querySelector(`[data-prog-row="${CSS.escape(id)}"]`);
    if (s && row) {
      const fill = row.querySelector(".pct-fill"), txt = row.querySelector(".pct-text"), cnt = row.querySelector(`[data-prog-count="${CSS.escape(id)}"]`);
      if (fill) { fill.style.width = `${Math.min(100, s.pct).toFixed(1)}%`; fill.classList.toggle("over", s.pct >= 100); }
      if (txt) txt.textContent = `${s.pct.toFixed(1)}%`;
      if (cnt) cnt.textContent = `${s.count} / ${s.goal}`;
    }
    renderLeaderboard();
  });

  $("progressTable").addEventListener("change", (e) => {
    const inp = e.target.closest('input[data-action="edit-goal"]');
    if (!inp) return;
    const m = getMonth(), h = m.habits.find((x) => x.id === inp.getAttribute("data-id"));
    if (h) { h.goal = clampGoal(inp.value); inp.value = String(h.goal); touch(m); renderLeaderboard(); renderProgressTable(); }
  });
}

renderAll();
bindEvents();
initFirebase();
