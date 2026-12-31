/* Day Rhythm Hub v4.6.31 — Dedicated Store Trips, Pinned Miscellaneous, Auto-Summary To-Do Sync & Persistent Store Drawer */
"use strict";

const STORE_LISTS_STORAGE_KEY = "day_rhythm_store_lists_v1";
const MISC_STORE_KEY = "miscellaneous";
const MISC_STORE_NAME = "Miscellaneous";

function normStoreKey(name) {
  return String(name || "").trim().toLowerCase();
}

function slugStoreId(key) {
  return String(key || "store").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "store";
}

function fmtStoreDollars(n) {
  const num = Number(n) || 0;
  const rounded = Math.round(num * 100) / 100;
  return "$" + (Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2));
}

function getLocalTodayISO() {
  if (typeof getTodayISO === "function") {
    const t = getTodayISO();
    if (t && /^\d{4}-\d{2}-\d{2}$/.test(t)) return t;
  }
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return y + "-" + m + "-" + day;
}
window.getLocalTodayISO = getLocalTodayISO;

function defaultStoreListsState() {
  return {
    version: 1,
    migratedFromLegacyV4613: false,
    stores: {}
  };
}

function loadStoreListsState() {
  try {
    const raw = window.localStorage.getItem(STORE_LISTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && parsed.stores && typeof parsed.stores === "object") {
        return parsed;
      }
    }
  } catch (e) {}
  return defaultStoreListsState();
}

let storeListsState = loadStoreListsState();
window.storeListsState = storeListsState;
let activeDrawerStoreKey = "";
let budgetAddMode = "bill"; // "bill" | "store"
let storeTripsCreateOpen = false;
let storeTripsCreateColor = "#38bdf8";

function saveStoreListsState() {
  try {
    window.localStorage.setItem(STORE_LISTS_STORAGE_KEY, JSON.stringify(storeListsState));
  } catch (e) {}
}
window.saveStoreListsState = saveStoreListsState;

function getCanonicalStoreName(rawName) {
  const clean = String(rawName || "").trim();
  if (!clean) return "";
  if (clean.toLowerCase() === MISC_STORE_KEY || clean.toLowerCase() === "misc") return MISC_STORE_NAME;
  if (typeof getAllStores === "function") {
    const found = getAllStores().find((s) => s.toLowerCase() === clean.toLowerCase());
    if (found) return found;
  }
  return clean;
}

function ensureStoreEntry(rawStoreName) {
  const canon = getCanonicalStoreName(rawStoreName);
  if (!canon) return null;
  const key = normStoreKey(canon);
  const isMisc = key === MISC_STORE_KEY;
  if (!storeListsState.stores[key]) {
    storeListsState.stores[key] = {
      storeName: canon,
      isMiscBucket: isMisc,
      paycheckId: "",
      tripDate: "",
      lastShoppedDate: "",
      items: []
    };
  } else if (canon && storeListsState.stores[key].storeName !== canon) {
    storeListsState.stores[key].storeName = canon;
  }
  const entry = storeListsState.stores[key];
  if (isMisc) entry.isMiscBucket = true;
  if (typeof entry.lastShoppedDate !== "string") entry.lastShoppedDate = "";
  if (typeof entry.paycheckId !== "string") entry.paycheckId = "";
  if (!Array.isArray(entry.items)) entry.items = [];
  return entry;
}

function ensureMiscBucket() {
  return ensureStoreEntry(MISC_STORE_NAME);
}
window.ensureMiscBucket = ensureMiscBucket;

function getStoreTotals(storeObj) {
  const items = (storeObj && Array.isArray(storeObj.items)) ? storeObj.items : [];
  let plannedTotal = 0;
  let plannedCount = 0;
  let plannedChecked = 0;
  let uncountedTotal = 0;
  let uncountedCount = 0;
  let uncheckedCount = 0;
  let uncheckedTotal = 0;
  let totalCount = items.length;
  items.forEach((it) => {
    if (!it) return;
    const amt = Math.max(0, Number(it.amount) || 0);
    if (!it.checked) {
      uncheckedCount++;
      uncheckedTotal += amt;
    }
    if (it.planned) {
      plannedCount++;
      plannedTotal += amt;
      if (it.checked) plannedChecked++;
    } else {
      uncountedCount++;
      uncountedTotal += amt;
    }
  });
  return {
    totalCount,
    uncheckedCount,
    uncheckedTotal: Math.round(uncheckedTotal * 100) / 100,
    plannedCount,
    plannedChecked,
    plannedTotal: Math.round(plannedTotal * 100) / 100,
    uncountedCount,
    uncountedTotal: Math.round(uncountedTotal * 100) / 100
  };
}
window.getStoreTotals = getStoreTotals;

function formatStoreIsoShort(iso) {
  const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return "";
  const mons = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const mo = parseInt(m[2], 10) - 1;
  const dy = parseInt(m[3], 10);
  return (mons[mo] || m[2]) + " " + dy;
}

function getSortedStoreTripEntries() {
  const known = new Map();
  const baseStores = (typeof getAllStores === "function") ? getAllStores() : [];
  baseStores.forEach((stName) => {
    const key = normStoreKey(stName);
    if (!key || key === MISC_STORE_KEY) return;
    known.set(key, stName);
  });
  Object.keys(storeListsState.stores).forEach((key) => {
    if (!key || key === MISC_STORE_KEY) return;
    const entry = storeListsState.stores[key];
    if (entry && entry.storeName && !known.has(key)) {
      known.set(key, entry.storeName);
    }
  });

  const list = [];
  known.forEach((stName, key) => {
    const obj = storeListsState.stores[key] || {
      storeName: stName,
      paycheckId: "",
      tripDate: "",
      lastShoppedDate: "",
      items: []
    };
    const totals = getStoreTotals(obj);
    const lastShopped = (obj.lastShoppedDate && /^\d{4}-\d{2}-\d{2}$/.test(obj.lastShoppedDate)) ? obj.lastShoppedDate : "";
    list.push({ stName: obj.storeName || stName, key, obj, totals, lastShopped });
  });

  // Sort by lastShoppedDate descending (most recently shopped first, unshopped after),
  // tie-broken by unchecked items count desc, then alphabetical.
  list.sort((a, b) => {
    const aHas = a.lastShopped ? 1 : 0;
    const bHas = b.lastShopped ? 1 : 0;
    if (aHas !== bHas) return bHas - aHas;
    if (aHas && bHas && a.lastShopped !== b.lastShopped) {
      return b.lastShopped.localeCompare(a.lastShopped);
    }
    if (a.totals.uncheckedCount !== b.totals.uncheckedCount) {
      return b.totals.uncheckedCount - a.totals.uncheckedCount;
    }
    return a.stName.localeCompare(b.stName);
  });
  return list;
}
window.getSortedStoreTripEntries = getSortedStoreTripEntries;

function markStoreShopped(rawStoreName, isoDate) {
  const entry = ensureStoreEntry(rawStoreName);
  if (!entry) return "";
  const iso = (isoDate && /^\d{4}-\d{2}-\d{2}$/.test(String(isoDate))) ? String(isoDate) : getLocalTodayISO();
  entry.lastShoppedDate = iso;
  saveStoreListsState();
  renderStoreTripsView();
  renderStoreRunsBars();
  if (activeDrawerStoreKey && isStoreDrawerOpen()) renderStoreListDrawer();
  return iso;
}
window.markStoreShopped = markStoreShopped;

function assignStoreToPaycheck(rawStoreName, paycheckId) {
  const entry = ensureStoreEntry(rawStoreName);
  if (!entry) return false;
  const nextPc = String(paycheckId || "").trim();
  entry.paycheckId = nextPc;
  // When assigning a store to a paycheck, ensure unchecked items count toward that paycheck
  // if none are marked planned yet, so the one-tap picker immediately reflects in Budget.
  if (nextPc) {
    const hasPlanned = entry.items.some((it) => it && it.planned);
    if (!hasPlanned) {
      entry.items.forEach((it) => {
        if (it && !it.checked) it.planned = true;
      });
    }
  }
  saveStoreListsState();
  syncStoreListsToBudgetAndTodo();
  return true;
}
window.assignStoreToPaycheck = assignStoreToPaycheck;

