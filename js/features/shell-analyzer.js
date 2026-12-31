/* Day Rhythm Hub v4.6.0 — Global Shell, Quick-Jump Drawer & Budget Analyzer 3D Pie */
"use strict";

// =======================================================================
// V5 STREAMLINING: GLOBAL SHELL, QUICK-JUMP DRAWER, UNIFIED OVERRIDE,
// FUTURE CAR PARTS SINGLE SOURCE OF TRUTH, CROSS-LINKS & LONG-PRESS SKIP
// =======================================================================
function triggerSkipXBurst(originEl) {
  if (state && state.motionPaused) return;
  const anchor = (originEl && originEl.querySelector && originEl.querySelector(".check-box")) || originEl;
  if (!anchor || !anchor.getBoundingClientRect) return;
  const rect = anchor.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const colors = ["#ef4444", "#ff6b6b", "#dc2626", "#f87171", "#fca5a5"];
  const count = 14;
  for (let i = 0; i < count; i++) {
    const p = document.createElement("span");
    p.className = "skip-x-particle";
    p.textContent = "✕";
    p.setAttribute("aria-hidden", "true");
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
    const dist = 28 + Math.random() * 44;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist - 6;
    const rot = Math.round((Math.random() - 0.5) * 180);
    p.style.left = cx + "px";
    p.style.top = cy + "px";
    p.style.fontSize = (11 + Math.random() * 7).toFixed(0) + "px";
    p.style.color = colors[i % colors.length];
    p.style.transform = "translate(-50%, -50%) scale(0.5) rotate(0deg)";
    p.style.opacity = "1";
    document.body.appendChild(p);
    requestAnimationFrame(() => {
      p.style.transform = "translate(calc(-50% + " + dx.toFixed(1) + "px), calc(-50% + " + dy.toFixed(1) + "px)) scale(1.05) rotate(" + rot + "deg)";
      p.style.opacity = "0";
    });
    setTimeout(() => { if (p.parentNode) p.parentNode.removeChild(p); }, 680);
  }
}

function bindLongPressSkip(liEl, onSkip) {
  if (!liEl || liEl.dataset.skipBound === "1") return;
  liEl.dataset.skipBound = "1";
  let timer = null;
  let startX = 0;
  let startY = 0;

  const cancel = () => {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
  };

  liEl.addEventListener("pointerdown", (e) => {
    if (e.button && e.button !== 0) return;
    if (e.target && e.target.closest && e.target.closest("button, input, a, select, textarea")) return;
    startX = e.clientX;
    startY = e.clientY;
    cancel();
    timer = setTimeout(() => {
      timer = null;
      liEl.dataset.skipJustTriggered = "1";
      setTimeout(() => { delete liEl.dataset.skipJustTriggered; }, 380);
      if (typeof onSkip === "function") onSkip();
    }, 500);
  }, { passive: true });

  liEl.addEventListener("pointermove", (e) => {
    if (!timer) return;
    if (Math.abs(e.clientX - startX) > 10 || Math.abs(e.clientY - startY) > 10) {
      cancel();
    }
  }, { passive: true });

  liEl.addEventListener("pointerup", cancel, { passive: true });
  liEl.addEventListener("pointercancel", cancel, { passive: true });
  liEl.addEventListener("pointerleave", cancel, { passive: true });
  liEl.addEventListener("contextmenu", (e) => {
    if (liEl.dataset.skipJustTriggered === "1" || timer) {
      e.preventDefault();
    }
  });
}

function skipRhythmItem(itemId, poolType, liEl) {
  const pool = poolType === "special" ? state.specials : (state.activeTab === "leave" ? getActiveLeaveList() : state.items[state.activeTab]);
  const target = pool.find((i) => i.id === itemId);
  if (!target) return;
  target.skipped = true;
  target.checked = false;
  saveState();
  if (liEl) {
    liEl.classList.remove("checked");
    liEl.classList.add("skipped");
    liEl.setAttribute("aria-checked", "false");
    triggerSkipXBurst(liEl);
  }
  updateTabBadges();
  renderProgress("static");
  renderExtrasProgress();
}

const SCREEN_SHELL_META = {
  hub:       { mark: "✦",  title: "Day Rhythm Hub",    hint: "7:00 AM rollover • Saves on this device" },
  rhythm:    { mark: "⚡", title: "Daily Rhythm",      hint: "7:00 AM rollover • Hold any item to Skip (✕)" },
  todo:      { mark: "📜", title: "To-Do List",        hint: "→ Quest for Side Quests • Add to Day syncs Daily Rhythm • Hold to Skip" },
  budget:    { mark: "⚖️", title: "Budget & Shopping", hint: "Living monthly planner • Saves on this device" },
  sports:    { mark: "🏟️", title: "Sports Center",     hint: "All times Central Time (CT) • Win probability only" },
  reference: { mark: "📚", title: "Reference",         hint: "Future Car Parts synced live with Shopping" },
  scripture: { mark: "📖", title: "Daily Scripture",   hint: "Rotates daily at 7:00 AM • Offline-ready" },
  pills:     { mark: "💊", title: "Pill Tracker",      hint: "Editable counts & refill dates • Saves on this device" },
  analyzer:  { mark: "◔", title: "Budget Analyzer",   hint: "Tap any slice or legend pill for category breakdown" },
  runner:    { mark: "🕊️", title: "Matt & Annie Run",  hint: "Tap canvas or Space to jump • Tag the dove for +25" },
  hobbies:   { mark: "🧭", title: "Side Quests",       hint: "10 categories • 3-Bucket Project Workspaces & Live Sync" },
  laverne:   { mark: "🚗", title: "LaVerne",           hint: "1997 Cadillac DeVille • 9 Build Wings & Garage Codec" },
  garage:    { mark: "📟", title: "GARAGE CODEC",      hint: "LaVerne Diagnostics • Synced w/ Procurement" }
};

const globalBrandMark = document.getElementById("globalBrandMark");
const globalBrandTitle = document.getElementById("globalBrandTitle");
const globalFooterHint = document.getElementById("globalFooterHint");
const globalBackBtn = document.getElementById("globalBackBtn");
const globalMenuBtn = document.getElementById("globalMenuBtn");
const quickJumpDrawer = document.getElementById("quickJumpDrawer");
const quickJumpBackdrop = document.getElementById("quickJumpBackdrop");
const quickJumpClose = document.getElementById("quickJumpClose");

