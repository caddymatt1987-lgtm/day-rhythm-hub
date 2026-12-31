/* Day Rhythm Hub v4.6.0 — To-Do, Rolling Horizon, Shopping Trips & Month Calendar */
"use strict";

// =======================================================================
// TO-DO LIST MODULE (ONENOTE POPULATED — localStorage: day_rhythm_todo_v2)
// =======================================================================
const TODO_STORAGE_KEY = "day_rhythm_todo_v2";
const TODO_DAY_KEYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const TODO_DAY_SHORT = { sunday: "SUN", monday: "MON", tuesday: "TUE", wednesday: "WED", thursday: "THU", friday: "FRI", saturday: "SAT" };
const TODO_CATEGORIES = [
  { key: "pending", label: "Pending" },
  { key: "sunday", label: "Sunday" },
  { key: "monday", label: "Monday" },
  { key: "tuesday", label: "Tuesday" },
  { key: "wednesday", label: "Wednesday" },
  { key: "thursday", label: "Thursday" },
  { key: "friday", label: "Friday" },
  { key: "saturday", label: "Saturday" },
  { key: "soon", label: "Soon" }
];

const DEFAULT_TODOS = [
  // Saturday (7 — car/bodywork/maintenance moved strictly to GARAGE CODEC)
  { id: "td_sat1", emoji: "🕹️", text: "Install emulators & Capcom games", cat: "saturday", checked: false },
  { id: "td_sat2", emoji: "🤖", text: "Configure MacroDroid (sleep mask & work call volume)", cat: "saturday", checked: false },
  { id: "td_sat3", emoji: "🐸", text: "Finish toad enclosure lid", cat: "saturday", checked: false },
  { id: "td_sat4", emoji: "💎", text: "Finish stretching ear & replace earring/gauge", cat: "saturday", checked: false },
  { id: "td_sat5", emoji: "😁", text: "Teeth whitening strips", cat: "saturday", checked: false },
  { id: "td_sat6", emoji: "🛒", text: "Walmart Afterpay order", cat: "saturday", checked: false },
  { id: "td_sat11", emoji: "✨", text: "Explore Gemini Live, FaithGPT, and agent workflows", cat: "saturday", checked: false },
  // Monday (2)
  { id: "td_mon1", emoji: "📞", text: "Call District Attorney about case", cat: "monday", checked: false },
  { id: "td_mon2", emoji: "🩺", text: "Pay Stone Oak doctor & confirm appointment", cat: "monday", checked: false },
  // Tuesday, Dec 22, 2026 (1)
  { id: "td_tue_mail", emoji: "📬", text: "Check mail for Mom and Jacob's gift cards (Tue, Dec 22, 2026)", cat: "tuesday", checked: false },
  // Soon (3)
  { id: "td_soon1", emoji: "👓", text: "Check frames & lenses insurance", cat: "soon", checked: false },
  { id: "td_soon2", emoji: "🚖", text: "Try Robotaxi", cat: "soon", checked: false },
  { id: "td_soon3", emoji: "🦷", text: "Schedule dentist visit", cat: "soon", checked: false }
];

function loadTodoState() {
  try {
    const raw = window.localStorage.getItem(TODO_STORAGE_KEY);
    if (!raw) return { items: DEFAULT_TODOS.map((i) => ({ ...i })), scheduleOverride: "auto" };
    const p = JSON.parse(raw);
    if (!p || !Array.isArray(p.items)) return { items: DEFAULT_TODOS.map((i) => ({ ...i })), scheduleOverride: "auto" };
    const movedToSideQuestsCats = new Set(["care_bag", "giving", "digital", "hobbies", "car_body", "car_maint"]);
    const movedCarIds = new Set(["td_sat7", "td_sat8", "td_sat9", "td_sat10", "td_sat12", "td_cbw1", "td_cbw2", "td_cbw3", "td_cbw4", "td_cbw5", "td_cbw6", "td_cbw7", "td_cbw8", "td_cbw9", "td_cbw10", "td_cm1", "td_cm2", "td_cm3"]);
    const isCarCodecItem = (it) =>
      movedCarIds.has(String(it.id || "")) ||
      /\b(front bumper|rear bumper|windshield washer|windshield tint|grille|hood ornament|side trim|bedliner|chrome stripping|bumper\s*&|avs shades|oil change|transmission fluid|crankcase pressure|install switches|sand mirrors|sand trim|hub-centric rings)\b/i.test(String(it.text || ""));
    const isVacOrShamp = (it) =>
      it.id === "proc_s1" || it.id === "proc_s2" ||
      /\b(vacuum\s*cleaner|carpet\s*shampooer)\b/i.test(String(it.text || ""));
    let mappedItems = p.items
      .filter((it) => !isVacOrShamp(it) && !movedToSideQuestsCats.has(String(it.cat || "")) && !isCarCodecItem(it))
      .map((it, idx) => ({
        id: String(it.id || "td_" + Date.now()),
        order: Number.isFinite(Number(it.order)) ? Number(it.order) : idx,
        emoji: String(it.emoji || "✨"),
        text: String(it.text || "").trim(),
        cat: TODO_CATEGORIES.some((c) => c.key === it.cat) ? it.cat : "pending",
        checked: Boolean(it.checked),
        skipped: Boolean(it.skipped),
        rolledFrom: it.rolledFrom ? String(it.rolledFrom) : "",
        isRolledBill: Boolean(it.isRolledBill),
        billAmount: Number(it.billAmount) || 0,
        fromPaycheck: it.fromPaycheck ? String(it.fromPaycheck) : "",
        billDue: it.billDue ? String(it.billDue) : "",
        billDueDay: Number(it.billDueDay) || 0,
        billNote: it.billNote ? String(it.billNote) : "",
        billCat: it.billCat ? String(it.billCat) : "",
        rhythmBlock: ["morning", "evening", "extras"].includes(it.rhythmBlock) ? it.rhythmBlock : "",
        assignedDay: TODO_DAY_KEYS.includes(it.assignedDay) ? it.assignedDay : "",
        assignedDateLabel: it.assignedDateLabel ? String(it.assignedDateLabel) : "",
        isShoppingTrip: Boolean(it.isShoppingTrip),
        tripStore: it.tripStore ? String(it.tripStore) : "",
        dueDate: /^\d{4}-\d{2}-\d{2}$/.test(String(it.dueDate || "")) ? String(it.dueDate) : "",
        rhythmHidden: Boolean(it.rhythmHidden)
      })).filter((it) => it.text.length > 0);
    let mutated = false;
    if (!p.seededTueMailV1) {
      const exists = mappedItems.some((it) => it.id === "td_tue_mail" || /check mail for mom and jacob/i.test(it.text));
      if (!exists) {
        mappedItems.unshift({
          id: "td_tue_mail",
          emoji: "📬",
          text: "Check mail for Mom and Jacob's gift cards (Tue, Dec 22, 2026)",
          cat: "tuesday",
          checked: false
        });
      }
      mutated = true;
    }
    if (!p.purgedVacShampAndSideQuestsV1 || !p.purgedCarFromTodoV1) {
      mutated = true;
    }
    const safeOverride = (typeof p.scheduleOverride === "string" && p.scheduleOverride !== "car_body" && p.scheduleOverride !== "car_maint") ? p.scheduleOverride : "auto";
    const nextState = {
      items: mappedItems,
      scheduleOverride: safeOverride,
      activeDay: p.activeDay,
      activeTrayTab: p.activeTrayTab,
      seededTueMailV1: true,
      purgedVacShampAndSideQuestsV1: true,
      purgedCarFromTodoV1: true
    };
    if (mutated) {
      try { window.localStorage.setItem(TODO_STORAGE_KEY, JSON.stringify(nextState)); } catch (e) {}
    }
    return nextState;
  } catch (err) {
    return { items: DEFAULT_TODOS.map((i) => ({ ...i })), scheduleOverride: "auto" };
  }
}

const todoState = loadTodoState();
const TODAY_WEEKDAY_KEY = TODO_DAY_KEYS[new Date().getDay()] || "monday";
let activeTodoDay = TODAY_WEEKDAY_KEY;
let todoPendingTrayOpen = false;
let activeTodoTrayTab = (todoState && (todoState.activeTrayTab === "soon" || todoState.activeTrayTab === "pending")) ? todoState.activeTrayTab : "soon";
let selectedTodoCat = activeTodoDay;
let selectedTodoTarget = '';
let editingTodoId = null;

let todoWeekOffset = 0;
let todoWeekUserPickedDay = false;
const _MW_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function toISODate(dt) {
  return dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0") + "-" + String(dt.getDate()).padStart(2, "0");
}
function parseISODate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
}
function getTodayISO() { return toISODate(new Date()); }
function getSundayOfWeek(weekOffset) {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay() + (Number(weekOffset) || 0) * 7);
}
// === SHARED 4-MONTH ROLLING HORIZON & GOOGLE CALENDAR / .ICS ENGINE ===
function getMaxTodoWeekOffset() {
  try {
    const todaySun = (typeof getSundayOfWeek === "function") ? getSundayOfWeek(0) : null;
    const hIso = (typeof getFourMonthHorizonISO === "function") ? getFourMonthHorizonISO() : "";
    const hDt = (hIso && typeof parseISODate === "function") ? parseISODate(hIso) : null;
    if (!todaySun || !hDt) return 18;
    const hSun = new Date(hDt.getFullYear(), hDt.getMonth(), hDt.getDate() - hDt.getDay());
    return Math.max(1, Math.round((hSun.getTime() - todaySun.getTime()) / (7 * 86400000)));
  } catch (e) {
    return 18;
  }
}

function getFourMonthHorizonISO() {
  const now = new Date();
  const horizon = new Date(now.getFullYear(), now.getMonth() + 4, now.getDate());
  return toISODate(horizon);
}
function getTwoWeekMaxISO() {
  const nw = getWeekDaysMeta(1);
  return (nw && nw[6]) ? nw[6].iso : getTodayISO();
}
function parseFlexibleDateToISO(rawStr, fallbackYear) {
  const s = String(rawStr || "").trim();
  if (!s) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const now = new Date();
  const refYr = fallbackYear || now.getFullYear();
  const slash = s.match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?$/);
  if (slash) {
    const mo = parseInt(slash[1], 10) - 1;
    const dy = parseInt(slash[2], 10);
    let yr = slash[3] ? parseInt(slash[3], 10) : refYr;
    if (yr < 100) yr += 2000;
    const dt = new Date(yr, mo, dy);
    return isNaN(dt.getTime()) ? "" : toISODate(dt);
  }
  const monMap = { jan:0, feb:1, mar:2, apr:3, may:4, jun:5, jul:6, aug:7, sep:8, sept:8, oct:9, nov:10, dec:11 };
  const mTxt = s.match(/\b(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s*(\d{4}))?/i);
  if (mTxt) {
    const mk = mTxt[1].slice(0, 3).toLowerCase();
    const mo = monMap[mk];
    const dy = parseInt(mTxt[2], 10);
    let yr = mTxt[3] ? parseInt(mTxt[3], 10) : refYr;
    if (!mTxt[3]) {
      // If month is earlier than current month by > 2 months, roll into next year
      if (mo < now.getMonth() - 2) yr = now.getFullYear() + 1;
    }
    const dt = new Date(yr, mo, dy);
    return isNaN(dt.getTime()) ? "" : toISODate(dt);
  }
  return "";
}
function resolveBillIsoDate(ex, assignedPc) {
  if (ex && ex.dueDate && /^\d{4}-\d{2}-\d{2}$/.test(String(ex.dueDate))) return String(ex.dueDate);
  const rawDue = String((ex && ex.due) || "").trim();
  const parsedDirect = parseFlexibleDateToISO(rawDue);
  if (parsedDirect) return parsedDirect;
  let dNum = Number(ex && ex.dueDay) || 0;
  if (!dNum) {
    const m = rawDue.match(/^(\d{1,2})(?:st|nd|rd|th)?$/i);
    if (m) dNum = parseInt(m[1], 10);
  }
  if (!dNum || dNum < 1 || dNum > 31) return "";
  const refDt = (assignedPc && assignedPc.payDate && parseISODate(assignedPc.payDate)) || new Date();
  // Pick the occurrence of dNum closest to [refDt - 3d .. refDt + 16d]
  let best = null;
  let bestDiff = Infinity;
  for (let off = -1; off <= 1; off++) {
    const cand = new Date(refDt.getFullYear(), refDt.getMonth() + off, Math.min(dNum, new Date(refDt.getFullYear(), refDt.getMonth() + off + 1, 0).getDate()));
    const diff = Math.abs(cand.getTime() - (refDt.getTime() + 6 * 86400000));
    if (diff < bestDiff) { bestDiff = diff; best = cand; }
  }
  return best ? toISODate(best) : "";
}
function openGoogleCalendarTemplate(title, isoDate, details) {
  if (!isoDate) {
    if (typeof showActionToast === "function") showActionToast("No valid calendar date found for this item", null, null);
    return;
  }
  const dt = parseISODate(isoDate);
  if (!dt) return;
  const nextDt = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() + 1);
  const fmtG = (d) => String(d.getFullYear()) + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0");
  const url = "https://calendar.google.com/calendar/render?action=TEMPLATE"
    + "&text=" + encodeURIComponent(title || "Day Rhythm Event")
    + "&dates=" + fmtG(dt) + "/" + fmtG(nextDt)
    + (details ? ("&details=" + encodeURIComponent(details)) : "");
  window.open(url, "_blank", "noopener");
}
function exportDayRhythmICS() {
  const escIcs = (s) => String(s || "").replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
  const fmtIcsDate = (iso) => String(iso || "").replace(/-/g, "");
  const nextIcsDate = (iso) => {
    const dt = parseISODate(iso);
    if (!dt) return fmtIcsDate(iso);
    const n = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() + 1);
    return fmtIcsDate(toISODate(n));
  };
  const stamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const todayIso = getTodayISO();
  const horizonIso = getFourMonthHorizonISO();
  const events = [];

  // 1. Important Dates
  try {
    const rawImp = window.localStorage.getItem("day_rhythm_imp_dates_v1");
    const impArr = rawImp ? JSON.parse(rawImp) : (typeof window.__getImpDatesSnapshot === "function" ? window.__getImpDatesSnapshot() : []);
    if (Array.isArray(impArr)) {
      impArr.forEach((it, idx) => {
        const iso = parseFlexibleDateToISO(it.date);
        if (!iso) return;
        events.push({
          uid: "imp-" + (it.id || idx) + "@dayrhythm.hub",
          iso,
          title: (it.emoji ? it.emoji + " " : "📅 ") + (it.label || "Important Date"),
          desc: "Important Date from Day Rhythm Hub (" + (it.date || iso) + ")"
        });
      });
    }
  } catch (e) {}

  // 2. Scheduled To-Do Tasks (unchecked, within 4-month horizon)
  if (typeof todoState !== "undefined" && todoState && Array.isArray(todoState.items)) {
    todoState.items.forEach((it) => {
      if (!it || it.checked || it.skipped || !it.dueDate) return;
      if (it.dueDate < todayIso || it.dueDate > horizonIso) return;
      events.push({
        uid: "todo-" + it.id + "@dayrhythm.hub",
        iso: it.dueDate,
        title: (it.emoji ? it.emoji + " " : "✅ ") + (it.text || "To-Do Task"),
        desc: "Scheduled To-Do from Day Rhythm Hub"
      });
    });
  }

  // 3. Dated Unpaid Budget Bills across 4-month rolling paychecks
  if (typeof budgetState !== "undefined" && budgetState && Array.isArray(budgetState.expenses)) {
    const seenBill = new Set();
    budgetState.expenses.forEach((ex) => {
      if (!ex || ex.paid || ex.held || ex.isCredit) return;
      const pc = (budgetState.paychecks || []).find((p) => p.id === ex.paycheckId);
      const iso = resolveBillIsoDate(ex, pc);
      if (!iso || iso < todayIso || iso > horizonIso) return;
      const dedupeKey = String(ex.name || "").toLowerCase() + "|" + iso;
      if (seenBill.has(dedupeKey)) return;
      seenBill.add(dedupeKey);
      const amtStr = Number(ex.amount) > 0 ? (" ($" + Number(ex.amount).toFixed(2) + ")") : "";
      events.push({
        uid: "bill-" + ex.id + "@dayrhythm.hub",
        iso,
        title: "💳 Bill Due: " + ex.name + amtStr,
        desc: "Budget Bill from Day Rhythm Hub" + (pc ? (" • Paycheck: " + pc.name) : "") + (ex.note ? (" • " + ex.note) : "")
      });
    });
  }

  if (!events.length) {
    if (typeof showActionToast === "function") showActionToast("No dated items found to export", null, null);
    return;
  }

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Day Rhythm Hub//Rolling Calendar Export//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH"
  ];
  events.forEach((ev) => {
    lines.push("BEGIN:VEVENT");
    lines.push("UID:" + ev.uid);
    lines.push("DTSTAMP:" + stamp);
    lines.push("DTSTART;VALUE=DATE:" + fmtIcsDate(ev.iso));
    lines.push("DTEND;VALUE=DATE:" + nextIcsDate(ev.iso));
    lines.push("SUMMARY:" + escIcs(ev.title));
    lines.push("DESCRIPTION:" + escIcs(ev.desc));
    lines.push("END:VEVENT");
  });
  lines.push("END:VCALENDAR");

  try {
    const blob = new Blob([lines.join("\r\n") + "\r\n"], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "day-rhythm-calendar-" + todayIso + ".ics";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    if (typeof showActionToast === "function") showActionToast("Exported " + events.length + " events to .ics", null, null);
  } catch (err) {
    if (typeof showActionToast === "function") showActionToast(".ics export failed", null, null);
  }
}

function getWeekDaysMeta(weekOffset) {
  const sun = getSundayOfWeek(weekOffset);
  const todayIso = getTodayISO();
  return TODO_DAY_KEYS.map((key, idx) => {
    const dt = new Date(sun.getFullYear(), sun.getMonth(), sun.getDate() + idx);
    const iso = toISODate(dt);
    const shortName = TODO_DAY_SHORT[key].charAt(0) + TODO_DAY_SHORT[key].slice(1).toLowerCase();
    const datePart = _MW_MONTHS[dt.getMonth()] + " " + dt.getDate();
    const isToday = iso === todayIso;
    return {
      key,
      iso,
      dayNum: dt.getDate(),
      datePart,
      shortName,
      isToday,
      shortBadge: (isToday ? "Today" : shortName) + " • " + datePart,
      optionLabel: (isToday ? "★ Today (" : (shortName + " • ")) + datePart + (isToday ? ")" : "")
    };
  });
}
function getWeekRangeLabel(weekOffset) {
  const days = getWeekDaysMeta(weekOffset);
  const s = parseISODate(days[0].iso);
  const e = parseISODate(days[6].iso);
  const sm = _MW_MONTHS[s.getMonth()], em = _MW_MONTHS[e.getMonth()];
  const base = sm === em ? (sm + " " + s.getDate() + "–" + e.getDate()) : (sm + " " + s.getDate() + "–" + em + " " + e.getDate());
  return e.getFullYear() !== new Date().getFullYear() ? (base + ", " + e.getFullYear()) : base;
}
function getISOForWeekdayInOffset(dayKey, weekOffset) {
  const idx = TODO_DAY_KEYS.indexOf(dayKey);
  if (idx < 0) return "";
  const sun = getSundayOfWeek(weekOffset);
  return toISODate(new Date(sun.getFullYear(), sun.getMonth(), sun.getDate() + idx));
}
function migrateTodoDatesV1() {
  if (!todoState || !Array.isArray(todoState.items)) return;
  let changed = false;
  todoState.items.forEach((it) => {
    if (!it || it.dueDate) return;
    if (TODO_DAY_KEYS.includes(it.cat)) {
      it.dueDate = getISOForWeekdayInOffset(it.cat, 0);
      changed = true;
    } else if (TODO_DAY_KEYS.includes(it.assignedDay)) {
      it.dueDate = getISOForWeekdayInOffset(it.assignedDay, 0);
      changed = true;
    }
  });
  if (changed) saveTodoState();
}
function runTodoPastDayRollover() {
  migrateTodoDatesV1();
  const todayIso = getTodayISO();
  let changed = false;
  todoState.items.forEach((it) => {
    if (!it || it.checked || it.skipped) return;
    if (it.dueDate && it.dueDate < todayIso && TODO_DAY_KEYS.includes(it.cat)) {
      const dt = parseISODate(it.dueDate);
      it.rolledFrom = dt ? (_MW_MONTHS[dt.getMonth()] + " " + dt.getDate()) : (TODO_DAY_SHORT[it.cat] || it.cat);
      it.cat = "pending";
      it.dueDate = "";
      it.assignedDay = "";
      it.assignedDateLabel = "";
      if (it.rhythmBlock === "morning" || it.rhythmBlock === "extras") it.rhythmBlock = "";
      changed = true;
    }
  });
  if (changed) saveTodoState();
}

function saveTodoState() {
  try { window.localStorage.setItem(TODO_STORAGE_KEY, JSON.stringify(todoState)); } catch (err) {}
  refreshHubStats();
}

const todoListEl = document.getElementById("todoList");
const todoAddForm = document.getElementById("todoAddForm");
const todoAddInput = document.getElementById("todoAddInput");
const todoCatSelector = document.getElementById("todoCatSelector");
const todoClearDoneBtn = document.getElementById("todoClearDoneBtn");
const todoOverrideBtn = document.getElementById("todoOverrideBtn");
const todoOverrideDrawer = document.getElementById("todoOverrideDrawer");
const todoOverridePills = document.getElementById("todoOverridePills");
const todoOverrideReset = document.getElementById("todoOverrideReset");

const TODO_OVERRIDE_OPTS = [
  { key: "auto", label: "Day View" },
  { key: "all_board", label: "All Categories" },
  { key: "open", label: "Unchecked Only" },
  { key: "sunday", label: "Sunday" },
  { key: "monday", label: "Monday" },
  { key: "tuesday", label: "Tuesday" },
  { key: "wednesday", label: "Wednesday" },
  { key: "thursday", label: "Thursday" },
  { key: "friday", label: "Friday" },
  { key: "saturday", label: "Saturday" },
  { key: "soon", label: "Soon" }
];