// =======================================================================
// ONE-TIME IDEMPOTENT MIGRATION FROM LEGACY BUDGET / PROCUREMENT / TO-DO
// =======================================================================
function migrateStoreListsV4613() {
  if (storeListsState.migratedFromLegacyV4613) return;
  let mutated = false;

  function upsertMigratedItem(rawStore, spec) {
    const entry = ensureStoreEntry(rawStore);
    if (!entry) return null;
    const title = String(spec.title || "").trim();
    if (!title) return null;
    const normT = title.toLowerCase();
    const existing = entry.items.find((it) => it && String(it.title || "").trim().toLowerCase() === normT);
    if (existing) {
      if (spec.checked && !existing.checked) existing.checked = true;
      if (spec.planned && !existing.planned) existing.planned = true;
      if ((!existing.amount || existing.amount === 0) && Number(spec.amount) > 0) existing.amount = Number(spec.amount);
      if (spec.legacyProcId && !existing.legacyProcId) existing.legacyProcId = spec.legacyProcId;
      return existing;
    }
    const newItem = {
      id: "sli_" + Date.now() + "_" + Math.floor(Math.random() * 10000),
      title,
      amount: Math.max(0, Number(spec.amount) || 0),
      planned: Boolean(spec.planned),
      checked: Boolean(spec.checked),
      note: String(spec.note || "").trim(),
      legacyBudgetId: spec.legacyBudgetId || null,
      legacyProcId: spec.legacyProcId || null
    };
    entry.items.push(newItem);
    if (spec.paycheckId) entry.paycheckId = spec.paycheckId;
    if (spec.tripDate && !entry.tripDate) entry.tripDate = spec.tripDate;
    mutated = true;
    return newItem;
  }

  // 1) Migrate store-linked one-off expenses from budgetState (including j1_piss at Alien Smoke and Vape)
  if (typeof budgetState !== "undefined" && budgetState && Array.isArray(budgetState.expenses)) {
    const migratedBudgetIds = new Set();
    budgetState.expenses.forEach((ex) => {
      if (!ex || ex.isStoreRunProjection || ex.isSplitPay) return;
      const stName = String(ex.tripStore || ex.store || "").trim();
      if (!stName) return;
      if (typeof window.isOriginatingBill === "function" && window.isOriginatingBill(ex)) return;
      const cleanNote = String(ex.note || "")
        .replace(new RegExp("\\s*•?\\s*" + stName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "ig"), "")
        .trim();
      upsertMigratedItem(stName, {
        title: ex.name,
        amount: ex.amount,
        planned: true,
        checked: Boolean(ex.paid),
        note: cleanNote,
        paycheckId: ex.paycheckId || "pc_jan1",
        tripDate: ex.dueDate || "",
        legacyBudgetId: ex.id,
        legacyProcId: ex.procurementId || null
      });
      migratedBudgetIds.add(ex.id);
    });
    if (migratedBudgetIds.size > 0) {
      budgetState.expenses = budgetState.expenses.filter((ex) => !migratedBudgetIds.has(ex.id));
      if (typeof saveBudgetState === "function") saveBudgetState();
    }
  }

  // 2) Migrate store-assigned items from procurementState (preserving open/bought state)
  if (typeof procurementState !== "undefined" && procurementState && Array.isArray(procurementState.items)) {
    procurementState.items.forEach((pi) => {
      if (!pi || !pi.store || pi.status === "archived") return;
      const isBought = pi.status === "bought" || pi.status === "done";
      upsertMigratedItem(pi.store, {
        title: pi.title,
        amount: pi.amount,
        planned: Boolean(pi.assignedPaycheckId),
        checked: isBought,
        note: pi.notes || "",
        paycheckId: pi.assignedPaycheckId || undefined,
        legacyProcId: pi.id
      });
    });
  }

  // 3) Pull trip dates from existing To-Do shopping trips
  if (typeof todoState !== "undefined" && todoState && Array.isArray(todoState.items)) {
    todoState.items.forEach((td) => {
      if (!td || !td.isShoppingTrip || !td.tripStore) return;
      const entry = ensureStoreEntry(td.tripStore);
      if (entry && td.dueDate && !entry.tripDate) {
        entry.tripDate = td.dueDate;
        mutated = true;
      }
    });
  }

  storeListsState.migratedFromLegacyV4613 = true;
  saveStoreListsState();
}

// =======================================================================
// ZERO-DOUBLE-COUNTING PROJECTION TO BUDGET + SYNC TO TO-DO & PROCUREMENT
// =======================================================================
function syncStoreListsToBudgetAndTodo(options) {
  const opts = options || {};

  // A) Project Planned store runs into budgetState.expenses (ONLY when assigned to a paycheck; zero double-counting)
  if (typeof budgetState !== "undefined" && budgetState && Array.isArray(budgetState.expenses)) {
    budgetState.expenses = budgetState.expenses.filter((ex) => !(ex && ex.isStoreRunProjection));

    Object.keys(storeListsState.stores).forEach((sKey) => {
      const storeObj = storeListsState.stores[sKey];
      if (!storeObj || !Array.isArray(storeObj.items)) return;
      const assignedPcId = String(storeObj.paycheckId || "").trim();
      // If left Uncounted (empty paycheckId), do NOT project into any paycheck!
      if (!assignedPcId) return;

      const plannedItems = storeObj.items.filter((it) => it && it.planned);
      const uncountedItems = storeObj.items.filter((it) => it && !it.planned);
      if (!plannedItems.length) return;

      const plannedTotal = Math.round(plannedItems.reduce((s, it) => s + (Math.max(0, Number(it.amount) || 0)), 0) * 100) / 100;
      const allPaid = plannedItems.every((it) => Boolean(it.checked));
      const label = plannedItems.length === 1
        ? (storeObj.storeName + " — " + plannedItems[0].title)
        : (storeObj.storeName + " (" + plannedItems.length + " items)");
      const itemSummary = plannedItems.map((it) => it.title + (Number(it.amount) > 0 ? " " + fmtStoreDollars(it.amount) : "")).join(", ");
      const uncountedSuffix = uncountedItems.length ? (" • +" + uncountedItems.length + " uncounted") : "";
      const dueIso = (storeObj.tripDate && /^\d{4}-\d{2}-\d{2}$/.test(storeObj.tripDate)) ? storeObj.tripDate : "";
      const dueShort = dueIso ? formatStoreIsoShort(dueIso) : "";
      const dueDayNum = dueIso ? parseInt(dueIso.slice(8, 10), 10) : undefined;

      budgetState.expenses.push({
        id: "sr_" + slugStoreId(sKey),
        emoji: (typeof getShopStoreMeta === "function" ? getShopStoreMeta(storeObj.storeName).icon : "🏪") || "🏪",
        name: label,
        amount: plannedTotal,
        due: dueShort,
        dueDate: dueIso || undefined,
        dueDay: dueDayNum,
        note: itemSummary + uncountedSuffix,
        cat: "personal",
        tripStore: storeObj.storeName,
        store: storeObj.storeName,
        isStoreRunProjection: true,
        isShoppingTripItem: true,
        isOneOff: true,
        paycheckId: assignedPcId,
        paid: allPaid
      });
    });

    try {
      window.localStorage.setItem(BUDGET_STORAGE_KEY, JSON.stringify(budgetState));
    } catch (e) {}
  }

  // B) Sync dated Shopping Trips in To-Do (when an explicit tripDate is set)
  if (typeof todoState !== "undefined" && todoState && Array.isArray(todoState.items)) {
    let todoMutated = false;
    Object.keys(storeListsState.stores).forEach((sKey) => {
      if (sKey === MISC_STORE_KEY) return;
      const storeObj = storeListsState.stores[sKey];
      if (!storeObj) return;
      const totals = getStoreTotals(storeObj);
      const existingTrip = todoState.items.find(
        (t) => t && t.isShoppingTrip && t.tripStore && normStoreKey(t.tripStore) === sKey
      );
      if (storeObj.tripDate && totals.totalCount > 0) {
        const allChecked = totals.totalCount > 0 && storeObj.items.every((it) => it && it.checked);
        const tripText = storeObj.storeName + " Run (" + totals.totalCount + (totals.totalCount === 1 ? " item" : " items") + (totals.plannedTotal > 0 ? " • " + fmtStoreDollars(totals.plannedTotal) : "") + ")";
        if (existingTrip) {
          if (existingTrip.dueDate !== storeObj.tripDate || existingTrip.text !== tripText || existingTrip.checked !== allChecked) {
            existingTrip.dueDate = storeObj.tripDate;
            existingTrip.text = tripText;
            existingTrip.checked = allChecked;
            existingTrip.cat = "today";
            todoMutated = true;
          }
        } else {
          todoState.items.unshift({
            id: "td_sr_" + slugStoreId(sKey),
            emoji: (typeof getShopStoreMeta === "function" ? getShopStoreMeta(storeObj.storeName).icon : "🛒") || "🛒",
            text: tripText,
            cat: "today",
            zone: "out",
            dueDate: storeObj.tripDate,
            checked: allChecked,
            skipped: false,
            isShoppingTrip: true,
            tripStore: storeObj.storeName
          });
          todoMutated = true;
        }
      } else if (existingTrip && totals.totalCount === 0 && String(existingTrip.id || "").startsWith("td_sr_")) {
        todoState.items = todoState.items.filter((t) => t !== existingTrip);
        todoMutated = true;
      } else if (existingTrip) {
        const allChecked = totals.totalCount > 0 && storeObj.items.every((it) => it && it.checked);
        if (existingTrip.checked !== allChecked) {
          existingTrip.checked = allChecked;
          todoMutated = true;
        }
      }
    });
    if (todoMutated && typeof saveTodoState === "function") {
      saveTodoState();
    }
  }

  // C) Sync linked legacy Procurement items if present (backward-compatible)
  if (typeof procurementState !== "undefined" && procurementState && Array.isArray(procurementState.items)) {
    let procMutated = false;
    Object.keys(storeListsState.stores).forEach((sKey) => {
      const storeObj = storeListsState.stores[sKey];
      if (!storeObj || !Array.isArray(storeObj.items)) return;
      storeObj.items.forEach((it) => {
        if (!it || !it.legacyProcId) return;
        const pItem = procurementState.items.find((p) => p && p.id === it.legacyProcId);
        if (!pItem) return;
        const nextStatus = it.checked ? "bought" : "open";
        const nextPc = it.planned ? (storeObj.paycheckId || null) : null;
        if (pItem.title !== it.title || Number(pItem.amount) !== Number(it.amount) || pItem.status !== nextStatus || pItem.store !== storeObj.storeName || pItem.assignedPaycheckId !== nextPc) {
          pItem.title = it.title;
          pItem.amount = Number(it.amount) || 0;
          pItem.status = nextStatus;
          pItem.store = storeObj.storeName;
          pItem.assignedPaycheckId = nextPc;
          procMutated = true;
        }
      });
    });
    if (procMutated && typeof saveProcurementState === "function") {
      saveProcurementState();
    }
  }

  if (!opts.skipRender) {
    renderStoreRunsBars();
    renderStoreTripsView();
    renderTodoStoreSummaryCards();
    if (typeof renderBudgetScreen === "function" && !opts.skipBudgetRender) renderBudgetScreen();
    if (typeof renderBudgetMonthCal === "function" && !opts.skipBudgetRender) renderBudgetMonthCal();
    if (typeof renderTodoList === "function" && !opts.skipTodoRender) renderTodoList();
    if (activeDrawerStoreKey && isStoreDrawerOpen()) renderStoreListDrawer();
  }
}
window.syncStoreListsToBudgetAndTodo = syncStoreListsToBudgetAndTodo;