function syncGlobalShell(screenKey) {
  const meta = SCREEN_SHELL_META[screenKey] || SCREEN_SHELL_META.hub;
  if (globalBrandMark) globalBrandMark.textContent = meta.mark;
  if (globalBrandTitle) globalBrandTitle.textContent = meta.title;
  if (globalFooterHint) globalFooterHint.textContent = meta.hint;
  document.querySelectorAll("[data-qj-target]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.qjTarget === screenKey);
  });
}

function syncQuickJumpBadges() {
  const todoBadge = document.getElementById("qjBadgeTodo");
  const budgetBadge = document.getElementById("qjBadgeBudget");
  if (todoBadge && typeof todoState !== "undefined" && todoState && Array.isArray(todoState.items)) {
    const pendCnt = todoState.items.filter((it) => it && it.cat === "pending" && !it.checked && !it.skipped).length;
    todoBadge.textContent = String(pendCnt);
    todoBadge.classList.toggle("hidden", pendCnt <= 0);
  }
  if (budgetBadge && typeof getRolledOverPendingBills === "function") {
    const rolledCnt = getRolledOverPendingBills().length;
    budgetBadge.textContent = String(rolledCnt);
    budgetBadge.classList.toggle("hidden", rolledCnt <= 0);
  }
}

function setQuickJumpOpen(open) {
  if (!quickJumpDrawer || !quickJumpBackdrop) return;
  if (open) syncQuickJumpBadges();
  quickJumpDrawer.classList.toggle("open", open);
  quickJumpBackdrop.classList.toggle("open", open);
  quickJumpDrawer.setAttribute("aria-hidden", String(!open));
  if (globalMenuBtn) globalMenuBtn.setAttribute("aria-expanded", String(open));
  if (floatingMenuBubble) floatingMenuBubble.setAttribute("aria-expanded", String(open));
}

// Universal Quick-Capture inside ☰ Menu Drawer
const qjQuickAddForm = document.getElementById("qjQuickAddForm");
const qjQuickAddInput = document.getElementById("qjQuickAddInput");
const qjQuickAddTarget = document.getElementById("qjQuickAddTarget");
if (qjQuickAddForm && qjQuickAddInput && qjQuickAddTarget) {
  qjQuickAddForm.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const text = qjQuickAddInput.value.trim();
    if (!text) return;
    const target = qjQuickAddTarget.value || "todo:today";
    const emoji = (typeof autoContextEmoji === "function") ? autoContextEmoji(text, "✨") : "✨";
    qjQuickAddInput.value = "";

    if (target.startsWith("todo_iso:")) {
      const iso = target.slice(9);
      const _tIso = typeof getTodayISO === "function" ? getTodayISO() : "";
      const _mIso = typeof getWeekDaysMeta === "function" ? getWeekDaysMeta(1)[6].iso : "";
      if (_tIso && _mIso && (iso < _tIso || iso > _mIso)) return;
      const dt = typeof parseISODate === "function" ? parseISODate(iso) : null;
      const cat = dt ? TODO_DAY_KEYS[dt.getDay()] : TODAY_WEEKDAY_KEY;
      const isToday = iso === _tIso;
      todoState.items.unshift({
        id: "td_qa_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
        emoji,
        text,
        cat,
        dueDate: iso,
        assignedDay: cat,
        assignedDateLabel: dt ? ((isToday ? "Today" : (TODO_DAY_SHORT[cat].charAt(0) + TODO_DAY_SHORT[cat].slice(1).toLowerCase())) + " • " + _MW_MONTHS[dt.getMonth()] + " " + dt.getDate()) : "",
        rhythmBlock: isToday ? "morning" : "",
        checked: false,
        skipped: false,
        rolledFrom: ""
      });
      saveTodoState();
      if (typeof syncDailyRhythmMirrorViews === "function") syncDailyRhythmMirrorViews();
      renderTodoList();
      syncQuickJumpBadges();
      if (typeof showActionToast === "function") showActionToast('Quick-added "' + text + '" → To-Do', null, null);
      return;
    }
              if (target.startsWith("todo:")) {
      const sub = target.slice(5);
      const cat = sub === "today" ? (typeof TODAY_WEEKDAY_KEY !== "undefined" ? TODAY_WEEKDAY_KEY : "monday") : sub;
      const qaDue = sub === "today"
        ? (typeof getTodayISO === "function" ? getTodayISO() : "")
        : (TODO_DAY_KEYS.includes(cat) && typeof getISOForWeekdayInOffset === "function" ? getISOForWeekdayInOffset(cat, todoWeekOffset) : "");
      todoState.items.unshift({
        id: "td_qa_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
        emoji,
        text,
        cat,
        dueDate: qaDue,
        checked: false,
        skipped: false,
        rolledFrom: ""
      });
      saveTodoState();
      renderTodoList();
      syncQuickJumpBadges();
      showActionToast('Added "' + text + '" → To-Do (' + cat.toUpperCase() + ')', "View To-Do →", () => {
        setQuickJumpOpen(false);
        showScreen("todo", true);
      });
    } else if (target === "procurement" || target === "store_trips") {
      if (typeof window.addStoreListItem === "function") {
        window.addStoreListItem("Miscellaneous", { title: text, amount: 0, planned: false });
      }
      if (typeof window.renderStoreTripsView === "function") window.renderStoreTripsView();
      syncQuickJumpBadges();
      showActionToast('Added "' + text + '" → Store Trips (Miscellaneous)', "View Store Trips →", () => {
        setQuickJumpOpen(false);
        showScreen("budget", true);
        if (typeof switchBudgetMode === "function") switchBudgetMode("store_trips");
      });
    } else if (target === "sidequests") {
      if (typeof hobbiesState !== "undefined" && hobbiesState && Array.isArray(hobbiesState.projects)) {
        let proj = hobbiesState.projects.find((p) => p.id === "hp_personal_gear" || p.cat === "personal") || hobbiesState.projects[0];
        if (proj) {
          proj.items.unshift({
            id: "hi_qa_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
            emoji,
            title: text,
            amount: 0,
            status: "idea",
            procurementId: null
          });
          if (typeof saveHobbiesState === "function") saveHobbiesState();
          if (typeof renderHobbiesScreen === "function") renderHobbiesScreen();
        }
      }
      showActionToast('Added "' + text + '" → Side Quests', "View Side Quests →", () => {
        setQuickJumpOpen(false);
        showScreen("hobbies", true);
      });
    } else if (target === "garage") {
      if (typeof garageState !== "undefined" && garageState) {
        if (!Array.isArray(garageState.customNodes)) garageState.customNodes = [];
        const newId = "gc_custom_" + Date.now();
        garageState.customNodes.unshift({
          id: newId,
          procId: null,
          label: text.toUpperCase(),
          shortLabel: text.toUpperCase(),
          cat: "wishlist",
          x: 50,
          y: 52,
          defaultTier: "pending",
          defaultAmount: 0,
          spec: "QUICK-CAPTURED GARAGE ITEM"
        });
        garageState.tiers[newId] = "pending";
        garageState.selectedId = newId;
        if (typeof saveGarageState === "function") saveGarageState();
        if (typeof renderGarageCodec === "function") renderGarageCodec(false);
      }
      showActionToast('Added "' + text + '" → GARAGE CODEC', "View Codec →", () => {
        setQuickJumpOpen(false);
        if (typeof openGarageCodecScreen === "function") openGarageCodecScreen();
        else showScreen("garage", true);
      });
    }
  });
}