function syncTodoOverrideUI() {
  const cur = todoState.scheduleOverride || "auto";
  const match = TODO_OVERRIDE_OPTS.find((o) => o.key === cur) || TODO_OVERRIDE_OPTS[0];
  todoOverrideBtn.textContent = cur === "auto" ? "📅 Schedule: Auto" : ("📅 " + match.label);
  todoOverrideBtn.classList.toggle("is-active", cur !== "auto");

  todoOverridePills.innerHTML = "";
  TODO_OVERRIDE_OPTS.forEach((opt) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "override-pill" + (cur === opt.key ? " active" : "");
    b.textContent = opt.label;
    b.addEventListener("click", () => {
      todoState.scheduleOverride = opt.key;
      saveTodoState();
      if (typeof syncGlobalScheduleFromTodo === "function") syncGlobalScheduleFromTodo(opt.key);
      syncTodoOverrideUI();
      renderTodoList();
    });
    todoOverridePills.appendChild(b);
  });
}

todoOverrideBtn.addEventListener("click", () => {
  const isOpen = todoOverrideDrawer.classList.toggle("open");
  todoOverrideBtn.setAttribute("aria-expanded", String(isOpen));
});
todoOverrideReset.addEventListener("click", () => {
  todoState.scheduleOverride = "auto";
  saveTodoState();
  syncTodoOverrideUI();
  renderTodoList();
});

function renderTodoCatSelector() {
  if (!todoCatSelector) return;
  todoCatSelector.innerHTML = "";
  const lbl = document.createElement("span");
  lbl.className = "freq-selector-label";
  lbl.textContent = "Schedule For:";
  todoCatSelector.appendChild(lbl);

  const tIso = typeof getTodayISO === "function" ? getTodayISO() : "";
  const allWinDays = typeof getWeekDaysMeta === "function"
    ? [...getWeekDaysMeta(0), ...getWeekDaysMeta(1)].filter((d) => d.iso >= tIso)
    : [];
  const maxIso = (typeof getFourMonthHorizonISO === "function") ? getFourMonthHorizonISO() : (allWinDays.length ? allWinDays[allWinDays.length - 1].iso : "");

  // Ensure selectedTodoTarget is valid (never stale/out-of-window)
  if (selectedTodoTarget !== "soon" && selectedTodoTarget !== "pending") {
    const isValidIso = /^\d{4}-\d{2}-\d{2}$/.test(selectedTodoTarget) && selectedTodoTarget >= tIso && (!maxIso || selectedTodoTarget <= maxIso);
    if (!isValidIso) {
      const fromActive = (TODO_DAY_KEYS.includes(selectedTodoCat) && typeof getISOForWeekdayInOffset === "function")
        ? getISOForWeekdayInOffset(selectedTodoCat, todoWeekOffset)
        : "";
      selectedTodoTarget = (fromActive && fromActive >= tIso && (!maxIso || fromActive <= maxIso)) ? fromActive : tIso;
    }
  }

  const datePickWrap = document.createElement("label");
  datePickWrap.className = "todo-4mo-date-wrap";
  datePickWrap.title = "Pick any date within the 4-month rolling window";
  const dateInp = document.createElement("input");
  dateInp.type = "date";
  dateInp.id = "todoAddDatePicker";
  dateInp.className = "todo-4mo-date-inp";
  if (tIso) dateInp.min = tIso;
  if (maxIso) dateInp.max = maxIso;
  if (/^\d{4}-\d{2}-\d{2}$/.test(selectedTodoTarget)) dateInp.value = selectedTodoTarget;
  dateInp.setAttribute("aria-label", "Pick any date within 4 months");
  dateInp.addEventListener("change", () => {
    const val = dateInp.value;
    if (val && (!tIso || val >= tIso) && (!maxIso || val <= maxIso)) {
      selectedTodoTarget = val;
      const dt = (typeof parseISODate === "function") ? parseISODate(val) : null;
      if (dt && typeof TODO_DAY_KEYS !== "undefined") {
        selectedTodoCat = TODO_DAY_KEYS[dt.getDay()];
      }
      renderTodoCatSelector();
    }
  });
  datePickWrap.appendChild(dateInp);
  todoCatSelector.appendChild(datePickWrap);

  allWinDays.forEach((d) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "freq-opt" + (selectedTodoTarget === d.iso ? " active" : "");
    btn.textContent = d.isToday ? ("★ Today • " + d.datePart) : (d.shortName + " • " + d.datePart);
    btn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      selectedTodoTarget = d.iso;
      selectedTodoCat = d.key;
      renderTodoCatSelector();
    });
    todoCatSelector.appendChild(btn);
  });

  [
    { key: "soon", label: "⏳ Soon" },
    { key: "pending", label: "📥 Pending" }
  ].forEach((sp) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "freq-opt" + (selectedTodoTarget === sp.key ? " active" : "");
    btn.textContent = sp.label;
    btn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      selectedTodoTarget = sp.key;
      selectedTodoCat = sp.key;
      renderTodoCatSelector();
    });
    todoCatSelector.appendChild(btn);
  });
}

const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function getUpcomingWeekDayChoices() {
  return getWeekDaysMeta(todoWeekOffset);
}

function assignTodoToDay(todoId, targetVal) {
  const item = todoState.items.find((i) => i.id === todoId);
  if (!item) return;
  const prevSnap = {
    cat: item.cat,
    dueDate: item.dueDate || "",
    assignedDay: item.assignedDay || "",
    assignedDateLabel: item.assignedDateLabel || "",
    rhythmBlock: item.rhythmBlock || "",
    rhythmHidden: Boolean(item.rhythmHidden),
    rolledFrom: item.rolledFrom || ""
  };
  const restoreSnap = () => {
    Object.assign(item, prevSnap);
    saveTodoState();
    syncDailyRhythmMirrorViews();
    renderTodoList();
    if (typeof renderHobbiesScreen === "function") renderHobbiesScreen();
  };
  if (!targetVal) {
    item.assignedDay = "";
    item.assignedDateLabel = "";
    item.dueDate = "";
    if (TODO_DAY_KEYS.includes(item.cat)) item.cat = "pending";
    if (item.rhythmBlock === "morning" || item.rhythmBlock === "extras") item.rhythmBlock = "";
    saveTodoState();
    syncDailyRhythmMirrorViews();
    renderTodoList();
    if (typeof renderHobbiesScreen === "function") renderHobbiesScreen();
    showMoveToast('Moved "' + item.text + '" back to Pending', restoreSnap);
    return;
  }
  let iso = targetVal;
  let dayKey = targetVal;
  let dt = parseISODate(targetVal);
  if (dt) {
    dayKey = TODO_DAY_KEYS[dt.getDay()];
  } else {
    iso = getISOForWeekdayInOffset(targetVal, todoWeekOffset);
    dt = parseISODate(iso);
  }
  const todayIso = getTodayISO();
  const maxIso = (typeof getFourMonthHorizonISO === "function") ? getFourMonthHorizonISO() : getWeekDaysMeta(1)[6].iso;
  if (iso && (iso < todayIso || iso > maxIso)) {
    showMoveToast("Choose a date within the 4-month rolling horizon", null);
    return;
  }
  const isToday = iso === todayIso;
  const shortName = TODO_DAY_SHORT[dayKey].charAt(0) + TODO_DAY_SHORT[dayKey].slice(1).toLowerCase();
  const datePart = dt ? (_MW_MONTHS[dt.getMonth()] + " " + dt.getDate()) : "";
  const badge = (isToday ? "Today" : shortName) + (datePart ? (" • " + datePart) : "");
  if (item.cat === "pending" || item.cat === "soon" || TODO_DAY_KEYS.includes(item.cat)) {
    item.cat = dayKey;
    item.rolledFrom = "";
  }
  item.dueDate = iso;
  item.rhythmHidden = false;
  item.assignedDay = dayKey;
  item.assignedDateLabel = badge;
  if (isToday && !item.rhythmBlock) {
    item.rhythmBlock = "morning";
  } else if (!isToday && item.rhythmBlock === "morning") {
    item.rhythmBlock = "";
  }
  saveTodoState();
  syncDailyRhythmMirrorViews();
  renderTodoList();
  if (typeof renderHobbiesScreen === "function") renderHobbiesScreen();
  showMoveToast('Scheduled "' + item.text + '" → ' + badge, restoreSnap);
}

const RHYTHM_BLOCK_LABELS = {
  morning: "Morning",
  evening: "Bedtime",
  extras: "Extras"
};

function syncDailyRhythmMirrorViews() {
  if (typeof updateTabBadges === "function") updateTabBadges();
  if (typeof renderExtrasProgress === "function") renderExtrasProgress();
  if (typeof renderChecklist === "function") renderChecklist(false);
  if (typeof renderInlineSpecials === "function") renderInlineSpecials();
  if (typeof updateProgress === "function") updateProgress();
}

window.__getMirroredTodoItems = function(blockKey) {
  if (!blockKey || !todoState || !Array.isArray(todoState.items)) return [];
  const isMainBlock = (blockKey === "morning" || blockKey === "evening");
  return todoState.items
    .filter((it) => {
      if (!it || it.skipped || it.rhythmHidden) return false;
      const viewIso = (typeof activeViewedDateKey === "string" && /^\d{4}-\d{2}-\d{2}$/.test(activeViewedDateKey)) ? activeViewedDateKey : getTodayISO();
      if (!it.dueDate || it.dueDate !== viewIso) return false;
      if (blockKey === "extras") return it.rhythmBlock === "extras";
      if (isMainBlock) return it.rhythmBlock !== "extras";
      return (it.rhythmBlock || "morning") === blockKey;
    })
    .map((it) => ({
      id: "mirror_td_" + it.id,
      todoId: it.id,
      emoji: it.emoji || "✨",
      text: it.text,
      checked: Boolean(it.checked),
      cat: blockKey === "extras" ? "todo_moved" : "custom",
      freq: "today_only",
      fromTodo: true,
      isTodoMirror: true,
      custom: false,
      rhythmBlock: blockKey
    }));
};

window.__toggleMirroredTodoItem = function(mirrorId, poolType, liEl) {
  const todoId = String(mirrorId || "").replace(/^mirror_td_/, "");
  const item = todoState.items.find((i) => i.id === todoId);
  if (!item) return;
  item.checked = !item.checked;
  item.skipped = false;
  saveTodoState();
  if (liEl) {
    liEl.classList.toggle("checked", item.checked);
    liEl.setAttribute("aria-checked", String(item.checked));
    if (item.checked && typeof triggerGlobalEmojiCheckAnim === "function") {
      triggerGlobalEmojiCheckAnim(liEl, item.emoji || "✨");
    }
  }
  syncDailyRhythmMirrorViews();
  renderTodoList();
  if (typeof syncBudgetRolledOverBadge === "function") syncBudgetRolledOverBadge();
};

window.__unlinkMirroredTodo = function(todoIdOrMirrorId) {
  const todoId = String(todoIdOrMirrorId || "").replace(/^mirror_td_/, "");
  const item = todoState.items.find((i) => i.id === todoId);
  if (!item) return;
  item.rhythmBlock = "";
  saveTodoState();
  syncDailyRhythmMirrorViews();
  renderTodoList();
  showActionToast('Unlinked "' + item.text + '" from Daily Rhythm (kept on To-Do)', null, null);
};

function linkTodoToRhythmBlock(todoId, blockKey) {
  const item = todoState.items.find((i) => i.id === todoId);
  if (!item) return;
  const valid = ["morning", "evening", "extras"].includes(blockKey) ? blockKey : "";
  item.rhythmBlock = valid;
  saveTodoState();
  if (valid === "extras" && state) {
    state.inlineSpecialCollapsed = false;
    saveState();
  }
  syncDailyRhythmMirrorViews();
  renderTodoList();
  if (valid) {
    const blkName = RHYTHM_BLOCK_LABELS[valid] || valid;
    showActionToast('Mirrored "' + item.text + '" → Daily Rhythm (' + blkName + ')', "View Rhythm →", () => {
      if (valid === "extras") {
        state.listView = "today-special";
        state.inlineSpecialCollapsed = false;
      } else {
        state.activeTab = valid;
        state.listView = "daily";
      }
      saveState();
      showScreen("rhythm", true);
      if (typeof applyThemeAndHeader === "function") applyThemeAndHeader(state.activeTab, false);
      syncDailyRhythmMirrorViews();
    });
  } else {
    showActionToast('Removed "' + item.text + '" from Daily Rhythm (kept on To-Do)', null, null);
  }
}

// One-time migration: convert any legacy destructively-moved state.specials (fromTodo: true) into canonical SSOT To-Do records
(function migrateLegacyTodoSpecialsToMirror() {
  if (!state || !Array.isArray(state.specials)) return;
  const legacy = state.specials.filter((s) => s && s.fromTodo);
  if (!legacy.length) return;
  legacy.forEach((sp) => {
    const clean = String(sp.text || "").trim().toLowerCase();
    let match = todoState.items.find((it) => String(it.text || "").trim().toLowerCase() === clean);
    if (match) {
      if (!match.rhythmBlock) match.rhythmBlock = "extras";
      if (sp.checked) match.checked = true;
    } else if (clean) {
      todoState.items.unshift({
        id: "td_mig_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
        emoji: sp.emoji || "✨",
        text: String(sp.text || "").trim(),
        cat: TODO_CATEGORIES.some((c) => c.key === sp.origTodoCat) ? sp.origTodoCat : "saturday",
        checked: Boolean(sp.checked),
        skipped: false,
        rolledFrom: "",
        rhythmBlock: "extras"
      });
    }
  });
  state.specials = state.specials.filter((s) => !(s && s.fromTodo));
  saveTodoState();
  saveState();
})();

let __todoWeekScrollBound = false;
let __todoWeekProgrammaticScroll = false;
let __todoWeekScrollTimer = null;

function syncTodoWeekHeaderForOffset(wkOff) {
  const rangeEl = document.getElementById("todoWeekRangeLbl");
  const thisWkBtn = document.getElementById("todoThisWeekBtn");
  const _pWk = document.getElementById("todoPrevWeekBtn");
  const _nWk = document.getElementById("todoNextWeekBtn");
  const _maxWkOff = (typeof getMaxTodoWeekOffset === "function") ? getMaxTodoWeekOffset() : 18;
  const clamped = Math.max(0, Math.min(_maxWkOff, Number(wkOff) || 0));
  if (rangeEl) rangeEl.textContent = getWeekRangeLabel(clamped);
  if (thisWkBtn) thisWkBtn.classList.toggle("hidden", clamped === 0);
  if (_pWk) _pWk.disabled = clamped <= 0;
  if (_nWk) _nWk.disabled = clamped >= _maxWkOff;
}

function scrollTodoWeekBarToWeek(wkOff, smooth) {
  const bar = document.getElementById("todoWeekBar");
  if (!bar) return;
  const _maxWkOff = (typeof getMaxTodoWeekOffset === "function") ? getMaxTodoWeekOffset() : 18;
  const clamped = Math.max(0, Math.min(_maxWkOff, Number(wkOff) || 0));
  const pageW = bar.clientWidth || bar.offsetWidth || 0;
  if (pageW <= 0) return;
  const targetLeft = Math.round(clamped * pageW);
  __todoWeekProgrammaticScroll = true;
  if (typeof bar.scrollTo === "function") {
    bar.scrollTo({ left: targetLeft, behavior: smooth ? "smooth" : "auto" });
  } else {
    bar.scrollLeft = targetLeft;
  }
  clearTimeout(__todoWeekScrollTimer);
  __todoWeekScrollTimer = setTimeout(() => { __todoWeekProgrammaticScroll = false; }, smooth ? 380 : 60);
}

function bindTodoWeekBarScrollOnce() {
  if (__todoWeekScrollBound) return;
  const bar = document.getElementById("todoWeekBar");
  if (!bar) return;
  __todoWeekScrollBound = true;
  bar.addEventListener("scroll", () => {
    if (__todoWeekProgrammaticScroll) return;
    const pageW = bar.clientWidth || 1;
    const approxWk = Math.round(bar.scrollLeft / pageW);
    syncTodoWeekHeaderForOffset(approxWk);
  }, { passive: true });
}