// Public helpers for cross-view mutations (Budget checkmark, To-Do, Store Trips, Unified Add, tests)
function addStoreListItem(rawStoreName, itemSpec) {
  const entry = ensureStoreEntry(rawStoreName);
  if (!entry) return null;
  const title = String((itemSpec && itemSpec.title) || "").trim();
  if (!title) return null;
  const isMisc = normStoreKey(entry.storeName) === MISC_STORE_KEY;
  const defaultPlanned = isMisc ? false : true;
  const item = {
    id: "sli_" + Date.now() + "_" + Math.floor(Math.random() * 10000),
    title,
    amount: Math.max(0, Number(itemSpec && itemSpec.amount) || 0),
    planned: itemSpec && typeof itemSpec.planned === "boolean" ? itemSpec.planned : defaultPlanned,
    checked: Boolean(itemSpec && itemSpec.checked),
    note: String((itemSpec && itemSpec.note) || "").trim(),
    legacyBudgetId: null,
    legacyProcId: null
  };
  if (itemSpec && itemSpec.paycheckId !== undefined) {
    entry.paycheckId = itemSpec.paycheckId || "";
  }
  if (itemSpec && itemSpec.tripDate !== undefined && itemSpec.tripDate) {
    entry.tripDate = itemSpec.tripDate;
  }
  entry.items.push(item);
  saveStoreListsState();
  syncStoreListsToBudgetAndTodo();
  return item;
}
window.addStoreListItem = addStoreListItem;

function deleteStoreListItem(rawStoreNameOrKey, itemIdOrRef) {
  const key = normStoreKey(rawStoreNameOrKey);
  const storeObj = storeListsState.stores[key];
  if (!storeObj || !Array.isArray(storeObj.items)) return false;
  const before = storeObj.items.length;
  storeObj.items = storeObj.items.filter((x) => {
    if (!x) return false;
    if (typeof itemIdOrRef === "string" && itemIdOrRef) {
      return x.id !== itemIdOrRef;
    }
    if (itemIdOrRef && typeof itemIdOrRef === "object") {
      if (itemIdOrRef.id && x.id) return x.id !== itemIdOrRef.id;
      return x !== itemIdOrRef;
    }
    return true;
  });
  if (storeObj.items.length === before) return false;
  saveStoreListsState();
  syncStoreListsToBudgetAndTodo();
  return true;
}
window.deleteStoreListItem = deleteStoreListItem;

function toggleStoreRunPlannedChecked(rawStoreName, nextChecked) {
  const key = normStoreKey(rawStoreName);
  const storeObj = storeListsState.stores[key];
  if (!storeObj) return;
  storeObj.items.forEach((it) => {
    if (it && it.planned) it.checked = Boolean(nextChecked);
  });
  saveStoreListsState();
  syncStoreListsToBudgetAndTodo({ skipBudgetRender: true });
}
window.toggleStoreRunPlannedChecked = toggleStoreRunPlannedChecked;

function moveStoreListItem(fromStoreKey, itemId, targetStoreName) {
  const srcKey = normStoreKey(fromStoreKey);
  const src = storeListsState.stores[srcKey];
  if (!src || !Array.isArray(src.items)) return false;
  const idx = src.items.findIndex((it) => it && it.id === itemId);
  if (idx < 0) return false;
  const target = ensureStoreEntry(targetStoreName);
  if (!target || normStoreKey(target.storeName) === srcKey) return false;
  const [moved] = src.items.splice(idx, 1);
  // If moving from Miscellaneous to a store that already has a paycheck assigned, keep planned consistent
  if (srcKey === MISC_STORE_KEY && target.paycheckId && !moved.checked) {
    moved.planned = true;
  }
  target.items.push(moved);
  saveStoreListsState();
  syncStoreListsToBudgetAndTodo();
  return true;
}
window.moveStoreListItem = moveStoreListItem;

// =======================================================================
// AUTO-SUMMARY SYNC CARDS IN TO-DO (1+ Unchecked Items -> 1 Compact Card)
// =======================================================================
function getActiveTodoSummaryEntries() {
  const entries = [];
  const misc = storeListsState.stores[MISC_STORE_KEY];
  if (misc) {
    const t = getStoreTotals(misc);
    if (t.uncheckedCount > 0) {
      entries.push({
        key: MISC_STORE_KEY,
        storeName: MISC_STORE_NAME,
        isMisc: true,
        uncheckedCount: t.uncheckedCount,
        uncheckedTotal: t.uncheckedTotal
      });
    }
  }
  const sortedStores = getSortedStoreTripEntries();
  sortedStores.forEach(({ key, stName, totals }) => {
    if (totals.uncheckedCount > 0) {
      entries.push({
        key,
        storeName: stName,
        isMisc: false,
        uncheckedCount: totals.uncheckedCount,
        uncheckedTotal: totals.uncheckedTotal
      });
    }
  });
  return entries;
}
window.getActiveTodoSummaryEntries = getActiveTodoSummaryEntries;

function renderTodoStoreSummaryCards() {
  const host = document.getElementById("todoStoreSummaries");
  if (!host) return;
  const zoneFilter = (typeof window.getActiveTodoZoneFilter === "function")
    ? window.getActiveTodoZoneFilter()
    : "all";
  // Respect To-Do's Out & About / All Zones filter pills cleanly
  if (zoneFilter !== "all" && zoneFilter !== "out") {
    host.innerHTML = "";
    host.classList.add("hidden");
    return;
  }

  const activeEntries = getActiveTodoSummaryEntries();
  if (!activeEntries.length) {
    host.innerHTML = "";
    host.classList.add("hidden");
    return;
  }

  host.classList.remove("hidden");
  host.innerHTML = "";

  const header = document.createElement("div");
  header.className = "todo-st-sum-head";
  header.innerHTML = '<span>🛒 Store Trips</span><span class="todo-st-sum-cnt">' + activeEntries.length + ' active</span>';
  host.appendChild(header);

  const grid = document.createElement("div");
  grid.className = "todo-st-sum-grid";

  activeEntries.forEach((entry) => {
    const meta = (typeof getShopStoreMeta === "function")
      ? getShopStoreMeta(entry.storeName)
      : { icon: entry.isMisc ? "🎒" : "🏪", logo: "", color: "#e8c05c" };

    const card = document.createElement("button");
    card.type = "button";
    card.className = "todo-store-summary-card" + (entry.isMisc ? " is-misc-summary" : "");
    card.dataset.storeKey = entry.key;
    if (meta && meta.color) card.style.setProperty("--st-accent", meta.color);
    if (meta && meta.cardBg) card.style.background = meta.cardBg;

    const logoEl = (typeof window.buildFixedLogoBox === "function" && meta && meta.logo)
      ? window.buildFixedLogoBox(meta, entry.storeName, 26)
      : (() => {
          const sp = document.createElement("span");
          sp.className = "sr-chip-emoji";
          sp.textContent = (meta && meta.icon) || "🏪";
          return sp;
        })();

    const textWrap = document.createElement("span");
    textWrap.className = "todo-st-sum-text";
    const itemWord = entry.uncheckedCount === 1 ? "item" : "items";
    const priceSuffix = entry.uncheckedTotal > 0 ? (" · ~" + fmtStoreDollars(entry.uncheckedTotal)) : "";
    textWrap.textContent = entry.storeName + " · " + entry.uncheckedCount + " " + itemWord + priceSuffix;

    const chev = document.createElement("span");
    chev.className = "todo-st-sum-chev";
    chev.setAttribute("aria-hidden", "true");
    chev.textContent = "›";

    card.append(logoEl, textWrap, chev);
    card.title = "Open " + entry.storeName + " living list";
    card.addEventListener("click", () => openStoreListDrawer(entry.storeName));
    grid.appendChild(card);
  });

  host.appendChild(grid);
}
window.renderTodoStoreSummaryCards = renderTodoStoreSummaryCards;

// =======================================================================
// DEDICATED STORE TRIPS TAB (Replaces Procurement)
// =======================================================================
function getTotalUncheckedStoreTripsCount() {
  let total = 0;
  Object.keys(storeListsState.stores).forEach((k) => {
    const s = storeListsState.stores[k];
    if (!s || !Array.isArray(s.items)) return;
    s.items.forEach((it) => {
      if (it && !it.checked) total++;
    });
  });
  return total;
}