// Quick JSON Backup / Restore inside ☰ Menu Drawer
const qjExportBackupBtn = document.getElementById("qjExportBackupBtn");
const qjImportBackupBtn = document.getElementById("qjImportBackupBtn");
const qjExportIcsBtn = document.getElementById("qjExportIcsBtn");
if (qjExportIcsBtn) {
  qjExportIcsBtn.addEventListener("click", () => {
    if (typeof exportDayRhythmICS === "function") exportDayRhythmICS();
  });
}
const qjImportFileInput = document.getElementById("qjImportFileInput");
if (qjExportBackupBtn) {
  qjExportBackupBtn.addEventListener("click", () => {
    if (typeof window.downloadDayRhythmBackup === "function") {
      window.downloadDayRhythmBackup();
    }
  });
}
if (qjImportBackupBtn && qjImportFileInput) {
  qjImportBackupBtn.addEventListener("click", () => qjImportFileInput.click());
  qjImportFileInput.addEventListener("change", () => {
    const file = qjImportFileInput.files && qjImportFileInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ""));
        const map = (parsed && parsed.data && typeof parsed.data === "object") ? parsed.data : parsed;
        if (!map || typeof map !== "object" || Array.isArray(map)) {
          throw new Error("Invalid backup format");
        }
        let count = 0;
        Object.keys(map).forEach((k) => {
          if (typeof map[k] === "string") {
            window.localStorage.setItem(k, map[k]);
            count++;
          }
        });
        if (!count) throw new Error("No valid keys found");
        showActionToast("Restored " + count + " datasets — reloading...", null, null);
        setTimeout(() => window.location.reload(), 500);
      } catch (err) {
        showActionToast("Invalid backup JSON file", null, null);
      } finally {
        qjImportFileInput.value = "";
      }
    };
    reader.readAsText(file);
  });
}

const floatingMenuBubble = document.getElementById("floatingMenuBubble");
if (globalMenuBtn) {
  globalMenuBtn.addEventListener("click", () => {
    const isOpen = quickJumpDrawer && quickJumpDrawer.classList.contains("open");
    setQuickJumpOpen(!isOpen);
  });
}
if (floatingMenuBubble) {
  floatingMenuBubble.addEventListener("click", () => {
    const isOpen = quickJumpDrawer && quickJumpDrawer.classList.contains("open");
    setQuickJumpOpen(!isOpen);
  });
}
if (quickJumpClose) quickJumpClose.addEventListener("click", () => setQuickJumpOpen(false));
if (quickJumpBackdrop) quickJumpBackdrop.addEventListener("click", () => setQuickJumpOpen(false));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && quickJumpDrawer && quickJumpDrawer.classList.contains("open")) {
    setQuickJumpOpen(false);
  }
});
document.querySelectorAll("[data-qj-target]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const target = btn.dataset.qjTarget;
    setQuickJumpOpen(false);
    if (target === "sports") {
      sportsViewMode = "matchup";
    }
    showScreen(target, true);
  });
});
document.querySelectorAll("[data-qj-action]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const action = btn.dataset.qjAction;
    setQuickJumpOpen(false);
    if (action === "splitpay") {
      if (typeof openSplitPayModal === "function") openSplitPayModal();
    } else if (action === "procurement" || action === "store_trips") {
      showScreen("budget", true);
      if (typeof switchBudgetMode === "function") switchBudgetMode("store_trips");
    }
  });
});
const qjNewsFocusEl = document.getElementById("qjNewsFocusLink");
if (qjNewsFocusEl && typeof NEWS_FOCUS_URL === "string" && NEWS_FOCUS_URL.trim()) {
  qjNewsFocusEl.href = NEWS_FOCUS_URL.trim();
}
if (qjNewsFocusEl) {
  qjNewsFocusEl.addEventListener("click", (ev) => {
    if (typeof window.__openEmbeddedNewsFocus === "function") {
      ev.preventDefault();
      setQuickJumpOpen(false);
      window.__openEmbeddedNewsFocus();
    }
  });
}