function renderTodoWeekBar() {
  const _maxWkOff = (typeof getMaxTodoWeekOffset === "function") ? getMaxTodoWeekOffset() : 18;
  syncTodoWeekHeaderForOffset(todoWeekOffset);

  const bar = document.getElementById("todoWeekBar");
  if (!bar) return;
  bindTodoWeekBarScrollOnce();

  const preserveScroll = (typeof window.__todoWeekPreserveScroll === "number")
    ? window.__todoWeekPreserveScroll
    : null;
  window.__todoWeekPreserveScroll = null;

  const snapTarget = (typeof window.__todoWeekSnapTarget === "number")
    ? window.__todoWeekSnapTarget
    : null;
  const snapSmooth = Boolean(window.__todoWeekSnapSmooth);
  window.__todoWeekSnapTarget = null;
  window.__todoWeekSnapSmooth = false;

  bar.innerHTML = "";
  const ov = todoState.scheduleOverride || "auto";
  const todayIso = getTodayISO();
  const maxIso = (typeof getFourMonthHorizonISO === "function") ? getFourMonthHorizonISO() : getWeekDaysMeta(1)[6].iso;

  for (let wkOff = 0; wkOff <= _maxWkOff; wkOff++) {
    const weekDays = getWeekDaysMeta(wkOff);
    weekDays.forEach((dMeta, idx) => {
      const dayKey = dMeta.key;
      const isSelectable = dMeta.iso >= todayIso && dMeta.iso <= maxIso;
      const prevSel = idx > 0 && weekDays[idx - 1].iso >= todayIso && weekDays[idx - 1].iso <= maxIso;
      const nextSel = idx < 6 && weekDays[idx + 1].iso >= todayIso && weekDays[idx + 1].iso <= maxIso;
      const isBandStart = isSelectable && (idx === 0 || !prevSel);
      const isBandEnd = isSelectable && (idx === 6 || !nextSel);
      const btn = document.createElement("button");
      btn.type = "button";
      const isActive = isSelectable && wkOff === todoWeekOffset && ((ov === "auto" && activeTodoDay === dayKey) || (ov === dayKey));
      btn.className = "todo-week-tab"
        + (isSelectable ? " is-selectable" : " is-out-of-range")
        + (isBandStart ? " is-band-start" : "")
        + (isBandEnd ? " is-band-end" : "")
        + (isActive ? " is-active" : "")
        + (dMeta.isToday ? " is-today" : "")
        + (idx === 0 ? " is-week-sunday" : "");
      btn.dataset.weekOffset = String(wkOff);
      btn.dataset.dayKey = dayKey;
      btn.dataset.iso = dMeta.iso;
      btn.disabled = !isSelectable;
      btn.setAttribute("aria-pressed", String(isActive));

      const dayTasks = todoState.items.filter((i) => i.dueDate === dMeta.iso && !i.checked && !i.skipped);
      const emojis = [];
      dayTasks.forEach((t) => {
        const em = t.emoji || autoContextEmoji(t.text);
        if (em && !emojis.includes(em) && emojis.length < 12) emojis.push(em);
      });

      const lbl = document.createElement("span");
      lbl.className = "todo-week-label";
      lbl.textContent = TODO_DAY_SHORT[dayKey];

      const num = document.createElement("span");
      num.className = "todo-week-daynum";
      num.textContent = String(dMeta.dayNum);

      const emRow = document.createElement("span");
      const _emLen = emojis.length;
      const _emTier = _emLen === 0 ? "is-empty" : (_emLen <= 2 ? "is-cnt-few" : (_emLen <= 4 ? "is-cnt-mid" : (_emLen <= 6 ? "is-cnt-many" : "is-cnt-dense")));
      emRow.className = "todo-week-emojis " + _emTier;
      emRow.dataset.emojiCount = String(_emLen);
      if (emojis.length) {
        emojis.forEach((em) => {
          const sp = document.createElement("span");
          sp.textContent = em;
          emRow.appendChild(sp);
        });
      } else {
        emRow.textContent = "·";
      }

      btn.append(lbl, num, emRow);
      btn.addEventListener("click", () => {
        if (!isSelectable) return;
        window.__todoWeekPreserveScroll = bar.scrollLeft;
        todoWeekOffset = wkOff;
        activeTodoDay = dayKey;
        todoWeekUserPickedDay = true;
        todoState.activeDay = dayKey;
        todoState.scheduleOverride = "auto";
        selectedTodoCat = dayKey;
        selectedTodoTarget = dMeta.iso;
        if (typeof setTodoPendingTrayOpen === "function") setTodoPendingTrayOpen(false);
        saveTodoState();
        syncTodoOverrideUI();
        if (typeof renderTodoCatSelector === "function") renderTodoCatSelector();
        renderTodoList();
        const secEl = document.getElementById("todoDaySection_" + dayKey);
        if (secEl) secEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
      bar.appendChild(btn);
    });
  }

  requestAnimationFrame(() => {
    if (snapTarget !== null) {
      scrollTodoWeekBarToWeek(snapTarget, snapSmooth);
    } else if (preserveScroll !== null) {
      __todoWeekProgrammaticScroll = true;
      bar.scrollLeft = preserveScroll;
      clearTimeout(__todoWeekScrollTimer);
      __todoWeekScrollTimer = setTimeout(() => { __todoWeekProgrammaticScroll = false; }, 60);
    } else {
      scrollTodoWeekBarToWeek(todoWeekOffset, false);
    }
  });
}

function updateTodoPetSubCountForLi(rowLi) {
  if (!rowLi || !rowLi.classList || !rowLi.classList.contains("is-pet-nested")) return;
  let cur = rowLi.previousElementSibling;
  while (cur && !cur.classList.contains("pet-sub-header")) {
    if (cur.classList.contains("group-header")) return;
    cur = cur.previousElementSibling;
  }
  if (!cur) return;
  let tot = 0, done = 0;
  let next = cur.nextElementSibling;
  while (next && next.classList.contains("is-pet-nested")) {
    tot++;
    if (next.classList.contains("checked")) done++;
    next = next.nextElementSibling;
  }
  const sub = cur.querySelector(".pet-sub-count");
  if (sub) sub.textContent = done + "/" + tot;
}

// === v4.6.19: MANUAL TO-DO REORDERING (DRAG HANDLE + UP/DOWN ARROWS, NO FORCED CATEGORY SORT) ===
function normalizeTodoManualOrder() {
  if (typeof todoState === "undefined" || !todoState || !Array.isArray(todoState.items)) return;
  todoState.items.forEach((it, idx) => {
    if (it && typeof it === "object") it.order = idx;
  });
}

function moveTodoItemByDelta(itemId, delta, sectionIds) {
  if (!itemId || !delta || !Array.isArray(sectionIds) || sectionIds.length < 2) return false;
  if (typeof todoState === "undefined" || !todoState || !Array.isArray(todoState.items)) return false;
  const idStr = String(itemId);
  const pos = sectionIds.indexOf(idStr);
  const targetPos = pos + delta;
  if (pos < 0 || targetPos < 0 || targetPos >= sectionIds.length) return false;
  const siblingId = sectionIds[targetPos];
  const idxA = todoState.items.findIndex((x) => x && String(x.id) === idStr);
  const idxB = todoState.items.findIndex((x) => x && String(x.id) === siblingId);
  if (idxA < 0 || idxB < 0 || idxA === idxB) return false;
  const tmp = todoState.items[idxA];
  todoState.items[idxA] = todoState.items[idxB];
  todoState.items[idxB] = tmp;
  normalizeTodoManualOrder();
  saveTodoState();
  renderTodoList();
  return true;
}
window.moveTodoItemByDelta = moveTodoItemByDelta;

function reorderTodoItemRelative(draggedId, targetId, insertAfter) {
  if (!draggedId || !targetId || String(draggedId) === String(targetId)) return false;
  if (typeof todoState === "undefined" || !todoState || !Array.isArray(todoState.items)) return false;
  const dStr = String(draggedId);
  const tStr = String(targetId);
  const fromIdx = todoState.items.findIndex((x) => x && String(x.id) === dStr);
  if (fromIdx < 0) return false;
  const [moved] = todoState.items.splice(fromIdx, 1);
  let toIdx = todoState.items.findIndex((x) => x && String(x.id) === tStr);
  if (toIdx < 0) {
    todoState.items.splice(fromIdx, 0, moved);
    return false;
  }
  if (insertAfter) toIdx += 1;
  todoState.items.splice(toIdx, 0, moved);
  normalizeTodoManualOrder();
  saveTodoState();
  renderTodoList();
  return true;
}
window.reorderTodoItemRelative = reorderTodoItemRelative;

function bindTodoDragHandle(handleBtn, li, item, sectionKey, containerEl) {
  if (!handleBtn || !li || !item) return;
  let dragging = false;
  let activePointerId = null;
  let lastTargetLi = null;
  let lastInsertAfter = false;

  const clearDropMarkers = () => {
    if (!containerEl) return;
    containerEl.querySelectorAll(".is-drop-before, .is-drop-after").forEach((el) => {
      el.classList.remove("is-drop-before", "is-drop-after");
    });
  };

  handleBtn.addEventListener("click", (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
  });

  handleBtn.addEventListener("pointerdown", (ev) => {
    if (ev.button !== undefined && ev.button !== 0) return;
    ev.preventDefault();
    ev.stopPropagation();
    dragging = true;
    activePointerId = ev.pointerId;
    lastTargetLi = null;
    lastInsertAfter = false;
    li.classList.add("is-dragging");
    if (handleBtn.setPointerCapture && activePointerId !== undefined) {
      try { handleBtn.setPointerCapture(activePointerId); } catch (e) {}
    }
  });

  handleBtn.addEventListener("pointermove", (ev) => {
    if (!dragging || (activePointerId !== null && ev.pointerId !== activePointerId)) return;
    ev.preventDefault();
    ev.stopPropagation();
    clearDropMarkers();
    if (!containerEl) return;
    const siblings = Array.from(containerEl.querySelectorAll('li.check-item[data-todo-section="' + sectionKey + '"]'));
    let best = null;
    let bestAfter = false;
    let bestDist = Infinity;
    for (const sib of siblings) {
      if (sib === li) continue;
      const rect = sib.getBoundingClientRect();
      const mid = rect.top + rect.height / 2;
      const dist = Math.abs(ev.clientY - mid);
      if (dist < bestDist) {
        bestDist = dist;
        best = sib;
        bestAfter = ev.clientY > mid;
      }
    }
    if (best) {
      best.classList.add(bestAfter ? "is-drop-after" : "is-drop-before");
      lastTargetLi = best;
      lastInsertAfter = bestAfter;
    }
  });

  const finishDrag = (ev) => {
    if (!dragging) return;
    if (ev) {
      ev.stopPropagation();
      if (handleBtn.releasePointerCapture && activePointerId !== null) {
        try { handleBtn.releasePointerCapture(activePointerId); } catch (e) {}
      }
    }
    dragging = false;
    activePointerId = null;
    li.classList.remove("is-dragging");
    clearDropMarkers();
    if (lastTargetLi && lastTargetLi.dataset.todoId) {
      reorderTodoItemRelative(item.id, lastTargetLi.dataset.todoId, lastInsertAfter);
    }
    lastTargetLi = null;
  };

  handleBtn.addEventListener("pointerup", finishDrag);
  handleBtn.addEventListener("pointercancel", (ev) => {
    lastTargetLi = null;
    finishDrag(ev);
  });
}

function buildTodoTaskLi(item, onCountRefresh, reorderCtx) {
  const li = document.createElement("li");
  li.className = "check-item" + (item.checked ? " checked" : "") + (item.skipped ? " skipped" : "");
  li.dataset.todoId = String(item.id || "");
  if (reorderCtx && reorderCtx.sectionKey) {
    li.dataset.todoSection = String(reorderCtx.sectionKey);
  }

  if (editingTodoId === item.id) {
    const editRow = document.createElement("div");
    editRow.className = "inline-edit-row";
    const inp = document.createElement("input");
    inp.type = "text"; inp.className = "inline-edit-input"; inp.value = item.text; inp.maxLength = 150;
    const sel = document.createElement("select");
    sel.className = "inline-edit-select";
    TODO_CATEGORIES.forEach((c) => {
      const o = document.createElement("option");
      o.value = c.key; o.textContent = c.label;
      if (c.key === item.cat) o.selected = true;
      sel.appendChild(o);
    });
    const saveBtn = document.createElement("button");
    saveBtn.type = "button"; saveBtn.className = "inline-save-btn"; saveBtn.textContent = "Save";
    saveBtn.addEventListener("click", () => {
      if (inp.value.trim()) {
        item.text = inp.value.trim();
        item.cat = sel.value;
        if (item.cat !== "pending") item.rolledFrom = "";
        saveTodoState();
      }
      editingTodoId = null;
      renderTodoList();
    });
    const cancelBtn = document.createElement("button");
    cancelBtn.type = "button"; cancelBtn.className = "inline-cancel-btn"; cancelBtn.textContent = "Cancel";
    cancelBtn.addEventListener("click", () => { editingTodoId = null; renderTodoList(); });
    editRow.append(inp, sel, saveBtn, cancelBtn);
    li.appendChild(editRow);
    return li;
  }

  const box = document.createElement("span");
  box.className = "check-box";
  box.innerHTML = '<svg class="check-svg" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>';

  const emojiWrap = document.createElement("span");
  emojiWrap.className = "item-emoji";
  const emojiGlyph = document.createElement("span");
  emojiGlyph.className = "item-emoji-glyph";
  emojiGlyph.textContent = item.emoji || "✨";
  emojiWrap.appendChild(emojiGlyph);

  const mainWrap = document.createElement("span");
  mainWrap.className = "item-main";
  const textSpan = document.createElement("span");
  textSpan.className = "item-text";
  if (item.isShoppingTrip && item.tripStore) {
    const stMeta = (typeof getShopStoreMeta === "function") ? getShopStoreMeta(item.tripStore) : { icon: "🛒", logo: "", color: "#93c5fd", bg: "rgba(59,130,246,0.18)" };
    li.classList.add("is-shopping-trip");
    if (typeof applyStoreThemeVars === "function") applyStoreThemeVars(li, stMeta);
    if (stMeta.logo) {
      emojiWrap.innerHTML = "";
      emojiWrap.appendChild(buildStoreLogoNode(stMeta, "is-md", item.tripStore));
    }
    const stBadge = document.createElement("span");
    stBadge.className = "todo-trip-store-badge";
    stBadge.style.borderColor = stMeta.color;
    stBadge.style.background = stMeta.bg;
    stBadge.style.color = stMeta.text || "#fff6dc";
    stBadge.appendChild(buildStoreLogoNode(stMeta, "is-sm", item.tripStore));
    const stLbl = document.createElement("span");
    stLbl.textContent = item.tripStore;
    stBadge.appendChild(stLbl);
    textSpan.appendChild(stBadge);
    const tripItemsNow = (typeof getStoreOpenProcItems === "function") ? getStoreOpenProcItems(item.tripStore) : [];
    const tripSumNow = tripItemsNow.reduce((s, p) => s + (Number(p.amount) || 0), 0);
    if (tripSumNow > 0) {
      const totPill = document.createElement("span");
      totPill.className = "todo-trip-total-pill";
      totPill.textContent = (typeof fmtShopTripDollars === "function") ? fmtShopTripDollars(tripSumNow) : ("$" + tripSumNow.toFixed(2));
      textSpan.appendChild(totPill);
    }
  } else {
    textSpan.textContent = item.text;
  }
  mainWrap.appendChild(textSpan);
  if (item.isRolledBill || (item.billAmount && item.billAmount > 0)) {
    const amtPill = document.createElement("span");
    amtPill.className = "todo-bill-amt-pill";
    amtPill.textContent = "$" + (Number(item.billAmount) || 0).toFixed(2);
    mainWrap.appendChild(amtPill);
  }
  const fromLbl = item.fromPaycheck || item.rolledFrom;
  if (item.cat === "pending" && fromLbl) {
    const rPill = document.createElement("span");
    rPill.className = "todo-rollover-pill";
    rPill.textContent = "from " + fromLbl;
    mainWrap.appendChild(rPill);
  }
  const _inTwoWkRhythm = Boolean(item.dueDate && !item.rhythmHidden && !item.skipped && typeof getTodayISO === "function" && typeof getTwoWeekMaxISO === "function" && item.dueDate >= getTodayISO() && item.dueDate <= getTwoWeekMaxISO());
  if ((item.rhythmBlock && RHYTHM_BLOCK_LABELS[item.rhythmBlock]) || _inTwoWkRhythm) {
    const rhPill = document.createElement("span");
    rhPill.className = "todo-rhythm-badge";
    rhPill.textContent = "In Rhythm";
    mainWrap.appendChild(rhPill);
  }

  const actions = document.createElement("span");
  actions.className = "todo-item-actions";

  // Quick Day-of-Week / Pending reassign dropdown
  const daySel = document.createElement("select");
  daySel.className = "todo-day-select";
  daySel.title = "Move task to another day or Pending";
  daySel.setAttribute("aria-label", "Assign day for " + item.text);
  const quickTargets = [
    { key: "soon", label: "Soon" },
    { key: "pending", label: "Pending" },
    { key: "sunday", label: "Sun" },
    { key: "monday", label: "Mon" },
    { key: "tuesday", label: "Tue" },
    { key: "wednesday", label: "Wed" },
    { key: "thursday", label: "Thu" },
    { key: "friday", label: "Fri" },
    { key: "saturday", label: "Sat" }
  ];
  if (!quickTargets.some((q) => q.key === item.cat)) {
    const curCat = TODO_CATEGORIES.find((c) => c.key === item.cat);
    quickTargets.push({ key: item.cat, label: curCat ? curCat.label : item.cat });
  }
  const _dsTodayIso = getTodayISO();
  const _dsMaxIso = (typeof getFourMonthHorizonISO === "function") ? getFourMonthHorizonISO() : getWeekDaysMeta(1)[6].iso;
  quickTargets.forEach((opt) => {
    const isWd = TODO_DAY_KEYS.includes(opt.key);
    const optIso = isWd ? getISOForWeekdayInOffset(opt.key, todoWeekOffset) : "";
    const outOfWin = isWd && (optIso < _dsTodayIso || optIso > _dsMaxIso);
    if (outOfWin && opt.key !== item.cat) return;
    const o = document.createElement("option");
    o.value = opt.key;
    o.textContent = opt.label;
    if (outOfWin) o.disabled = true;
    if (opt.key === item.cat) o.selected = true;
    daySel.appendChild(o);
  });
  daySel.addEventListener("click", (ev) => ev.stopPropagation());
  daySel.addEventListener("change", (ev) => {
    ev.stopPropagation();
    if (TODO_DAY_KEYS.includes(daySel.value)) {
      assignTodoToDay(item.id, getISOForWeekdayInOffset(daySel.value, todoWeekOffset));
      return;
    }
    item.cat = daySel.value;
    item.dueDate = "";
    item.assignedDay = "";
    item.assignedDateLabel = "";
    if (item.cat !== "pending") item.rolledFrom = "";
    saveTodoState();
    syncDailyRhythmMirrorViews();
    renderTodoList();
  });

  const moveBtn = document.createElement("button");
  moveBtn.type = "button";
  const isLinkedRhythm = Boolean(item.rhythmBlock || item.assignedDay === TODAY_WEEKDAY_KEY);
  const effBlock = item.rhythmBlock || (item.assignedDay === TODAY_WEEKDAY_KEY ? "morning" : "");
  moveBtn.className = "todo-rhythm-select" + (isLinkedRhythm ? " is-linked" : "");
  moveBtn.textContent = isLinkedRhythm ? ("✓ " + (RHYTHM_BLOCK_LABELS[effBlock] || "Morning")) : "☀️ Rhythm";
  moveBtn.title = isLinkedRhythm ? "Remove from Daily Rhythm (stays on To-Do)" : "Send straight to Daily Rhythm (Morning)";
  moveBtn.setAttribute("aria-label", moveBtn.title);
  moveBtn.addEventListener("click", (ev) => {
    ev.stopPropagation();
    linkTodoToRhythmBlock(item.id, isLinkedRhythm ? "" : "morning");
  });

  const editBtn = document.createElement("button");
  editBtn.type = "button"; editBtn.className = "icon-mini-btn"; editBtn.textContent = "✎";
  editBtn.title = (item.isShoppingTrip && item.tripStore) ? "Edit Shopping Trip (store, items, prices, date & paycheck)" : "Edit task";
  editBtn.addEventListener("click", (ev) => {
    ev.stopPropagation();
    if (item.isShoppingTrip && item.tripStore && typeof openShopTripOverlay === "function") {
      openShopTripOverlay(item.tripStore, { openEditBar: true, tripTodoId: item.id });
      return;
    }
    editingTodoId = item.id;
    renderTodoList();
  });

  const delBtn = document.createElement("button");
  delBtn.type = "button";
  delBtn.className = "icon-mini-btn danger";
  delBtn.textContent = "×";
  delBtn.title = "Delete task";
  delBtn.setAttribute("aria-label", "Delete " + (item.text || "task"));
  delBtn.dataset.todoDelId = String(item.id || "");
  delBtn.addEventListener("click", (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
    if (typeof ev.stopImmediatePropagation === "function") ev.stopImmediatePropagation();
    try {
      if (typeof pushToRecycleBin === "function") {
        const _rbLoc = item.dueDate ? ("To-Do • " + item.dueDate) : ("To-Do • " + (item.cat === "soon" ? "Soon" : (item.cat === "pending" ? "Pending" : (item.cat || "List"))));
        pushToRecycleBin({
          kind: "todo",
          title: item.text || "To-Do Task",
          originLabel: _rbLoc,
          payload: item,
          meta: {}
        });
      }
    } catch (e) {}
    const wasMirrored = Boolean(item.rhythmBlock);
    const delQuestId = item.questItemId || "";
    const targetId = String(item.id || "");
    todoState.items = todoState.items.filter((x) => x && String(x.id || "") !== targetId);
    if (delQuestId && typeof unlinkQuestTodoById === "function") {
      try { unlinkQuestTodoById(item.id, delQuestId); } catch (e) {}
    }
    saveTodoState();
    renderTodoList();
    if (typeof onCountRefresh === "function") {
      try { onCountRefresh(); } catch (e) {}
    }
    if (wasMirrored) syncDailyRhythmMirrorViews();
    if (typeof syncBudgetRolledOverBadge === "function") syncBudgetRolledOverBadge();
    if (typeof syncQuickJumpBadges === "function") syncQuickJumpBadges();
  });

  const addDaySel = document.createElement("select");
  addDaySel.className = "todo-add-day-select" + (item.assignedDay ? " is-assigned" : "");
  addDaySel.title = "Assign to a day without hiding from current list (mirrors to Daily Rhythm if Today)";
  addDaySel.setAttribute("aria-label", "Add " + item.text + " to day");
  const phOpt = document.createElement("option");
  phOpt.value = "";
  phOpt.textContent = item.assignedDay ? "× Unassign" : "Add to Day ▾";
  if (!item.assignedDay) phOpt.selected = true;
  addDaySel.appendChild(phOpt);
  const _tIso = getTodayISO();
  const _mIso = getWeekDaysMeta(1)[6].iso;
  [
    { lbl: "This Week (" + getWeekRangeLabel(0) + ")", days: getWeekDaysMeta(0) },
    { lbl: "Next Week (" + getWeekRangeLabel(1) + ")", days: getWeekDaysMeta(1) }
  ].forEach((grp) => {
    const validDays = grp.days.filter((ch) => ch.iso >= _tIso && ch.iso <= _mIso);
    if (!validDays.length) return;
    const og = document.createElement("optgroup");
    og.label = grp.lbl;
    validDays.forEach((ch) => {
      const o = document.createElement("option");
      o.value = ch.iso;
      o.textContent = ch.optionLabel;
      if (item.dueDate === ch.iso) o.selected = true;
      og.appendChild(o);
    });
    addDaySel.appendChild(og);
  });
  addDaySel.addEventListener("click", (ev) => ev.stopPropagation());
  const farOpt = document.createElement("option");
  farOpt.value = "__far_date__";
  farOpt.textContent = "📅 Far Date (4-Mo)…";
  addDaySel.appendChild(farOpt);
  if (item.dueDate && item.dueDate > _mIso) {
    const curFar = document.createElement("option");
    curFar.value = item.dueDate;
    curFar.textContent = item.assignedDateLabel || item.dueDate;
    curFar.selected = true;
    addDaySel.insertBefore(curFar, farOpt);
  }
  addDaySel.addEventListener("change", (ev) => {
    ev.stopPropagation();
    if (addDaySel.value === "__far_date__") {
      const picked = prompt("Schedule date (YYYY-MM-DD, up to " + getFourMonthHorizonISO() + "):", item.dueDate || _mIso);
      if (picked && /^\d{4}-\d{2}-\d{2}$/.test(picked.trim())) {
        assignTodoToDay(item.id, picked.trim());
      } else {
        renderTodoList();
      }
      return;
    }
    assignTodoToDay(item.id, addDaySel.value);
  });

  const isShopItem = ["car_body", "car_maint", "giving", "care_bag"].includes(item.cat) || /\b(buy|order|shop|part|gift|get |pick up|vinyl|bulb|filter|oil|tire|wire|paint)\b/i.test(item.text || "");
  if (item.isRolledBill && !item.checked) {
    const nextCheckBtn = document.createElement("button");
    nextCheckBtn.type = "button";
    nextCheckBtn.className = "move-next-check-btn";
    nextCheckBtn.textContent = "→ Next Check";
    nextCheckBtn.title = "Reassign this unpaid bill to the next upcoming paycheck";
    nextCheckBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      if (typeof reassignRolledBillToNextPaycheck === "function") {
        reassignRolledBillToNextPaycheck(item.id);
      }
    });
    const tdNoteBtn1 = (typeof createItemNoteButton === "function") ? createItemNoteButton("todo:" + item.id, item.text || "To-Do Task") : null;
    if (tdNoteBtn1) actions.append(nextCheckBtn, addDaySel, tdNoteBtn1, editBtn, delBtn);
    else actions.append(nextCheckBtn, addDaySel, editBtn, delBtn);
  } else if (!item.isShoppingTrip) {
    const _tdQuestRef = (typeof resolveHobbyRefForItem === "function") ? resolveHobbyRefForItem(item) : null;
    let questCtrl;
    if (_tdQuestRef && typeof createSideQuestJumpPill === "function") {
      questCtrl = createSideQuestJumpPill(_tdQuestRef, false);
    } else {
      questCtrl = document.createElement("button");
      questCtrl.type = "button";
      questCtrl.className = "move-quest-btn";
      questCtrl.textContent = "→ Quest";
      questCtrl.title = "Send / promote task to Side Quests";
      questCtrl.addEventListener("click", (ev) => {
        ev.stopPropagation();
        if (typeof openTodoToQuestModal === "function") openTodoToQuestModal(item);
      });
    }
    const tdNoteBtn2 = (typeof createItemNoteButton === "function") ? createItemNoteButton("todo:" + item.id, item.text || "To-Do Task") : null;
    if (tdNoteBtn2) actions.append(addDaySel, questCtrl, tdNoteBtn2, editBtn, delBtn);
    else actions.append(addDaySel, questCtrl, editBtn, delBtn);
  } else {
    const tdNoteBtn3 = (typeof createItemNoteButton === "function") ? createItemNoteButton("todo:" + item.id, item.text || "To-Do Task") : null;
    if (tdNoteBtn3) actions.append(addDaySel, tdNoteBtn3, editBtn, delBtn);
    else actions.append(addDaySel, editBtn, delBtn);
  }
  if (reorderCtx && Array.isArray(reorderCtx.sectionIds) && reorderCtx.sectionIds.length > 1) {
    const dragBtn = document.createElement("button");
    dragBtn.type = "button";
    dragBtn.className = "todo-drag-handle";
    dragBtn.textContent = "⋮⋮";
    dragBtn.title = "Drag to reorder";
    dragBtn.setAttribute("aria-label", "Drag to reorder " + (item.text || "task"));
    bindTodoDragHandle(dragBtn, li, item, reorderCtx.sectionKey, reorderCtx.containerEl);

    const arrowWrap = document.createElement("span");
    arrowWrap.className = "todo-reorder-arrows";
    const upBtn = document.createElement("button");
    upBtn.type = "button";
    upBtn.className = "todo-move-btn";
    upBtn.textContent = "↑";
    upBtn.title = "Move up";
    upBtn.setAttribute("aria-label", "Move " + (item.text || "task") + " up");
    upBtn.disabled = reorderCtx.index <= 0;
    upBtn.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      moveTodoItemByDelta(item.id, -1, reorderCtx.sectionIds);
    });

    const downBtn = document.createElement("button");
    downBtn.type = "button";
    downBtn.className = "todo-move-btn";
    downBtn.textContent = "↓";
    downBtn.title = "Move down";
    downBtn.setAttribute("aria-label", "Move " + (item.text || "task") + " down");
    downBtn.disabled = reorderCtx.index >= reorderCtx.sectionIds.length - 1;
    downBtn.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      moveTodoItemByDelta(item.id, 1, reorderCtx.sectionIds);
    });

    arrowWrap.append(upBtn, downBtn);
    actions.insertBefore(arrowWrap, editBtn);
    li.append(dragBtn, box, emojiWrap, mainWrap, actions);
  } else {
    li.append(box, emojiWrap, mainWrap, actions);
  }

  if (typeof bindLongPressSkip === "function") {
    bindLongPressSkip(li, () => {
      item.skipped = true;
      item.checked = false;
      saveTodoState();
      li.classList.remove("checked");
      li.classList.add("skipped");
      triggerSkipXBurst(li);
      refreshHubStats();
      renderTodoWeekBar();
    });
  }
  const toggleTodoRowChecked = () => {
    if (item.skipped) {
      item.skipped = false;
      item.checked = false;
      saveTodoState();
      li.classList.remove("skipped", "checked");
      refreshHubStats();
      renderTodoWeekBar();
      return;
    }
    item.checked = !item.checked;
    item.skipped = false;
    saveTodoState();
    li.classList.toggle("checked", item.checked);
    if (item.checked) triggerGlobalEmojiCheckAnim(li, item.emoji);
    if (item.questItemId && typeof mirrorTodoCheckToHobbies === "function") {
      mirrorTodoCheckToHobbies(item);
    }
    if (typeof onCountRefresh === "function") onCountRefresh();
    if (typeof updateTodoPetSubCountForLi === "function") updateTodoPetSubCountForLi(li);
    if (item.rhythmBlock) syncDailyRhythmMirrorViews();
    if (typeof syncBudgetRolledOverBadge === "function") syncBudgetRolledOverBadge();
  };
  if (item.isShoppingTrip && item.tripStore) {
    box.addEventListener("click", (ev) => {
      ev.stopPropagation();
      toggleTodoRowChecked();
    });
  }
  li.addEventListener("click", (ev) => {
    if (li.dataset.skipJustTriggered === "1") return;
    if (ev.target && ev.target.closest && ev.target.closest("button, select, input, a, .todo-item-actions")) return;
    if (item.isShoppingTrip && item.tripStore) {
      ev.preventDefault();
      ev.stopPropagation();
      openShopTripOverlay(item.tripStore);
      return;
    }
    toggleTodoRowChecked();
  });
  return li;
}