function getPaycheckOptionsList() {
  if (typeof budgetState === "undefined" || !budgetState || !Array.isArray(budgetState.paychecks)) return [];
  return budgetState.paychecks.filter((pc) => pc && pc.id !== "pc_pending");
}

function getStoreMonogram(name) {
  const clean = String(name || "ST").replace(/[^A-Za-z0-9\s]/g, " ").trim();
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return "ST";
}

function buildStoreCardBgLayer(meta, storeName) {
  const bg = document.createElement("div");
  bg.className = "st-card-bg" + (meta && meta.logo ? " has-logo" : " is-monogram");
  bg.setAttribute("aria-hidden", "true");
  if (meta && meta.logo) {
    const fillImg = document.createElement("img");
    fillImg.className = "st-card-bg-fill";
    fillImg.src = meta.logo;
    fillImg.alt = "";
    fillImg.loading = "eager";

    const mainImg = document.createElement("img");
    mainImg.className = "st-card-bg-img";
    mainImg.src = meta.logo;
    mainImg.alt = "";
    mainImg.loading = "eager";

    bg.append(fillImg, mainImg);
  } else {
    const mono = document.createElement("span");
    mono.className = "st-card-bg-monogram";
    mono.textContent = getStoreMonogram(storeName);
    bg.appendChild(mono);
  }
  return bg;
}