// === v4.3.0 BUDGET ANALYZER (Floating 3D Pie Chart + Codex Leader Lines) ===
const BA_CATEGORIES = [
  { key: "housing_must", label: "Housing & Essentials", short: "Essentials", top: "#f0c869", topHi: "#fae4a2", side: "#876a22", glow: "rgba(248, 222, 140, 0.52)", border: "rgba(248, 222, 140, 0.74)", text: "#fdf0c4" },
  { key: "auto",         label: "Car & Auto",           short: "Car & Auto", top: "#f59e56", topHi: "#fdba74", side: "#8a4e10", glow: "rgba(253, 186, 116, 0.50)", border: "rgba(253, 186, 116, 0.72)", text: "#ffe0b0" },
  { key: "pets",         label: "Pets & Health",        short: "Pets",       top: "#2dd4bf", topHi: "#5eead4", side: "#115e59", glow: "rgba(45, 212, 191, 0.48)", border: "rgba(94, 234, 212, 0.70)", text: "#99f6e4" },
  { key: "subs_bills",   label: "Bills & Subs",         short: "Bills/Subs", top: "#58c4e8", topHi: "#7dd3fc", side: "#1b6380", glow: "rgba(125, 211, 252, 0.48)", border: "rgba(125, 211, 252, 0.70)", text: "#bae6fd" },
  { key: "savings",      label: "Savings & Goals",      short: "Savings",    top: "#22c55e", topHi: "#4ade80", side: "#166534", glow: "rgba(52, 211, 153, 0.52)", border: "rgba(74, 222, 128, 0.76)", text: "#bbf7d0" },
  { key: "split_pay",    label: "Split-to-Pay / Pay Later", short: "Split-Pay", top: "#a855f7", topHi: "#c084fc", side: "#581c87", glow: "rgba(168, 85, 247, 0.50)", border: "rgba(192, 132, 252, 0.74)", text: "#e9d5ff" },
  { key: "additional_bills", label: "Additional Bills",   short: "Add'l Bills", top: "#fb923c", topHi: "#fdba74", side: "#9a3412", glow: "rgba(251, 146, 60, 0.50)",  border: "rgba(253, 186, 116, 0.74)", text: "#ffedd5" },
  { key: "unplanned_spend",  label: "Unplanned Expenses", short: "Unplanned",   top: "#f43f5e", topHi: "#fb7185", side: "#881337", glow: "rgba(244, 63, 94, 0.52)",   border: "rgba(251, 113, 133, 0.76)", text: "#ffe4e6" },
  { key: "personal",         label: "Personal & Flex",    short: "Personal",    top: "#f472b6", topHi: "#fda4af", side: "#831843", glow: "rgba(253, 164, 175, 0.46)", border: "rgba(253, 164, 175, 0.68)", text: "#fecdd3" }
];

let baScope = "check"; // "check" | "monthly"
let baSelectedKey = null;

function classifyBudgetAnalyzerBill(item) {
  const name = String((item && item.name) || "").toLowerCase();
  const note = String((item && item.note) || "").toLowerCase();
  const cat = String((item && item.cat) || "").toLowerCase();
  const combined = name + " " + note;
  const expBucket = (item && item.expenseBucket) ? String(item.expenseBucket) : "";
  if (expBucket === "unplanned") return "unplanned_spend";
  if ((item && item.isSplitPay) || /\b(afterpay|sezzlecash|split-to-pay|split pay|pay in 4)\b/.test(combined)) return "split_pay";
  if (/\b(savings|reserve|set-aside|giving|service|wrap)\b/.test(combined) || cat === "savings") return "savings";
  if (expBucket === "additional") return "additional_bills";
  if (/\b(progressive|auto insurance|car|oil|tire|brake|radiator|laverne|cadillac|engine|tint|strut)\b/.test(combined) || cat === "car") return "auto";
  if (/\b(annie|pebbles|rocko|poppy|dozer|vca|vet|doctor|meds|adrenal|pet|aquarium|fish)\b/.test(combined) || cat === "pets_health") return "pets";
  if (/\b(rent|food|gas|groceries|court|legal|ticket|fine|electric|water|utility|utilities)\b/.test(combined)) return "housing_must";
  if (/\b(public storage|storage|straight talk|phone|spotify|gemini|faithgpt|sezzle|prime|amazon|subscription|netflix|hulu|icloud|youtube|membership|monthly bill)\b/.test(combined) || (item && item.isSub) || cat === "bills") return "subs_bills";
  if (cat === "non_negotiable") return "housing_must";
  return "personal";
}

function gatherBudgetAnalyzerBills() {
  if (baScope === "monthly") {
    const out = [];
    const dr = (typeof expensesDrawerState !== "undefined" && expensesDrawerState) ? expensesDrawerState : null;
    if (dr && Array.isArray(dr.everyCheck)) {
      dr.everyCheck.forEach((it) => {
        if (!it || /hidden costs/i.test(String(it.name || ""))) return;
        const amt = Number(it.amount) || 0;
        if (amt <= 0) return;
        const isOncePerMo = /1\s*check\/mo/i.test(String(it.note || ""));
        out.push({
          name: it.name,
          note: it.note || "",
          amount: isOncePerMo ? amt : amt * 2,
          paid: false,
          isSub: Boolean(it.isSub)
        });
      });
    }
    if (dr && Array.isArray(dr.monthly)) {
      dr.monthly.forEach((it) => {
        const amt = Number(it && it.amount) || 0;
        if (amt <= 0) return;
        out.push({
          name: it.name,
          note: it.note || "",
          amount: amt,
          paid: false,
          isSub: Boolean(it.isSub)
        });
      });
    }
    return { title: "Monthly Recurring", bills: out };
  }

  // Active Paycheck scope — live budgetState.expenses
  const activePc = (typeof getActivePaycheck === "function") ? getActivePaycheck() : null;
  const pcId = activePc ? activePc.id : (budgetState && budgetState.activePaycheckId);
  const list = (budgetState && Array.isArray(budgetState.expenses))
    ? budgetState.expenses.filter((ex) => ex && ex.paycheckId === pcId && !ex.isCredit && !ex.held && !(ex.paid && ex.paidPriorCheck) && (Number(ex.amount) || 0) > 0)
    : [];
  const label = activePc ? (activePc.name + " Check") : "Active Paycheck";
  return { title: label, bills: list };
}

function computeBudgetAnalyzerSlices() {
  const { title, bills } = gatherBudgetAnalyzerBills();
  const buckets = new Map();
  BA_CATEGORIES.forEach((c) => buckets.set(c.key, { meta: c, total: 0, bills: [] }));
  let grandTotal = 0;
  let paidCount = 0;
  bills.forEach((b) => {
    const amt = Number(b.amount) || 0;
    if (amt <= 0) return;
    const k = classifyBudgetAnalyzerBill(b);
    const slot = buckets.get(k) || buckets.get("personal");
    slot.total += amt;
    slot.bills.push(b);
    grandTotal += amt;
    if (b.paid) paidCount++;
  });
  const rawSlices = [];
  BA_CATEGORIES.forEach((c) => {
    const slot = buckets.get(c.key);
    if (slot && slot.total > 0) {
      rawSlices.push({
        key: c.key,
        meta: c,
        total: slot.total,
        pct: grandTotal > 0 ? (slot.total / grandTotal) * 100 : 0,
        bills: slot.bills.slice().sort((a, b) => (Number(b.amount) || 0) - (Number(a.amount) || 0))
      });
    }
  });
  rawSlices.sort((a, b) => b.total - a.total);
  return { title, grandTotal, billCount: bills.length, paidCount, slices: rawSlices };
}