// === v4.6.23: Expandable Completed Drawer State (per sectionKey, collapsed by default) ===
const todoCompletedOpenSections = new Set();
function appendTodoCompletedDrawer(containerEl, completedItems, sectionKey, isTodaySec) {
  if (!containerEl || !Array.isArray(completedItems) || !completedItems.length) return;
  const isOpen = todoCompletedOpenSections.has(sectionKey);
  const toggleLi = document.createElement("li");
  toggleLi.className = "todo-completed-toggle-li" + (isOpen ? " is-open" : "") + (isTodaySec ? " is-today-row" : "");
  toggleLi.dataset.completedKey = sectionKey;
  const toggleBtn = document.createElement("button");
  toggleBtn.type = "button";
  toggleBtn.className = "todo-completed-toggle" + (isOpen ? " is-open" : "");
  toggleBtn.setAttribute("aria-expanded", String(isOpen));
  toggleBtn.innerHTML =
    '<span class="todo-completed-chev" aria-hidden="true">▸</span>' +
    '<span class="todo-completed-label">Completed (' + completedItems.length + ')</span>';
  toggleLi.appendChild(toggleBtn);
  containerEl.appendChild(toggleLi);

  const drawerRows = [];
  const compIds = completedItems.map((it) => String(it.id));
  completedItems.forEach((item, idx) => {
    const rowLi = buildTodoTaskLi(item, () => renderTodoList(), {
      sectionKey: sectionKey + "_done",
      sectionIds: compIds,
      index: idx,
      containerEl: containerEl
    });
    rowLi.classList.add("is-completed-drawer-item");
    if (isTodaySec) rowLi.classList.add("is-today-row");
    if (!isOpen) rowLi.classList.add("hidden");
    rowLi.dataset.completedParentKey = sectionKey;
    containerEl.appendChild(rowLi);
    drawerRows.push(rowLi);
    if (item.isShoppingTrip && item.tripStore) {
      const beforeLen = containerEl.children.length;
      appendTodoTripSubItems(containerEl, item, isTodaySec);
      for (let k = beforeLen; k < containerEl.children.length; k++) {
        const subLi = containerEl.children[k];
        subLi.classList.add("is-completed-drawer-item");
        if (!isOpen) subLi.classList.add("hidden");
        subLi.dataset.completedParentKey = sectionKey;
        drawerRows.push(subLi);
      }
    }
  });

  toggleBtn.addEventListener("click", (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
    const nowOpen = !todoCompletedOpenSections.has(sectionKey);
    if (nowOpen) todoCompletedOpenSections.add(sectionKey);
    else todoCompletedOpenSections.delete(sectionKey);
    toggleLi.classList.toggle("is-open", nowOpen);
    toggleBtn.classList.toggle("is-open", nowOpen);
    toggleBtn.setAttribute("aria-expanded", String(nowOpen));
    drawerRows.forEach((r) => r.classList.toggle("hidden", !nowOpen));
  });
}

function renderTodoList() {
  if (typeof window.renderStoreRunsBars === "function") window.renderStoreRunsBars();
  if (typeof window.renderTodoStoreSummaryCards === "function") window.renderTodoStoreSummaryCards();
  runTodoPastDayRollover();
  renderTodoWeekBar();
  if (typeof syncQuickJumpBadges === "function") syncQuickJumpBadges();

  const pendingListEl = document.getElementById("todoPendingList");
  const soonMetaEl = document.getElementById("todoSoonMeta");
  const pendingMetaEl = document.getElementById("todoPendingMeta");
  const tabSoonBtn = document.getElementById("todoTrayTabSoon");
  const tabPendBtn = document.getElementById("todoTrayTabPending");
  const ov = todoState.scheduleOverride || "auto";

  if (tabSoonBtn && tabPendBtn) {
    tabSoonBtn.classList.toggle("is-active", activeTodoTrayTab === "soon");
    tabSoonBtn.setAttribute("aria-selected", String(activeTodoTrayTab === "soon"));
    tabPendBtn.classList.toggle("is-active", activeTodoTrayTab === "pending");
    tabPendBtn.setAttribute("aria-selected", String(activeTodoTrayTab === "pending"));
  }

  // 1. Always render the CONSTANT TOP TRAY: SOON (near) | PENDING (far + rolled-over)
  // Procurement items ONLY appear here when explicitly sent to To-Do (showInTodo === true)
  if (pendingListEl) {
    pendingListEl.innerHTML = "";
    const soonProcItems = (typeof procurementState !== "undefined" && procurementState && Array.isArray(procurementState.items))
      ? procurementState.items.filter((i) => i.showInTodo === true && (i.tier === "right_now" || i.tier === "soon")).slice().sort((a, b) => (a.tier === b.tier ? 0 : (a.tier === "right_now" ? -1 : 1)))
      : [];
    const pendProcItems = (typeof procurementState !== "undefined" && procurementState && Array.isArray(procurementState.items))
      ? procurementState.items.filter((i) => i.showInTodo === true && i.tier === "pending")
      : [];
    const _zFilt = (typeof activeTodoZoneFilter === "string" ? activeTodoZoneFilter : "all");
    const _matchZone = (it) => (_zFilt === "all" || (typeof getEffectiveTodoZone === "function" ? getEffectiveTodoZone(it) === _zFilt : true));
    const soonTodos = todoState.items.filter((i) => i.cat === "soon" && _matchZone(i));
    const pendingTodos = todoState.items.filter((i) => i.cat === "pending");

    if (soonMetaEl) {
      const openSoonCount = soonProcItems.filter((p) => p.status === "open").length + soonTodos.filter((t) => !t.checked && !t.skipped).length;
      const soonProcSum = soonProcItems.filter((p) => p.status === "open").reduce((s, p) => s + (Number(p.amount) || 0), 0);
      soonMetaEl.textContent = String(openSoonCount) + (soonProcSum > 0 ? (" • " + fmtMoney(soonProcSum)) : "");
    }
    if (pendingMetaEl) {
      const openPendCount = pendProcItems.filter((p) => p.status === "open").length + pendingTodos.filter((t) => !t.checked && !t.skipped).length;
      pendingMetaEl.textContent = String(openPendCount);
    }

    const activeProc = activeTodoTrayTab === "soon" ? soonProcItems : pendProcItems;
    const activeTodos = activeTodoTrayTab === "soon" ? soonTodos : pendingTodos;

    if (activeProc.length && typeof renderProcurementSectionInTodo === "function") {
      renderProcurementSectionInTodo(pendingListEl, activeProc, { hideHeader: true });
    }
    const traySectionKey = "tray_" + activeTodoTrayTab;
    const trayOpenTodos = activeTodos.filter((it) => !it.checked);
    const trayDoneTodos = activeTodos.filter((it) => Boolean(it.checked));
    const traySectionIds = trayOpenTodos.map((it) => String(it.id));
    trayOpenTodos.forEach((item, idx) => {
      pendingListEl.appendChild(buildTodoTaskLi(item, () => renderTodoList(), {
        sectionKey: traySectionKey,
        sectionIds: traySectionIds,
        index: idx,
        containerEl: pendingListEl
      }));
      if (item.isShoppingTrip && item.tripStore) {
        appendTodoTripSubItems(pendingListEl, item, false);
      }
    });
    appendTodoCompletedDrawer(pendingListEl, trayDoneTodos, traySectionKey, false);
    if (!activeProc.length && !activeTodos.length) {
      const emp = document.createElement("li");
      emp.className = "todo-pending-empty";
      emp.textContent = activeTodoTrayTab === "soon"
        ? "Nothing in Soon right now — move any near-term task or buy item here."
        : "Nothing in Pending — unchecked past-day tasks roll over here automatically.";
      pendingListEl.appendChild(emp);
    }
  }

  // 2. Render the Selected Day Page (or filtered Board view) below the top tray (excluding soon & pending to prevent duplicates)
  todoListEl.innerHTML = "";
  let categoriesToShow = [];
  const _zFiltMain = (typeof activeTodoZoneFilter === "string" ? activeTodoZoneFilter : "all");
  const _matchZoneMain = (it) => (_zFiltMain === "all" || (typeof getEffectiveTodoZone === "function" ? getEffectiveTodoZone(it) === _zFiltMain : true));
  let visibleItems = todoState.items.filter((i) => i.cat !== "pending" && i.cat !== "soon" && _matchZoneMain(i));

  if (ov === "open") {
    visibleItems = visibleItems.filter((i) => !i.checked && !i.skipped);
    categoriesToShow = TODO_CATEGORIES.filter((c) => c.key !== "pending" && c.key !== "soon");
  } else if (ov === "all_board" || ov === "auto") {
    categoriesToShow = TODO_CATEGORIES.filter((c) => c.key !== "pending" && c.key !== "soon");
  } else {
    visibleItems = todoState.items.filter((i) => i.cat === ov);
    categoriesToShow = TODO_CATEGORIES.filter((c) => c.key === ov);
  }

  const weekDaysMeta = getWeekDaysMeta(todoWeekOffset);
  const weekMetaByKey = {};
  weekDaysMeta.forEach((d) => { weekMetaByKey[d.key] = d; });
  if (categoriesToShow.length > 1) {
    const _listTodayIso = getTodayISO();
    const _listMaxIso = getWeekDaysMeta(1)[6].iso;
    const pinKey = TODO_DAY_KEYS.includes(activeTodoDay) ? activeTodoDay : TODAY_WEEKDAY_KEY;
    const pinIdx = (todoWeekOffset === 0 || todoWeekUserPickedDay) ? Math.max(0, TODO_DAY_KEYS.indexOf(pinKey)) : 0;
    const forwardKeys = TODO_DAY_KEYS.slice(pinIdx);
    categoriesToShow = forwardKeys
      .map((k) => TODO_CATEGORIES.find((c) => c.key === k))
      .filter((c) => {
        if (!c) return false;
        const dm = weekMetaByKey[c.key];
        return !dm || (dm.iso >= _listTodayIso && dm.iso <= _listMaxIso);
      });
  }
  categoriesToShow.forEach((g) => {
    const isWd = TODO_DAY_KEYS.includes(g.key);
    const dMeta = isWd ? weekMetaByKey[g.key] : null;
    const groupItems = isWd && dMeta
      ? visibleItems.filter((i) => i.dueDate === dMeta.iso)
      : visibleItems.filter((i) => i.cat === g.key);
    if (!groupItems.length && !isWd && ov !== g.key) return;
    const gh = document.createElement("li");
    const isTodaySec = Boolean(isWd && dMeta && dMeta.isToday);
    gh.className = "group-header" + (isWd && g.key === activeTodoDay ? " is-active-day" : "") + (isTodaySec ? " is-today-section" : "");
    gh.id = "todoDaySection_" + g.key;
    gh.dataset.groupKey = g.key;
    const doneCount = groupItems.filter((i) => i.checked).length;
    const dateSuffix = dMeta ? (" • " + dMeta.datePart) : "";
    gh.innerHTML = "<span>" + g.label + dateSuffix + '</span><span class="group-sub">' + doneCount + "/" + groupItems.length + "</span>";
    todoListEl.appendChild(gh);
    if (!groupItems.length) {
      const emp = document.createElement("li");
      emp.className = "empty-state todo-day-empty" + (isTodaySec ? " is-today-row" : "");
      emp.textContent = "No tasks scheduled";
      todoListEl.appendChild(emp);
      return;
    }
    const daySectionKey = "day_" + (dMeta ? dMeta.iso : g.key);
    const dayOpenItems = groupItems.filter((it) => !it.checked);
    const dayDoneItems = groupItems.filter((it) => Boolean(it.checked));
    const daySectionIds = dayOpenItems.map((it) => String(it.id));
    dayOpenItems.forEach((item, idx) => {
      const rowLi = buildTodoTaskLi(item, () => renderTodoList(), {
        sectionKey: daySectionKey,
        sectionIds: daySectionIds,
        index: idx,
        containerEl: todoListEl
      });
      if (isTodaySec) rowLi.classList.add("is-today-row");
      todoListEl.appendChild(rowLi);
      if (item.isShoppingTrip && item.tripStore) {
        appendTodoTripSubItems(todoListEl, item, isTodaySec);
      }
    });
    appendTodoCompletedDrawer(todoListEl, dayDoneItems, daySectionKey, isTodaySec);
  });

  // Sparse Upcoming Dates (> endOfNextWeekISO .. +4 months) — ONLY dates with scheduled tasks or Important Dates
  const _twoWkEnd = getTwoWeekMaxISO();
  const _fourMoEnd = getFourMonthHorizonISO();
  const sparseMap = new Map();
  todoState.items.forEach((it) => {
    if (!it || !it.dueDate) return;
    if (it.dueDate > _twoWkEnd && it.dueDate <= _fourMoEnd) {
      if (!sparseMap.has(it.dueDate)) sparseMap.set(it.dueDate, { tasks: [], imp: [] });
      sparseMap.get(it.dueDate).tasks.push(it);
    }
  });
  try {
    const rawImp = window.localStorage.getItem("day_rhythm_imp_dates_v1");
    const impArr = rawImp ? JSON.parse(rawImp) : [];
    if (Array.isArray(impArr)) {
      impArr.forEach((im) => {
        const iso = parseFlexibleDateToISO(im.date);
        if (iso && iso > _twoWkEnd && iso <= _fourMoEnd) {
          if (!sparseMap.has(iso)) sparseMap.set(iso, { tasks: [], imp: [] });
          sparseMap.get(iso).imp.push(im);
        }
      });
    }
  } catch (e) {}

  const sparseDates = Array.from(sparseMap.keys()).sort();
  if (sparseDates.length) {
    const spBanner = document.createElement("li");
    spBanner.className = "group-header todo-sparse-banner";
    spBanner.innerHTML = '<span>UPCOMING (BEYOND 2 WEEKS)</span><span class="group-sub">' + sparseDates.length + ' dated</span>';
    todoListEl.appendChild(spBanner);

    sparseDates.forEach((iso) => {
      const bucket = sparseMap.get(iso);
      const dt = parseISODate(iso);
      const dowName = dt ? ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][dt.getDay()] : "";
      const datePart = dt ? (_MW_MONTHS[dt.getMonth()] + " " + dt.getDate()) : iso;
      const gh = document.createElement("li");
      gh.className = "group-header todo-sparse-day-head";
      gh.id = "todoSparseSection_" + iso;
      gh.innerHTML = "<span>" + dowName.toUpperCase() + " • " + datePart + '</span><span class="group-sub">' + (bucket.tasks.length + bucket.imp.length) + " item" + ((bucket.tasks.length + bucket.imp.length) === 1 ? "" : "s") + "</span>";
      todoListEl.appendChild(gh);

      bucket.imp.forEach((im) => {
        const impLi = document.createElement("li");
        impLi.className = "todo-sparse-imp-row";
        impLi.innerHTML = '<span>' + (im.emoji || "⭐") + ' <strong>' + im.label + '</strong></span><span class="todo-sparse-imp-tag">Important Date</span>';
        todoListEl.appendChild(impLi);
      });
      const sparseKey = "sparse_" + iso;
      const sparseVisible = bucket.tasks.filter((it) => _matchZoneMain(it));
      const sparseOpen = sparseVisible.filter((it) => !it.checked);
      const sparseDone = sparseVisible.filter((it) => Boolean(it.checked));
      const sparseIds = sparseOpen.map((it) => String(it.id));
      sparseOpen.forEach((item, idx) => {
        const rowLi = buildTodoTaskLi(item, () => renderTodoList(), {
          sectionKey: sparseKey,
          sectionIds: sparseIds,
          index: idx,
          containerEl: todoListEl
        });
        todoListEl.appendChild(rowLi);
        if (item.isShoppingTrip && item.tripStore) {
          appendTodoTripSubItems(todoListEl, item, false);
        }
      });
      appendTodoCompletedDrawer(todoListEl, sparseDone, sparseKey, false);
    });
  }
}

function setTodoPendingTrayOpen(open) {
  todoPendingTrayOpen = Boolean(open);
  const tray = document.getElementById("todoPendingTray");
  const chev = document.getElementById("todoTrayChevron");
  if (tray) tray.classList.toggle("is-open", todoPendingTrayOpen);
  if (chev) {
    chev.setAttribute("aria-expanded", String(todoPendingTrayOpen));
    chev.textContent = todoPendingTrayOpen ? "▴" : "▾";
  }
}
(function bindTodoTrayTabs() {
  const tray = document.getElementById("todoPendingTray");
  const head = tray ? tray.querySelector(".todo-pending-head") : null;
  const soonBtn = document.getElementById("todoTrayTabSoon");
  const pendBtn = document.getElementById("todoTrayTabPending");
  const chevBtn = document.getElementById("todoTrayChevron");
  const onTabClick = (tabKey) => {
    if (todoPendingTrayOpen && activeTodoTrayTab === tabKey) {
      setTodoPendingTrayOpen(false);
      return;
    }
    activeTodoTrayTab = tabKey;
    todoState.activeTrayTab = tabKey;
    saveTodoState();
    renderTodoList();
    setTodoPendingTrayOpen(true);
  };
  if (soonBtn) soonBtn.addEventListener("click", () => onTabClick("soon"));
  if (pendBtn) pendBtn.addEventListener("click", () => onTabClick("pending"));
  if (chevBtn) chevBtn.addEventListener("click", (e) => { e.stopPropagation(); setTodoPendingTrayOpen(!todoPendingTrayOpen); });
  let sy = null;
  if (head) {
    head.addEventListener("touchstart", (e) => { sy = e.touches && e.touches[0] ? e.touches[0].clientY : null; }, { passive: true });
    head.addEventListener("touchend", (e) => {
      if (sy === null) return;
      const ey = e.changedTouches && e.changedTouches[0] ? e.changedTouches[0].clientY : sy;
      if (ey - sy > 24) setTodoPendingTrayOpen(true);
      else if (sy - ey > 24) setTodoPendingTrayOpen(false);
      sy = null;
    }, { passive: true });
  }
  document.addEventListener("click", (e) => {
    if (!e.target || !document.contains(e.target)) return;
    if (todoPendingTrayOpen && tray && !tray.contains(e.target)) setTodoPendingTrayOpen(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && todoPendingTrayOpen) setTodoPendingTrayOpen(false);
  });
})();

const todoIsProcCheck = document.getElementById("todoIsProcCheck");
const todoProcFields = document.getElementById("todoProcFields");
const todoProcAmt = document.getElementById("todoProcAmt");
const todoProcTier = document.getElementById("todoProcTier");
const todoProcCat = document.getElementById("todoProcCat");

if (todoIsProcCheck && todoProcFields) {
  todoIsProcCheck.addEventListener("change", () => {
    todoProcFields.classList.toggle("hidden", !todoIsProcCheck.checked);
  });
}

let todoAddDialogMode = "task"; // "task" | "store"
let todoStoreRunPlanned = false;