function renderStoreTripsView() {
  const badgeEl = document.getElementById("procurementCountBadge");
  if (badgeEl) {
    badgeEl.textContent = String(getTotalUncheckedStoreTripsCount());
  }

  const root = document.getElementById("storeTripsRoot");
  if (!root) return;
  root.innerHTML = "";

  const miscBucket = ensureMiscBucket();
  const miscTotals = getStoreTotals(miscBucket);
  const allStoresList = (typeof getAllStores === "function") ? getAllStores() : [];
  const paychecks = getPaycheckOptionsList();

  // ---------------------------------------------------------------------
  // 1) PINNED MISCELLANEOUS BUCKET AT TOP
  // ---------------------------------------------------------------------
  const miscMeta = (typeof getShopStoreMeta === "function") ? getShopStoreMeta(MISC_STORE_NAME) : { icon: "🎒", logo: "assets/logos/miscellaneous.svg", color: "#e8c05c" };
  const miscCard = document.createElement("section");
  miscCard.className = "st-misc-card has-full-logo-bg";
  miscCard.id = "stMiscBucketCard";
  miscCard.setAttribute("aria-label", "Miscellaneous grab-anywhere items");
  if (miscMeta && miscMeta.color) miscCard.style.setProperty("--st-accent", miscMeta.color);
  miscCard.appendChild(buildStoreCardBgLayer(miscMeta, MISC_STORE_NAME));

  const miscGlass = document.createElement("div");
  miscGlass.className = "st-card-glass st-misc-glass";

  const miscHead = document.createElement("div");
  miscHead.className = "st-misc-head";

  const miscHeadLeft = document.createElement("div");
  miscHeadLeft.className = "st-misc-head-left";
  const miscLogo = (typeof window.buildFixedLogoBox === "function" && miscMeta && miscMeta.logo)
    ? window.buildFixedLogoBox(miscMeta, MISC_STORE_NAME, 26)
    : (() => { const s = document.createElement("span"); s.textContent = "🎒"; return s; })();
  const miscTitleCol = document.createElement("div");
  miscTitleCol.className = "st-misc-title-col";
  miscTitleCol.innerHTML = '<div class="st-misc-title">Miscellaneous</div><div class="st-misc-sub">Grab anywhere · lighters, batteries, gum</div>';
  miscHeadLeft.append(miscLogo, miscTitleCol);

  const miscHeadRight = document.createElement("div");
  miscHeadRight.className = "st-misc-head-right";
  const miscBadge = document.createElement("span");
  miscBadge.className = "st-count-pill" + (miscTotals.uncheckedCount > 0 ? " is-active" : "");
  miscBadge.textContent = miscTotals.uncheckedCount + (miscTotals.uncheckedCount === 1 ? " item" : " items") + (miscTotals.uncheckedTotal > 0 ? (" · ~" + fmtStoreDollars(miscTotals.uncheckedTotal)) : "");
  const miscDrawerBtn = document.createElement("button");
  miscDrawerBtn.type = "button";
  miscDrawerBtn.className = "st-mini-btn";
  miscDrawerBtn.textContent = "Drawer";
  miscDrawerBtn.title = "Open Miscellaneous drawer";
  miscDrawerBtn.addEventListener("click", () => openStoreListDrawer(MISC_STORE_NAME));
  miscHeadRight.append(miscBadge, miscDrawerBtn);
  miscHead.append(miscHeadLeft, miscHeadRight);
  miscGlass.appendChild(miscHead);

  // Quick-add form inside Miscellaneous card
  const miscForm = document.createElement("form");
  miscForm.className = "st-misc-form";
  miscForm.id = "stMiscAddForm";
  miscForm.autocomplete = "off";
  const miscTitleIn = document.createElement("input");
  miscTitleIn.type = "text";
  miscTitleIn.className = "st-misc-in";
  miscTitleIn.id = "stMiscAddTitle";
  miscTitleIn.placeholder = "Add grab-anywhere item (lighters, batteries, gum...)";
  miscTitleIn.maxLength = 100;
  miscTitleIn.required = true;
  const miscAmtIn = document.createElement("input");
  miscAmtIn.type = "number";
  miscAmtIn.className = "st-misc-amt";
  miscAmtIn.id = "stMiscAddAmt";
  miscAmtIn.placeholder = "$ Opt";
  miscAmtIn.step = "0.01";
  miscAmtIn.min = "0";
  const miscAddBtn = document.createElement("button");
  miscAddBtn.type = "submit";
  miscAddBtn.className = "st-misc-add-btn";
  miscAddBtn.textContent = "+ Add";
  miscForm.append(miscTitleIn, miscAmtIn, miscAddBtn);
  miscForm.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const title = miscTitleIn.value.trim();
    if (!title) return;
    const amt = Math.max(0, Number(miscAmtIn.value) || 0);
    addStoreListItem(MISC_STORE_NAME, { title, amount: amt, planned: false });
  });
  miscGlass.appendChild(miscForm);

  // Miscellaneous items list
  const miscList = document.createElement("ul");
  miscList.className = "st-misc-list";
  miscList.id = "stMiscItemsList";
  const sortedMiscItems = miscBucket.items.slice().sort((a, b) => Number(Boolean(a && a.checked)) - Number(Boolean(b && b.checked)));
  if (!sortedMiscItems.length) {
    const emp = document.createElement("li");
    emp.className = "st-misc-empty";
    emp.textContent = "No grab-anywhere items yet — add one above or move items here anytime.";
    miscList.appendChild(emp);
  } else {
    sortedMiscItems.forEach((it) => {
      if (!it) return;
      const li = document.createElement("li");
      li.className = "st-misc-item" + (it.checked ? " is-checked" : "");

      const chk = document.createElement("button");
      chk.type = "button";
      chk.className = "sr-item-chk" + (it.checked ? " is-checked" : "");
      chk.textContent = it.checked ? "✓" : "";
      chk.setAttribute("aria-label", it.checked ? "Uncheck item" : "Check off item");
      chk.addEventListener("click", () => {
        it.checked = !it.checked;
        saveStoreListsState();
        syncStoreListsToBudgetAndTodo();
      });

      const titleSpan = document.createElement("span");
      titleSpan.className = "st-misc-item-title";
      titleSpan.textContent = it.title;

      li.append(chk, titleSpan);

      if (Number(it.amount) > 0) {
        const amtSpan = document.createElement("span");
        amtSpan.className = "st-misc-item-amt";
        amtSpan.textContent = "~" + fmtStoreDollars(it.amount);
        li.appendChild(amtSpan);
      }

      const moveSel = document.createElement("select");
      moveSel.className = "st-misc-move-sel";
      moveSel.setAttribute("aria-label", "Move " + it.title + " to a specific store");
      const o0 = document.createElement("option");
      o0.value = "";
      o0.textContent = "Move →";
      moveSel.appendChild(o0);
      allStoresList.forEach((st) => {
        const o = document.createElement("option");
        o.value = st;
        o.textContent = st;
        moveSel.appendChild(o);
      });
      moveSel.addEventListener("change", () => {
        const dest = moveSel.value;
        if (dest) {
          moveStoreListItem(MISC_STORE_KEY, it.id, dest);
          if (typeof showActionToast === "function") {
            showActionToast('Moved "' + it.title + '" → ' + dest, null, null);
          }
        }
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "sr-item-del";
      delBtn.textContent = "×";
      delBtn.title = "Delete item";
      delBtn.dataset.action = "delete-store-item";
      delBtn.dataset.storeKey = MISC_STORE_KEY;
      delBtn.dataset.itemId = it.id || "";
      delBtn.setAttribute("aria-label", "Delete " + (it.title || "item"));
      delBtn.addEventListener("pointerdown", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
      });
      delBtn.addEventListener("mousedown", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
      });
      delBtn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        ev._drhStoreDelHandled = true;
        deleteStoreListItem(MISC_STORE_KEY, it.id || it);
      });

      li.append(moveSel, delBtn);
      miscList.appendChild(li);
    });
  }
  miscGlass.appendChild(miscList);
  miscCard.appendChild(miscGlass);
  root.appendChild(miscCard);

  // ---------------------------------------------------------------------
  // 2) STORES HEADER + INLINE "+ CREATE NEW STORE" FORM
  // ---------------------------------------------------------------------
  const sortedStores = getSortedStoreTripEntries();
  const activeStoreCount = sortedStores.filter((s) => s.totals.uncheckedCount > 0).length;

  const storesHead = document.createElement("div");
  storesHead.className = "st-stores-header";
  const shLeft = document.createElement("div");
  shLeft.className = "st-stores-head-left";
  shLeft.innerHTML = '<span class="st-stores-title">🏪 Stores</span><span class="st-stores-meta">' + sortedStores.length + ' stores · ' + activeStoreCount + ' active · sorted by last shopped</span>';

  const createBtn = document.createElement("button");
  createBtn.type = "button";
  createBtn.className = "st-create-toggle-btn";
  createBtn.id = "stCreateStoreToggleBtn";
  createBtn.textContent = storeTripsCreateOpen ? "✕ Close" : "+ Create New Store";
  createBtn.setAttribute("aria-expanded", String(storeTripsCreateOpen));
  createBtn.addEventListener("click", () => {
    storeTripsCreateOpen = !storeTripsCreateOpen;
    renderStoreTripsView();
    if (storeTripsCreateOpen) {
      const inp = document.getElementById("stCreateStoreNameIn");
      if (inp) inp.focus();
    }
  });
  storesHead.append(shLeft, createBtn);
  root.appendChild(storesHead);

  if (storeTripsCreateOpen) {
    const createPanel = document.createElement("form");
    createPanel.className = "st-create-panel";
    createPanel.id = "stCreateStoreForm";
    createPanel.autocomplete = "off";

    const row1 = document.createElement("div");
    row1.className = "st-create-row";
    const nameIn = document.createElement("input");
    nameIn.type = "text";
    nameIn.className = "st-misc-in";
    nameIn.id = "stCreateStoreNameIn";
    nameIn.placeholder = "New store name (e.g., Trader Joe's, Sam's Club)...";
    nameIn.maxLength = 48;
    nameIn.required = true;

    const colorLbl = document.createElement("label");
    colorLbl.className = "st-create-color-lbl";
    colorLbl.innerHTML = '<span>Accent</span>';
    const colorIn = document.createElement("input");
    colorIn.type = "color";
    colorIn.id = "stCreateStoreColorIn";
    colorIn.value = storeTripsCreateColor;
    colorIn.addEventListener("input", () => {
      storeTripsCreateColor = colorIn.value;
    });
    colorLbl.appendChild(colorIn);
    row1.append(nameIn, colorLbl);

    const swatches = document.createElement("div");
    swatches.className = "st-create-swatches";
    ["#38bdf8", "#22c55e", "#ef4444", "#f97316", "#a855f7", "#f472b6", "#14b8a6", "#e8c05c"].forEach((hex) => {
      const sw = document.createElement("button");
      sw.type = "button";
      sw.className = "todo-swatch-btn" + (storeTripsCreateColor === hex ? " is-selected" : "");
      sw.style.setProperty("--sw", hex);
      sw.setAttribute("aria-label", "Accent " + hex);
      sw.addEventListener("click", () => {
        storeTripsCreateColor = hex;
        colorIn.value = hex;
        swatches.querySelectorAll(".todo-swatch-btn").forEach((b) => b.classList.toggle("is-selected", b === sw));
      });
      swatches.appendChild(sw);
    });

    const acts = document.createElement("div");
    acts.className = "st-create-acts";
    const saveBtn = document.createElement("button");
    saveBtn.type = "submit";
    saveBtn.className = "st-misc-add-btn";
    saveBtn.textContent = "✓ Save Store";
    const cancelBtn = document.createElement("button");
    cancelBtn.type = "button";
    cancelBtn.className = "st-mini-btn";
    cancelBtn.textContent = "Cancel";
    cancelBtn.addEventListener("click", () => {
      storeTripsCreateOpen = false;
      renderStoreTripsView();
    });
    acts.append(saveBtn, cancelBtn);

    createPanel.append(row1, swatches, acts);
    createPanel.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const rawName = nameIn.value.trim();
      if (!rawName) return;
      const added = (typeof addCustomStore === "function") ? addCustomStore(rawName, storeTripsCreateColor) : rawName;
      if (added) {
        ensureStoreEntry(added);
        saveStoreListsState();
        storeTripsCreateOpen = false;
        if (typeof refreshAllStoreDropdowns === "function") refreshAllStoreDropdowns();
        renderStoreRunsBars();
        renderStoreTripsView();
        if (typeof showActionToast === "function") {
          showActionToast('Created store "' + added + '"', "Open →", () => openStoreListDrawer(added));
        }
      }
    });
    root.appendChild(createPanel);
  }

  // ---------------------------------------------------------------------
  // 3) SORTED STORE CARDS GRID (Sorted by lastShoppedDate desc)
  // ---------------------------------------------------------------------
  const grid = document.createElement("div");
  grid.className = "st-store-grid";
  grid.id = "stStoreCardsGrid";

  sortedStores.forEach(({ stName, key, obj, totals, lastShopped }) => {
    const meta = (typeof getShopStoreMeta === "function")
      ? getShopStoreMeta(stName)
      : { icon: "🏪", logo: "", color: "#e8c05c" };
    const hasUnchecked = totals.uncheckedCount > 0;
    const estTotal = totals.uncheckedTotal > 0 ? totals.uncheckedTotal : totals.plannedTotal;

    const card = document.createElement("article");
    card.className = "st-store-card has-full-logo-bg" + (hasUnchecked ? " is-active-store" : " is-empty-store") + (meta && meta.logo ? " has-logo-img" : " is-custom-monogram");
    card.dataset.storeKey = key;
    if (meta && meta.color) card.style.setProperty("--st-accent", meta.color);

    // Full-bleed store logo background layer (behind translucent frosted-glass box)
    card.appendChild(buildStoreCardBgLayer(meta, stName));

    // Translucent frosted-glass text & controls box for crisp readability over the logo
    const glassBox = document.createElement("div");
    glassBox.className = "st-card-glass";

    // Top clickable row -> opens living store drawer
    const topBtn = document.createElement("button");
    topBtn.type = "button";
    topBtn.className = "st-store-card-main";
    topBtn.setAttribute("aria-label", "Open " + stName + " list");

    const infoCol = document.createElement("div");
    infoCol.className = "st-store-info";

    const nameRow = document.createElement("div");
    nameRow.className = "st-store-name-row";
    const nameEl = document.createElement("span");
    nameEl.className = "st-store-name";
    nameEl.textContent = stName;
    nameRow.appendChild(nameEl);

    const metaRow = document.createElement("div");
    metaRow.className = "st-store-meta-row";
    const shoppedTxt = lastShopped ? ("Last shopped: " + formatStoreIsoShort(lastShopped)) : "Not shopped yet";
    metaRow.textContent = shoppedTxt;

    infoCol.append(nameRow, metaRow);

    const statsCol = document.createElement("div");
    statsCol.className = "st-store-stats";
    const cntPill = document.createElement("span");
    cntPill.className = "st-count-pill" + (hasUnchecked ? " is-active" : "");
    cntPill.textContent = hasUnchecked
      ? (totals.uncheckedCount + (totals.uncheckedCount === 1 ? " item" : " items"))
      : (totals.totalCount > 0 ? "All done" : "0 items");
    statsCol.appendChild(cntPill);
    if (estTotal > 0) {
      const totSpan = document.createElement("span");
      totSpan.className = "st-total-amt";
      totSpan.textContent = "~" + fmtStoreDollars(estTotal);
      statsCol.appendChild(totSpan);
    }

    topBtn.append(infoCol, statsCol);
    topBtn.addEventListener("click", () => openStoreListDrawer(stName));
    glassBox.appendChild(topBtn);

    // Bottom action row: Quick "Mark Shopped" + One-Tap "Move to Paycheck" picker
    const footRow = document.createElement("div");
    footRow.className = "st-store-actions";

    const markBtn = document.createElement("button");
    markBtn.type = "button";
    markBtn.className = "st-mark-shopped-btn";
    markBtn.textContent = "✓ Mark Shopped";
    markBtn.title = "Set Last shopped to today (" + formatStoreIsoShort(getLocalTodayISO()) + ")";
    markBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      const iso = markStoreShopped(stName);
      if (typeof showActionToast === "function") {
        showActionToast("Marked " + stName + " shopped (" + formatStoreIsoShort(iso) + ")", null, null);
      }
    });

    const pcSel = document.createElement("select");
    pcSel.className = "st-paycheck-sel" + (obj.paycheckId ? " is-assigned" : "");
    pcSel.setAttribute("aria-label", "Move " + stName + " to paycheck");
    pcSel.title = "Assign this store's planned total to a paycheck or leave Uncounted";
    const optUnc = document.createElement("option");
    optUnc.value = "";
    optUnc.textContent = "Paycheck: Uncounted";
    pcSel.appendChild(optUnc);
    paychecks.forEach((pc) => {
      const o = document.createElement("option");
      o.value = pc.id;
      const shortDate = pc.payDate ? formatStoreIsoShort(pc.payDate) : pc.name;
      o.textContent = "→ " + shortDate;
      pcSel.appendChild(o);
    });
    pcSel.value = obj.paycheckId || "";
    pcSel.addEventListener("click", (ev) => ev.stopPropagation());
    pcSel.addEventListener("change", (ev) => {
      ev.stopPropagation();
      const nextPc = pcSel.value;
      assignStoreToPaycheck(stName, nextPc);
      if (typeof showActionToast === "function") {
        if (nextPc) {
          const pcObj = paychecks.find((p) => p.id === nextPc);
          const lbl = pcObj ? (pcObj.payDate ? formatStoreIsoShort(pcObj.payDate) : pcObj.name) : nextPc;
          showActionToast(stName + " synced to " + lbl + " paycheck", null, null);
        } else {
          showActionToast(stName + " set to Uncounted (removed from paycheck)", null, null);
        }
      }
    });

    footRow.append(markBtn, pcSel);
    glassBox.appendChild(footRow);
    card.appendChild(glassBox);
    grid.appendChild(card);
  });

  root.appendChild(grid);
}
window.renderStoreTripsView = renderStoreTripsView;