function renderBudgetAnalyzer() {
  const svg = document.getElementById("baPieSvg");
  const legendEl = document.getElementById("baLegendWrap");
  const scopeLbl = document.getElementById("baScopeLabel");
  const totalEl = document.getElementById("baTotalAmount");
  const countEl = document.getElementById("baBillCount");
  const hintEl = document.getElementById("baStageHint");
  const checkBtn = document.getElementById("baScopeCheckBtn");
  const monthlyBtn = document.getElementById("baScopeMonthlyBtn");
  if (!svg || !legendEl) return;

  if (checkBtn) {
    checkBtn.classList.toggle("is-active", baScope === "check");
    checkBtn.setAttribute("aria-selected", String(baScope === "check"));
  }
  if (monthlyBtn) {
    monthlyBtn.classList.toggle("is-active", baScope === "monthly");
    monthlyBtn.setAttribute("aria-selected", String(baScope === "monthly"));
  }

  const data = computeBudgetAnalyzerSlices();
  if (scopeLbl) scopeLbl.textContent = data.title;
  if (totalEl) totalEl.textContent = "$" + data.grandTotal.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (countEl) {
    countEl.textContent = baScope === "check"
      ? (data.billCount + " bills • " + data.paidCount + " paid")
      : (data.billCount + " recurring");
  }

  if (baSelectedKey && !data.slices.some((s) => s.key === baSelectedKey)) {
    baSelectedKey = null;
  }
  if (hintEl) {
    hintEl.style.opacity = baSelectedKey ? "0" : "0.86";
  }

  const NS = "http://www.w3.org/2000/svg";
  svg.innerHTML = "";

  const defs = document.createElementNS(NS, "defs");
  // Soft floating floor shadow gradient
  const flGrad = document.createElementNS(NS, "radialGradient");
  flGrad.setAttribute("id", "baFloorShadow");
  flGrad.setAttribute("cx", "50%");
  flGrad.setAttribute("cy", "50%");
  flGrad.setAttribute("r", "50%");
  flGrad.innerHTML =
    '<stop offset="0%" stop-color="rgba(0,0,0,0.72)"/>' +
    '<stop offset="58%" stop-color="rgba(0,0,0,0.34)"/>' +
    '<stop offset="100%" stop-color="rgba(0,0,0,0)"/>';
  defs.appendChild(flGrad);

  // Gold highlight filter for selected slice
  const glowF = document.createElementNS(NS, "filter");
  glowF.setAttribute("id", "baGoldGlow");
  glowF.setAttribute("x", "-25%");
  glowF.setAttribute("y", "-25%");
  glowF.setAttribute("width", "150%");
  glowF.setAttribute("height", "150%");
  glowF.innerHTML = '<feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#f6d67a" flood-opacity="0.45"/>';
  defs.appendChild(glowF);

  // Per-category top face linear gradients
  BA_CATEGORIES.forEach((c) => {
    const lg = document.createElementNS(NS, "linearGradient");
    lg.setAttribute("id", "baGrad_" + c.key);
    lg.setAttribute("x1", "0%");
    lg.setAttribute("y1", "0%");
    lg.setAttribute("x2", "0%");
    lg.setAttribute("y2", "100%");
    lg.innerHTML =
      '<stop offset="0%" stop-color="' + c.topHi + '"/>' +
      '<stop offset="55%" stop-color="' + c.top + '"/>' +
      '<stop offset="100%" stop-color="' + c.side + '"/>';
    defs.appendChild(lg);
  });
  svg.appendChild(defs);

  // Background click absorber to clear selection
  const bgHit = document.createElementNS(NS, "rect");
  bgHit.setAttribute("x", "0");
  bgHit.setAttribute("y", "0");
  bgHit.setAttribute("width", "360");
  bgHit.setAttribute("height", "306");
  bgHit.setAttribute("fill", "transparent");
  bgHit.addEventListener("click", () => {
    if (baSelectedKey !== null) {
      baSelectedKey = null;
      renderBudgetAnalyzer();
    }
  });
  svg.appendChild(bgHit);

  if (!data.slices.length) {
    const emp = document.createElementNS(NS, "text");
    emp.setAttribute("x", "180");
    emp.setAttribute("y", "156");
    emp.setAttribute("text-anchor", "middle");
    emp.setAttribute("fill", "#d8c496");
    emp.setAttribute("font-size", "13");
    emp.textContent = "No bills found for this view";
    svg.appendChild(emp);
    legendEl.innerHTML = "";
    const detailWrapEmpty = document.getElementById("baDetailListWrap");
    if (detailWrapEmpty) detailWrapEmpty.innerHTML = "";
    return;
  }

  // True 3D floating pie geometry
  const cx = 180, cy = 152, rx = 92, ry = 58, depth = 22;

  // Floating shadow ellipse beneath the 3D cylinder
  const floorShadow = document.createElementNS(NS, "ellipse");
  floorShadow.setAttribute("cx", String(cx));
  floorShadow.setAttribute("cy", String(cy + depth + 18));
  floorShadow.setAttribute("rx", String(rx + 6));
  floorShadow.setAttribute("ry", "24");
  floorShadow.setAttribute("fill", "url(#baFloorShadow)");
  svg.appendChild(floorShadow);

  // Compute angular geometry starting from -90 deg (top)
  let curAngle = -Math.PI / 2;
  const geom = data.slices.map((sl) => {
    const sweep = (sl.pct / 100) * Math.PI * 2;
    const startA = curAngle;
    const endA = curAngle + sweep;
    const midA = startA + sweep / 2;
    curAngle = endA;
    const isSel = baSelectedKey === sl.key;
    const explode = isSel ? 10 : 0;
    const ox = Math.cos(midA) * explode;
    const oy = Math.sin(midA) * (explode * 0.68);
    return { sl, startA, endA, midA, sweep, isSel, ox, oy };
  });

  // Helper: split any arc to its front-facing (0..PI) segments for 3D side skirt extrusion
  function getFrontArcSegments(a0, a1) {
    const segs = [];
    const twoPi = Math.PI * 2;
    // Normalize into [-PI/2, 3*PI/2]
    const step = Math.PI / 48;
    let inFront = false;
    let sStart = a0;
    for (let a = a0; a <= a1 + 0.0001; a += step) {
      const clamped = Math.min(a, a1);
      const norm = ((clamped % twoPi) + twoPi) % twoPi;
      const front = norm >= 0 && norm <= Math.PI;
      if (front && !inFront) {
        sStart = clamped;
        inFront = true;
      } else if (!front && inFront) {
        segs.push([sStart, clamped]);
        inFront = false;
      }
    }
    if (inFront) segs.push([sStart, a1]);
    return segs;
  }

  // Pass 1: 3D Extruded Side Skirts (sorted by sin(midA) back-to-front)
  const sideOrder = geom.slice().sort((a, b) => Math.sin(a.midA) - Math.sin(b.midA));
  sideOrder.forEach((g) => {
    const frontSegs = getFrontArcSegments(g.startA, g.endA);
    const dim = baSelectedKey && !g.isSel;
    frontSegs.forEach(([fa0, fa1]) => {
      if (fa1 - fa0 < 0.005) return;
      const x0 = cx + g.ox + rx * Math.cos(fa0);
      const y0 = cy + g.oy + ry * Math.sin(fa0);
      const x1 = cx + g.ox + rx * Math.cos(fa1);
      const y1 = cy + g.oy + ry * Math.sin(fa1);
      const large = (fa1 - fa0) > Math.PI ? 1 : 0;
      const d = [
        "M", x0.toFixed(2), y0.toFixed(2),
        "A", rx, ry, 0, large, 1, x1.toFixed(2), y1.toFixed(2),
        "L", x1.toFixed(2), (y1 + depth).toFixed(2),
        "A", rx, ry, 0, large, 0, x0.toFixed(2), (y0 + depth).toFixed(2),
        "Z"
      ].join(" ");
      const p = document.createElementNS(NS, "path");
      p.setAttribute("d", d);
      p.setAttribute("fill", g.sl.meta.side);
      p.setAttribute("stroke", "rgba(8, 10, 16, 0.72)");
      p.setAttribute("stroke-width", "1");
      p.setAttribute("opacity", dim ? "0.45" : "0.96");
      p.style.cursor = "pointer";
      p.addEventListener("click", (ev) => {
        ev.stopPropagation();
        baSelectedKey = (baSelectedKey === g.sl.key) ? null : g.sl.key;
        renderBudgetAnalyzer();
      });
      svg.appendChild(p);
    });
  });

  // Pass 2: Top Pie Faces (unselected first, selected on top)
  const topOrder = geom.slice().sort((a, b) => (a.isSel ? 1 : 0) - (b.isSel ? 1 : 0));
  topOrder.forEach((g) => {
    const dim = baSelectedKey && !g.isSel;
    const x0 = cx + g.ox + rx * Math.cos(g.startA);
    const y0 = cy + g.oy + ry * Math.sin(g.startA);
    const x1 = cx + g.ox + rx * Math.cos(g.endA);
    const y1 = cy + g.oy + ry * Math.sin(g.endA);
    let d;
    if (g.sweep >= Math.PI * 1.999) {
      d = [
        "M", (cx + g.ox - rx).toFixed(2), (cy + g.oy).toFixed(2),
        "A", rx, ry, 0, 1, 1, (cx + g.ox + rx).toFixed(2), (cy + g.oy).toFixed(2),
        "A", rx, ry, 0, 1, 1, (cx + g.ox - rx).toFixed(2), (cy + g.oy).toFixed(2),
        "Z"
      ].join(" ");
    } else {
      const large = g.sweep > Math.PI ? 1 : 0;
      d = [
        "M", (cx + g.ox).toFixed(2), (cy + g.oy).toFixed(2),
        "L", x0.toFixed(2), y0.toFixed(2),
        "A", rx, ry, 0, large, 1, x1.toFixed(2), y1.toFixed(2),
        "Z"
      ].join(" ");
    }
    const face = document.createElementNS(NS, "path");
    face.setAttribute("d", d);
    face.setAttribute("fill", "url(#baGrad_" + g.sl.key + ")");
    face.setAttribute("stroke", g.isSel ? "#fff2c2" : "rgba(10, 12, 18, 0.84)");
    face.setAttribute("stroke-width", g.isSel ? "1.8" : "1.15");
    face.setAttribute("opacity", dim ? "0.48" : "0.98");
    if (g.isSel) face.setAttribute("filter", "url(#baGoldGlow)");
    face.style.cursor = "pointer";
    face.addEventListener("click", (ev) => {
      ev.stopPropagation();
      baSelectedKey = (baSelectedKey === g.sl.key) ? null : g.sl.key;
      renderBudgetAnalyzer();
    });
    svg.appendChild(face);
  });

  // Pass 3: Interactive Codex-Style Leader Line & Callout Card for selected slice
  const selG = geom.find((g) => g.isSel);
  if (selG) {
    const anchorX = cx + selG.ox + (rx * 0.72) * Math.cos(selG.midA);
    const anchorY = cy + selG.oy + (ry * 0.72) * Math.sin(selG.midA);
    const goRight = Math.cos(selG.midA) >= 0;
    const goTop = Math.sin(selG.midA) < 0.15;

    const elbowX = cx + selG.ox + (rx + 18) * Math.cos(selG.midA);
    const elbowY = goTop ? Math.max(46, Math.min(82, cy + selG.oy + (ry + 18) * Math.sin(selG.midA))) : Math.min(256, Math.max(226, cy + selG.oy + (ry + 28) * Math.sin(selG.midA)));
    const boxW = 158;
    const boxH = 54;
    const boxX = goRight ? (360 - boxW - 10) : 10;
    const boxY = goTop ? 10 : (306 - boxH - 10);
    const shelfY = goTop ? (boxY + boxH) : boxY;
    const shelfX = goRight ? (boxX + 18) : (boxX + boxW - 18);

    // Leader line polyline with animated draw-in
    const leader = document.createElementNS(NS, "polyline");
    leader.setAttribute("class", "ba-codex-line");
    leader.setAttribute("points", [
      anchorX.toFixed(1) + "," + anchorY.toFixed(1),
      Math.max(18, Math.min(342, elbowX)).toFixed(1) + "," + elbowY.toFixed(1),
      shelfX.toFixed(1) + "," + shelfY.toFixed(1)
    ].join(" "));
    leader.setAttribute("fill", "none");
    leader.setAttribute("stroke", selG.sl.meta.topHi);
    leader.setAttribute("stroke-width", "1.6");
    leader.setAttribute("stroke-linecap", "round");
    leader.setAttribute("stroke-linejoin", "round");
    svg.appendChild(leader);

    // Anchor target ring + core dot on the slice
    const ring = document.createElementNS(NS, "circle");
    ring.setAttribute("cx", anchorX.toFixed(1));
    ring.setAttribute("cy", anchorY.toFixed(1));
    ring.setAttribute("r", "5.5");
    ring.setAttribute("fill", "rgba(10,12,20,0.65)");
    ring.setAttribute("stroke", selG.sl.meta.topHi);
    ring.setAttribute("stroke-width", "1.4");
    svg.appendChild(ring);

    const dot = document.createElementNS(NS, "circle");
    dot.setAttribute("cx", anchorX.toFixed(1));
    dot.setAttribute("cy", anchorY.toFixed(1));
    dot.setAttribute("r", "2.4");
    dot.setAttribute("fill", "#fff6d6");
    svg.appendChild(dot);

    // Frosted obsidian/gold Codex callout card
    const callG = document.createElementNS(NS, "g");
    callG.setAttribute("class", "ba-codex-card");

    const rect = document.createElementNS(NS, "rect");
    rect.setAttribute("x", String(boxX));
    rect.setAttribute("y", String(boxY));
    rect.setAttribute("width", String(boxW));
    rect.setAttribute("height", String(boxH));
    rect.setAttribute("rx", "9");
    rect.setAttribute("fill", "rgba(12, 15, 24, 0.92)");
    rect.setAttribute("stroke", selG.sl.meta.border);
    rect.setAttribute("stroke-width", "1.25");
    callG.appendChild(rect);

    const tCat = document.createElementNS(NS, "text");
    tCat.setAttribute("x", String(boxX + 10));
    tCat.setAttribute("y", String(boxY + 16));
    tCat.setAttribute("fill", selG.sl.meta.text);
    tCat.setAttribute("font-size", "10.5");
    tCat.setAttribute("font-weight", "800");
    tCat.setAttribute("letter-spacing", "0.04em");
    const _svgCatLbl = selG.sl.meta.label.length > 20 ? selG.sl.meta.short : selG.sl.meta.label;
    tCat.textContent = _svgCatLbl.toUpperCase();
    callG.appendChild(tCat);

    const tVal = document.createElementNS(NS, "text");
    tVal.setAttribute("x", String(boxX + 10));
    tVal.setAttribute("y", String(boxY + 33));
    tVal.setAttribute("fill", "#fff6dc");
    tVal.setAttribute("font-size", "13");
    tVal.setAttribute("font-weight", "800");
    const amtStr = "$" + selG.sl.total.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    tVal.textContent = selG.sl.pct.toFixed(1) + "%  •  " + amtStr;
    callG.appendChild(tVal);

    const topNames = selG.sl.bills.slice(0, 2).map((b) => b.name).join(", ");
    const extraCnt = selG.sl.bills.length > 2 ? (" +" + (selG.sl.bills.length - 2)) : "";
    let subTxt = selG.sl.bills.length + (selG.sl.bills.length === 1 ? " bill: " : " bills: ") + topNames + extraCnt;
    if (subTxt.length > 27) subTxt = subTxt.slice(0, 25) + "…";
    const tSub = document.createElementNS(NS, "text");
    tSub.setAttribute("x", String(boxX + 10));
    tSub.setAttribute("y", String(boxY + 46));
    tSub.setAttribute("fill", "rgba(226, 214, 186, 0.78)");
    tSub.setAttribute("font-size", "9.3");
    tSub.setAttribute("font-weight", "600");
    tSub.textContent = subTxt;
    callG.appendChild(tSub);

    svg.appendChild(callG);
  }

  // Render bottom pill-style color chart legend
  legendEl.innerHTML = "";
  data.slices.forEach((sl) => {
    const pill = document.createElement("button");
    pill.type = "button";
    pill.className = "ba-legend-pill" + (baSelectedKey === sl.key ? " is-selected" : "");
    pill.style.setProperty("--ba-dot", sl.meta.top);
    pill.style.setProperty("--ba-border", sl.meta.border);
    pill.style.setProperty("--ba-glow", sl.meta.glow);
    pill.style.setProperty("--ba-text", sl.meta.text);
    const shortAmt = "$" + Math.round(sl.total).toLocaleString("en-US");
    pill.innerHTML =
      '<span class="ba-pill-dot" aria-hidden="true"></span>' +
      '<span class="ba-pill-name">' + sl.meta.short + '</span>' +
      '<span class="ba-pill-pct">' + Math.round(sl.pct) + '%</span>' +
      '<span class="ba-pill-amt">' + shortAmt + '</span>';
    pill.addEventListener("click", (ev) => {
      ev.stopPropagation();
      baSelectedKey = (baSelectedKey === sl.key) ? null : sl.key;
      renderBudgetAnalyzer();
    });
    legendEl.appendChild(pill);
  });

  renderUnplannedBufferTargetCard();
  renderBudgetAnalyzerDetailList(data);

  if (typeof renderBudgetAnalyzerHobbyRollup === "function") {
    renderBudgetAnalyzerHobbyRollup(data);
  }
}