todoAddForm.addEventListener("submit", (ev) => {
  ev.preventDefault();
  const tripSelEl = document.getElementById("todoAddTripSel");
  const cStoreIn = document.getElementById("todoCustomStoreInput");
  const cStoreColor = document.getElementById("todoCustomStoreColor");
  let chosenStore = (todoAddDialogMode === "store" && tripSelEl) ? tripSelEl.value : "";
  if (todoAddDialogMode === "store" && chosenStore === "__custom__") {
    chosenStore = (cStoreIn && cStoreIn.value.trim()) ? addCustomStore(cStoreIn.value.trim(), cStoreColor ? cStoreColor.value : "") : "";
    if (cStoreIn) cStoreIn.value = "";
    if (chosenStore) {
      refreshAllStoreDropdowns();
      if (tripSelEl) tripSelEl.value = chosenStore;
      if (typeof window.renderStoreRunsBars === "function") window.renderStoreRunsBars();
    }
  }
  const text = todoAddInput.value.trim();
  if (todoAddDialogMode === "store" && !chosenStore) {
    if (tripSelEl) tripSelEl.focus();
    if (typeof showActionToast === "function") showActionToast("Pick a store or tap + New Store first", null, null);
    return;
  }
  if (!text && !chosenStore) {
    todoAddInput.focus();
    return;
  }
  if (todoIsProcCheck && todoIsProcCheck.checked && typeof addProcurementItem === "function") {
    const amt = Math.max(0, parseFloat(todoProcAmt ? todoProcAmt.value : "") || 0);
    const tier = (todoProcTier && todoProcTier.value) || "right_now";
    const cat = (todoProcCat && todoProcCat.value) || "personal";
    addProcurementItem({ title: text, amount: amt, tier, category: cat, showInTodo: true });
    todoAddInput.value = "";
    if (todoProcAmt) todoProcAmt.value = "";
    todoIsProcCheck.checked = false;
    if (todoProcFields) todoProcFields.classList.add("hidden");
    return;
  }
  const emoji = autoContextEmoji(text);
  const tIso = getTodayISO();
  const maxIso = getWeekDaysMeta(1)[6].iso;
  const tgt = selectedTodoTarget || tIso;
  let finalCat = "pending";
  let finalDue = "";
  let finalAssignedDay = "";
  let finalBadge = "";
  let finalRhythm = "";
  let toastLabel = "Pending";

  if (tgt === "soon" || tgt === "pending") {
    finalCat = tgt;
    toastLabel = tgt === "soon" ? "Soon" : "Pending";
  } else {
    const safeIso = (/^\d{4}-\d{2}-\d{2}$/.test(tgt) && tgt >= tIso && tgt <= maxIso) ? tgt : tIso;
    const dt = parseISODate(safeIso) || new Date();
    const dayKey = TODO_DAY_KEYS[dt.getDay()];
    const isToday = safeIso === tIso;
    const shortName = TODO_DAY_SHORT[dayKey].charAt(0) + TODO_DAY_SHORT[dayKey].slice(1).toLowerCase();
    const datePart = _MW_MONTHS[dt.getMonth()] + " " + dt.getDate();
    finalCat = dayKey;
    finalDue = safeIso;
    finalAssignedDay = dayKey;
    finalBadge = (isToday ? "Today" : shortName) + " • " + datePart;
    finalRhythm = isToday ? "morning" : "";
    toastLabel = finalBadge + (isToday ? " (+ Morning Rhythm)" : "");

    const todaySun = getSundayOfWeek(0);
    const tgtSun = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() - dt.getDay());
    const off = Math.max(0, Math.min(1, Math.round((tgtSun.getTime() - todaySun.getTime()) / (7 * 86400000))));
    todoWeekOffset = off;
    activeTodoDay = dayKey;
    selectedTodoCat = dayKey;
    todoWeekUserPickedDay = true;
  }

  if (chosenStore) {
    const dupTrip = todoState.items.find((i) =>
      i.isShoppingTrip && i.tripStore && i.tripStore.toLowerCase() === chosenStore.toLowerCase() &&
      !i.checked && i.cat === finalCat && (i.dueDate || "") === (finalDue || "")
    );
    if (!dupTrip) {
      todoState.items.push({
        id: "td_trip_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
        emoji: "🛒",
        text: chosenStore,
        cat: finalCat,
        dueDate: finalDue,
        assignedDay: finalAssignedDay,
        assignedDateLabel: finalBadge,
        rhythmBlock: finalRhythm,
        checked: false,
        isShoppingTrip: true,
        tripStore: chosenStore
      });
    }
    const hasItemText = Boolean(text && text.toLowerCase() !== chosenStore.toLowerCase());
    const tripAmtEl = document.getElementById("todoTripAddAmt");
    const tripItemAmt = (tripAmtEl && typeof parseShopTripAmt === "function") ? parseShopTripAmt(tripAmtEl.value) : Math.max(0, parseFloat(tripAmtEl ? tripAmtEl.value : "") || 0);
    const isPlannedRun = Boolean(todoStoreRunPlanned || tripItemAmt > 0);
    if (hasItemText && typeof window.addStoreListItem === "function") {
      const curPc = typeof getCurrentPaycheckForTrip === "function" ? getCurrentPaycheckForTrip(finalDue || chosenStore) : null;
      window.addStoreListItem(chosenStore, {
        title: text,
        amount: tripItemAmt,
        planned: isPlannedRun,
        paycheckId: curPc ? curPc.id : undefined,
        tripDate: finalDue || undefined
      });
    } else if (typeof window.openStoreListDrawer === "function" && !hasItemText) {
      if (typeof window.renderStoreRunsBars === "function") window.renderStoreRunsBars();
    }
    if (typeof window.__renderTodoDockTripPreview === "function") window.__renderTodoDockTripPreview(chosenStore);
    saveTodoState();
    if (typeof syncDailyRhythmMirrorViews === "function") syncDailyRhythmMirrorViews();
    todoAddInput.value = "";
    if (tripAmtEl) tripAmtEl.value = "";
    const detBar = document.getElementById("todoStoreDetectBar");
    if (detBar) detBar.classList.add("hidden");
    renderTodoList();
    try { todoAddInput.focus(); } catch (e) {}
    if (typeof showActionToast === "function") {
      showActionToast(
        hasItemText
          ? ('Added "' + text + '" to 🛒 ' + chosenStore + (isPlannedRun ? ' (Planned)' : ' (Uncounted)'))
          : ('Scheduled 🛒 ' + chosenStore + ' Trip → ' + toastLabel),
        null, null
      );
    }
    return;
  }

  const taskCatSel = document.getElementById("todoTaskCatSelect");
  const pickedTaskCat = taskCatSel ? taskCatSel.value : "";
  const zoneSelEl = document.getElementById("todoZoneSelect");
  const pickedZone = zoneSelEl ? zoneSelEl.value : "";
  todoState.items.push({
    id: "td_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
    emoji,
    text,
    cat: finalCat,
    taskCat: pickedTaskCat || undefined,
    zone: pickedZone || undefined,
    dueDate: finalDue,
    assignedDay: finalAssignedDay,
    assignedDateLabel: finalBadge,
    rhythmBlock: finalRhythm,
    checked: false
  });
  saveTodoState();
  if (typeof syncDailyRhythmMirrorViews === "function") syncDailyRhythmMirrorViews();
  todoAddInput.value = "";
  const detBar = document.getElementById("todoStoreDetectBar");
  if (detBar) detBar.classList.add("hidden");
  renderTodoList();
  try { todoAddInput.focus(); } catch (e) {}
  if (typeof showActionToast === "function") {
    showActionToast('Added "' + text + '" → ' + toastLabel, null, null);
  }
});

todoClearDoneBtn.addEventListener("click", () => {
  const before = todoState.items.length;
  todoState.items = todoState.items.filter((i) => !i.checked);
  if (todoState.items.length !== before) {
    saveTodoState();
    renderTodoList();
    showActionToast("Cleared completed To-Do items", null, null);
  }
});


// === SHOPPING TRIP <-> PROCUREMENT <-> CURRENT PAYCHECK SSOT ===
const CUSTOM_STORES_KEY = "day_rhythm_custom_stores_v1";
const CUSTOM_STORE_COLORS_KEY = "day_rhythm_custom_store_colors_v1";
const DEFAULT_STORES = ["Walmart", "H-E-B", "AutoZone", "O'Reilly Auto Parts", "Harbor Freight", "Home Depot", "Dollar Tree", "Circle K", "QuikTrip (QT)", "7-Eleven", "Shell", "PetSmart", "Petco", "Pet's Plus", "VCA Animal Hospital", "Alien Smoke and Vape", "Vape City", "Christian Assistance Ministry (CAM)", "Citi Trends", "Amazon / Online"];
let activeShopTripStore = "";
let shopTripSessionIds = new Set();
let shopTripDraftItems = [];
let shopTripRemovedIds = new Set();
let shopTripPriceEdits = new Map();
let shopTripOpenedAt = 0;

function fmtShopTripDollars(n) {
  const num = Number(n) || 0;
  if (num <= 0) return "";
  const rounded = Math.round(num * 100) / 100;
  return "$" + (Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2));
}
function parseShopTripAmt(raw) {
  const clean = String(raw || "").replace(/[^0-9.]/g, "");
  const val = parseFloat(clean);
  return (!isNaN(val) && val > 0) ? Math.round(val * 100) / 100 : 0;
}

function loadCustomStores() {
  try {
    const arr = JSON.parse(window.localStorage.getItem(CUSTOM_STORES_KEY) || "[]");
    return Array.isArray(arr) ? arr.map((s) => String(s || "").trim()).filter(Boolean) : [];
  } catch (e) { return []; }
}
(function migrateDefaultStoresV4612() {
  try {
    if (window.localStorage.getItem("day_rhythm_stores_mig_v4612")) return;
    const raw = window.localStorage.getItem(CUSTOM_STORES_KEY);
    if (raw) {
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) {
        const defLower = new Set(DEFAULT_STORES.map((s) => s.toLowerCase()));
        const cleaned = arr
          .map((s) => String(s || "").trim())
          .filter((s) => s && !defLower.has(s.toLowerCase()));
        window.localStorage.setItem(CUSTOM_STORES_KEY, JSON.stringify(cleaned));
      }
    }
    window.localStorage.setItem("day_rhythm_stores_mig_v4612", "1");
  } catch (e) {}
})();
(function migrateDefaultStoresV4617() {
  try {
    if (window.localStorage.getItem("day_rhythm_stores_mig_v4617")) return;
    const raw = window.localStorage.getItem(CUSTOM_STORES_KEY);
    if (raw) {
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) {
        const defLower = new Set(DEFAULT_STORES.map((s) => s.toLowerCase()));
        const cleaned = arr
          .map((s) => String(s || "").trim())
          .filter((s) => s && !defLower.has(s.toLowerCase()));
        window.localStorage.setItem(CUSTOM_STORES_KEY, JSON.stringify(cleaned));
      }
    }
    window.localStorage.setItem("day_rhythm_stores_mig_v4617", "1");
  } catch (e) {}
})();
function loadCustomStoreColors() {
  try {
    const obj = JSON.parse(window.localStorage.getItem(CUSTOM_STORE_COLORS_KEY) || "{}");
    return (obj && typeof obj === "object") ? obj : {};
  } catch (e) { return {}; }
}
function setCustomStoreColor(storeName, hexColor) {
  const k = String(storeName || "").trim().toLowerCase();
  const c = String(hexColor || "").trim();
  if (!k || !/^#[0-9a-f]{6}$/i.test(c)) return;
  const map = loadCustomStoreColors();
  map[k] = c;
  try { window.localStorage.setItem(CUSTOM_STORE_COLORS_KEY, JSON.stringify(map)); } catch (e) {}
}
function getAllStores() {
  const seen = new Set();
  const out = [];
  [...DEFAULT_STORES, ...loadCustomStores()].forEach((s) => {
    const k = s.toLowerCase();
    if (!seen.has(k)) { seen.add(k); out.push(s); }
  });
  return out;
}
function addCustomStore(rawName, accentHex) {
  const clean = String(rawName || "").trim().slice(0, 48);
  if (!clean) return "";
  const existing = getAllStores().find((s) => s.toLowerCase() === clean.toLowerCase());
  if (existing) {
    if (accentHex) setCustomStoreColor(existing, accentHex);
    return existing;
  }
  const cur = loadCustomStores();
  cur.push(clean);
  try { window.localStorage.setItem(CUSTOM_STORES_KEY, JSON.stringify(cur)); } catch (e) {}
  if (accentHex) setCustomStoreColor(clean, accentHex);
  return clean;
}
function promptCustomStore() {
  const raw = window.prompt("Enter custom store name:");
  return raw ? addCustomStore(raw) : "";
}
function populateStoreSelect(sel, selectedVal, placeholder) {
  if (!sel) return;
  sel.innerHTML = "";
  const o0 = document.createElement("option");
  o0.value = "";
  o0.textContent = placeholder || "🏪 Store…";
  sel.appendChild(o0);
  getAllStores().forEach((st) => {
    const o = document.createElement("option");
    o.value = st;
    o.textContent = st;
    if (selectedVal && selectedVal.toLowerCase() === st.toLowerCase()) o.selected = true;
    sel.appendChild(o);
  });
  const oc = document.createElement("option");
  oc.value = "__custom__";
  oc.textContent = "+ Custom Store…";
  sel.appendChild(oc);
}
function refreshAllStoreDropdowns() {
  const tripSel = document.getElementById("todoAddTripSel");
  if (tripSel) populateStoreSelect(tripSel, tripSel.value && tripSel.value !== "__custom__" ? tripSel.value : "", "🏪 Choose a store…");
  const procStoreSel = document.getElementById("procAddStore");
  if (procStoreSel) populateStoreSelect(procStoreSel, procStoreSel.value === "__custom__" ? "" : procStoreSel.value, "🏪 Store (optional)");
}
function detectStoreFromText(text) {
  const t = String(text || "").trim().toLowerCase();
  if (t.length < 2) return "";
  const aliases = [
    [/\b(h-?e-?b)\b/, "H-E-B"],
    [/\bamazon\b/, "Amazon / Online"],
    [/\bauto\s?zone\b/, "AutoZone"],
    [/\bo'?reilly\b/, "O'Reilly Auto Parts"],
    [/\b(qt|quik\s?trip|quick\s?trip)\b/, "QuikTrip (QT)"],
    [/\b(7-?11|7-?eleven|seven\s?eleven)\b/, "7-Eleven"],
    [/\bpet'?s\s?plus\b/, "Pet's Plus"],
    [/\bvca(\s+animal(\s+hospital)?)?\b/, "VCA Animal Hospital"],
    [/\b(cam|christian\s+assistance)\b/, "Christian Assistance Ministry (CAM)"]
  ];
  for (const [rx, name] of aliases) { if (rx.test(t)) return name; }
  for (const st of getAllStores()) {
    const base = st.toLowerCase().replace(/\s*\([^)]*\)|\s*\/\s*online$/g, "").trim();
    if (base.length >= 3 && t.includes(base)) return st;
  }
  return "";
}
function appendTodoTripSubItems(containerEl, tripItem, isTodaySec) {
  if (!containerEl || !tripItem || !tripItem.isShoppingTrip || !tripItem.tripStore) return;
  if (typeof procurementState === "undefined" || !procurementState || !Array.isArray(procurementState.items)) return;
  const storeKey = String(tripItem.tripStore).toLowerCase();
  const sessionSet = (typeof shopTripSessionIds !== "undefined" && shopTripSessionIds) ? shopTripSessionIds : new Set();
  const tripItems = procurementState.items.filter((p) =>
    p && p.store && p.store.toLowerCase() === storeKey && (p.status === "open" || sessionSet.has(p.id))
  );
  if (!tripItems.length) return;
  tripItems.forEach((pItem, idx) => {
    const subLi = document.createElement("li");
    const _subStMeta = (typeof getShopStoreMeta === "function") ? getShopStoreMeta(tripItem.tripStore) : null;
    if (_subStMeta && typeof applyStoreThemeVars === "function") applyStoreThemeVars(subLi, _subStMeta);
    subLi.className =
      "todo-trip-sub-item is-store-themed" +
      (idx === 0 ? " is-first-trip-sub" : "") +
      (idx === tripItems.length - 1 ? " is-last-trip-sub" : "") +
      (pItem.status === "done" ? " is-done" : "") +
      (isTodaySec ? " is-today-row" : "");
    const chk = document.createElement("button");
    chk.type = "button";
    chk.className = "todo-trip-sub-chk";
    chk.textContent = pItem.status === "done" ? "✓" : "";
    chk.setAttribute("aria-label", "Mark " + pItem.title + " bought");
    chk.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      if (typeof shopTripSessionIds !== "undefined" && shopTripSessionIds) shopTripSessionIds.add(pItem.id);
      if (typeof toggleProcurementDone === "function") toggleProcurementDone(pItem, subLi);
      if (typeof renderTodoList === "function") renderTodoList();
      if (typeof renderBudgetScreen === "function") renderBudgetScreen();
    });

    const mainBtn = document.createElement("button");
    mainBtn.type = "button";
    mainBtn.className = "todo-trip-sub-main";
    const safeTitle = String(pItem.title || "").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    mainBtn.innerHTML = '<span class="todo-trip-sub-ico">' + (pItem.emoji || "🛒") + '</span><span class="todo-trip-sub-txt">' + safeTitle + '</span>';
    mainBtn.title = "Open " + tripItem.tripStore + " Trip to edit";
    mainBtn.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      if (typeof openShopTripOverlay === "function") openShopTripOverlay(tripItem.tripStore);
    });

    subLi.append(chk, mainBtn);
    const _tripSubQuestRef = (typeof resolveHobbyRefForItem === "function") ? resolveHobbyRefForItem(pItem) : null;
    if (_tripSubQuestRef && typeof createSideQuestJumpPill === "function") {
      subLi.appendChild(createSideQuestJumpPill(_tripSubQuestRef, true));
    }
    const amtNum = Number(pItem.amount) || 0;
    if (amtNum > 0) {
      const amtSpan = document.createElement("span");
      amtSpan.className = "todo-trip-sub-amt";
      amtSpan.textContent = (typeof fmtShopTripDollars === "function") ? fmtShopTripDollars(amtNum) : ("$" + amtNum.toFixed(2));
      subLi.appendChild(amtSpan);
    }

    const rmBtn = document.createElement("button");
    rmBtn.type = "button";
    rmBtn.className = "todo-trip-sub-rm";
    rmBtn.textContent = "✕";
    rmBtn.title = "Remove " + pItem.title + " from trip";
    rmBtn.setAttribute("aria-label", "Remove " + pItem.title);
    rmBtn.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      if (typeof deleteProcurementItem === "function") {
        deleteProcurementItem(pItem.id);
      } else if (typeof procurementState !== "undefined" && procurementState && Array.isArray(procurementState.items)) {
        procurementState.items = procurementState.items.filter((x) => x.id !== pItem.id);
        if (typeof saveProcurementState === "function") saveProcurementState();
        if (typeof budgetState !== "undefined" && budgetState && Array.isArray(budgetState.expenses)) {
          budgetState.expenses = budgetState.expenses.filter((e) => e.procurementId !== pItem.id);
          if (typeof saveBudgetState === "function") saveBudgetState();
        }
      }
      if (typeof syncAllProcurementViews === "function") syncAllProcurementViews();
      if (typeof renderTodoList === "function") renderTodoList();
      if (typeof renderBudgetScreen === "function") renderBudgetScreen();
    });
    subLi.appendChild(rmBtn);
    containerEl.appendChild(subLi);
  });
}

function getStoreOpenProcItems(storeName) {
  if (typeof procurementState === "undefined" || !procurementState || !Array.isArray(procurementState.items)) return [];
  const k = String(storeName || "").trim().toLowerCase();
  if (!k) return [];
  return procurementState.items.filter((p) => p.store && p.store.toLowerCase() === k && p.status === "open");
}
function getPaycheckForDateISO(targetIso) {
  if (typeof budgetState === "undefined" || !budgetState || !Array.isArray(budgetState.paychecks)) return null;
  const pcs = budgetState.paychecks
    .filter((p) => p && p.id !== "pc_pending" && p.payDate)
    .slice()
    .sort((a, b) => String(a.payDate).localeCompare(String(b.payDate)));
  if (!pcs.length) return budgetState.paychecks.find((p) => p && p.id !== "pc_pending") || null;
  const iso = (targetIso && /^\d{4}-\d{2}-\d{2}$/.test(String(targetIso)))
    ? String(targetIso)
    : ((typeof getTodayISO === "function") ? getTodayISO() : new Date().toISOString().slice(0, 10));
  // Latest paycheck whose payDate <= targetIso (e.g. before Jan 1 -> Dec 18 check; on/after Jan 1 -> Jan 1 check)
  let match = null;
  for (const p of pcs) {
    if (String(p.payDate) <= iso) match = p;
  }
  return match || pcs[0];
}