// =======================================================================
// ALL-STORES OVERVIEW BAR (Rendered identically in Budget & To-Do)
// =======================================================================
const storeRunsRailScrollMap = Object.create(null);

function buildStoreRunsBarContent(containerEl) {
  if (!containerEl) return;
  const barKey = containerEl.id || "storeRunsBar";
  const prevRail = containerEl.querySelector(".sr-overview-rail");
  if (prevRail && typeof prevRail.scrollLeft === "number") {
    storeRunsRailScrollMap[barKey] = prevRail.scrollLeft;
  }
  const savedScrollLeft = Number(storeRunsRailScrollMap[barKey]) || 0;
  containerEl.setAttribute("data-no-view-swipe", "1");
  containerEl.innerHTML = "";

  const sortedStores = getSortedStoreTripEntries();
  let totalActiveStores = 0;
  let grandPlanned = 0;
  let grandUncountedCount = 0;
  sortedStores.forEach(({ totals }) => {
    if (totals.uncheckedCount > 0) totalActiveStores++;
    grandPlanned += totals.plannedTotal;
    grandUncountedCount += totals.uncountedCount;
  });

  const head = document.createElement("div");
  head.className = "sr-overview-head";
  const titleWrap = document.createElement("div");
  titleWrap.className = "sr-overview-title-wrap";
  const titleEl = document.createElement("span");
  titleEl.className = "sr-overview-title";
  titleEl.textContent = "🏪 Store Trips";
  const metaEl = document.createElement("span");
  metaEl.className = "sr-overview-meta";
  metaEl.textContent = totalActiveStores + " active" + (grandPlanned > 0 ? (" • " + fmtStoreDollars(grandPlanned) + " planned") : "") + (grandUncountedCount > 0 ? (" • " + grandUncountedCount + " uncounted") : "");
  titleWrap.append(titleEl, metaEl);

  const addStoreBtn = document.createElement("button");
  addStoreBtn.type = "button";
  addStoreBtn.className = "sr-add-store-btn";
  addStoreBtn.textContent = "+ Store";
  addStoreBtn.title = "Add a new custom store";
  addStoreBtn.addEventListener("click", () => {
    const added = (typeof promptCustomStore === "function") ? promptCustomStore() : "";
    if (added) {
      ensureStoreEntry(added);
      saveStoreListsState();
      renderStoreRunsBars();
      renderStoreTripsView();
      if (typeof refreshAllStoreDropdowns === "function") refreshAllStoreDropdowns();
      openStoreListDrawer(added);
    }
  });
  head.append(titleWrap, addStoreBtn);

  const rail = document.createElement("div");
  rail.className = "sr-overview-rail";
  rail.setAttribute("data-no-view-swipe", "1");
  let railUserInteracting = false;
  let railDragStartX = 0;
  let railDragStartY = 0;
  let railSuppressClickUntil = 0;
  rail.addEventListener("touchstart", (ev) => {
    railUserInteracting = true;
    if (ev.touches && ev.touches.length === 1) {
      railDragStartX = ev.touches[0].clientX;
      railDragStartY = ev.touches[0].clientY;
    }
  }, { passive: true });
  rail.addEventListener("touchmove", (ev) => {
    if (!ev.touches || ev.touches.length !== 1) return;
    const dx = Math.abs(ev.touches[0].clientX - railDragStartX);
    const dy = Math.abs(ev.touches[0].clientY - railDragStartY);
    if (dx > 10 && dx >= dy * 0.75) {
      railSuppressClickUntil = Date.now() + 280;
    }
  }, { passive: true });
  rail.addEventListener("touchend", () => {
    storeRunsRailScrollMap[barKey] = rail.scrollLeft;
  }, { passive: true });
  rail.addEventListener("scroll", () => {
    storeRunsRailScrollMap[barKey] = rail.scrollLeft;
  }, { passive: true });

  // Active stores first in quick rail (including Miscellaneous), then by lastShoppedDate
  const miscObjForRail = ensureMiscBucket();
  const miscTotalsForRail = getStoreTotals(miscObjForRail);
  const railCards = sortedStores.slice().concat([{
    stName: MISC_STORE_NAME,
    key: MISC_STORE_KEY,
    obj: miscObjForRail,
    totals: miscTotalsForRail,
    lastShopped: miscObjForRail.lastShoppedDate || "",
    isMisc: true
  }]).sort((a, b) => {
    const aAct = a.totals.uncheckedCount > 0 ? 1 : 0;
    const bAct = b.totals.uncheckedCount > 0 ? 1 : 0;
    if (aAct !== bAct) return bAct - aAct;
    if (Boolean(a.isMisc) !== Boolean(b.isMisc)) return a.isMisc ? -1 : 1;
    if (a.lastShopped !== b.lastShopped) return (b.lastShopped || "").localeCompare(a.lastShopped || "");
    return a.stName.localeCompare(b.stName);
  });

  railCards.forEach(({ stName, key, totals, isMisc }) => {
    const meta = (typeof getShopStoreMeta === "function") ? getShopStoreMeta(stName) : { icon: "🏪", logo: "", color: "#e8c05c" };
    const isActive = totals.uncheckedCount > 0;
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "sr-chip " + (isActive ? "is-active-store" : "is-empty-store") + (isMisc ? " is-misc-chip" : "");
    chip.dataset.storeKey = key || normStoreKey(stName);
    if (meta && meta.color) chip.style.setProperty("--sr-accent", meta.color);
    if (isActive && meta && meta.cardBg) chip.style.background = meta.cardBg;
    chip.title = stName + (isActive ? (" — " + totals.uncheckedCount + " unchecked") : " — Tap to add items");

    const logoEl = (typeof window.buildFixedLogoBox === "function" && meta && meta.logo)
      ? window.buildFixedLogoBox(meta, stName, 26)
      : (() => {
          const sp = document.createElement("span");
          sp.className = "sr-chip-emoji";
          sp.textContent = (meta && meta.icon) || "🏪";
          return sp;
        })();

    const textCol = document.createElement("span");
    textCol.className = "sr-chip-text";
    const nameEl = document.createElement("span");
    nameEl.className = "sr-chip-name";
    nameEl.textContent = stName;
    textCol.appendChild(nameEl);

    if (isActive) {
      const subEl = document.createElement("span");
      subEl.className = "sr-chip-sub";
      const parts = [];
      if (totals.uncheckedTotal > 0) parts.push("~" + fmtStoreDollars(totals.uncheckedTotal));
      subEl.textContent = parts.join(" • ") || (totals.uncheckedCount + " item" + (totals.uncheckedCount === 1 ? "" : "s"));
      textCol.appendChild(subEl);
    }

    chip.append(logoEl, textCol);

    if (isActive) {
      const badge = document.createElement("span");
      badge.className = "sr-chip-count";
      badge.textContent = String(totals.uncheckedCount);
      chip.appendChild(badge);
    }

    chip.addEventListener("click", (ev) => {
      if (Date.now() < railSuppressClickUntil) {
        ev.preventDefault();
        ev.stopPropagation();
        return;
      }
      storeRunsRailScrollMap[barKey] = rail.scrollLeft;
      openStoreListDrawer(stName);
    });
    rail.appendChild(chip);
  });

  containerEl.append(head, rail);
  if (savedScrollLeft > 0) {
    const restoreScroll = () => {
      if (railUserInteracting || !rail.isConnected) return;
      const maxLeft = Math.max(0, rail.scrollWidth - rail.clientWidth);
      if (maxLeft > 0) rail.scrollLeft = Math.min(savedScrollLeft, maxLeft);
    };
    restoreScroll();
    if (typeof window.requestAnimationFrame === "function") {
      window.requestAnimationFrame(restoreScroll);
    }
  }
}

function renderStoreRunsBars() {
  buildStoreRunsBarContent(document.getElementById("budgetStoreRunsBar"));
  buildStoreRunsBarContent(document.getElementById("todoStoreRunsBar"));
  syncUnifiedBudgetAddSelects();
}
window.renderStoreRunsBars = renderStoreRunsBars;

// =======================================================================
// PERSISTENT STORE DRAWER (Slide-Up Sheet — Identical from Budget & To-Do)
// =======================================================================
function isStoreDrawerOpen() {
  const modal = document.getElementById("storeListDrawerModal");
  return Boolean(modal && !modal.classList.contains("hidden"));
}

function openStoreListDrawer(rawStoreName) {
  const entry = ensureStoreEntry(rawStoreName);
  if (!entry) return;
  const nextKey = normStoreKey(entry.storeName);
  const switchedStore = nextKey !== activeDrawerStoreKey;
  activeDrawerStoreKey = nextKey;
  const modal = document.getElementById("storeListDrawerModal");
  if (!modal) return;
  modal.classList.remove("hidden");
  modal.setAttribute("aria-hidden", "false");
  renderStoreListDrawer();
  if (switchedStore) {
    const scroller = modal.querySelector(".sr-drawer-scroll");
    if (scroller) scroller.scrollTop = 0;
  }
}
window.openStoreListDrawer = openStoreListDrawer;