(function bindBudgetAnalyzerOnce() {
  const launchBtn = document.getElementById("budgetAnalyzerLaunchBtn");
  const checkBtn = document.getElementById("baScopeCheckBtn");
  const monthlyBtn = document.getElementById("baScopeMonthlyBtn");
  if (launchBtn) {
    launchBtn.addEventListener("click", () => {
      baSelectedKey = null;
      if (typeof showScreen === "function") showScreen("analyzer");
    });
  }
  if (checkBtn) {
    checkBtn.addEventListener("click", () => {
      baScope = "check";
      baSelectedKey = null;
      renderBudgetAnalyzer();
    });
  }
  if (monthlyBtn) {
    monthlyBtn.addEventListener("click", () => {
      baScope = "monthly";
      baSelectedKey = null;
      renderBudgetAnalyzer();
    });
  }
})();


function renderBudgetAnalyzerDetailList(data) {
  const wrap = document.getElementById("baDetailListWrap");
  if (!wrap) return;
  wrap.innerHTML = "";
  if (!data || !Array.isArray(data.slices) || !data.slices.length) return;

  const visibleSlices = baSelectedKey
    ? data.slices.filter((sl) => sl.key === baSelectedKey)
    : data.slices;

  const topBar = document.createElement("div");
  topBar.className = "ba-detail-topbar";
  const topTitle = document.createElement("span");
  topTitle.className = "ba-detail-topbar-title";
  topTitle.textContent = baSelectedKey
    ? ("Detailed Breakdown • " + (visibleSlices[0] ? visibleSlices[0].meta.label : "Category"))
    : "Detailed Category Breakdown";
  topBar.appendChild(topTitle);

  if (baSelectedKey) {
    const resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "ba-detail-reset-btn";
    resetBtn.textContent = "Show All Categories";
    resetBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      baSelectedKey = null;
      renderBudgetAnalyzer();
    });
    topBar.appendChild(resetBtn);
  }
  wrap.appendChild(topBar);

  visibleSlices.forEach((sl) => {
    const sec = document.createElement("section");
    sec.className = "ba-detail-section" + (baSelectedKey === sl.key ? " is-focused" : "");
    sec.style.setProperty("--ba-accent", sl.meta.top);
    sec.style.setProperty("--ba-border", sl.meta.border);
    sec.style.setProperty("--ba-text", sl.meta.text);

    const head = document.createElement("button");
    head.type = "button";
    head.className = "ba-detail-sec-head";
    head.title = "Tap to focus or show all categories";
    head.addEventListener("click", () => {
      baSelectedKey = (baSelectedKey === sl.key) ? null : sl.key;
      renderBudgetAnalyzer();
    });

    const headLeft = document.createElement("div");
    headLeft.className = "ba-detail-sec-left";
    const dot = document.createElement("span");
    dot.className = "ba-detail-sec-dot";
    dot.setAttribute("aria-hidden", "true");
    const nameSpan = document.createElement("span");
    nameSpan.className = "ba-detail-sec-name";
    nameSpan.textContent = sl.meta.label;
    const cntSpan = document.createElement("span");
    cntSpan.className = "ba-detail-sec-cnt";
    cntSpan.textContent = sl.bills.length + (sl.bills.length === 1 ? " item" : " items") + " • " + sl.pct.toFixed(1) + "%";
    headLeft.append(dot, nameSpan, cntSpan);

    const headAmt = document.createElement("span");
    headAmt.className = "ba-detail-sec-amt";
    headAmt.textContent = "$" + sl.total.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    head.append(headLeft, headAmt);
    sec.appendChild(head);

    const ul = document.createElement("ul");
    ul.className = "ba-detail-items";

    (sl.bills || []).forEach((b) => {
      const li = document.createElement("li");
      li.className = "ba-detail-item";

      const bullet = document.createElement("span");
      bullet.className = "ba-detail-bullet";
      bullet.setAttribute("aria-hidden", "true");
      bullet.textContent = "•";

      const itemBody = document.createElement("div");
      itemBody.className = "ba-detail-item-body";
      const itemName = document.createElement("span");
      itemName.className = "ba-detail-item-name";
      itemName.textContent = String(b.name || "Untitled item");
      itemBody.appendChild(itemName);
      if (b.due) {
        const itemDue = document.createElement("span");
        itemDue.className = "ba-detail-item-due";
        itemDue.textContent = String(b.due);
        itemBody.appendChild(itemDue);
      }

      const itemAmt = document.createElement("span");
      itemAmt.className = "ba-detail-item-amt";
      itemAmt.textContent = "$" + Number(b.amount || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

      li.append(bullet, itemBody, itemAmt);
      ul.appendChild(li);
    });

    sec.appendChild(ul);
    wrap.appendChild(sec);
  });
}


