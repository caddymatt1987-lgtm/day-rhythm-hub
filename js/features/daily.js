/* Day Rhythm Hub v4.6.0 — Daily Rhythm 7AM Rollover & Multi-Day Navigation */
"use strict";

// =======================================================================
// DAILY RHYTHM 7:00 AM ROLLOVER & EDITABLE MULTI-DAY SWIPE NAVIGATION
// =======================================================================
const DAY_NAV_MIN_OFFSET = 0;
const DAY_NAV_MAX_OFFSET = 13 - new Date().getDay(); // Dynamically today -> Saturday of next week
let rhythmDayOffset = 0; // 0 = Today, -1 = Yesterday, +1 = Tomorrow
const rhythmCardEl = document.getElementById("rhythmCard");
const checklistCompartmentEl = rhythmCardEl ? rhythmCardEl.querySelector(".checklist-compartment") : null;
const histPrevBtn = document.getElementById("histPrevBtn");
const histNextBtn = document.getElementById("histNextBtn");
const histDateLabel = document.getElementById("histDateLabel");

function formatFriendlyDateKey(dateKey) {
  const dt = parseDateKeyLocal(dateKey);
  return dt.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

function buildFreshDayDataFromCurrent() {
  const tabs = ["morning", "evening", "leave", "leave_work", "leave_leaving_work"];
  const freshItems = {};
  for (const k of tabs) {
    freshItems[k] = (state.items[k] || []).map((it) => ({ ...it, checked: false }));
  }
  const freshSpecials = (state.specials || [])
    .filter((sp) => !sp.fromTodo && sp.freq !== "today_only")
    .map((sp) => ({ ...sp, checked: false }));
  return { items: freshItems, specials: freshSpecials };
}

function updateDayNavHeader() {
  const viewKey = shiftDateKey(TODAY.dateKey, rhythmDayOffset);
  const pretty = formatFriendlyDateKey(viewKey);
  let prefix = "";
  if (rhythmDayOffset === 0) prefix = "Today • ";
  else if (rhythmDayOffset === -1) prefix = "Yesterday • ";
  else if (rhythmDayOffset === 1) prefix = "Tomorrow • ";
  histDateLabel.textContent = prefix + pretty;
  histPrevBtn.disabled = rhythmDayOffset <= DAY_NAV_MIN_OFFSET;
  histNextBtn.disabled = rhythmDayOffset >= DAY_NAV_MAX_OFFSET;
}

function switchViewedDay(nextOffset, slideDir) {
  const clamped = Math.max(DAY_NAV_MIN_OFFSET, Math.min(DAY_NAV_MAX_OFFSET, nextOffset));
  if (clamped === rhythmDayOffset) return;

  // 1. Persist currently viewed day cleanly before switching
  saveState();

  // 2. Switch logical day target
  rhythmDayOffset = clamped;
  const nextKey = shiftDateKey(TODAY.dateKey, rhythmDayOffset);
  activeViewedDateKey = nextKey;

  // 3. Load saved editable state for nextKey, or initialize clean unchecked day
  const histMap = loadHistoryMap();
  const saved = histMap[nextKey];
  if (saved && saved.items && Array.isArray(saved.specials)) {
    for (const k of ["morning", "evening", "leave", "leave_work", "leave_leaving_work"]) {
      state.items[k] = Array.isArray(saved.items[k])
        ? saved.items[k].map((it) => ({ ...it }))
        : DEFAULT_ITEMS[k].map((it) => ({ ...it }));
    }
    state.specials = saved.specials.map((sp) => ({ ...sp }));
  } else {
    const fresh = buildFreshDayDataFromCurrent();
    state.items = fresh.items;
    state.specials = fresh.specials;
  }

  // 4. Refresh live Daily Rhythm UI & animate horizontal slide
  updateDayNavHeader();
  if (typeof syncDailyRhythmMirrorViews === "function") syncDailyRhythmMirrorViews();
  if (checklistCompartmentEl) {
    checklistCompartmentEl.classList.remove("day-slide-left", "day-slide-right");
    void checklistCompartmentEl.offsetWidth;
    if (slideDir === "left") checklistCompartmentEl.classList.add("day-slide-left");
    if (slideDir === "right") checklistCompartmentEl.classList.add("day-slide-right");
  }
  renderChecklist(false);
  renderProgress("static");
  updateTabBadges();
  refreshHubStats();
}

histPrevBtn.addEventListener("click", () => switchViewedDay(rhythmDayOffset - 1, "left"));
histNextBtn.addEventListener("click", () => switchViewedDay(rhythmDayOffset + 1, "right"));
histDateLabel.addEventListener("click", () => {
  if (rhythmDayOffset !== 0) switchViewedDay(0, rhythmDayOffset < 0 ? "right" : "left");
});

// Smooth horizontal touch swipe navigation (right = previous day, left = next day)
let swipeStartX = 0;
let swipeStartY = 0;
let swipeTracking = false;
rhythmCardEl.addEventListener("touchstart", (ev) => {
  if (!ev.touches || ev.touches.length !== 1) return;
  const tag = ev.target && ev.target.tagName ? ev.target.tagName.toLowerCase() : "";
  if (tag === "input" || tag === "textarea" || tag === "select" || tag === "button") return;
  if (ev.target && ev.target.closest && ev.target.closest(".tab-switcher, .tab-btn, #tab-leave, .needle-track, .leave-mode-rail")) return;
  swipeStartX = ev.touches[0].clientX;
  swipeStartY = ev.touches[0].clientY;
  swipeTracking = true;
}, { passive: true });

// Horizontal swipe directly on the Morning/Evening tab switcher bar toggles day parts cleanly
const tabSwitcherNav = document.querySelector("#screen-rhythm .tab-switcher");
if (tabSwitcherNav) {
  let tsX = 0, tsY = 0, tsTrack = false;
  tabSwitcherNav.addEventListener("touchstart", (ev) => {
    if (!ev.touches || ev.touches.length !== 1) return;
    tsX = ev.touches[0].clientX;
    tsY = ev.touches[0].clientY;
    tsTrack = true;
  }, { passive: true });
  tabSwitcherNav.addEventListener("touchend", (ev) => {
    if (!tsTrack || !ev.changedTouches || !ev.changedTouches.length) return;
    tsTrack = false;
    const dx = ev.changedTouches[0].clientX - tsX;
    const dy = ev.changedTouches[0].clientY - tsY;
    if (Math.abs(dx) < 42 || Math.abs(dx) < Math.abs(dy) * 1.35) return;
    if (typeof window.switchTab === "function") {
      window.switchTab(dx < 0 ? "evening" : "morning");
    }
  }, { passive: true });
}

rhythmCardEl.addEventListener("touchend", (ev) => {
  if (!swipeTracking || !ev.changedTouches || !ev.changedTouches.length) return;
  swipeTracking = false;
  const dx = ev.changedTouches[0].clientX - swipeStartX;
  const dy = ev.changedTouches[0].clientY - swipeStartY;
  if (Math.abs(dx) < 58 || Math.abs(dx) < Math.abs(dy) * 1.45) return;
  if (dx > 0) {
    switchViewedDay(rhythmDayOffset - 1, "left");
  } else {
    switchViewedDay(rhythmDayOffset + 1, "right");
  }
}, { passive: true });

// Live 7:00 AM rollover handler (preserves any pre-edited Tomorrow data when it becomes Today)
window.__checkLogicalDayRollover = function (now) {
  const liveKey = getLogicalDayKey(now);
  if (!state || !state.lastActiveDate || liveKey === state.lastActiveDate) return;
  saveState();
  TODAY = getTodayInfo(now);
  IS_BIWEEKLY_SAT = isBiweeklySaturdayAnchor(now);
  state.lastActiveDate = liveKey;
  rhythmDayOffset = 0;
  activeViewedDateKey = liveKey;
  const histMap = loadHistoryMap();
  const savedNewToday = histMap[liveKey];
  if (savedNewToday && savedNewToday.items && Array.isArray(savedNewToday.specials)) {
    for (const k of ["morning", "evening", "leave", "leave_work", "leave_leaving_work"]) {
      state.items[k] = Array.isArray(savedNewToday.items[k])
        ? savedNewToday.items[k].map((it) => ({ ...it }))
        : DEFAULT_ITEMS[k].map((it) => ({ ...it }));
    }
    state.specials = savedNewToday.specials.map((sp) => ({ ...sp }));
  } else {
    const fresh = buildFreshDayDataFromCurrent();
    state.items = fresh.items;
    state.specials = fresh.specials;
  }
  saveState();
  updateDayNavHeader();
  renderChecklist(false);
  renderProgress("static");
  updateTabBadges();
  refreshHubStats();
  showToast("7:00 AM rollover — new day ready ✨", false);
};

updateDayNavHeader();