function getCurrentPaycheckForTrip(storeNameOrIso) {
  let targetIso = "";
  const arg = String(storeNameOrIso || "").trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(arg)) {
    targetIso = arg;
  } else if (arg && typeof todoState !== "undefined" && todoState && Array.isArray(todoState.items)) {
    const tripTodo = todoState.items.find((i) =>
      i && i.isShoppingTrip && i.tripStore &&
      i.tripStore.toLowerCase() === arg.toLowerCase() && !i.checked
    );
    if (tripTodo && tripTodo.dueDate && /^\d{4}-\d{2}-\d{2}$/.test(tripTodo.dueDate)) {
      targetIso = tripTodo.dueDate;
    }
  }
  return getPaycheckForDateISO(targetIso);
}
function createShoppingTripTodo(storeName) {
  const st = String(storeName || "").trim();
  if (!st) return;
  const targetCat = selectedTodoCat || TODAY_WEEKDAY_KEY || "soon";
  const dup = todoState.items.find((i) => i.isShoppingTrip && i.tripStore && i.tripStore.toLowerCase() === st.toLowerCase() && !i.checked && i.cat === targetCat);
  if (!dup) {
    const tripDue = TODO_DAY_KEYS.includes(targetCat) ? getISOForWeekdayInOffset(targetCat, todoWeekOffset) : "";
    todoState.items.push({
      id: "td_trip_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      emoji: "🛒",
      text: st,
      cat: targetCat,
      dueDate: tripDue,
      checked: false,
      isShoppingTrip: true,
      tripStore: st
    });
    saveTodoState();
    renderTodoList();
  }
  if (typeof setTodoAddDockOpen === "function") setTodoAddDockOpen(false);
  openShopTripOverlay(st);
}
let activeShopTripTodoId = "";
let shopTripEditOpen = false;
let shopTripStoreMetaMap = {
  "walmart": {
    icon: "🛒", logo: "assets/logos/walmart.svg",
    color: "#3b9eff", accent: "#ffc220", bg: "rgba(0, 113, 206, 0.24)",
    cardBg: "linear-gradient(135deg, rgba(0, 74, 140, 0.34), rgba(14, 18, 32, 0.94))",
    text: "#dbeafe"
  },
  "h-e-b": {
    icon: "🥩", logo: "assets/logos/heb.svg",
    color: "#ef4444", accent: "#ffffff", bg: "rgba(227, 24, 55, 0.24)",
    cardBg: "linear-gradient(135deg, rgba(153, 18, 40, 0.36), rgba(18, 14, 24, 0.94))",
    text: "#fee2e2"
  },
  "autozone": {
    icon: "🔧", logo: "assets/logos/autozone.svg",
    color: "#f97316", accent: "#ef4444", bg: "rgba(249, 115, 22, 0.24)",
    cardBg: "linear-gradient(135deg, rgba(168, 66, 14, 0.34), rgba(20, 15, 22, 0.94))",
    text: "#ffedd5"
  },
  "o'reilly auto parts": {
    icon: "⚙️", logo: "assets/logos/oreilly.svg",
    color: "#22c55e", accent: "#facc15", bg: "rgba(0, 133, 63, 0.26)",
    cardBg: "linear-gradient(135deg, rgba(6, 98, 48, 0.36), rgba(13, 20, 22, 0.94))",
    text: "#dcfce7"
  },
  "harbor freight": {
    icon: "🛠️", logo: "assets/logos/harbor-freight.svg",
    color: "#ef4444", accent: "#3b82f6", bg: "rgba(220, 38, 38, 0.22)",
    cardBg: "linear-gradient(135deg, rgba(142, 24, 34, 0.32), rgba(18, 28, 56, 0.94))",
    text: "#fee2e2"
  },
  "home depot": {
    icon: "🏠", logo: "assets/logos/home-depot.svg",
    color: "#f96302", accent: "#fb923c", bg: "rgba(249, 99, 2, 0.24)",
    cardBg: "linear-gradient(135deg, rgba(172, 68, 8, 0.36), rgba(20, 16, 22, 0.94))",
    text: "#ffedd5"
  },
  "dollar tree": {
    icon: "💵", logo: "assets/logos/dollar-tree.svg",
    color: "#22c55e", accent: "#86efac", bg: "rgba(22, 163, 74, 0.24)",
    cardBg: "linear-gradient(135deg, rgba(18, 108, 52, 0.34), rgba(12, 20, 22, 0.94))",
    text: "#dcfce7"
  },
  "circle k": {
    icon: "⛽", logo: "assets/logos/circle-k.svg",
    color: "#f43f5e", accent: "#f59e0b", bg: "rgba(225, 29, 72, 0.24)",
    cardBg: "linear-gradient(135deg, rgba(154, 20, 52, 0.34), rgba(22, 15, 24, 0.94))",
    text: "#ffe4e6"
  },
  "quiktrip (qt)": {
    icon: "⛽", logo: "assets/logos/quiktrip.svg",
    color: "#ef4444", accent: "#fca5a5", bg: "rgba(220, 38, 38, 0.24)",
    cardBg: "linear-gradient(135deg, rgba(148, 22, 28, 0.34), rgba(20, 14, 22, 0.94))",
    text: "#fee2e2"
  },
  "7-eleven": {
    icon: "🏪", logo: "assets/logos/7-eleven.svg",
    color: "#22c55e", accent: "#f97316", bg: "rgba(21, 128, 61, 0.24)",
    cardBg: "linear-gradient(135deg, rgba(16, 92, 46, 0.34), rgba(22, 18, 22, 0.94))",
    text: "#dcfce7"
  },
  "shell": {
    icon: "⛽", logo: "assets/logos/shell.svg",
    color: "#facc15", accent: "#ef4444", bg: "rgba(250, 204, 21, 0.20)",
    cardBg: "linear-gradient(135deg, rgba(148, 106, 12, 0.32), rgba(24, 16, 20, 0.94))",
    text: "#fef9c3"
  },
  "petsmart": {
    icon: "🐾", logo: "assets/logos/petsmart.svg",
    color: "#38bdf8", accent: "#ef4444", bg: "rgba(2, 132, 199, 0.24)",
    cardBg: "linear-gradient(135deg, rgba(8, 88, 136, 0.34), rgba(14, 18, 30, 0.94))",
    text: "#e0f2fe"
  },
  "petco": {
    icon: "🐾", logo: "assets/logos/petco.svg",
    color: "#3b82f6", accent: "#ef4444", bg: "rgba(0, 94, 184, 0.24)",
    cardBg: "linear-gradient(135deg, rgba(10, 68, 134, 0.34), rgba(14, 18, 32, 0.94))",
    text: "#dbeafe"
  },
  "pet's plus": {
    icon: "🐾", logo: "assets/logos/pets-plus.svg",
    color: "#2dd4bf", accent: "#f59e0b", bg: "rgba(13, 148, 136, 0.24)",
    cardBg: "linear-gradient(135deg, rgba(12, 96, 90, 0.34), rgba(13, 20, 26, 0.94))",
    text: "#ccfbf1"
  },
  "vca animal hospital": {
    icon: "🐾", logo: "assets/logos/vca.svg",
    color: "#0ea5e9", accent: "#2dd4bf", bg: "rgba(14, 165, 233, 0.24)",
    cardBg: "linear-gradient(135deg, rgba(12, 92, 134, 0.36), rgba(13, 20, 28, 0.94))",
    text: "#e0f2fe"
  },
  "alien smoke and vape": {
    icon: "👽", logo: "assets/logos/alien-smoke-and-vape.svg",
    color: "#4ade80", accent: "#22c55e", bg: "rgba(34, 197, 94, 0.22)",
    cardBg: "linear-gradient(135deg, rgba(16, 108, 54, 0.36), rgba(10, 20, 16, 0.94))",
    text: "#dcfce7"
  },
  "vape city": {
    icon: "💨", logo: "assets/logos/vape-city.svg",
    color: "#c084fc", accent: "#22d3ee", bg: "rgba(147, 51, 234, 0.24)",
    cardBg: "linear-gradient(135deg, rgba(102, 32, 158, 0.36), rgba(16, 14, 30, 0.94))",
    text: "#f3e8ff"
  },
  "christian assistance ministry (cam)": {
    icon: "💛", logo: "assets/logos/cam.svg",
    color: "#60a5fa", accent: "#eab308", bg: "rgba(29, 78, 216, 0.24)",
    cardBg: "linear-gradient(135deg, rgba(24, 58, 148, 0.34), rgba(16, 18, 30, 0.94))",
    text: "#dbeafe"
  },
  "citi trends": {
    icon: "👕", logo: "assets/logos/citi-trends.svg",
    color: "#f472b6", accent: "#facc15", bg: "rgba(219, 39, 119, 0.24)",
    cardBg: "linear-gradient(135deg, rgba(146, 26, 84, 0.34), rgba(22, 14, 28, 0.94))",
    text: "#fce7f3"
  },
  "amazon / online": {
    icon: "📦", logo: "assets/logos/amazon.svg",
    color: "#ff9900", accent: "#38bdf8", bg: "rgba(255, 153, 0, 0.22)",
    cardBg: "linear-gradient(135deg, rgba(146, 84, 12, 0.32), rgba(16, 20, 30, 0.94))",
    text: "#ffedd5"
  },
  "target": {
    icon: "🎯", logo: "assets/logos/target.svg",
    color: "#ef4444", accent: "#ffffff", bg: "rgba(204, 0, 0, 0.24)",
    cardBg: "linear-gradient(135deg, rgba(148, 16, 24, 0.36), rgba(20, 14, 22, 0.94))",
    text: "#fee2e2"
  },
  "lowe's": {
    icon: "🔨", logo: "assets/logos/lowes.svg",
    color: "#38bdf8", accent: "#60a5fa", bg: "rgba(0, 73, 144, 0.26)",
    cardBg: "linear-gradient(135deg, rgba(8, 56, 112, 0.38), rgba(13, 18, 30, 0.94))",
    text: "#e0f2fe"
  },
  "costco": {
    icon: "🏬", logo: "assets/logos/costco.svg",
    color: "#e31837", accent: "#3b82f6", bg: "rgba(227, 24, 55, 0.22)",
    cardBg: "linear-gradient(135deg, rgba(138, 22, 42, 0.32), rgba(14, 24, 48, 0.94))",
    text: "#fee2e2"
  },
  "walgreens": {
    icon: "💊", logo: "assets/logos/walgreens.svg",
    color: "#ef4444", accent: "#fca5a5", bg: "rgba(227, 24, 55, 0.22)",
    cardBg: "linear-gradient(135deg, rgba(146, 20, 38, 0.34), rgba(20, 14, 24, 0.94))",
    text: "#fee2e2"
  },
  "cvs": {
    icon: "💊", logo: "assets/logos/cvs.svg",
    color: "#ef4444", accent: "#fca5a5", bg: "rgba(204, 0, 0, 0.22)",
    cardBg: "linear-gradient(135deg, rgba(142, 16, 24, 0.34), rgba(20, 14, 22, 0.94))",
    text: "#fee2e2"
  },
  "miscellaneous": {
    icon: "🎒", logo: "assets/logos/miscellaneous.svg",
    color: "#e8c05c", accent: "#f8dfa0", bg: "rgba(232, 192, 92, 0.20)",
    cardBg: "linear-gradient(135deg, rgba(120, 92, 26, 0.34), rgba(16, 18, 28, 0.95))",
    text: "#fef3c7"
  }
};
function getShopStoreMeta(storeName) {
  const k = String(storeName || "").trim().toLowerCase();
  if (shopTripStoreMetaMap[k]) return shopTripStoreMetaMap[k];
  if (/^h-?e-?b\b/.test(k)) return shopTripStoreMetaMap["h-e-b"];
  if (/\bwalmart\b/.test(k)) return shopTripStoreMetaMap["walmart"];
  if (/\bamazon\b/.test(k)) return shopTripStoreMetaMap["amazon / online"];
  if (/\bo'?reilly\b/.test(k)) return shopTripStoreMetaMap["o'reilly auto parts"];
  if (/\bauto\s?zone\b/.test(k)) return shopTripStoreMetaMap["autozone"];
  if (/\bharbor\s*freight\b/.test(k)) return shopTripStoreMetaMap["harbor freight"];
  if (/\bhome\s*depot\b/.test(k)) return shopTripStoreMetaMap["home depot"];
  if (/\bdollar\s*tree\b/.test(k)) return shopTripStoreMetaMap["dollar tree"];
  if (/\bcircle\s*k\b/.test(k)) return shopTripStoreMetaMap["circle k"];
  if (/\b(quik\s*trip|quick\s*trip|qt)\b/.test(k)) return shopTripStoreMetaMap["quiktrip (qt)"];
  if (/\b(7-?11|7-?eleven|seven\s*eleven)\b/.test(k)) return shopTripStoreMetaMap["7-eleven"];
  if (/\bshell\b/.test(k)) return shopTripStoreMetaMap["shell"];
  if (/\bpetsmart\b/.test(k)) return shopTripStoreMetaMap["petsmart"];
  if (/\bpetco\b/.test(k)) return shopTripStoreMetaMap["petco"];
  if (/\bpet'?s\s*plus\b/.test(k)) return shopTripStoreMetaMap["pet's plus"];
  if (/\bvca(\s+animal(\s+hospital)?)?\b/.test(k)) return shopTripStoreMetaMap["vca animal hospital"];
  if (/\balien\s*smoke(\s*(and|&)\s*vape)?\b/.test(k)) return shopTripStoreMetaMap["alien smoke and vape"];
  if (/\bvape\s*city\b/.test(k)) return shopTripStoreMetaMap["vape city"];
  if (/\b(cam|christian\s+assistance)\b/.test(k)) return shopTripStoreMetaMap["christian assistance ministry (cam)"];
  if (/\bciti\s*trends\b/.test(k)) return shopTripStoreMetaMap["citi trends"];
  if (/\btarget\b/.test(k)) return shopTripStoreMetaMap["target"];
  if (/\blowe'?s\b/.test(k)) return shopTripStoreMetaMap["lowe's"];
  if (/\bcostco\b/.test(k)) return shopTripStoreMetaMap["costco"];
  if (/\bwalgreens\b/.test(k)) return shopTripStoreMetaMap["walgreens"];
  if (/\bcvs\b/.test(k)) return shopTripStoreMetaMap["cvs"];
  if (/^misc(ellaneous)?\b/.test(k)) return shopTripStoreMetaMap["miscellaneous"];
  const customColors = loadCustomStoreColors();
  const cHex = customColors[k];
  if (cHex) {
    return {
      icon: "🏪", logo: "", color: cHex, accent: cHex,
      bg: "color-mix(in srgb, " + cHex + " 22%, transparent)",
      cardBg: "linear-gradient(135deg, color-mix(in srgb, " + cHex + " 32%, rgba(12, 16, 28, 0.94)), rgba(14, 18, 30, 0.95))",
      text: "#f8fafc"
    };
  }
  return {
    icon: "🏪", logo: "", color: "#e8c05c", accent: "#f8dfa0",
    bg: "rgba(232, 192, 92, 0.18)",
    cardBg: "linear-gradient(135deg, rgba(72, 56, 20, 0.34), rgba(16, 18, 28, 0.94))",
    text: "#fef3c7"
  };
}
function applyStoreThemeVars(el, meta) {
  if (!el || !meta) return;
  el.style.setProperty("--store-color", meta.color || "#e8c05c");
  el.style.setProperty("--store-accent", meta.accent || meta.color || "#f8dfa0");
  el.style.setProperty("--store-bg", meta.bg || "rgba(232, 192, 92, 0.16)");
  el.style.setProperty("--store-card-bg", meta.cardBg || "rgba(18, 20, 32, 0.92)");
  el.style.setProperty("--store-text", meta.text || "#fff6dc");
}
function buildStoreLogoNode(meta, sizeClass, altText) {
  if (meta && meta.logo) {
    const img = document.createElement("img");
    img.className = "store-logo-img" + (sizeClass ? (" " + sizeClass) : "");
    img.src = meta.logo;
    img.alt = altText || "";
    img.loading = "eager";
    return img;
  }
  const sp = document.createElement("span");
  sp.className = "store-logo-fallback";
  sp.textContent = (meta && meta.icon) ? meta.icon : "🏪";
  return sp;
}
function findTripTodoForStore(storeName) {
  if (!storeName || typeof todoState === "undefined" || !todoState || !Array.isArray(todoState.items)) return null;
  if (activeShopTripTodoId) {
    const byId = todoState.items.find((i) => i && i.id === activeShopTripTodoId);
    if (byId) return byId;
  }
  return todoState.items.find((i) => i && i.isShoppingTrip && i.tripStore && i.tripStore.toLowerCase() === String(storeName).toLowerCase() && !i.checked) || null;
}
function syncShopTripEditBarUI() {
  const bar = document.getElementById("shopTripEditBar");
  const tog = document.getElementById("shopTripEditToggleBtn");
  if (bar) bar.classList.toggle("hidden", !shopTripEditOpen);
  if (tog) {
    tog.classList.toggle("is-open", shopTripEditOpen);
    tog.setAttribute("aria-expanded", String(shopTripEditOpen));
    tog.textContent = shopTripEditOpen ? "Done Edit" : "✎ Edit";
  }
  if (!shopTripEditOpen || !activeShopTripStore) return;
  const stSel = document.getElementById("shopTripStoreSelect");
  const dtIn = document.getElementById("shopTripDateInput");
  const pcSel = document.getElementById("shopTripPaycheckSelect");
  if (stSel) populateStoreSelect(stSel, activeShopTripStore, "Choose store...");
  const tripTodo = findTripTodoForStore(activeShopTripStore);
  if (dtIn) dtIn.value = (tripTodo && tripTodo.dueDate) ? tripTodo.dueDate : "";
  if (pcSel && typeof budgetState !== "undefined" && budgetState && Array.isArray(budgetState.paychecks)) {
    pcSel.innerHTML = "";
    const curPc = getCurrentPaycheckForTrip(activeShopTripStore);
    const curItems = getStoreOpenProcItems(activeShopTripStore);
    const linkedPcId = (curItems.find((p) => p.assignedPaycheckId) || {}).assignedPaycheckId || (curPc ? curPc.id : "");
    budgetState.paychecks.filter((p) => p && p.id !== "pc_pending").forEach((pc) => {
      const o = document.createElement("option");
      o.value = pc.id;
      o.textContent = pc.name;
      if (pc.id === linkedPcId) o.selected = true;
      pcSel.appendChild(o);
    });
  }
}
function openShopTripOverlay(storeName, opts) {
  const cleanStore = String(storeName || "").trim();
  if (!cleanStore) return;
  if (typeof window.openStoreListDrawer === "function") {
    window.openStoreListDrawer(cleanStore);
    return;
  }
  const ov = document.getElementById("shopTripOverlay");
  const wantEdit = Boolean(opts && opts.openEditBar);
  activeShopTripTodoId = (opts && opts.tripTodoId) ? String(opts.tripTodoId) : "";
  if (activeShopTripStore.toLowerCase() === cleanStore.toLowerCase() && ov && !ov.classList.contains("hidden")) {
    if (wantEdit && !shopTripEditOpen) {
      shopTripEditOpen = true;
      syncShopTripEditBarUI();
    }
    return;
  }
  activeShopTripStore = cleanStore;
  shopTripEditOpen = wantEdit;
  shopTripOpenedAt = Date.now();
  shopTripSessionIds = new Set();
  shopTripDraftItems = [];
  shopTripRemovedIds = new Set();
  shopTripPriceEdits = new Map();
  const addTitle = document.getElementById("shopTripAddTitle");
  const addAmt = document.getElementById("shopTripAddAmt");
  if (addTitle) addTitle.value = "";
  if (addAmt) addAmt.value = "";
  renderShopTripOverlay();
  syncShopTripEditBarUI();
  if (ov) {
    ov.classList.remove("hidden");
    ov.setAttribute("aria-hidden", "false");
  }
}
function closeShopTripOverlay() {
  activeShopTripStore = "";
  shopTripSessionIds = new Set();
  shopTripDraftItems = [];
  shopTripRemovedIds = new Set();
  shopTripPriceEdits = new Map();
  const addTitle = document.getElementById("shopTripAddTitle");
  const addAmt = document.getElementById("shopTripAddAmt");
  if (addTitle) addTitle.value = "";
  if (addAmt) addAmt.value = "";
  const ov = document.getElementById("shopTripOverlay");
  if (ov) {
    ov.classList.add("hidden");
    ov.setAttribute("aria-hidden", "true");
  }
}
function commitShopTripDraftItem() {
  const addTitle = document.getElementById("shopTripAddTitle");
  const addAmt = document.getElementById("shopTripAddAmt");
  if (!addTitle || !activeShopTripStore) return;
  const title = addTitle.value.trim();
  if (!title) {
    try { addTitle.focus(); } catch (e) {}
    return;
  }
  const amount = addAmt ? parseShopTripAmt(addAmt.value) : 0;
  shopTripDraftItems.push({
    tempId: "st_draft_" + Date.now() + "_" + Math.floor(Math.random() * 10000),
    title,
    amount,
    emoji: (typeof autoContextEmoji === "function") ? autoContextEmoji(title, "🛒") : "🛒"
  });
  // Reset BOTH inputs cleanly for the 2nd, 3rd, etc. items
  addTitle.value = "";
  if (addAmt) addAmt.value = "";
  renderShopTripOverlay();
  try { addTitle.focus(); } catch (e) {}
}
function saveShopTripAndClose() {
  if (!activeShopTripStore) {
    closeShopTripOverlay();
    return;
  }
  const addTitle = document.getElementById("shopTripAddTitle");
  const addAmt = document.getElementById("shopTripAddAmt");
  const pendingTxt = addTitle ? addTitle.value.trim() : "";
  if (pendingTxt) {
    const pendingAmt = addAmt ? parseShopTripAmt(addAmt.value) : 0;
    shopTripDraftItems.push({
      tempId: "st_draft_" + Date.now() + "_" + Math.floor(Math.random() * 10000),
      title: pendingTxt,
      amount: pendingAmt,
      emoji: (typeof autoContextEmoji === "function") ? autoContextEmoji(pendingTxt, "🛒") : "🛒"
    });
    addTitle.value = "";
    if (addAmt) addAmt.value = "";
  }
  const storeName = activeShopTripStore;
  const addedCount = shopTripDraftItems.length;
  const removedCount = shopTripRemovedIds.size;
  const editedCount = shopTripPriceEdits.size;
  const curPc = getCurrentPaycheckForTrip(storeName);

  // Apply any queued removals from existing saved items
  if (removedCount > 0 && typeof procurementState !== "undefined" && procurementState && Array.isArray(procurementState.items)) {
    const remIds = shopTripRemovedIds;
    procurementState.items = procurementState.items.filter((p) => !remIds.has(p.id));
    if (typeof budgetState !== "undefined" && budgetState && Array.isArray(budgetState.expenses)) {
      budgetState.expenses = budgetState.expenses.filter((e) => !e.procurementId || !remIds.has(e.procurementId));
      if (typeof saveBudgetState === "function") saveBudgetState();
    }
  }

  // Apply any inline per-item price edits on existing saved items & sync to current paycheck budget
  if (editedCount > 0 && typeof procurementState !== "undefined" && procurementState && Array.isArray(procurementState.items)) {
    shopTripPriceEdits.forEach((newAmt, itemId) => {
      const p = procurementState.items.find((x) => x && x.id === itemId);
      if (p) {
        p.amount = newAmt;
        if (!p.assignedPaycheckId && curPc) {
          p.assignedPaycheckId = curPc.id;
          p.tier = "assigned";
        }
        if (typeof syncLinkedPaycheckExpense === "function" && p.assignedPaycheckId) {
          syncLinkedPaycheckExpense(p);
        }
      }
    });
    if (typeof saveBudgetState === "function") saveBudgetState();
  }

  // Save all newly drafted items with their per-item optional dollar amounts linked to current paycheck
  if (addedCount > 0 && typeof addProcurementItem === "function") {
    shopTripDraftItems.forEach((d) => {
      addProcurementItem({
        title: d.title,
        amount: Number(d.amount) || 0,
        tier: curPc ? "assigned" : "right_now",
        category: "personal",
        store: storeName,
        assignedPaycheckId: curPc ? curPc.id : null,
        showInTodo: false
      });
    });
  }

  if ((removedCount > 0 || editedCount > 0 || addedCount > 0) && typeof syncAllProcurementViews === "function") {
    syncAllProcurementViews();
  }
  if (typeof renderBudgetScreen === "function") renderBudgetScreen();
  if (typeof renderTodoList === "function") renderTodoList();

  closeShopTripOverlay();
  if (addedCount > 0 && typeof showActionToast === "function") {
    showActionToast(
      "Saved " + addedCount + (addedCount === 1 ? " item" : " items") + " to 🛒 " + storeName + " Trip" + (curPc ? (" (" + curPc.name + ")") : ""),
      null, null
    );
  } else if ((removedCount > 0 || editedCount > 0) && typeof showActionToast === "function") {
    showActionToast(
      "Updated 🛒 " + storeName + " Trip",
      null, null
    );
  }
}
function updateShopTripTotalsLive() {
  if (!activeShopTripStore) return;
  const subEl = document.getElementById("shopTripSub");
  const saveBtn = document.getElementById("shopTripSaveBtn");
  const totalBar = document.getElementById("shopTripTotalBar");
  const totalLbl = document.getElementById("shopTripTotalLbl");
  const totalVal = document.getElementById("shopTripTotalVal");
  const k = activeShopTripStore.toLowerCase();
  const savedMatch = (typeof procurementState !== "undefined" && procurementState && Array.isArray(procurementState.items))
    ? procurementState.items.filter((p) => p.store && p.store.toLowerCase() === k && !shopTripRemovedIds.has(p.id) && (p.status === "open" || shopTripSessionIds.has(p.id)))
    : [];
  const openSaved = savedMatch.filter((p) => p.status === "open");
  const draftCount = shopTripDraftItems.length;
  const totalOpen = openSaved.length + draftCount;
  const curPc = getCurrentPaycheckForTrip(activeShopTripStore);
  const getEffectiveSavedAmt = (p) => shopTripPriceEdits.has(p.id) ? shopTripPriceEdits.get(p.id) : (Number(p.amount) || 0);
  const savedSum = openSaved.reduce((s, p) => s + getEffectiveSavedAmt(p), 0);
  const draftSum = shopTripDraftItems.reduce((s, d) => s + (Number(d.amount) || 0), 0);
  const runningTotal = Math.round((savedSum + draftSum) * 100) / 100;
  const hasPendingChanges = draftCount > 0 || shopTripRemovedIds.size > 0 || shopTripPriceEdits.size > 0;

  if (subEl) {
    const parts = [];
    parts.push(totalOpen + (totalOpen === 1 ? " item" : " items"));
    if (runningTotal > 0) parts.push("Total " + fmtShopTripDollars(runningTotal));
    if (draftCount > 0) parts.push(draftCount + " unsaved");
    if (curPc) parts.push("💵 " + curPc.name + " Check");
    subEl.textContent = parts.join(" • ");
  }
  if (totalBar && totalVal) {
    if (savedMatch.length > 0 || draftCount > 0) {
      totalBar.classList.remove("hidden");
      if (totalLbl) totalLbl.textContent = curPc ? ("Grand Total • " + curPc.name + " Check") : "Trip Grand Total";
      totalVal.textContent = runningTotal > 0 ? fmtShopTripDollars(runningTotal) : "$0.00";
    } else {
      totalBar.classList.add("hidden");
      totalVal.textContent = "$0.00";
    }
  }
  if (saveBtn) {
    saveBtn.textContent = hasPendingChanges
      ? ("Save Trip" + (draftCount > 0 ? (" (" + draftCount + ")") : ""))
      : "Done";
  }
}

function renderShopTripOverlay() {
  if (!activeShopTripStore) return;
  const titleEl = document.getElementById("shopTripTitle");
  const listEl = document.getElementById("shopTripList");
  if (!listEl) return;
  const k = activeShopTripStore.toLowerCase();
  const savedMatch = (typeof procurementState !== "undefined" && procurementState && Array.isArray(procurementState.items))
    ? procurementState.items.filter((p) => p.store && p.store.toLowerCase() === k && !shopTripRemovedIds.has(p.id) && (p.status === "open" || shopTripSessionIds.has(p.id)))
    : [];
  const draftCount = shopTripDraftItems.length;
  const curPc = getCurrentPaycheckForTrip(activeShopTripStore);
  const getEffectiveSavedAmt = (p) => shopTripPriceEdits.has(p.id) ? shopTripPriceEdits.get(p.id) : (Number(p.amount) || 0);

  const _stMetaHdr = getShopStoreMeta(activeShopTripStore);
  const sheetEl = document.getElementById("shopTripSheet");
  if (sheetEl) {
    sheetEl.classList.add("has-store-theme");
    applyStoreThemeVars(sheetEl, _stMetaHdr);
  }
  if (titleEl) {
    titleEl.innerHTML = "";
    titleEl.appendChild(buildStoreLogoNode(_stMetaHdr, "is-lg", activeShopTripStore));
    const tSpan = document.createElement("span");
    tSpan.textContent = activeShopTripStore + " Trip";
    titleEl.appendChild(tSpan);
  }
  updateShopTripTotalsLive();

  // Build all rows into an offscreen DocumentFragment and swap atomically (zero wipe flash)
  const frag = document.createDocumentFragment();
  if (!savedMatch.length && !draftCount) {
    const emp = document.createElement("li");
    emp.className = "shoptrip-empty";
    emp.textContent = "No items yet. Type an item + optional $0.00 price below and tap + Add to build your list.";
    frag.appendChild(emp);
    listEl.replaceChildren(frag);
    return;
  }

  // Newly added in-progress draft items appear at the top so user sees each addition right away
  shopTripDraftItems.forEach((dItem) => {
    const row = document.createElement("li");
    row.className = "shoptrip-row is-draft";
    const info = document.createElement("div");
    info.className = "shoptrip-info";
    const safeTitle = String(dItem.title || "").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    info.innerHTML =
      '<div class="shoptrip-name">' + (dItem.emoji || "🛒") + " " + safeTitle + '</div>' +
      '<div class="shoptrip-meta"><span class="shoptrip-draft-badge">Ready to save</span>' + (curPc ? (' • 💵 ' + curPc.name) : '') + '</div>';

    const amtIn = document.createElement("input");
    amtIn.type = "number";
    amtIn.inputMode = "decimal";
    amtIn.step = "0.01";
    amtIn.min = "0";
    amtIn.placeholder = "$0.00";
    amtIn.className = "shoptrip-row-amt-in" + (dItem.amount > 0 ? " has-val" : "");
    amtIn.value = dItem.amount > 0 ? String(dItem.amount) : "";
    amtIn.setAttribute("aria-label", "Price for " + dItem.title);
    amtIn.addEventListener("click", (ev) => ev.stopPropagation());
    amtIn.addEventListener("input", () => {
      dItem.amount = parseShopTripAmt(amtIn.value);
      amtIn.classList.toggle("has-val", dItem.amount > 0);
      updateShopTripTotalsLive();
    });

    const rmBtn = document.createElement("button");
    rmBtn.type = "button";
    rmBtn.className = "shoptrip-rm-btn";
    rmBtn.textContent = "✕";
    rmBtn.setAttribute("aria-label", "Remove " + dItem.title);
    rmBtn.title = "Remove item";
    rmBtn.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      shopTripDraftItems = shopTripDraftItems.filter((x) => x.tempId !== dItem.tempId);
      renderShopTripOverlay();
    });
    row.append(info, amtIn, rmBtn);
    frag.appendChild(row);
  });

  savedMatch.forEach((pItem) => {
    const row = document.createElement("li");
    row.className = "shoptrip-row" + (pItem.status === "done" ? " is-done" : "");
    const chk = document.createElement("button");
    chk.type = "button";
    chk.className = "shoptrip-chk";
    chk.textContent = pItem.status === "done" ? "✓" : "";
    chk.setAttribute("aria-label", "Mark " + pItem.title + " bought");
    chk.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      shopTripSessionIds.add(pItem.id);
      toggleProcurementDone(pItem, row);
      renderShopTripOverlay();
    });
    const info = document.createElement("div");
    info.className = "shoptrip-info";
    const pcObj = pItem.assignedPaycheckId && budgetState ? budgetState.paychecks.find((x) => x.id === pItem.assignedPaycheckId) : null;
    const safeTitle = String(pItem.title || "").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    info.innerHTML =
      '<div class="shoptrip-name">' + (pItem.emoji || "🛒") + " " + safeTitle + "</div>" +
      '<div class="shoptrip-meta">' + (pcObj ? ("💵 " + pcObj.name) : "Saved") + "</div>";

    const curAmt = getEffectiveSavedAmt(pItem);
    const amtIn = document.createElement("input");
    amtIn.type = "number";
    amtIn.inputMode = "decimal";
    amtIn.step = "0.01";
    amtIn.min = "0";
    amtIn.placeholder = "$0.00";
    amtIn.className = "shoptrip-row-amt-in" + (curAmt > 0 ? " has-val" : "");
    amtIn.value = curAmt > 0 ? String(curAmt) : "";
    amtIn.setAttribute("aria-label", "Price for " + pItem.title);
    amtIn.addEventListener("click", (ev) => ev.stopPropagation());
    amtIn.addEventListener("input", () => {
      const parsed = parseShopTripAmt(amtIn.value);
      shopTripPriceEdits.set(pItem.id, parsed);
      amtIn.classList.toggle("has-val", parsed > 0);
      updateShopTripTotalsLive();
    });

    const rmBtn = document.createElement("button");
    rmBtn.type = "button";
    rmBtn.className = "shoptrip-rm-btn";
    rmBtn.textContent = "✕";
    rmBtn.setAttribute("aria-label", "Remove " + pItem.title);
    rmBtn.title = "Remove item";
    rmBtn.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      shopTripRemovedIds.add(pItem.id);
      renderShopTripOverlay();
    });
    const _ovQuestRef = (typeof resolveHobbyRefForItem === "function") ? resolveHobbyRefForItem(pItem) : null;
    if (_ovQuestRef && typeof createSideQuestJumpPill === "function") {
      info.appendChild(createSideQuestJumpPill(_ovQuestRef, true));
    }
    if (shopTripEditOpen) {
      const mvSel = document.createElement("select");
      mvSel.className = "shoptrip-move-sel";
      mvSel.title = "Move item to another store trip";
      mvSel.setAttribute("aria-label", "Move " + pItem.title + " to another trip");
      const mvPh = document.createElement("option");
      mvPh.value = "";
      mvPh.textContent = "⇄ Move…";
      mvSel.appendChild(mvPh);
      getAllStores().forEach((st) => {
        if (st.toLowerCase() === activeShopTripStore.toLowerCase()) return;
        const o = document.createElement("option");
        o.value = st;
        o.textContent = "→ " + st;
        mvSel.appendChild(o);
      });
      mvSel.addEventListener("click", (ev) => ev.stopPropagation());
      mvSel.addEventListener("change", (ev) => {
        ev.stopPropagation();
        const destStore = mvSel.value;
        if (!destStore) return;
        pItem.store = destStore;
        if (typeof syncLinkedPaycheckExpense === "function") syncLinkedPaycheckExpense(pItem);
        if (typeof syncAllProcurementViews === "function") syncAllProcurementViews();
        renderShopTripOverlay();
        if (typeof showActionToast === "function") showActionToast('Moved "' + pItem.title + '" → ' + destStore, null, null);
      });
      row.append(chk, info, amtIn, mvSel, rmBtn);
    } else {
      row.append(chk, info, amtIn, rmBtn);
    }
    frag.appendChild(row);
  });
  listEl.replaceChildren(frag);
}
(function bindShopTripUI() {
  refreshAllStoreDropdowns();
  const tripSel = document.getElementById("todoAddTripSel");
  const modeTaskBtn = document.getElementById("todoModeTaskBtn");
  const modeStoreBtn = document.getElementById("todoModeStoreBtn");
  const taskMetaRow = document.getElementById("todoTaskMetaRow");
  const storeMetaRow = document.getElementById("todoStoreMetaRow");
  const createToggleBtn = document.getElementById("todoCreateStoreToggleBtn");
  const cCancelBtn = document.getElementById("todoCustomStoreCancelBtn");
  const cColorInp = document.getElementById("todoCustomStoreColor");
  const planToggleBtn = document.getElementById("todoStorePlanToggle");
  const openDrawerBtn = document.getElementById("todoDockOpenDrawerBtn");
  const logoPrevEl = document.getElementById("todoStoreLogoPreview");

  const setTodoAddMode = (mode) => {
    todoAddDialogMode = mode === "store" ? "store" : "task";
    const isStore = todoAddDialogMode === "store";
    if (modeTaskBtn) {
      modeTaskBtn.classList.toggle("is-active", !isStore);
      modeTaskBtn.setAttribute("aria-selected", String(!isStore));
    }
    if (modeStoreBtn) {
      modeStoreBtn.classList.toggle("is-active", isStore);
      modeStoreBtn.setAttribute("aria-selected", String(isStore));
    }
    if (taskMetaRow) taskMetaRow.classList.toggle("hidden", isStore);
    if (storeMetaRow) storeMetaRow.classList.toggle("hidden", !isStore);
    syncUnifiedStoreUI();
  };
  window.setTodoAddMode = setTodoAddMode;

  const syncUnifiedStoreUI = () => {
    const isStore = todoAddDialogMode === "store";
    const v = (isStore && tripSel) ? tripSel.value : "";
    const cRow = document.getElementById("todoCustomStoreRow");
    const cIn = document.getElementById("todoCustomStoreInput");
    const amtIn = document.getElementById("todoTripAddAmt");
    const hasStore = Boolean(isStore && v && v !== "__custom__");
    const showCreate = Boolean(isStore && v === "__custom__");
    if (cRow) cRow.classList.toggle("hidden", !showCreate);
    if (createToggleBtn) createToggleBtn.setAttribute("aria-expanded", String(showCreate));
    if (amtIn) {
      amtIn.classList.toggle("hidden", !isStore);
      if (!isStore) amtIn.value = "";
    }
    if (logoPrevEl) {
      logoPrevEl.innerHTML = "";
      if (hasStore) {
        const sm = getShopStoreMeta(v);
        if (sm && sm.logo && typeof window.buildFixedLogoBox === "function") {
          logoPrevEl.appendChild(window.buildFixedLogoBox(sm, v, 26));
        } else {
          logoPrevEl.textContent = (sm && sm.icon) || "🏪";
        }
      } else {
        logoPrevEl.textContent = "🏪";
      }
    }
    if (todoAddInput) {
      todoAddInput.placeholder = isStore
        ? (hasStore ? ("Item for " + v + " (optional)...") : "Pick a store below, then type an item...")
        : "Add a new To-Do task...";
    }
    if (typeof renderTodoDockTripPreview === "function") renderTodoDockTripPreview(hasStore ? v : "");
    if (showCreate && cIn) setTimeout(() => { try { cIn.focus(); } catch (e) {} }, 20);
  };

  if (modeTaskBtn) modeTaskBtn.addEventListener("click", (ev) => { ev.stopPropagation(); setTodoAddMode("task"); });
  if (modeStoreBtn) modeStoreBtn.addEventListener("click", (ev) => { ev.stopPropagation(); setTodoAddMode("store"); });
  if (createToggleBtn) {
    createToggleBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      if (!tripSel) return;
      tripSel.value = (tripSel.value === "__custom__") ? "" : "__custom__";
      syncUnifiedStoreUI();
    });
  }
  if (cCancelBtn) {
    cCancelBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      if (tripSel && tripSel.value === "__custom__") tripSel.value = "";
      syncUnifiedStoreUI();
    });
  }
  if (planToggleBtn) {
    planToggleBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      todoStoreRunPlanned = !todoStoreRunPlanned;
      planToggleBtn.classList.toggle("is-planned", todoStoreRunPlanned);
      planToggleBtn.classList.toggle("is-uncounted", !todoStoreRunPlanned);
      planToggleBtn.setAttribute("aria-pressed", String(todoStoreRunPlanned));
      planToggleBtn.textContent = todoStoreRunPlanned ? "✓ Planned (Counted)" : "○ Uncounted / As-Needed";
    });
  }
  if (openDrawerBtn) {
    openDrawerBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      const st = tripSel ? tripSel.value : "";
      if (st && st !== "__custom__" && typeof window.openStoreListDrawer === "function") {
        window.openStoreListDrawer(st);
      }
    });
  }
  const swatchBar = document.getElementById("todoCustomStoreSwatches");
  if (swatchBar && cColorInp) {
    swatchBar.querySelectorAll(".todo-swatch-btn").forEach((sw) => {
      sw.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const col = sw.dataset.color || "#38bdf8";
        cColorInp.value = col;
        swatchBar.querySelectorAll(".todo-swatch-btn").forEach((b) => b.classList.toggle("is-selected", b === sw));
      });
    });
  }
  function renderTodoDockTripPreview(storeName) {
    const box = document.getElementById("todoDockTripPreview");
    const titleEl = document.getElementById("todoDockTripPrevTitle");
    const totalEl = document.getElementById("todoDockTripPrevTotal");
    const listEl = document.getElementById("todoDockTripPrevList");
    if (!box || !listEl) return;
    const st = String(storeName || "").trim();
    if (!st || st === "__custom__") {
      box.classList.add("hidden");
      listEl.innerHTML = "";
      return;
    }
    box.classList.remove("hidden");
    const items = (typeof getStoreOpenProcItems === "function") ? getStoreOpenProcItems(st) : [];
    const sum = items.reduce((s, p) => s + (Number(p.amount) || 0), 0);
    if (titleEl) {
      titleEl.textContent = "🛒 " + st + " • " + items.length + (items.length === 1 ? " pending item" : " pending items");
    }
    if (totalEl) {
      totalEl.textContent = sum > 0
        ? ("Total " + ((typeof fmtShopTripDollars === "function") ? fmtShopTripDollars(sum) : ("$" + sum.toFixed(2))))
        : "";
    }
    listEl.innerHTML = "";
    if (!items.length) {
      const emp = document.createElement("li");
      emp.className = "todo-dock-trip-prev-empty";
      emp.textContent = "No items queued yet — type an item + optional $ price above and tap + Add.";
      listEl.appendChild(emp);
      return;
    }
    items.forEach((pItem) => {
      const row = document.createElement("li");
      row.className = "todo-dock-trip-prev-row";
      const nameSpan = document.createElement("span");
      nameSpan.className = "todo-dock-trip-prev-name";
      nameSpan.textContent = (pItem.emoji || "🛒") + " " + pItem.title;
      row.appendChild(nameSpan);
      const amtNum = Number(pItem.amount) || 0;
      if (amtNum > 0) {
        const amtSpan = document.createElement("span");
        amtSpan.className = "todo-dock-trip-prev-amt";
        amtSpan.textContent = (typeof fmtShopTripDollars === "function") ? fmtShopTripDollars(amtNum) : ("$" + amtNum.toFixed(2));
        row.appendChild(amtSpan);
      }
      const rmBtn = document.createElement("button");
      rmBtn.type = "button";
      rmBtn.className = "todo-dock-trip-prev-rm";
      rmBtn.textContent = "✕";
      rmBtn.setAttribute("aria-label", "Remove " + pItem.title);
      rmBtn.title = "Remove item";
      rmBtn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        if (typeof deleteProcurementItem === "function") {
          deleteProcurementItem(pItem.id);
        } else if (typeof procurementState !== "undefined" && procurementState && Array.isArray(procurementState.items)) {
          procurementState.items = procurementState.items.filter((x) => x.id !== pItem.id);
          if (typeof saveProcurementState === "function") saveProcurementState();
        }
        if (typeof syncAllProcurementViews === "function") syncAllProcurementViews();
        if (typeof renderTodoList === "function") renderTodoList();
        if (typeof renderBudgetScreen === "function") renderBudgetScreen();
        renderTodoDockTripPreview(st);
      });
      row.appendChild(rmBtn);
      listEl.appendChild(row);
    });
  }
  window.__renderTodoDockTripPreview = renderTodoDockTripPreview;
  window.__syncUnifiedStoreUI = syncUnifiedStoreUI;
  if (tripSel) {
    tripSel.addEventListener("click", (ev) => ev.stopPropagation());
    tripSel.addEventListener("change", (ev) => {
      ev.stopPropagation();
      syncUnifiedStoreUI();
    });
  }
  const cSaveBtn = document.getElementById("todoCustomStoreSaveBtn");
  const cInput = document.getElementById("todoCustomStoreInput");
  const commitInlineCustomStore = () => {
    if (!cInput) return "";
    const added = addCustomStore(cInput.value, cColorInp ? cColorInp.value : "");
    if (!added) return "";
    cInput.value = "";
    refreshAllStoreDropdowns();
    if (tripSel) tripSel.value = added;
    if (typeof window.renderStoreRunsBars === "function") window.renderStoreRunsBars();
    syncUnifiedStoreUI();
    if (typeof showActionToast === "function") showActionToast('Created store "' + added + '"', null, null);
    return added;
  };
  if (cSaveBtn) cSaveBtn.addEventListener("click", (ev) => { ev.stopPropagation(); commitInlineCustomStore(); });
  if (cInput) {
    cInput.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter") { ev.preventDefault(); ev.stopPropagation(); commitInlineCustomStore(); }
    });
  }
  const procStoreSel = document.getElementById("procAddStore");
  if (procStoreSel) {
    procStoreSel.addEventListener("change", () => {
      if (procStoreSel.value === "__custom__") {
        const v = promptCustomStore();
        refreshAllStoreDropdowns();
        if (v) procStoreSel.value = v;
      }
    });
  }
  const detectBar = document.getElementById("todoStoreDetectBar");
  const detectLbl = document.getElementById("todoStoreDetectLbl");
  const detectBtn = document.getElementById("todoStoreDetectBtn");
  let detectedStore = "";
  if (todoAddInput && detectBar && detectLbl && detectBtn) {
    todoAddInput.addEventListener("input", () => {
      detectedStore = detectStoreFromText(todoAddInput.value);
      if (detectedStore) {
        detectLbl.textContent = "🛒 " + detectedStore + " trip?";
        detectBar.classList.remove("hidden");
      } else {
        detectBar.classList.add("hidden");
      }
    });
    detectBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      if (!detectedStore) return;
      const st = detectedStore;
      setTodoAddMode("store");
      if (tripSel) tripSel.value = st;
      if (todoAddInput.value.trim().toLowerCase() === st.toLowerCase()) todoAddInput.value = "";
      detectBar.classList.add("hidden");
      detectedStore = "";
      syncUnifiedStoreUI();
    });
  }

  const bindOverlayControls = () => {
    const ov = document.getElementById("shopTripOverlay");
    const sheet = document.getElementById("shopTripSheet");
    const closeBtn = document.getElementById("shopTripCloseBtn");
    const cancelBtn = document.getElementById("shopTripCancelBtn");
    const saveBtn = document.getElementById("shopTripSaveBtn");
    const addBtn = document.getElementById("shopTripAddBtn");
    const addTitle = document.getElementById("shopTripAddTitle");
    if (!ov || ov.dataset.bound === "1") return;
    ov.dataset.bound = "1";

    if (sheet) {
      sheet.addEventListener("click", (ev) => ev.stopPropagation());
    }
    if (closeBtn) {
      closeBtn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        closeShopTripOverlay();
      });
    }
    if (cancelBtn) {
      cancelBtn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        closeShopTripOverlay();
      });
    }
    if (saveBtn) {
      saveBtn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        saveShopTripAndClose();
      });
    }
    ov.addEventListener("click", (ev) => {
      if (ev.target === ov && (Date.now() - shopTripOpenedAt >= 260)) {
        ev.stopPropagation();
        closeShopTripOverlay();
      }
    });
    if (addBtn) {
      addBtn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        commitShopTripDraftItem();
      });
    }
    if (addTitle) {
      addTitle.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter") {
          ev.preventDefault();
          ev.stopPropagation();
          commitShopTripDraftItem();
        }
      });
    }
    const addAmt = document.getElementById("shopTripAddAmt");
    if (addAmt) {
      addAmt.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter") {
          ev.preventDefault();
          ev.stopPropagation();
          commitShopTripDraftItem();
        }
      });
    }
  };
  bindOverlayControls();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindOverlayControls);
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && activeShopTripStore) closeShopTripOverlay();
  });
})();