function computeUnplannedBufferTarget(expenses) {
  const list = Array.isArray(expenses) ? expenses : [];
  const byCheck = Object.create(null);
  let totalUnplanned = 0;
  let itemCount = 0;
  list.forEach((ex) => {
    if (!ex || ex.isCredit || ex.held) return;
    const bk = (typeof window.getExpenseBucket === "function") ? window.getExpenseBucket(ex) : ex.expenseBucket;
    if (bk !== "unplanned") return;
    const amt = Number(ex.amount) || 0;
    if (amt <= 0) return;
    const pcKey = ex.paycheckId || "__unassigned__";
    byCheck[pcKey] = (byCheck[pcKey] || 0) + amt;
    totalUnplanned += amt;
    itemCount += 1;
  });
  const trackedChecks = Object.keys(byCheck).length;
  const rollingAvg = trackedChecks > 0 ? (totalUnplanned / trackedChecks) : 0;
  return {
    rollingAvg: Math.round(rollingAvg * 100) / 100,
    totalUnplanned: Math.round(totalUnplanned * 100) / 100,
    trackedChecks,
    itemCount
  };
}
window.computeUnplannedBufferTarget = computeUnplannedBufferTarget;

function renderUnplannedBufferTargetCard() {
  const host = document.getElementById("baUnplannedBufferCard");
  if (!host) return;
  const exList = (typeof budgetState !== "undefined" && budgetState && Array.isArray(budgetState.expenses)) ? budgetState.expenses : [];
  const stats = computeUnplannedBufferTarget(exList);
  const avgStr = "$" + stats.rollingAvg.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const totStr = "$" + stats.totalUnplanned.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const subText = stats.trackedChecks > 0
    ? ("Rolling avg across " + stats.trackedChecks + " paycheck" + (stats.trackedChecks === 1 ? "" : "s") + " • " + stats.itemCount + " item" + (stats.itemCount === 1 ? "" : "s") + " (" + totStr + " total)")
    : "No unplanned spend logged yet — tag surprise expenses in Unplanned to calibrate your savings buffer.";
  host.innerHTML =
    '<div class="ba-buf-head">' +
      '<span class="ba-buf-title">⚡ Unplanned Buffer Target</span>' +
      '<span class="ba-buf-val">' + avgStr + '<span class="ba-buf-unit"> / check</span></span>' +
    '</div>' +
    '<div class="ba-buf-sub">' + subText + '</div>';
}