function closeStoreListDrawer() {
  const modal = document.getElementById("storeListDrawerModal");
  if (!modal) return;
  modal.classList.add("hidden");
  modal.setAttribute("aria-hidden", "true");
  activeDrawerStoreKey = "";
}
window.closeStoreListDrawer = closeStoreListDrawer;

function renderStoreListDrawer() {
  const modal = document.getElementById("storeListDrawerModal");
  if (!modal || !activeDrawerStoreKey) return;
  const storeObj = storeListsState.stores[activeDrawerStoreKey];
  if (!storeObj) return;

  const meta = (typeof getShopStoreMeta === "function") ? getShopStoreMeta(storeObj.storeName) : { icon: "🏪", logo: "", color: "#e8c05c" };
  const sheet = modal.querySelector(".sr-drawer-sheet");
  if (sheet && meta && meta.color) {
    sheet.style.setProperty("--sr-accent", meta.color);
  }

  const logoHost = document.getElementById("srDrawerLogo");
  if (logoHost) {
    logoHost.innerHTML = "";
    if (meta && meta.logo && typeof window.buildFixedLogoBox === "function") {
      logoHost.appendChild(window.buildFixedLogoBox(meta, storeObj.storeName, 26));
    } else {
      logoHost.textContent = (meta && meta.icon) || "🏪";
    }
  }

  const titleEl = document.getElementById("srDrawerTitle");
  if (titleEl) titleEl.textContent = storeObj.storeName;

  const totals = getStoreTotals(storeObj);
  const plannedLbl = document.getElementById("srDrawerPlannedTotal");
  const uncountedLbl = document.getElementById("srDrawerUncountedTotal");
  if (plannedLbl) plannedLbl.textContent = fmtStoreDollars(totals.plannedTotal) + " (" + totals.plannedCount + ")";
  if (uncountedLbl) uncountedLbl.textContent = fmtStoreDollars(totals.uncountedTotal) + " (" + totals.uncountedCount + ")";

  // Paycheck assignment dropdown
  const pcSel = document.getElementById("srDrawerPaycheckSel");
  if (pcSel && typeof budgetState !== "undefined" && budgetState && Array.isArray(budgetState.paychecks)) {
    pcSel.innerHTML = "";
    const optNone = document.createElement("option");
    optNone.value = "";
    optNone.textContent = "Uncounted";
    pcSel.appendChild(optNone);
    getPaycheckOptionsList().forEach((pc) => {
      const o = document.createElement("option");
      o.value = pc.id;
      o.textContent = pc.name + (pc.payDate ? (" (" + formatStoreIsoShort(pc.payDate) + ")") : "");
      pcSel.appendChild(o);
    });
    pcSel.value = storeObj.paycheckId || "";
  }

  // Optional Trip Date picker
  const dateInp = document.getElementById("srDrawerTripDate");
  if (dateInp) {
    dateInp.value = storeObj.tripDate || "";
  }

  // Add item placeholder
  const addInp = document.getElementById("srDrawerAddTitle");
  if (addInp) addInp.placeholder = "Add item to " + storeObj.storeName + "...";

  // Render items (Planned first, then Uncounted / As-Needed tray)
  const listEl = document.getElementById("srDrawerItemsList");
  const uncountedTray = document.getElementById("srDrawerUncountedTray");
  const uncountedListEl = document.getElementById("srDrawerUncountedList");
  if (!listEl) return;
  listEl.innerHTML = "";
  if (uncountedListEl) uncountedListEl.innerHTML = "";

  const baseStores = (typeof getAllStores === "function") ? getAllStores() : [storeObj.storeName];
  const allMoveTargets = [MISC_STORE_NAME].concat(baseStores.filter((s) => normStoreKey(s) !== MISC_STORE_KEY));
  const plannedItems = storeObj.items.filter((it) => it && it.planned);
  const uncountedItems = storeObj.items.filter((it) => it && !it.planned);

  function buildDrawerItemRow(it) {
    const li = document.createElement("li");
    li.className = "sr-item-row" + (it.checked ? " is-checked" : "") + (it.planned ? " is-planned" : " is-uncounted");

    const topRow = document.createElement("div");
    topRow.className = "sr-item-top";

    const chk = document.createElement("button");
    chk.type = "button";
    chk.className = "sr-item-chk" + (it.checked ? " is-checked" : "");
    chk.textContent = it.checked ? "✓" : "";
    chk.setAttribute("aria-label", it.checked ? "Mark unchecked" : "Mark checked");
    chk.addEventListener("click", () => {
      it.checked = !it.checked;
      saveStoreListsState();
      syncStoreListsToBudgetAndTodo();
    });

    const titleInp = document.createElement("input");
    titleInp.type = "text";
    titleInp.className = "sr-item-title-in";
    titleInp.value = it.title || "";
    titleInp.maxLength = 100;
    titleInp.setAttribute("aria-label", "Item title");
    titleInp.addEventListener("change", () => {
      const next = titleInp.value.trim();
      if (next) {
        it.title = next;
        saveStoreListsState();
        syncStoreListsToBudgetAndTodo();
      } else {
        titleInp.value = it.title || "";
      }
    });

    const amtInp = document.createElement("input");
    amtInp.type = "number";
    amtInp.step = "0.01";
    amtInp.min = "0";
    amtInp.className = "sr-item-amt-in";
    amtInp.placeholder = "$0";
    amtInp.value = Number(it.amount) > 0 ? String(it.amount) : "";
    amtInp.setAttribute("aria-label", "Item price");
    amtInp.addEventListener("change", () => {
      it.amount = Math.max(0, Number(amtInp.value) || 0);
      saveStoreListsState();
      syncStoreListsToBudgetAndTodo();
    });

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "sr-item-del";
    delBtn.textContent = "×";
    delBtn.title = "Delete item";
    delBtn.dataset.action = "delete-store-item";
    delBtn.dataset.storeKey = activeDrawerStoreKey;
    delBtn.dataset.itemId = it.id || "";
    delBtn.setAttribute("aria-label", "Delete " + (it.title || "item"));
    // Prevent input blur -> change -> full re-render from destroying delBtn before click fires
    delBtn.addEventListener("pointerdown", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
    });
    delBtn.addEventListener("mousedown", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
    });
    delBtn.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      ev._drhStoreDelHandled = true;
      deleteStoreListItem(activeDrawerStoreKey, it.id || it);
    });

    topRow.append(chk, titleInp, amtInp, delBtn);

    const botRow = document.createElement("div");
    botRow.className = "sr-item-bot";

    const modeBtn = document.createElement("button");
    modeBtn.type = "button";
    modeBtn.className = "sr-item-plan-btn " + (it.planned ? "is-planned" : "is-uncounted");
    modeBtn.textContent = it.planned ? "✓ Planned (Counted)" : "○ Uncounted / As-Needed";
    modeBtn.title = "Toggle whether this item counts against your paycheck";
    modeBtn.addEventListener("click", () => {
      it.planned = !it.planned;
      saveStoreListsState();
      syncStoreListsToBudgetAndTodo();
    });

    const moveSel = document.createElement("select");
    moveSel.className = "sr-item-move-sel";
    moveSel.setAttribute("aria-label", "Move to another store");
    allMoveTargets.forEach((st) => {
      const o = document.createElement("option");
      o.value = st;
      o.textContent = "→ " + st;
      if (normStoreKey(st) === activeDrawerStoreKey) o.selected = true;
      moveSel.appendChild(o);
    });
    moveSel.addEventListener("change", () => {
      const dest = moveSel.value;
      if (dest && normStoreKey(dest) !== activeDrawerStoreKey) {
        moveStoreListItem(activeDrawerStoreKey, it.id, dest);
        if (typeof showActionToast === "function") {
          showActionToast('Moved "' + it.title + '" to ' + dest, null, null);
        }
      }
    });

    if (it.sideQuestCat === "monster" || it.sideQuestId === "hp_monster_collection") {
      const qBtn = document.createElement("button");
      qBtn.type = "button";
      qBtn.className = "sr-item-quest-btn";
      qBtn.textContent = "⚡ Monster Tracker";
      qBtn.title = "Open Monster Energy Collection Tracker side quest";
      qBtn.addEventListener("click", () => {
        closeStoreListDrawer();
        if (typeof window.openMonsterCollectionTracker === "function") {
          window.openMonsterCollectionTracker();
        }
      });
      botRow.appendChild(qBtn);
    }
    botRow.append(modeBtn, moveSel);
    li.append(topRow, botRow);
    return li;
  }

  if (!plannedItems.length) {
    const empty = document.createElement("li");
    empty.className = "sr-empty-msg";
    empty.textContent = "No planned (counted) items yet — add one below or promote an uncounted item.";
    listEl.appendChild(empty);
  } else {
    plannedItems.forEach((it) => listEl.appendChild(buildDrawerItemRow(it)));
  }

  if (uncountedTray && uncountedListEl) {
    if (uncountedItems.length) {
      uncountedTray.classList.remove("hidden");
      uncountedItems.forEach((it) => uncountedListEl.appendChild(buildDrawerItemRow(it)));
    } else {
      uncountedTray.classList.add("hidden");
    }
  }
}