let todoAddDockOpen = false;
function setTodoAddDockOpen(open) {
  todoAddDockOpen = Boolean(open);
  const dock = document.getElementById("todoQuickAddDock");
  const moreBtn = document.getElementById("todoDockMoreBtn");
  const chev = document.getElementById("todoDockChev");
  if (dock) dock.classList.toggle("is-open", todoAddDockOpen);
  if (moreBtn) moreBtn.setAttribute("aria-expanded", String(todoAddDockOpen));
  if (chev) chev.textContent = todoAddDockOpen ? "▴" : "▾";
  if (todoAddDockOpen && typeof setTodoPendingTrayOpen === "function") setTodoPendingTrayOpen(false);
  if (todoAddDockOpen && typeof renderTodoCatSelector === "function") renderTodoCatSelector();
}
(function bindTodoCompactDock() {
  const moreBtn = document.getElementById("todoDockMoreBtn");
  const dock = document.getElementById("todoQuickAddDock");
  const panel = document.getElementById("todoDockExtras");
  if (!moreBtn || !dock) return;
  moreBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const next = !todoAddDockOpen;
    setTodoAddDockOpen(next);
    if (next && todoAddInput) setTimeout(() => { try { todoAddInput.focus(); } catch (err) {} }, 30);
  });
  if (panel) {
    panel.addEventListener("click", (e) => e.stopPropagation());
  }

  document.addEventListener("click", (e) => {
    if (!todoAddDockOpen || !e.target || !e.target.isConnected) return;
    if (dock.contains(e.target)) return;
    if (e.composedPath && e.composedPath().includes(dock)) return;
    setTodoAddDockOpen(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && todoAddDockOpen) setTodoAddDockOpen(false);
  });
})();

(function bindTodoWeekNav() {
  const prevBtn = document.getElementById("todoPrevWeekBtn");
  const nextBtn = document.getElementById("todoNextWeekBtn");
  const thisBtn = document.getElementById("todoThisWeekBtn");
  const stepWeek = (delta) => {
    const _maxOff = (typeof getMaxTodoWeekOffset === "function") ? getMaxTodoWeekOffset() : 18;
    const bar = document.getElementById("todoWeekBar");
    const pageW = (bar && bar.clientWidth > 0) ? bar.clientWidth : 0;
    const baseOff = pageW > 0 ? Math.round(bar.scrollLeft / pageW) : todoWeekOffset;
    const nextOff = Math.max(0, Math.min(_maxOff, baseOff + delta));
    const alreadySnapped = (nextOff === todoWeekOffset) && pageW > 0 && Math.abs(bar.scrollLeft - nextOff * pageW) < 3;
    if (alreadySnapped) return;
    todoWeekOffset = nextOff;
    todoWeekUserPickedDay = false;
    if (todoWeekOffset === 0) {
      activeTodoDay = TODAY_WEEKDAY_KEY;
      selectedTodoCat = TODAY_WEEKDAY_KEY;
    } else {
      activeTodoDay = "sunday";
      selectedTodoCat = "sunday";
    }
    window.__todoWeekSnapTarget = nextOff;
    window.__todoWeekSnapSmooth = true;
    if (typeof setTodoPendingTrayOpen === "function") setTodoPendingTrayOpen(false);
    if (typeof renderTodoCatSelector === "function") renderTodoCatSelector();
    renderTodoList();
  };
  if (prevBtn) prevBtn.addEventListener("click", () => stepWeek(-1));
  if (nextBtn) nextBtn.addEventListener("click", () => stepWeek(1));
  if (thisBtn) thisBtn.addEventListener("click", () => {
    todoWeekOffset = 0;
    todoWeekUserPickedDay = false;
    activeTodoDay = TODAY_WEEKDAY_KEY;
    selectedTodoCat = TODAY_WEEKDAY_KEY;
    window.__todoWeekSnapTarget = 0;
    window.__todoWeekSnapSmooth = true;
    if (typeof setTodoPendingTrayOpen === "function") setTodoPendingTrayOpen(false);
    if (typeof renderTodoCatSelector === "function") renderTodoCatSelector();
    renderTodoList();
  });
})();


// === GILDED SPENCERIAN MONTH CALENDAR OVERLAY ===
const _MCAL_FULL_MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
let todoMonthCalOpen = false;
let todoMcalViewYear = new Date().getFullYear();
let todoMcalViewMonth = new Date().getMonth();

function setTodoMonthCalOpen(open) {
  todoMonthCalOpen = Boolean(open);
  const wrap = document.getElementById("todoMonthCalWrap");
  const trig = document.getElementById("todoMonthCalTrigger");
  const chev = document.getElementById("todoMonthCalChev");
  if (wrap) wrap.classList.toggle("is-open", todoMonthCalOpen);
  if (trig) trig.setAttribute("aria-expanded", String(todoMonthCalOpen));
  if (chev) chev.textContent = todoMonthCalOpen ? "▴" : "▾";
  if (todoMonthCalOpen) {
    if (typeof setTodoPendingTrayOpen === "function") setTodoPendingTrayOpen(false);
    if (typeof setTodoAddDockOpen === "function") setTodoAddDockOpen(false);
    const curDays = getWeekDaysMeta(todoWeekOffset);
    const refDt = parseISODate(curDays[3].iso) || new Date();
    todoMcalViewYear = refDt.getFullYear();
    todoMcalViewMonth = refDt.getMonth();
    renderTodoMonthCal();
  }
}

function renderTodoMonthCal() {
  const lbl = document.getElementById("todoMcalMonthLbl");
  const grid = document.getElementById("todoMcalGrid");
  if (!grid) return;
  const now = new Date();
  const todayIso = getTodayISO();
  const nextWkDays = getWeekDaysMeta(1);
  const twoWkMaxIso = nextWkDays[6].iso;
  const maxIso = (typeof getFourMonthHorizonISO === "function") ? getFourMonthHorizonISO() : twoWkMaxIso;
  const selectedIso = getISOForWeekdayInOffset(activeTodoDay, todoWeekOffset);

  if (lbl) {
    const yrHtml = todoMcalViewYear !== now.getFullYear()
      ? ('<span class="todo-mcal-year">' + todoMcalViewYear + '</span>')
      : "";
    lbl.innerHTML = _MCAL_FULL_MONTHS[todoMcalViewMonth] + yrHtml;
  }
  const _mPrev = document.getElementById("todoMcalPrevBtn");
  const _mNext = document.getElementById("todoMcalNextBtn");
  const _curKey = todoMcalViewYear * 12 + todoMcalViewMonth;
  const _minDt = parseISODate(todayIso) || now;
  const _maxDtObj = parseISODate(maxIso) || now;
  if (_mPrev) _mPrev.disabled = _curKey <= (_minDt.getFullYear() * 12 + _minDt.getMonth());
  if (_mNext) _mNext.disabled = _curKey >= (_maxDtObj.getFullYear() * 12 + _maxDtObj.getMonth());

  const taskDates = new Set();
  const cellEmojiMap = new Map();
  const pushCellEmoji = (isoKey, em) => {
    if (!isoKey || !em) return;
    let arr = cellEmojiMap.get(isoKey);
    if (!arr) { arr = []; cellEmojiMap.set(isoKey, arr); }
    if (!arr.includes(em) && arr.length < 4) arr.push(em);
  };
  todoState.items.forEach((it) => {
    if (it && it.dueDate && !it.checked && !it.skipped) {
      taskDates.add(it.dueDate);
      const em = it.emoji || (typeof autoContextEmoji === "function" ? autoContextEmoji(it.text) : "📌");
      pushCellEmoji(it.dueDate, em);
    }
  });
  const impDateSet = new Set();
  try {
    const rawImp = window.localStorage.getItem("day_rhythm_imp_dates_v1");
    const impArr = rawImp ? JSON.parse(rawImp) : [];
    if (Array.isArray(impArr)) {
      impArr.forEach((im) => {
        const iso = parseFlexibleDateToISO(im.date);
        if (iso) {
          impDateSet.add(iso);
          pushCellEmoji(iso, (im && im.emoji) || "⭐");
        }
      });
    }
  } catch (e) {}

  grid.innerHTML = "";
  const firstDow = new Date(todoMcalViewYear, todoMcalViewMonth, 1).getDay();
  const daysInMonth = new Date(todoMcalViewYear, todoMcalViewMonth + 1, 0).getDate();

  for (let b = 0; b < firstDow; b++) {
    const blank = document.createElement("span");
    blank.className = "todo-mcal-cell";
    grid.appendChild(blank);
  }

  const todaySun = getSundayOfWeek(0);
  for (let d = 1; d <= daysInMonth; d++) {
    const dt = new Date(todoMcalViewYear, todoMcalViewMonth, d);
    const iso = toISODate(dt);
    const inTwoWeek = iso >= todayIso && iso <= twoWkMaxIso;
    const inHorizon = iso >= todayIso && iso <= maxIso;
    const isToday = iso === todayIso;
    const hasTasks = taskDates.has(iso);
    const hasImp = impDateSet.has(iso);
    const isSelected = iso === selectedIso;

    const colIdx = dt.getDay();
    const prevIso = toISODate(new Date(todoMcalViewYear, todoMcalViewMonth, d - 1));
    const nextIso = toISODate(new Date(todoMcalViewYear, todoMcalViewMonth, d + 1));
    const prevIn2W = d > 1 && prevIso >= todayIso && prevIso <= twoWkMaxIso;
    const nextIn2W = d < daysInMonth && nextIso >= todayIso && nextIso <= twoWkMaxIso;
    const isBandStart = inTwoWeek && (colIdx === 0 || !prevIn2W);
    const isBandEnd = inTwoWeek && (colIdx === 6 || !nextIn2W);
    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = "todo-mcal-cell"
      + (inTwoWeek ? " is-selectable" : (inHorizon ? " is-horizon-day" : ""))
      + (isBandStart ? " is-band-start" : "")
      + (isBandEnd ? " is-band-end" : "")
      + (isToday ? " is-today" : "")
      + ((hasTasks || hasImp) && inHorizon ? " is-has-tasks" : "")
      + (isSelected && inHorizon ? " is-selected" : "");
    cell.disabled = !inHorizon;
    cell.setAttribute("aria-label", _MCAL_FULL_MONTHS[todoMcalViewMonth] + " " + d + ", " + todoMcalViewYear);
    const dayEmojis = inHorizon ? (cellEmojiMap.get(iso) || []) : [];
    const emojiHtml = dayEmojis.length
      ? ('<span class="todo-mcal-emojis" aria-hidden="true">' + dayEmojis.map((e) => '<span>' + e + '</span>').join("") + '</span>')
      : "";
    cell.innerHTML = '<span class="todo-mcal-num">' + d + '</span>' + emojiHtml;

    if (inHorizon) {
      cell.addEventListener("click", (ev) => {
        ev.stopPropagation();
        setTodoMonthCalOpen(false);
        const clickedSun = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() - dt.getDay());
        const diffWeeks = Math.max(0, Math.round((clickedSun.getTime() - todaySun.getTime()) / (7 * 86400000)));
        const dayKey = TODO_DAY_KEYS[dt.getDay()];
        todoWeekOffset = diffWeeks;
        activeTodoDay = dayKey;
        selectedTodoCat = dayKey;
        selectedTodoTarget = iso;
        todoWeekUserPickedDay = true;
        todoState.activeDay = dayKey;
        todoState.scheduleOverride = "auto";
        saveTodoState();
        syncTodoOverrideUI();
        if (typeof renderTodoCatSelector === "function") renderTodoCatSelector();
        renderTodoList();
        const secEl = inTwoWeek
          ? document.getElementById("todoDaySection_" + dayKey)
          : document.getElementById("todoSparseSection_" + iso);
        if (secEl) {
          secEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
        } else if (!inTwoWeek) {
          const dockBtn = document.getElementById("todoDockMoreBtn");
          const dockExtras = document.getElementById("todoDockExtras");
          if (dockBtn && dockExtras && !dockExtras.classList.contains("is-open")) dockBtn.click();
          const addIn = document.getElementById("todoAddInput");
          if (addIn) { addIn.focus(); }
          if (typeof showMoveToast === "function") {
            showMoveToast("Selected " + _MCAL_FULL_MONTHS[todoMcalViewMonth] + " " + d + " — add a task above", null);
          }
        }
        return;
        if (false) {
          const sparseSec = document.getElementById("todoSparseSection_" + iso);
          if (sparseSec) {
            sparseSec.scrollIntoView({ behavior: "smooth", block: "nearest" });
          } else {
            const title = prompt("Add scheduled To-Do for " + _MCAL_FULL_MONTHS[todoMcalViewMonth] + " " + d + ":");
            if (title && title.trim()) {
              const dayKey = TODO_DAY_KEYS[dt.getDay()];
              const shortName = TODO_DAY_SHORT[dayKey].charAt(0) + TODO_DAY_SHORT[dayKey].slice(1).toLowerCase();
              const badge = shortName + " • " + _MW_MONTHS[dt.getMonth()] + " " + dt.getDate();
              todoState.items.unshift({
                id: "td_far_" + Date.now(),
                text: title.trim(),
                emoji: autoContextEmoji(title.trim(), "📌"),
                cat: dayKey,
                dueDate: iso,
                assignedDay: dayKey,
                assignedDateLabel: badge,
                checked: false,
                skipped: false,
                rhythmBlock: ""
              });
              saveTodoState();
              renderTodoList();
              if (typeof showMoveToast === "function") showMoveToast('Scheduled "' + title.trim() + '" → ' + badge, null);
            }
          }
        }
      });
    }
    grid.appendChild(cell);
  }
  const rem = (firstDow + daysInMonth) % 7;
  if (rem > 0) {
    for (let t = 0; t < 7 - rem; t++) {
      const tb = document.createElement("span");
      tb.className = "todo-mcal-cell";
      grid.appendChild(tb);
    }
  }
}

(function bindTodoMonthCal() {
  const wrap = document.getElementById("todoMonthCalWrap");
  const trig = document.getElementById("todoMonthCalTrigger");
  const panel = document.getElementById("todoMonthCalPanel");
  const prevBtn = document.getElementById("todoMcalPrevBtn");
  const nextBtn = document.getElementById("todoMcalNextBtn");
  if (!wrap || !trig) return;
  trig.addEventListener("click", (e) => {
    e.stopPropagation();
    setTodoMonthCalOpen(!todoMonthCalOpen);
  });
  if (panel) panel.addEventListener("click", (e) => e.stopPropagation());
  if (prevBtn) prevBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (prevBtn.disabled) return;
    todoMcalViewMonth -= 1;
    if (todoMcalViewMonth < 0) { todoMcalViewMonth = 11; todoMcalViewYear -= 1; }
    renderTodoMonthCal();
  });
  if (nextBtn) nextBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (nextBtn.disabled) return;
    todoMcalViewMonth += 1;
    if (todoMcalViewMonth > 11) { todoMcalViewMonth = 0; todoMcalViewYear += 1; }
    renderTodoMonthCal();
  });
  let sy = null;
  trig.addEventListener("touchstart", (e) => { sy = e.touches && e.touches[0] ? e.touches[0].clientY : null; }, { passive: true });
  trig.addEventListener("touchend", (e) => {
    if (sy === null) return;
    const ey = e.changedTouches && e.changedTouches[0] ? e.changedTouches[0].clientY : sy;
    if (ey - sy > 24) setTodoMonthCalOpen(true);
    else if (sy - ey > 24) setTodoMonthCalOpen(false);
    sy = null;
  }, { passive: true });
  document.addEventListener("click", (e) => {
    if (!todoMonthCalOpen || !e.target || !e.target.isConnected) return;
    if (wrap.contains(e.target)) return;
    if (e.composedPath && e.composedPath().includes(wrap)) return;
    setTodoMonthCalOpen(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && todoMonthCalOpen) setTodoMonthCalOpen(false);
  });
})();


(function populateQuickAddTargetsWindow() {
  const qaSel = document.getElementById("qjQuickAddTarget");
  if (!qaSel || typeof getWeekDaysMeta !== "function") return;
  const _tIso = getTodayISO();
  const _mIso = getWeekDaysMeta(1)[6].iso;
  qaSel.innerHTML = "";
  [...getWeekDaysMeta(0), ...getWeekDaysMeta(1)].forEach((ch) => {
    if (ch.iso < _tIso || ch.iso > _mIso) return;
    const o = document.createElement("option");
    o.value = "todo_iso:" + ch.iso;
    o.textContent = "To-Do: " + (ch.isToday ? "Today (" + ch.datePart + ")" : ch.shortName + " • " + ch.datePart);
    qaSel.appendChild(o);
  });
  [
    ["todo:soon", "To-Do: Soon"],
    ["todo:pending", "To-Do: Pending"],
    ["procurement", "Budget → Procurement"],
    ["sidequests", "Side Quests"],
    ["garage", "GARAGE CODEC"]
  ].forEach(([val, lbl]) => {
    const o = document.createElement("option");
    o.value = val;
    o.textContent = lbl;
    qaSel.appendChild(o);
  });
})();


(function pruneExpiredDailyRhythmHistory() {
  try {
    if (typeof runTodoPastDayRollover === "function") runTodoPastDayRollover();
    const todayIso = typeof getTodayISO === "function" ? getTodayISO() : (TODAY && TODAY.dateKey ? TODAY.dateKey : "");
    if (!todayIso || typeof loadHistoryMap !== "function") return;
    const hist = loadHistoryMap();
    let pruned = false;
    Object.keys(hist).forEach((k) => {
      if (/^\d{4}-\d{2}-\d{2}$/.test(k) && k < todayIso) {
        delete hist[k];
        pruned = true;
      }
    });
    if (pruned) {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(hist));
    }
  } catch (e) {}
})();

renderTodoCatSelector();
syncTodoOverrideUI();


// === v4.6.3 TO-DO ZONING (Home / Phone & PC / Work / Out & About / Garage & Car) ===
const TODO_ZONES = [
  { key: "home",     label: "🏠 Home" },
  { key: "phone_pc", label: "💻 Phone / Computer" },
  { key: "work",     label: "💼 Work" },
  { key: "out",      label: "🚗 Out & About" },
  { key: "garage",   label: "🔧 Garage / Car" }
];
let activeTodoZoneFilter = "all";
window.getActiveTodoZoneFilter = function () { return activeTodoZoneFilter; };

function inferTodoZone(item) {
  const s = String((item && item.text) || "").toLowerCase();
  if (item && item.isShoppingTrip) return "out";
  if (/\b(laverne|cadillac|deville|car|oil|tire|wheel|brake|coolant|radiator|engine|gasket|wrap|primer|sand|trim|tint|flowmaster|strut|transmission|garage|autozone|o'?reilly|harbor\s*freight|trunk\s*rack|mirror|camera|lamp)\b/.test(s)) return "garage";
  if (/\b(work|forklift|shift|badge|uniform|scanner|picking|dock|warehouse|steel\s*toe|high-?vis|clipboard|gladhand)\b/.test(s)) return "work";
  if (/\b(walmart|heb|h-e-b|store|shop|buy|pick\s*up|drop\s*off|post\s*office|mail|po\s*box|vet|vca|doctor|clinic|dentist|church|ministry|grandma|drive|trip|errand|dollar\s*tree|home\s*depot|petsmart|petco|gas\s*station|shell|qt|circle\s*k|7-?eleven)\b/.test(s)) return "out";
  if (/\b(call|text|email|reply|message|pay|bill|budget|bank|pnc|cash\s*app|afterpay|sezzle|order|amazon|online|app|code|pc|computer|phone|pixel|gemini|macrodroid|spotify|download|upload|github|website|cancel|refund|insurance|progressive|dmv|ticket|court|lawyer|attorney)\b/.test(s)) return "phone_pc";
  return "home";
}

function getEffectiveTodoZone(item) {
  if (!item) return "home";
  if (item.zone && TODO_ZONES.some((z) => z.key === item.zone)) return item.zone;
  return inferTodoZone(item);
}
window.getEffectiveTodoZone = getEffectiveTodoZone;

function bindTodoZoneBarOnce() {
  const bar = document.getElementById("todoZoneBar");
  if (!bar || bar.dataset.bound === "1") return;
  bar.dataset.bound = "1";
  bar.querySelectorAll(".todo-zone-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeTodoZoneFilter = btn.dataset.zoneFilter || "all";
      bar.querySelectorAll(".todo-zone-pill").forEach((b) => b.classList.toggle("is-active", b === btn));
      if (typeof renderTodoList === "function") renderTodoList();
    });
  });

  // Auto-attach selected zone when adding a new To-Do item
  const form = document.getElementById("todoAddForm");
  const zoneSel = document.getElementById("todoZoneSelect");
  if (form && zoneSel) {
    form.addEventListener("submit", () => {
      const picked = zoneSel.value;
      if (!picked) return;
      setTimeout(() => {
        if (typeof todoState !== "undefined" && Array.isArray(todoState.items) && todoState.items.length) {
          const newest = todoState.items[todoState.items.length - 1];
          if (newest && !newest.zone) {
            newest.zone = picked;
            if (typeof saveTodoState === "function") saveTodoState();
          }
        }
        zoneSel.value = "";
      }, 0);
    });
  }
}

if (document.readyState !== "loading") bindTodoZoneBarOnce();
else document.addEventListener("DOMContentLoaded", bindTodoZoneBarOnce);