// =======================================================================
// UNIFIED + ADD FLOW ON BUDGET (Bill / Recurring vs. Store Run / One-Off)
// =======================================================================
function syncUnifiedBudgetAddSelects() {
  const storeSel = document.getElementById("budgetStoreAddSelect");
  if (storeSel && typeof populateStoreSelect === "function") {
    const prev = storeSel.value;
    populateStoreSelect(storeSel, prev || "Alien Smoke and Vape", "🏪 Select store…");
  }
  const pcSel = document.getElementById("budgetStoreAddPaycheck");
  if (pcSel && typeof budgetState !== "undefined" && budgetState && Array.isArray(budgetState.paychecks)) {
    const prev = pcSel.value || budgetState.activePaycheckId || "";
    pcSel.innerHTML = "";
    const optNone = document.createElement("option");
    optNone.value = "";
    optNone.textContent = "Uncounted";
    pcSel.appendChild(optNone);
    getPaycheckOptionsList().forEach((pc) => {
      const o = document.createElement("option");
      o.value = pc.id;
      o.textContent = pc.name;
      pcSel.appendChild(o);
    });
    pcSel.value = prev;
  }
}

function setBudgetAddMode(mode) {
  budgetAddMode = mode === "store" ? "store" : "bill";
  const billForm = document.getElementById("budgetAddForm");
  const storeForm = document.getElementById("budgetStoreAddForm");
  const btnBill = document.getElementById("budgetAddModeBillBtn");
  const btnStore = document.getElementById("budgetAddModeStoreBtn");
  if (billForm) billForm.classList.toggle("hidden", budgetAddMode !== "bill");
  if (storeForm) storeForm.classList.toggle("hidden", budgetAddMode !== "store");
  if (btnBill) {
    btnBill.classList.toggle("is-active", budgetAddMode === "bill");
    btnBill.setAttribute("aria-selected", budgetAddMode === "bill" ? "true" : "false");
  }
  if (btnStore) {
    btnStore.classList.toggle("is-active", budgetAddMode === "store");
    btnStore.setAttribute("aria-selected", budgetAddMode === "store" ? "true" : "false");
  }
  if (budgetAddMode === "store") syncUnifiedBudgetAddSelects();
}

function bindStoreListsEvents() {
  const modal = document.getElementById("storeListDrawerModal");
  const closeBtn = document.getElementById("srDrawerCloseBtn");
  if (closeBtn) {
    closeBtn.addEventListener("pointerdown", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
    });
    closeBtn.addEventListener("mousedown", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
    });
    closeBtn.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      ev._drhDrawerCloseHandled = true;
      closeStoreListDrawer();
    });
  }
  if (modal) {
    modal.addEventListener("click", (ev) => {
      if (ev.target === modal) {
        ev.preventDefault();
        ev.stopPropagation();
        closeStoreListDrawer();
        return;
      }
      if (!ev._drhDrawerCloseHandled && ev.target && ev.target.closest && ev.target.closest("#srDrawerCloseBtn")) {
        ev.preventDefault();
        ev.stopPropagation();
        closeStoreListDrawer();
        return;
      }
      if (!ev._drhStoreDelHandled && ev.target && ev.target.closest) {
        const delTarget = ev.target.closest('[data-action="delete-store-item"]');
        if (delTarget) {
          ev.preventDefault();
          ev.stopPropagation();
          deleteStoreListItem(delTarget.dataset.storeKey || activeDrawerStoreKey, delTarget.dataset.itemId || "");
        }
      }
    });
  }
  if (typeof document !== "undefined" && document.addEventListener) {
    document.addEventListener("keydown", (ev) => {
      if (ev && ev.key === "Escape" && isStoreDrawerOpen()) {
        closeStoreListDrawer();
      }
    });
  }

  const pcSel = document.getElementById("srDrawerPaycheckSel");
  if (pcSel) {
    pcSel.addEventListener("change", () => {
      const storeObj = storeListsState.stores[activeDrawerStoreKey];
      if (!storeObj) return;
      assignStoreToPaycheck(storeObj.storeName, pcSel.value || "");
    });
  }

  const dateInp = document.getElementById("srDrawerTripDate");
  if (dateInp) {
    dateInp.addEventListener("change", () => {
      const storeObj = storeListsState.stores[activeDrawerStoreKey];
      if (!storeObj) return;
      storeObj.tripDate = String(dateInp.value || "").trim();
      saveStoreListsState();
      syncStoreListsToBudgetAndTodo();
    });
  }

  const drawerAddForm = document.getElementById("srDrawerAddForm");
  const drawerPlanToggle = document.getElementById("srDrawerAddPlannedBtn");
  let drawerAddPlanned = true;
  if (drawerPlanToggle) {
    drawerPlanToggle.addEventListener("click", () => {
      drawerAddPlanned = !drawerAddPlanned;
      drawerPlanToggle.classList.toggle("is-planned", drawerAddPlanned);
      drawerPlanToggle.classList.toggle("is-uncounted", !drawerAddPlanned);
      drawerPlanToggle.textContent = drawerAddPlanned ? "✓ Planned" : "○ Uncounted";
    });
  }
  if (drawerAddForm) {
    drawerAddForm.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const storeObj = storeListsState.stores[activeDrawerStoreKey];
      if (!storeObj) return;
      const tInp = document.getElementById("srDrawerAddTitle");
      const aInp = document.getElementById("srDrawerAddAmt");
      const title = tInp ? tInp.value.trim() : "";
      if (!title) return;
      const amt = aInp ? Math.max(0, Number(aInp.value) || 0) : 0;
      addStoreListItem(storeObj.storeName, { title, amount: amt, planned: drawerAddPlanned });
      if (tInp) tInp.value = "";
      if (aInp) aInp.value = "";
    });
  }

  const btnBill = document.getElementById("budgetAddModeBillBtn");
  const btnStore = document.getElementById("budgetAddModeStoreBtn");
  if (btnBill) btnBill.addEventListener("click", () => setBudgetAddMode("bill"));
  if (btnStore) btnStore.addEventListener("click", () => setBudgetAddMode("store"));

  let budgetStorePlanned = true;
  const bsPlanBtn = document.getElementById("budgetStoreAddPlanBtn");
  if (bsPlanBtn) {
    bsPlanBtn.addEventListener("click", () => {
      budgetStorePlanned = !budgetStorePlanned;
      bsPlanBtn.classList.toggle("is-planned", budgetStorePlanned);
      bsPlanBtn.classList.toggle("is-uncounted", !budgetStorePlanned);
      bsPlanBtn.textContent = budgetStorePlanned ? "✓ Planned" : "○ Uncounted";
    });
  }

  const bsStoreSel = document.getElementById("budgetStoreAddSelect");
  if (bsStoreSel) {
    bsStoreSel.addEventListener("change", () => {
      if (bsStoreSel.value === "__custom__") {
        const added = (typeof promptCustomStore === "function") ? promptCustomStore() : "";
        syncUnifiedBudgetAddSelects();
        if (added) bsStoreSel.value = added;
        else bsStoreSel.value = "";
      }
    });
  }

  const bsForm = document.getElementById("budgetStoreAddForm");
  if (bsForm) {
    bsForm.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const st = bsStoreSel ? bsStoreSel.value.trim() : "";
      const nameInp = document.getElementById("budgetStoreAddName");
      const amtInp = document.getElementById("budgetStoreAddAmt");
      const pcSelEl = document.getElementById("budgetStoreAddPaycheck");
      const title = nameInp ? nameInp.value.trim() : "";
      if (!st || st === "__custom__" || !title) return;
      const amt = amtInp ? Math.max(0, Number(amtInp.value) || 0) : 0;
      const pcId = pcSelEl ? pcSelEl.value : "";
      addStoreListItem(st, { title, amount: amt, planned: budgetStorePlanned, paycheckId: pcId });
      if (nameInp) nameInp.value = "";
      if (amtInp) amtInp.value = "";
      if (typeof showActionToast === "function") {
        showActionToast('Added "' + title + '" to ' + st + (budgetStorePlanned ? " (Planned)" : " (Uncounted)"), null, null);
      }
    });
  }
}

function migrateMonsterWalmartTripV4615() {
  if (storeListsState.migratedMonsterWalmartV4615) return;
  const wm = ensureStoreEntry("Walmart");
  if (wm) {
    const alreadyHas = (wm.items || []).some((it) =>
      it && (
        it.id === "sli_walmart_monster_hunt_v4615" ||
        it.sideQuestId === "hp_monster_collection" ||
        /hunt\s+new\s+monster/i.test(String(it.title || ""))
      )
    );
    if (!alreadyHas) {
      wm.items.push({
        id: "sli_walmart_monster_hunt_v4615",
        title: "Hunt new Monster Energy flavors",
        amount: 0,
        planned: false,
        checked: false,
        sideQuestId: "hp_monster_collection",
        sideQuestCat: "monster",
        createdAt: new Date().toISOString()
      });
    }
  }
  storeListsState.migratedMonsterWalmartV4615 = true;
  saveStoreListsState();
}

// Boot sequence
ensureMiscBucket();
migrateStoreListsV4613();
migrateMonsterWalmartTripV4615();
syncStoreListsToBudgetAndTodo({ skipRender: true });
bindStoreListsEvents();
renderStoreRunsBars();
renderStoreTripsView();
renderTodoStoreSummaryCards();
