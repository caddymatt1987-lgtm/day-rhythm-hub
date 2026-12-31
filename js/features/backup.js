/* Day Rhythm Hub v4.6.0 — Recycle Bin, Item Notes, Swipe, Paid Bills Sync & Backups */
"use strict";

// === V4.1.0: RECYCLE BIN (60-DAY AUTO-PURGE + FULL RESTORE) ===
const RECYCLE_BIN_KEY = "day_rhythm_recycle_bin_v1";
const RECYCLE_BIN_TTL_DAYS = 60;
const RECYCLE_BIN_TTL_MS = RECYCLE_BIN_TTL_DAYS * 24 * 60 * 60 * 1000;

function loadRecycleBinRaw() {
  try {
    const raw = window.localStorage.getItem(RECYCLE_BIN_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function saveRecycleBinRaw(list) {
  try {
    window.localStorage.setItem(RECYCLE_BIN_KEY, JSON.stringify(Array.isArray(list) ? list : []));
  } catch (e) {}
}

function purgeExpiredRecycleBin(nowMs) {
  const now = typeof nowMs === "number" ? nowMs : Date.now();
  const list = loadRecycleBinRaw();
  const kept = list.filter((entry) => {
    if (!entry || !entry.deletedAt) return false;
    const ts = Date.parse(entry.deletedAt);
    if (!Number.isFinite(ts)) return false;
    return (now - ts) <= RECYCLE_BIN_TTL_MS;
  });
  if (kept.length !== list.length) {
    saveRecycleBinRaw(kept);
  }
  return kept;
}

function syncRecycleBinBadge() {
  const badge = document.getElementById("qjRecycleBinBadge");
  if (!badge) return;
  const count = purgeExpiredRecycleBin().length;
  badge.textContent = String(count);
  badge.style.display = count > 0 ? "inline-flex" : "none";
}

function pushToRecycleBin(record) {
  if (!record || !record.payload) return null;
  const list = purgeExpiredRecycleBin();
  const entry = {
    id: "rb_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7),
    kind: String(record.kind || "unknown"),
    title: String(record.title || "Deleted Item").trim(),
    originLabel: String(record.originLabel || "Day Rhythm Hub").trim(),
    deletedAt: record.deletedAt || new Date().toISOString(),
    payload: JSON.parse(JSON.stringify(record.payload)),
    meta: record.meta ? JSON.parse(JSON.stringify(record.meta)) : {}
  };
  list.unshift(entry);
  saveRecycleBinRaw(list);
  syncRecycleBinBadge();
  return entry;
}

function formatRecycleBinDate(isoStr, nowMs) {
  const now = typeof nowMs === "number" ? nowMs : Date.now();
  const ts = Date.parse(isoStr);
  if (!Number.isFinite(ts)) return "Deleted recently";
  const dt = new Date(ts);
  const mons = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const dateStr = mons[dt.getMonth()] + " " + dt.getDate();
  const leftDays = Math.max(0, Math.ceil((RECYCLE_BIN_TTL_MS - (now - ts)) / (24 * 60 * 60 * 1000)));
  return "Deleted " + dateStr + " • " + leftDays + "d left";
}

function restoreFromRecycleBin(entryId) {
  const list = purgeExpiredRecycleBin();
  const idx = list.findIndex((e) => e && e.id === entryId);
  if (idx === -1) return false;
  const entry = list[idx];
  const payload = JSON.parse(JSON.stringify(entry.payload || {}));
  const meta = entry.meta || {};

  if (entry.kind === "todo" && typeof todoState !== "undefined" && Array.isArray(todoState.items)) {
    if (!todoState.items.some((x) => x && x.id === payload.id)) {
      todoState.items.push(payload);
    }
    if (typeof saveTodoState === "function") saveTodoState();
    if (typeof renderTodoList === "function") renderTodoList();
    if (typeof syncDailyRhythmMirrorViews === "function") syncDailyRhythmMirrorViews();
  } else if (entry.kind === "budget_expense" && typeof budgetState !== "undefined" && Array.isArray(budgetState.expenses)) {
    const validPc = payload.paycheckId && budgetState.paychecks.some((p) => p.id === payload.paycheckId);
    if (!validPc && budgetState.paychecks.length) {
      payload.paycheckId = budgetState.activePaycheckId || budgetState.paychecks[0].id;
    }
    if (!budgetState.expenses.some((x) => x && x.id === payload.id)) {
      budgetState.expenses.push(payload);
    }
    if (typeof saveBudgetState === "function") saveBudgetState();
    if (typeof renderBudgetScreen === "function") renderBudgetScreen();
  } else if (entry.kind === "procurement" && typeof procurementState !== "undefined" && Array.isArray(procurementState.items)) {
    if (!procurementState.items.some((x) => x && x.id === payload.id)) {
      procurementState.items.push(payload);
    }
    if (typeof saveProcurementState === "function") saveProcurementState();
    if (typeof syncAllProcurementViews === "function") syncAllProcurementViews();
  } else if (entry.kind === "wishlist" && typeof wishlistItems !== "undefined" && Array.isArray(wishlistItems)) {
    if (!wishlistItems.some((x) => x && x.id === payload.id)) {
      wishlistItems.push(payload);
    }
    if (typeof saveWishlist === "function") saveWishlist();
    if (typeof renderWishlist === "function") renderWishlist();
  } else if (entry.kind === "side_quest_item" && typeof hobbiesState !== "undefined" && Array.isArray(hobbiesState.projects)) {
    let targetProj = hobbiesState.projects.find((p) => p && p.id === meta.projectId);
    if (!targetProj) {
      targetProj = hobbiesState.projects.find((p) => p && p.cat === meta.cat);
    }
    if (!targetProj) {
      targetProj = {
        id: meta.projectId || ("proj_restored_" + Date.now()),
        cat: meta.cat || "personal",
        title: meta.projectTitle || "Restored Project",
        items: []
      };
      hobbiesState.projects.push(targetProj);
    }
    if (!Array.isArray(targetProj.items)) targetProj.items = [];
    if (!targetProj.items.some((x) => x && x.id === payload.id)) {
      targetProj.items.push(payload);
    }
    if (typeof saveHobbiesState === "function") saveHobbiesState();
    if (typeof renderHobbiesScreen === "function") renderHobbiesScreen();
  } else if (entry.kind === "daily_custom" && typeof state !== "undefined") {
    const targetPool = meta.poolType === "special"
      ? state.specials
      : (state.items && Array.isArray(state.items[meta.poolKey]) ? state.items[meta.poolKey] : state.items.morning);
    if (Array.isArray(targetPool) && !targetPool.some((x) => x && x.id === payload.id)) {
      targetPool.push(payload);
    }
    if (typeof saveState === "function") saveState();
    if (typeof renderChecklist === "function") renderChecklist(false);
    if (typeof renderProgress === "function") renderProgress("static");
    if (typeof updateTabBadges === "function") updateTabBadges();
  } else if (entry.kind === "reference" && typeof refItems !== "undefined" && Array.isArray(refItems)) {
    if (!refItems.some((x) => x && x.id === payload.id)) {
      refItems.push(payload);
    }
    if (typeof saveRefState === "function") saveRefState();
    if (typeof renderReferenceList === "function") renderReferenceList();
  }

  list.splice(idx, 1);
  saveRecycleBinRaw(list);
  syncRecycleBinBadge();
  renderRecycleBinModal();
  if (typeof showActionToast === "function") {
    showActionToast('Restored "' + entry.title + '" → ' + entry.originLabel, null, null);
  }
  return true;
}

function deleteForeverFromRecycleBin(entryId) {
  const list = purgeExpiredRecycleBin();
  const idx = list.findIndex((e) => e && e.id === entryId);
  if (idx === -1) return;
  const removed = list[idx];
  const snap = list.slice();
  list.splice(idx, 1);
  saveRecycleBinRaw(list);
  syncRecycleBinBadge();
  renderRecycleBinModal();
  if (typeof showMoveToast === "function") {
    showMoveToast('Permanently deleted "' + removed.title + '"', () => {
      saveRecycleBinRaw(snap);
      syncRecycleBinBadge();
      renderRecycleBinModal();
    });
  }
}

function emptyRecycleBin() {
  const list = purgeExpiredRecycleBin();
  if (!list.length) return;
  const snap = list.slice();
  saveRecycleBinRaw([]);
  syncRecycleBinBadge();
  renderRecycleBinModal();
  if (typeof showMoveToast === "function") {
    showMoveToast("Emptied Recycle Bin (" + snap.length + " item" + (snap.length === 1 ? "" : "s") + ")", () => {
      saveRecycleBinRaw(snap);
      syncRecycleBinBadge();
      renderRecycleBinModal();
    });
  }
}

function renderRecycleBinModal() {
  const listEl = document.getElementById("recycleBinList");
  const emptyBtn = document.getElementById("recycleBinEmptyBtn");
  if (!listEl) return;
  const items = purgeExpiredRecycleBin();
  syncRecycleBinBadge();
  if (emptyBtn) {
    emptyBtn.disabled = items.length === 0;
  }
  listEl.innerHTML = "";
  if (!items.length) {
    const empty = document.createElement("div");
    empty.className = "rb-empty-state";
    empty.innerHTML = '<div class="rb-empty-ico">✨</div><div class="rb-empty-title">Recycle Bin is empty</div><div class="rb-empty-sub">Deleted items from To-Do, Budget, Side Quests, Wishlist, Store Trips &amp; Daily Rhythm stay here for 60 days so you can restore them anytime.</div>';
    listEl.appendChild(empty);
    return;
  }
  items.forEach((entry) => {
    const card = document.createElement("div");
    card.className = "rb-item";

    const info = document.createElement("div");
    info.className = "rb-item-info";

    const titleEl = document.createElement("div");
    titleEl.className = "rb-item-title";
    titleEl.textContent = entry.title;

    const metaRow = document.createElement("div");
    metaRow.className = "rb-item-meta";

    const originPill = document.createElement("span");
    originPill.className = "rb-origin-pill";
    originPill.textContent = entry.originLabel;

    const dateLbl = document.createElement("span");
    dateLbl.className = "rb-date-lbl";
    dateLbl.textContent = formatRecycleBinDate(entry.deletedAt);

    metaRow.append(originPill, dateLbl);
    info.append(titleEl, metaRow);

    const acts = document.createElement("div");
    acts.className = "rb-item-actions";

    const restBtn = document.createElement("button");
    restBtn.type = "button";
    restBtn.className = "rb-restore-btn";
    restBtn.textContent = "Restore";
    restBtn.addEventListener("click", () => restoreFromRecycleBin(entry.id));

    const permBtn = document.createElement("button");
    permBtn.type = "button";
    permBtn.className = "rb-perm-del-btn";
    permBtn.textContent = "✕";
    permBtn.title = "Delete forever";
    permBtn.addEventListener("click", () => deleteForeverFromRecycleBin(entry.id));

    acts.append(restBtn, permBtn);
    card.append(info, acts);
    listEl.appendChild(card);
  });
}

function openRecycleBinModal() {
  const ov = document.getElementById("recycleBinOverlay");
  if (!ov) return;
  purgeExpiredRecycleBin();
  renderRecycleBinModal();
  ov.classList.add("is-open");
  ov.setAttribute("aria-hidden", "false");
}

function closeRecycleBinModal() {
  const ov = document.getElementById("recycleBinOverlay");
  if (!ov) return;
  ov.classList.remove("is-open");
  ov.setAttribute("aria-hidden", "true");
}

(function bindRecycleBinOnce() {
  purgeExpiredRecycleBin();
  syncRecycleBinBadge();
  const openBtn = document.getElementById("qjRecycleBinBtn");
  const closeBtn = document.getElementById("recycleBinCloseBtn");
  const emptyBtn = document.getElementById("recycleBinEmptyBtn");
  const ov = document.getElementById("recycleBinOverlay");
  if (openBtn) {
    openBtn.addEventListener("click", () => {
      if (typeof closeQuickJumpDrawer === "function") closeQuickJumpDrawer();
      else {
        const drawer = document.getElementById("quickJumpDrawer");
        const backdrop = document.getElementById("quickJumpBackdrop");
        if (drawer) drawer.classList.remove("open");
        if (backdrop) backdrop.classList.remove("open");
      }
      openRecycleBinModal();
    });
  }
  if (closeBtn) closeBtn.addEventListener("click", closeRecycleBinModal);
  if (emptyBtn) emptyBtn.addEventListener("click", emptyRecycleBin);
  if (ov) {
    ov.addEventListener("click", (ev) => {
      if (ev.target === ov) closeRecycleBinModal();
    });
  }
})();

    
// === V4.1.1: PERSISTENT ITEM NOTES (COMPACT MODAL, ZERO ROW INFLATION) ===
const ITEM_NOTES_STORAGE_KEY = "day_rhythm_item_notes_v1";
let activeItemNoteKey = null;
let activeItemNoteBtnRef = null;

function loadItemNotesMap() {
  try {
    const raw = window.localStorage.getItem(ITEM_NOTES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch (e) {
    return {};
  }
}

function saveItemNotesMap(map) {
  try {
    window.localStorage.setItem(ITEM_NOTES_STORAGE_KEY, JSON.stringify(map || {}));
  } catch (e) {}
}

function getBillNoteKey(ex) {
  if (!ex) return "exp:unknown";
  const norm = (typeof normalizeBillMetaKey === "function") ? normalizeBillMetaKey(ex.name) : String(ex.name || "").trim().toLowerCase();
  return norm ? ("bill:" + norm) : ("exp:" + ex.id);
}

function getItemNote(noteKey) {
  if (!noteKey) return "";
  const map = loadItemNotesMap();
  return typeof map[noteKey] === "string" ? map[noteKey] : "";
}

function setItemNote(noteKey, text) {
  if (!noteKey) return;
  const map = loadItemNotesMap();
  const clean = String(text || "").trim();
  if (clean) map[noteKey] = clean;
  else delete map[noteKey];
  saveItemNotesMap(map);
}

function syncItemNoteButtonsForKey(noteKey) {
  if (!noteKey || typeof document === "undefined") return;
  const hasNote = Boolean(getItemNote(noteKey));
  const btns = document.querySelectorAll('.item-note-btn[data-note-key]');
  btns.forEach((b) => {
    if (b.dataset.noteKey === noteKey) {
      b.classList.toggle("has-note", hasNote);
      b.title = hasNote ? "View or edit saved note" : "Add a note";
    }
  });
}

function openItemNoteModal(noteKey, itemTitle, btnRef) {
  const ov = document.getElementById("itemNoteOverlay");
  const titleEl = document.getElementById("itemNoteModalTitle");
  const ta = document.getElementById("itemNoteTextarea");
  if (!ov || !ta) return;
  activeItemNoteKey = noteKey;
  activeItemNoteBtnRef = btnRef || null;
  if (titleEl) titleEl.textContent = "📝 " + String(itemTitle || "Item Note");
  ta.value = getItemNote(noteKey);
  ov.classList.add("is-open");
  ov.setAttribute("aria-hidden", "false");
  setTimeout(() => { try { ta.focus(); } catch (e) {} }, 20);
}

function closeItemNoteModal() {
  const ov = document.getElementById("itemNoteOverlay");
  if (!ov) return;
  ov.classList.remove("is-open");
  ov.setAttribute("aria-hidden", "true");
  activeItemNoteKey = null;
  activeItemNoteBtnRef = null;
}

function createItemNoteButton(noteKey, itemTitle) {
  const btn = document.createElement("button");
  btn.type = "button";
  const hasNote = Boolean(getItemNote(noteKey));
  btn.className = "icon-mini-btn item-note-btn" + (hasNote ? " has-note" : "");
  btn.dataset.noteKey = noteKey;
  btn.textContent = "📝";
  btn.title = hasNote ? "View or edit saved note" : "Add a note";
  btn.setAttribute("aria-label", (hasNote ? "Edit note for " : "Add note for ") + String(itemTitle || "item"));
  btn.addEventListener("click", (ev) => {
    ev.stopPropagation();
    openItemNoteModal(noteKey, itemTitle, btn);
  });
  return btn;
}

(function bindItemNoteModalOnce() {
  const ov = document.getElementById("itemNoteOverlay");
  const closeBtn = document.getElementById("itemNoteCloseBtn");
  const saveBtn = document.getElementById("itemNoteSaveBtn");
  const clearBtn = document.getElementById("itemNoteClearBtn");
  const ta = document.getElementById("itemNoteTextarea");
  if (closeBtn) closeBtn.addEventListener("click", closeItemNoteModal);
  if (saveBtn) {
    saveBtn.addEventListener("click", () => {
      if (!activeItemNoteKey) return;
      const key = activeItemNoteKey;
      setItemNote(key, ta ? ta.value : "");
      syncItemNoteButtonsForKey(key);
      closeItemNoteModal();
    });
  }
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      if (!activeItemNoteKey) return;
      const key = activeItemNoteKey;
      setItemNote(key, "");
      if (ta) ta.value = "";
      syncItemNoteButtonsForKey(key);
      closeItemNoteModal();
    });
  }
  if (ov) {
    ov.addEventListener("click", (ev) => {
      if (ev.target === ov) closeItemNoteModal();
    });
  }
  if (ta) {
    ta.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape") closeItemNoteModal();
      if ((ev.metaKey || ev.ctrlKey) && ev.key === "Enter" && activeItemNoteKey) {
        const key = activeItemNoteKey;
        setItemNote(key, ta.value);
        syncItemNoteButtonsForKey(key);
        closeItemNoteModal();
      }
    });
  }
})();

    

// === V425: VERTICAL SWIPE-TO-OPEN / SWIPE-TO-CLOSE ON PULL-DOWNS ===
(function initPullDownVerticalSwipesV425() {
  function attachVerticalSwipePullDown(el, getIsOpen, setOpen) {
    if (!el || el.dataset.v425SwipeBound === "1") return;
    el.dataset.v425SwipeBound = "1";
    let sx = 0, sy = 0, st = 0, cancelled = false, suppressClickUntil = 0;

    el.addEventListener("touchstart", (ev) => {
      if (!ev.touches || ev.touches.length !== 1) { cancelled = true; return; }
      if (ev.target && ev.target.closest && ev.target.closest("#todoWeekBar, .store-runs-overview, .sr-overview-rail, [data-no-view-swipe], #storeListDrawerModal")) {
        cancelled = true;
        return;
      }
      const t = ev.touches[0];
      sx = t.clientX;
      sy = t.clientY;
      st = Date.now();
      cancelled = false;
    }, { passive: true });

    el.addEventListener("touchmove", (ev) => {
      if (cancelled || !ev.touches || ev.touches.length !== 1) return;
      const t = ev.touches[0];
      const dx = t.clientX - sx;
      const dy = t.clientY - sy;
      if (Math.abs(dx) > Math.abs(dy) * 1.15 && Math.abs(dx) > 12) {
        cancelled = true;
      }
    }, { passive: true });

    el.addEventListener("touchend", (ev) => {
      if (cancelled || !ev.changedTouches || !ev.changedTouches.length) return;
      const t = ev.changedTouches[0];
      const dx = t.clientX - sx;
      const dy = t.clientY - sy;
      const dt = Date.now() - st;
      if (dt > 600) return;
      const elAtTop = (typeof el.scrollTop !== "number") || el.scrollTop <= 2;
      const winAtTop = (window.scrollY || document.documentElement.scrollTop || 0) <= 4;
      if (Math.abs(dy) >= 36 && Math.abs(dy) > Math.abs(dx) * 1.6) {
        const openNow = Boolean(getIsOpen());
        if (dy > 0 && !openNow && elAtTop && winAtTop) {
          suppressClickUntil = Date.now() + 300;
          setOpen(true);
        } else if (dy < 0 && openNow && elAtTop) {
          suppressClickUntil = Date.now() + 300;
          setOpen(false);
        }
      }
    }, { passive: true });

    el.addEventListener("click", (ev) => {
      if (Date.now() < suppressClickUntil) {
        ev.preventDefault();
        ev.stopPropagation();
      }
    }, true);
  }

  // 1. To-Do Calendar pull-down (header + panel)
  const todoCalTrig = document.getElementById("todoMonthCalTrigger");
  const todoCalPanel = document.getElementById("todoMonthCalPanel");
  const isTodoCalOpen = () => {
    const w = document.getElementById("todoMonthCalWrap");
    return Boolean(w && w.classList.contains("is-open"));
  };
  const setTodoCal = (want) => {
    if (typeof setTodoMonthCalOpen === "function") setTodoMonthCalOpen(want);
    else if (todoCalTrig && isTodoCalOpen() !== want) todoCalTrig.click();
  };
  attachVerticalSwipePullDown(todoCalTrig, isTodoCalOpen, setTodoCal);
  attachVerticalSwipePullDown(todoCalPanel, isTodoCalOpen, setTodoCal);

  // 2. Budget Pay Period Calendar pull-down (header + panel)
  const budCalRow = document.getElementById("budgetMonthCalBarRow");
  const budCalPanel = document.getElementById("budgetMonthCalPanel");
  const isBudCalOpen = () => {
    const w = document.getElementById("budgetMonthCalWrap");
    return Boolean(w && w.classList.contains("is-open"));
  };
  const setBudCal = (want) => {
    if (typeof setBudgetMonthCalOpen === "function") setBudgetMonthCalOpen(want);
  };
  attachVerticalSwipePullDown(budCalRow, isBudCalOpen, setBudCal);
  attachVerticalSwipePullDown(budCalPanel, isBudCalOpen, setBudCal);

  // 3. Other collapsible pull-down headers across the app
  [
    "impDatesTrigger",
    "budgetExpensesTrigger",
    "budgetCalcToggleBtn",
    "inlineSpecialToggle",
    "todoDockMoreBtn",
    "todoTrayChevron"
  ].forEach((btnId) => {
    const btn = document.getElementById(btnId);
    if (!btn) return;
    const isOpenFn = () => btn.getAttribute("aria-expanded") === "true";
    const setOpenFn = (want) => {
      if (isOpenFn() !== want) btn.click();
    };
    attachVerticalSwipePullDown(btn, isOpenFn, setOpenFn);
  });
})();

    
/* === V4.2.10 SYNCED GLOW PHASE LOCK === */
(function initDrhGlowSync() {
  const GLOW_PERIOD_MS = 3200;
  const GLOW_SEL = "#todoMonthCalTrigger,#budgetMonthCalTrigger,#budgetExpensesTrigger,#budgetCalcToggleBtn,#impDatesTrigger,#inlineSpecialToggle,#todoDockMoreBtn,#todoTrayChevron,#rhythmOverrideBtn,#todoOverrideBtn,.med-block-header.is-collapsible,.med-owner-header.is-collapsible";
  function syncGlowPhase() {
    if (typeof document === "undefined" || !document.getAnimations) return;
    const phaseMs = (typeof performance !== "undefined" ? performance.now() : Date.now()) % GLOW_PERIOD_MS;
    const anims = document.getAnimations({ subtree: true });
    for (let i = 0; i < anims.length; i++) {
      const a = anims[i];
      if (a && a.animationName === "drhExpandableGoldGlow") {
        try { a.currentTime = phaseMs; } catch (e) {}
      }
    }
  }
  window.__syncDrhExpandableGlow = syncGlowPhase;
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(syncGlowPhase, 40), { once: true });
  } else {
    setTimeout(syncGlowPhase, 40);
  }
  // Keep dynamically mounted collapsible headers locked to the exact same phase
  if (typeof MutationObserver !== "undefined" && document.body) {
    let pending = false;
    const mo = new MutationObserver((muts) => {
      if (pending) return;
      for (let i = 0; i < muts.length; i++) {
        const added = muts[i].addedNodes;
        for (let j = 0; j < added.length; j++) {
          const n = added[j];
          if (n && n.nodeType === 1 && ((n.matches && n.matches(GLOW_SEL)) || (n.querySelector && n.querySelector(GLOW_SEL)))) {
            pending = true;
            requestAnimationFrame(() => { pending = false; syncGlowPhase(); });
            return;
          }
        }
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });
  }
})();

    
// === V4.2.14: IMPORT PAID BILLS (JSON) SYNC TOOL ===
(function initPaidBillsJsonSyncV4214() {
  const overlay = document.getElementById("paidBillsSyncOverlay");
  const closeBtn = document.getElementById("paidBillsCloseBtn");
  const chooseBtn = document.getElementById("paidBillsChooseFileBtn");
  const fileInput = document.getElementById("paidBillsFileInput");
  const fileLabel = document.getElementById("paidBillsFileLabel");
  const jsonInput = document.getElementById("paidBillsJsonInput");
  const copyExBtn = document.getElementById("paidBillsCopyExBtn");
  const exCodeEl = document.getElementById("paidBillsExampleCode");
  const resultBox = document.getElementById("paidBillsResultBox");
  const clearBtn = document.getElementById("paidBillsClearBtn");
  const applyBtn = document.getElementById("paidBillsApplyBtn");
  const budgetOpenBtn = document.getElementById("budgetImportPaidBtn");
  const menuOpenBtn = document.getElementById("qjImportPaidBillsBtn");
  if (!overlay || !jsonInput) return;

  function normBillName(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/['’`]/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  function parseEntryDateLocal(raw) {
    if (!raw) return null;
    const s = String(raw).trim();
    const iso = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (iso) {
      return new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]), 12, 0, 0);
    }
    const slash = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
    if (slash) {
      let yr = Number(slash[3]);
      if (yr < 100) yr += 2000;
      return new Date(yr, Number(slash[1]) - 1, Number(slash[2]), 12, 0, 0);
    }
    const d = new Date(s);
    if (!Number.isNaN(d.getTime())) {
      return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12, 0, 0);
    }
    return null;
  }

  function daysBetween(d1, d2) {
    return Math.round((d1.getTime() - d2.getTime()) / 86400000);
  }

  function ensureLiveBudgetState() {
    const api = window.__dayRhythmBudgetApi;
    if (api && typeof api.ensureState === "function") {
      const live = api.ensureState();
      if (live && Array.isArray(live.expenses)) return { state: live, api };
    }
    if (typeof budgetState !== "undefined" && budgetState && Array.isArray(budgetState.expenses)) {
      return { state: budgetState, api: null };
    }
    try {
      const key = (api && api.storageKey) || "day_rhythm_budget_v8";
      const raw = window.localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.expenses)) {
          return { state: parsed, api: { save: () => window.localStorage.setItem(key, JSON.stringify(parsed)), render: () => {} } };
        }
      }
    } catch (e) {}
    return null;
  }

  function getPaycheckMap(liveBudget) {
    const map = new Map();
    const pcs = (liveBudget && Array.isArray(liveBudget.paychecks)) ? liveBudget.paychecks : [];
    pcs.forEach((pc) => {
      if (pc && pc.id) map.set(pc.id, pc);
    });
    return map;
  }

  function estimateExpenseDate(ex, pcMap) {
    const pc = pcMap.get(ex.paycheckId);
    const payDt = (pc && pc.payDate) ? parseEntryDateLocal(pc.payDate) : null;
    const dueRaw = String(ex.due || "").trim();
    if (dueRaw) {
      const fullDue = parseEntryDateLocal(dueRaw);
      if (fullDue && /\d{4}/.test(dueRaw)) return fullDue;
      const dayMatch = dueRaw.match(/\b(\d{1,2})(?:st|nd|rd|th)?\b/i);
      if (dayMatch && payDt) {
        const targetDom = Number(dayMatch[1]);
        if (targetDom >= 1 && targetDom <= 31) {
          let best = null;
          let bestDiff = Infinity;
          for (let mOff = -1; mOff <= 1; mOff++) {
            const cand = new Date(payDt.getFullYear(), payDt.getMonth() + mOff, targetDom, 12, 0, 0);
            if (cand.getDate() !== targetDom) continue;
            const diff = Math.abs(daysBetween(cand, payDt));
            if (diff < bestDiff) {
              bestDiff = diff;
              best = cand;
            }
          }
          if (best) return best;
        }
      }
    }
    return payDt;
  }

  function scoreNameMatch(inputNorm, exNorm) {
    if (!inputNorm || !exNorm) return 0;
    if (inputNorm === exNorm) return 100;
    const inToks = inputNorm.split(" ").filter(Boolean);
    const exToks = exNorm.split(" ").filter(Boolean);
    // Avoid "amazon" matching "amazon prime" if user only wrote "amazon" when exact "amazon" exists (exact gets 100)
    if (exNorm.startsWith(inputNorm + " ") || inputNorm.startsWith(exNorm + " ")) return 72;
    if (exNorm.includes(inputNorm) || inputNorm.includes(exNorm)) return 64;
    const shared = inToks.filter((t) => t.length >= 2 && exToks.includes(t));
    if (shared.length > 0 && shared.length >= Math.min(inToks.length, exToks.length)) return 56;
    return 0;
  }

  function escapeHtmlSimple(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showResultError(msg) {
    if (!resultBox) return;
    resultBox.style.display = "block";
    resultBox.classList.add("is-err");
    resultBox.textContent = msg;
  }

  function openPaidBillsModal() {
    ensureLiveBudgetState();
    // Close floating menu drawer if open
    const qjOverlay = document.getElementById("qjOverlay");
    if (qjOverlay && qjOverlay.classList.contains("is-open")) {
      const qjClose = document.getElementById("qjCloseBtn");
      if (qjClose) qjClose.click();
    }
    overlay.classList.add("is-open");
    overlay.setAttribute("aria-hidden", "false");
    setTimeout(() => { jsonInput.focus(); }, 30);
  }

  function closePaidBillsModal() {
    overlay.classList.remove("is-open");
    overlay.setAttribute("aria-hidden", "true");
  }

  function applyPaidBillsSync() {
    const raw = String(jsonInput.value || "").trim();
    if (!raw) {
      showResultError("Please choose a JSON file or paste JSON before clicking Apply.");
      return;
    }
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (err) {
      showResultError("Invalid JSON: " + (err && err.message ? err.message : "check syntax and try again."));
      return;
    }
    let entries = null;
    if (Array.isArray(parsed)) {
      entries = parsed;
    } else if (parsed && typeof parsed === "object") {
      if (Array.isArray(parsed.paid)) entries = parsed.paid;
      else if (Array.isArray(parsed.bills)) entries = parsed.bills;
      else if (Array.isArray(parsed.items)) entries = parsed.items;
    }
    if (!entries || !entries.length) {
      showResultError('No paid bill entries found. Pass a JSON array [...] or { "paid": [...] }.');
      return;
    }
    const liveCtx = ensureLiveBudgetState();
    if (!liveCtx || !liveCtx.state || !Array.isArray(liveCtx.state.expenses)) {
      showResultError("Could not load Budget data from storage. Open Budget once and try again.");
      return;
    }
    const liveBudget = liveCtx.state;
    const liveApi = liveCtx.api;

    const pcMap = getPaycheckMap(liveBudget);
    const liveTodayIso = (liveApi && typeof liveApi.getTodayISO === "function")
      ? liveApi.getTodayISO()
      : ((typeof getTodayISO === "function") ? getTodayISO() : "");
    const todayDt = (liveTodayIso ? parseEntryDateLocal(liveTodayIso) : null) || new Date();
    const activePcId = liveBudget.activePaycheckId || "";
    const usedExpenseIds = new Set();

    const checkedOff = [];
    const alreadyPaid = [];
    const unmatched = [];

    entries.forEach((rawEntry) => {
      if (!rawEntry || typeof rawEntry !== "object") return;
      const rawName = String(rawEntry.name || rawEntry.bill || rawEntry.title || "").trim();
      if (!rawName) return;
      const inNorm = normBillName(rawName);
      const hasAmt = rawEntry.amount !== undefined && rawEntry.amount !== null && rawEntry.amount !== "" && Number.isFinite(Number(rawEntry.amount));
      const targetAmt = hasAmt ? Math.abs(Number(rawEntry.amount)) : null;
      const targetDt = parseEntryDateLocal(rawEntry.date);

      // Build scored candidates
      const candidates = [];
      liveBudget.expenses.forEach((ex) => {
        if (!ex || ex.isCredit || usedExpenseIds.has(ex.id)) return;
        const exNorm = normBillName(ex.name);
        const nameScore = scoreNameMatch(inNorm, exNorm);
        if (nameScore <= 0) return;

        const exDt = estimateExpenseDate(ex, pcMap);
        let dayDiff = null;
        if (targetDt && exDt) {
          dayDiff = Math.abs(daysBetween(exDt, targetDt));
          // Guardrail: never match unrelated future/past occurrences more than 21 days away when date is provided
          if (dayDiff > 21) return;
        } else if (!targetDt && exDt && todayDt) {
          const diffFromToday = daysBetween(exDt, todayDt);
          // Guardrail when no date given: restrict to active paycheck or near-current window (-18d .. +21d)
          if (ex.paycheckId !== activePcId && (diffFromToday < -18 || diffFromToday > 21)) return;
          dayDiff = Math.abs(diffFromToday);
        }

        let totalScore = nameScore * 10;
        if (!ex.paid) totalScore += 300;
        if (targetDt && dayDiff !== null) {
          totalScore += Math.max(0, 220 - dayDiff * 10);
        } else if (!targetDt) {
          if (ex.paycheckId === activePcId) totalScore += 180;
          else if (dayDiff !== null) totalScore += Math.max(0, 120 - dayDiff * 4);
        }
        if (targetAmt !== null && Number.isFinite(Number(ex.amount))) {
          const amtDiff = Math.abs(Number(ex.amount) - targetAmt);
          if (amtDiff < 0.02) totalScore += 90;
          else if (amtDiff <= 5) totalScore += 45;
        }
        candidates.push({ ex, totalScore, nameScore, dayDiff: dayDiff === null ? 999 : dayDiff });
      });

      if (!candidates.length) {
        const meta = [targetAmt !== null ? ("$" + targetAmt.toFixed(2).replace(/\.00$/, "")) : "", rawEntry.date ? String(rawEntry.date) : ""].filter(Boolean).join(" • ");
        unmatched.push(rawName + (meta ? (" (" + meta + ")") : ""));
        return;
      }

      candidates.sort((a, b) => (b.totalScore - a.totalScore) || (a.dayDiff - b.dayDiff));
      const winner = candidates[0].ex;
      usedExpenseIds.add(winner.id);
      const pc = pcMap.get(winner.paycheckId);
      const pcLbl = pc ? pc.name : "Budget";
      const amtStr = Number.isFinite(Number(winner.amount)) ? ("$" + Number(winner.amount).toFixed(2).replace(/\.00$/, "")) : "";
      const label = winner.name + " (" + [amtStr, pcLbl].filter(Boolean).join(" • ") + ")";

      if (winner.paid) {
        alreadyPaid.push(label);
      } else {
        winner.paid = true;
        if (winner.isSplitPay && typeof window.onSplitPayExpensePaidChanged === "function") {
          window.onSplitPayExpensePaidChanged(winner.splitLoanId, winner.splitInstallmentId, true);
        }
        checkedOff.push(label);
      }
    });

    if (checkedOff.length > 0) {
      if (liveApi && typeof liveApi.save === "function") liveApi.save();
      else if (typeof saveBudgetState === "function") saveBudgetState();
      if (liveApi && typeof liveApi.render === "function") liveApi.render();
      else {
        if (typeof renderBudgetScreen === "function") renderBudgetScreen();
        if (typeof renderBudgetMonthCal === "function") renderBudgetMonthCal();
      }
    }
    if (checkedOff.length > 0) {
      const cleanNames = checkedOff.map((lbl) => String(lbl).split(" (")[0]);
      showPbFlashToast(cleanNames.join(", ") + " imported", true);
    } else {
      showPbFlashToast("No bills found", false);
    }

    if (resultBox) {
      resultBox.style.display = "block";
      resultBox.classList.remove("is-err");
      const parts = [];
      if (checkedOff.length) {
        parts.push(
          '<div class="pb-res-sec"><div class="pb-res-title is-ok">✅ Checked off (' + checkedOff.length + ')</div>' +
          '<ul class="pb-res-list">' + checkedOff.map((x) => "<li>" + escapeHtmlSimple(x) + "</li>").join("") + "</ul></div>"
        );
      } else {
        parts.push('<div class="pb-res-sec"><div class="pb-res-title">No new bills checked off</div></div>');
      }
      if (alreadyPaid.length) {
        parts.push(
          '<div class="pb-res-sec"><div class="pb-res-title">✓ Already paid (' + alreadyPaid.length + ')</div>' +
          '<ul class="pb-res-list">' + alreadyPaid.map((x) => "<li>" + escapeHtmlSimple(x) + "</li>").join("") + "</ul></div>"
        );
      }
      if (unmatched.length) {
        parts.push(
          '<div class="pb-res-sec"><div class="pb-res-title is-warn">⚠️ Unmatched (' + unmatched.length + ')</div>' +
          '<ul class="pb-res-list">' + unmatched.map((x) => "<li>" + escapeHtmlSimple(x) + "</li>").join("") + "</ul></div>"
        );
      }
      resultBox.innerHTML = parts.join("");
    }
  }

  const autoImportBtn = document.getElementById("budgetAutoImportBtn");
  const directChooseBtn = document.getElementById("budgetChooseFileBtn");
  const flashToastEl = document.getElementById("pbFlashToast");
  const fallbackNoteEl = document.getElementById("paidBillsFallbackNote");
  const manualDetailsEl = document.getElementById("paidBillsManualDetails");
  let pbToastTimer = null;

  function showPbFlashToast(msg, isSuccess) {
    if (!flashToastEl) return;
    if (pbToastTimer) {
      clearTimeout(pbToastTimer);
      pbToastTimer = null;
    }
    flashToastEl.textContent = msg;
    flashToastEl.classList.toggle("is-success", Boolean(isSuccess));
    flashToastEl.classList.toggle("is-empty", !isSuccess);
    flashToastEl.classList.add("is-visible");
    flashToastEl.setAttribute("aria-hidden", "false");
    pbToastTimer = setTimeout(() => {
      flashToastEl.classList.remove("is-visible");
      flashToastEl.setAttribute("aria-hidden", "true");
      pbToastTimer = null;
    }, 2800);
  }

  function openPaidBillsModalWithNote(noteText) {
    if (fallbackNoteEl) {
      if (noteText) {
        fallbackNoteEl.textContent = noteText;
        fallbackNoteEl.style.display = "block";
      } else {
        fallbackNoteEl.textContent = "";
        fallbackNoteEl.style.display = "none";
      }
    }
    if (manualDetailsEl) manualDetailsEl.open = true;
    openPaidBillsModal();
  }

  function runDirectPaidBillsText(rawText) {
    const trimmed = String(rawText || "").trim();
    if (!trimmed) {
      showPbFlashToast("No bills found", false);
      return;
    }
    let parsed;
    try {
      parsed = JSON.parse(trimmed);
    } catch (e) {
      showPbFlashToast("No bills found", false);
      return;
    }
    let entries = null;
    if (Array.isArray(parsed)) entries = parsed;
    else if (parsed && typeof parsed === "object") {
      if (Array.isArray(parsed.paid)) entries = parsed.paid;
      else if (Array.isArray(parsed.bills)) entries = parsed.bills;
      else if (Array.isArray(parsed.items)) entries = parsed.items;
    }
    if (!entries || !entries.length) {
      showPbFlashToast("No bills found", false);
      return;
    }
    const liveCtx = ensureLiveBudgetState();
    if (!liveCtx || !liveCtx.state || !Array.isArray(liveCtx.state.expenses)) {
      showPbFlashToast("No bills found", false);
      return;
    }
    const liveBudget = liveCtx.state;
    const liveApi = liveCtx.api;
    const pcMap = getPaycheckMap(liveBudget);
    const liveTodayIso = (liveApi && typeof liveApi.getTodayISO === "function")
      ? liveApi.getTodayISO()
      : ((typeof getTodayISO === "function") ? getTodayISO() : "");
    const todayDt = (liveTodayIso ? parseEntryDateLocal(liveTodayIso) : null) || new Date();
    const activePcId = liveBudget.activePaycheckId || "";
    const usedExpenseIds = new Set();
    const importedNames = [];

    entries.forEach((rawEntry) => {
      if (!rawEntry || typeof rawEntry !== "object") return;
      const rawName = String(rawEntry.name || rawEntry.bill || rawEntry.title || "").trim();
      if (!rawName) return;
      const inNorm = normBillName(rawName);
      const hasAmt = rawEntry.amount !== undefined && rawEntry.amount !== null && rawEntry.amount !== "" && Number.isFinite(Number(rawEntry.amount));
      const targetAmt = hasAmt ? Math.abs(Number(rawEntry.amount)) : null;
      const targetDt = parseEntryDateLocal(rawEntry.date);

      const candidates = [];
      liveBudget.expenses.forEach((ex) => {
        if (!ex || ex.isCredit || usedExpenseIds.has(ex.id)) return;
        const exNorm = normBillName(ex.name);
        const nameScore = scoreNameMatch(inNorm, exNorm);
        if (nameScore <= 0) return;

        const exDt = estimateExpenseDate(ex, pcMap);
        let dayDiff = null;
        if (targetDt && exDt) {
          dayDiff = Math.abs(daysBetween(exDt, targetDt));
          if (dayDiff > 21) return;
        } else if (!targetDt && exDt && todayDt) {
          const diffFromToday = daysBetween(exDt, todayDt);
          if (ex.paycheckId !== activePcId && (diffFromToday < -18 || diffFromToday > 21)) return;
          dayDiff = Math.abs(diffFromToday);
        }

        let totalScore = nameScore * 10;
        if (!ex.paid) totalScore += 300;
        if (targetDt && dayDiff !== null) {
          totalScore += Math.max(0, 220 - dayDiff * 10);
        } else if (!targetDt) {
          if (ex.paycheckId === activePcId) totalScore += 180;
          else if (dayDiff !== null) totalScore += Math.max(0, 120 - dayDiff * 4);
        }
        if (targetAmt !== null && Number.isFinite(Number(ex.amount))) {
          const amtDiff = Math.abs(Number(ex.amount) - targetAmt);
          if (amtDiff < 0.02) totalScore += 90;
          else if (amtDiff <= 5) totalScore += 45;
        }
        candidates.push({ ex, totalScore, nameScore, dayDiff: dayDiff === null ? 999 : dayDiff });
      });

      if (!candidates.length) return;
      candidates.sort((a, b) => (b.totalScore - a.totalScore) || (a.dayDiff - b.dayDiff));
      const winner = candidates[0].ex;
      usedExpenseIds.add(winner.id);
      if (!winner.paid) {
        winner.paid = true;
        if (winner.isSplitPay && typeof window.onSplitPayExpensePaidChanged === "function") {
          window.onSplitPayExpensePaidChanged(winner.splitLoanId, winner.splitInstallmentId, true);
        }
        if (!importedNames.includes(winner.name)) importedNames.push(winner.name);
      }
    });

    if (importedNames.length > 0) {
      if (liveApi && typeof liveApi.save === "function") liveApi.save();
      else if (typeof saveBudgetState === "function") saveBudgetState();
      if (liveApi && typeof liveApi.render === "function") liveApi.render();
      else {
        if (typeof renderBudgetScreen === "function") renderBudgetScreen();
        if (typeof renderBudgetMonthCal === "function") renderBudgetMonthCal();
      }
      showPbFlashToast(importedNames.join(", ") + " imported", true);
    } else {
      showPbFlashToast("No bills found", false);
    }
  }

  function runAutoImportFromClipboard() {
    // Close floating menu drawer if open
    const qjOverlay = document.getElementById("qjOverlay");
    if (qjOverlay && qjOverlay.classList.contains("is-open")) {
      const qjClose = document.getElementById("qjCloseBtn");
      if (qjClose) qjClose.click();
    }
    ensureLiveBudgetState();
    if (navigator.clipboard && typeof navigator.clipboard.readText === "function") {
      navigator.clipboard.readText().then((clipText) => {
        runDirectPaidBillsText(clipText);
      }).catch(() => {
        openPaidBillsModalWithNote("Clipboard access was blocked by this browser — paste your JSON below and tap Apply.");
      });
    } else {
      openPaidBillsModalWithNote("Clipboard auto-read isn't available here — paste your JSON below and tap Apply.");
    }
  }

  if (autoImportBtn) autoImportBtn.addEventListener("click", runAutoImportFromClipboard);
  if (directChooseBtn && fileInput) {
    directChooseBtn.addEventListener("click", () => {
      ensureLiveBudgetState();
      fileInput.dataset.directImport = "1";
      fileInput.click();
    });
  }
  if (budgetOpenBtn) budgetOpenBtn.addEventListener("click", () => openPaidBillsModalWithNote(""));
  if (menuOpenBtn) menuOpenBtn.addEventListener("click", runAutoImportFromClipboard);
  if (closeBtn) closeBtn.addEventListener("click", closePaidBillsModal);
  overlay.addEventListener("click", (ev) => {
    if (ev.target === overlay) closePaidBillsModal();
  });
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && overlay.classList.contains("is-open")) closePaidBillsModal();
  });

  if (chooseBtn && fileInput) {
    chooseBtn.addEventListener("click", () => {
      ensureLiveBudgetState();
      fileInput.dataset.directImport = "0";
      fileInput.click();
    });
    fileInput.addEventListener("change", (ev) => {
      const file = ev.target && ev.target.files ? ev.target.files[0] : null;
      if (!file) return;
      const isDirect = fileInput.dataset.directImport === "1" || !overlay.classList.contains("is-open");
      if (fileLabel) fileLabel.textContent = file.name;
      const reader = new FileReader();
      reader.onload = () => {
        const content = String(reader.result || "");
        if (isDirect) {
          runDirectPaidBillsText(content);
        } else {
          jsonInput.value = content;
          if (resultBox) {
            resultBox.style.display = "none";
            resultBox.innerHTML = "";
          }
          applyPaidBillsSync();
        }
      };
      reader.readAsText(file);
      fileInput.value = "";
    });
  }

  if (copyExBtn && exCodeEl) {
    copyExBtn.addEventListener("click", () => {
      const sample = exCodeEl.textContent || "";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(sample).then(() => {
          copyExBtn.textContent = "Copied!";
          setTimeout(() => { copyExBtn.textContent = "Copy"; }, 1400);
        }).catch(() => {
          jsonInput.value = sample;
        });
      } else {
        jsonInput.value = sample;
      }
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      jsonInput.value = "";
      if (fileLabel) fileLabel.textContent = "Or paste JSON below";
      if (resultBox) {
        resultBox.style.display = "none";
        resultBox.innerHTML = "";
        resultBox.classList.remove("is-err");
      }
      jsonInput.focus();
    });
  }

  if (applyBtn) {
    applyBtn.addEventListener("click", applyPaidBillsSync);
  }
})();

    
// =======================================================================
// v4.4.3: BACKUPS & RESTORE (14-DAY ROLLING SNAPSHOTS, PRIVATE GIST SYNC,
// NUCLEAR WINTER MANUAL SUMMARY, LAST SCREEN RESTORE & TO-DO DOCK DONE)
// =======================================================================
(function initV443BackupAndPolish() {
  const SNAPSHOTS_KEY = "drh_daily_snapshots";
  const GIST_CFG_KEY = "drh_gist_cfg_v1";
  const LAST_SCREEN_KEY = "drh_last_screen_v1";
  const EXCLUDED_BACKUP_KEYS = new Set([SNAPSHOTS_KEY, GIST_CFG_KEY]);
  const APP_VER_LABEL = "v4.5.5";

  function getLocalDateStamp(dtObj) {
    const d = dtObj || new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  }

  function safeParseJSON(raw, fallback) {
    try { return raw ? JSON.parse(raw) : fallback; } catch (e) { return fallback; }
  }

  function buildManualReadableSummary() {
    const lines = [];
    const now = new Date();
    lines.push("========================================================");
    lines.push("DAY RHYTHM HUB — HUMAN-READABLE BACKUP SUMMARY (" + APP_VER_LABEL + ")");
    lines.push("Exported: " + now.toLocaleString());
    lines.push("========================================================");

    // 1. Daily Rhythm (Morning / Evening / Pet Care)
    lines.push("");
    lines.push("--- DAILY RHYTHM ---");
    try {
      const itemsObj = (typeof state !== "undefined" && state && state.items) ? state.items : {};
      const blocks = [
        ["Morning", itemsObj.morning],
        ["Evening / Bedtime", itemsObj.evening]
      ];
      blocks.forEach(([label, arr]) => {
        if (!Array.isArray(arr) || !arr.length) return;
        lines.push("[" + label + "]");
        arr.forEach((it) => {
          if (!it || !it.text) return;
          const mark = it.checked ? "[x]" : "[ ]";
          const freqTag = it.freq ? (" (" + String(it.freq).toUpperCase() + ")") : "";
          lines.push("  " + mark + " " + String(it.text).trim() + freqTag);
        });
      });
    } catch (e) {
      lines.push("  (No Daily Rhythm items recorded)");
    }

    // 2. To-Do List (grouped by date / status)
    lines.push("");
    lines.push("--- TO-DO LIST ---");
    try {
      const todos = (typeof todoState !== "undefined" && todoState && Array.isArray(todoState.items)) ? todoState.items : [];
      if (!todos.length) {
        lines.push("  (No To-Do items)");
      } else {
        const grouped = new Map();
        todos.forEach((t) => {
          if (!t) return;
          const grp = t.dueDate
            ? (t.dueDate + (t.assignedDateLabel ? (" — " + t.assignedDateLabel) : ""))
            : (t.cat === "soon" ? "Soon" : (t.cat === "pending" ? "Pending" : "General"));
          if (!grouped.has(grp)) grouped.set(grp, []);
          grouped.get(grp).push(t);
        });
        Array.from(grouped.keys()).sort().forEach((grp) => {
          lines.push("[" + grp + "]");
          grouped.get(grp).forEach((t) => {
            const mark = t.checked ? "[x]" : "[ ]";
            const label = t.isShoppingTrip && t.tripStore ? ("Shopping Trip: " + t.tripStore) : String(t.text || "").trim();
            lines.push("  " + mark + " " + label);
          });
        });
      }
    } catch (e) {
      lines.push("  (No To-Do items)");
    }

    // 3. Upcoming & Recurring Bills
    lines.push("");
    lines.push("--- UPCOMING & RECURRING BILLS ---");
    try {
      const pcs = (typeof budgetState !== "undefined" && budgetState && Array.isArray(budgetState.paychecks)) ? budgetState.paychecks : [];
      const exps = (typeof budgetState !== "undefined" && budgetState && Array.isArray(budgetState.expenses)) ? budgetState.expenses : [];
      const pcNameById = {};
      pcs.forEach((p) => { if (p && p.id) pcNameById[p.id] = p.name || p.payDate || "Paycheck"; });
      if (!exps.length) {
        lines.push("  (No bills recorded)");
      } else {
        pcs.forEach((pc) => {
          const list = exps.filter((ex) => ex && ex.paycheckId === pc.id);
          if (!list.length) return;
          lines.push("[" + (pc.name || pc.payDate || "Paycheck") + "]");
          list.forEach((ex) => {
            const mark = ex.paid ? "[PAID]" : "[OPEN]";
            const amt = "$" + (Number(ex.amount) || 0).toFixed(2);
            const due = ex.due ? (" | Due: " + ex.due) : "";
            const auto = ex.autoPay ? " | Auto-Pay" : "";
            const note = ex.note ? (" | " + String(ex.note).trim()) : "";
            lines.push("  " + mark + " " + String(ex.name || "Bill").trim() + " — " + amt + due + auto + note);
          });
        });
      }
    } catch (e) {
      lines.push("  (No bills recorded)");
    }

    // 4. Shopping Trips / Procurement / Pending
    lines.push("");
    lines.push("--- SHOPPING TRIPS / PROCUREMENT / PENDING ---");
    try {
      const procs = (typeof procurementState !== "undefined" && procurementState && Array.isArray(procurementState.items)) ? procurementState.items : [];
      if (!procs.length) {
        lines.push("  (No procurement or shopping items)");
      } else {
        procs.forEach((p) => {
          if (!p) return;
          const mark = p.status === "done" ? "[x]" : "[ ]";
          const store = p.store ? (" @ " + p.store) : "";
          const cat = p.category ? (" [" + p.category + "]") : "";
          const amt = Number(p.amount) > 0 ? (" — $" + Number(p.amount).toFixed(2)) : "";
          lines.push("  " + mark + " " + String(p.title || "Item").trim() + store + cat + amt);
        });
      }
    } catch (e) {
      lines.push("  (No procurement items)");
    }

    // 5. Routine / Meds Names Summary (non-sensitive routine names already in app state)
    lines.push("");
    lines.push("--- ROUTINE & MEDS CHECKLIST NAMES ---");
    try {
      const mnCol = safeParseJSON(window.localStorage.getItem("day_rhythm_monster_collection_v1"), null);
    if (mnCol && Array.isArray(mnCol.flavors)) {
      const mnHave = mnCol.flavors.filter((f) => f && f.status === "have").length;
      const mnHunt = mnCol.flavors.length - mnHave;
      lines.push("Monster Collection: " + mnHave + " Have / " + mnHunt + " Hunting (" + mnCol.flavors.length + " total)");
    }
    const meds = safeParseJSON(window.localStorage.getItem("day_rhythm_meds_v1"), null);
      if (Array.isArray(meds) && meds.length) {
        meds.forEach((m) => {
          if (m && m.name) lines.push("  - " + String(m.name).trim() + (m.schedule ? (" (" + m.schedule + ")") : ""));
        });
      } else {
        lines.push("  - Standard morning / night routine items tracked in Daily Rhythm above");
      }
    } catch (e) {
      lines.push("  - Standard routine items tracked above");
    }

    return lines;
  }

  function buildFullBackupPayload() {
    const data = {};
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && !EXCLUDED_BACKUP_KEYS.has(k)) {
        data[k] = window.localStorage.getItem(k);
      }
    }
    // Append manual_readable_summary as the VERY LAST property in the JSON object
    return {
      app: "Day Rhythm Hub",
      version: 1,
      appVersion: APP_VER_LABEL,
      exportedAt: new Date().toISOString(),
      keyCount: Object.keys(data).length,
      data,
      manual_readable_summary: buildManualReadableSummary()
    };
  }
  window.buildFullBackupPayload = buildFullBackupPayload;

  function restoreBackupDataMap(dataMap, sourceLabel) {
    if (!dataMap || typeof dataMap !== "object") {
      throw new Error("Invalid backup data");
    }
    let restored = 0;
    Object.keys(dataMap).forEach((k) => {
      if (!k || EXCLUDED_BACKUP_KEYS.has(k) || k === "manual_readable_summary") return;
      if (typeof dataMap[k] === "string") {
        window.localStorage.setItem(k, dataMap[k]);
        restored++;
      }
    });
    if (typeof showActionToast === "function") {
      showActionToast("Restored " + restored + " datasets from " + (sourceLabel || "backup") + " — reloading...", null, null);
    }
    setTimeout(() => { window.location.reload(); }, 650);
  }

  window.downloadDayRhythmBackup = function downloadDayRhythmBackup(customPayload, customDateStamp) {
    try {
      const payload = customPayload || buildFullBackupPayload();
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const stamp = customDateStamp || getLocalDateStamp();
      a.href = url;
      a.download = "day-rhythm-backup-" + stamp + ".json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      if (typeof showActionToast === "function") {
        showActionToast("Exported backup (" + (payload.keyCount || Object.keys(payload.data || {}).length) + " datasets)", null, null);
      }
    } catch (err) {
      if (typeof showActionToast === "function") showActionToast("Backup export failed", null, null);
    }
  };

  // --- Layer 1: Automatic Daily Rolling Local Snapshots (14 days) ---
  function loadDailySnapshots() {
    const arr = safeParseJSON(window.localStorage.getItem(SNAPSHOTS_KEY), []);
    return Array.isArray(arr) ? arr : [];
  }
  function saveDailySnapshots(arr) {
    try {
      window.localStorage.setItem(SNAPSHOTS_KEY, JSON.stringify(arr.slice(0, 14)));
    } catch (e) {}
  }
  function getCountsForSnapshot() {
    const todoCount = (typeof todoState !== "undefined" && todoState && Array.isArray(todoState.items)) ? todoState.items.length : 0;
    const billCount = (typeof budgetState !== "undefined" && budgetState && Array.isArray(budgetState.expenses)) ? budgetState.expenses.length : 0;
    return { todoCount, billCount };
  }
  function ensureTodayDailySnapshot() {
    try {
      const todayKey = getLocalDateStamp();
      let snaps = loadDailySnapshots();
      if (snaps.some((s) => s && s.date === todayKey)) return;
      const payload = buildFullBackupPayload();
      const { todoCount, billCount } = getCountsForSnapshot();
      snaps.unshift({
        date: todayKey,
        savedAt: new Date().toISOString(),
        todoCount,
        billCount,
        keyCount: payload.keyCount,
        data: payload.data
      });
      snaps = snaps.slice(0, 14);
      saveDailySnapshots(snaps);
    } catch (e) {}
  }

  // --- Layer 2: Private GitHub Gist Cloud Backup ---
  function loadGistCfg() {
    const cfg = safeParseJSON(window.localStorage.getItem(GIST_CFG_KEY), {});
    return {
      token: typeof cfg.token === "string" ? cfg.token : "",
      gistId: typeof cfg.gistId === "string" ? cfg.gistId : "",
      autoSync: Boolean(cfg.autoSync),
      lastSyncAt: typeof cfg.lastSyncAt === "string" ? cfg.lastSyncAt : "",
      lastStatus: typeof cfg.lastStatus === "string" ? cfg.lastStatus : ""
    };
  }
  function saveGistCfg(cfg) {
    try { window.localStorage.setItem(GIST_CFG_KEY, JSON.stringify(cfg)); } catch (e) {}
  }

  function setGistStatusUI(stateType, text) {
    const dot = document.getElementById("bkpGistDot");
    const lbl = document.getElementById("bkpGistStatusText");
    if (dot) {
      dot.className = "bkp-dot" + (stateType ? (" is-" + stateType) : "");
    }
    if (lbl) lbl.textContent = text || "Not configured";
  }

  function refreshGistStatusFromCfg() {
    const cfg = loadGistCfg();
    if (!cfg.token) {
      setGistStatusUI("", "Not configured");
    } else if (cfg.lastSyncAt) {
      const dt = new Date(cfg.lastSyncAt);
      const tStr = isNaN(dt.getTime()) ? cfg.lastSyncAt : dt.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
      setGistStatusUI(cfg.lastStatus === "err" ? "warn" : "ok", (cfg.lastStatus === "err" ? "Offline / retry • " : "Synced ") + tStr);
    } else {
      setGistStatusUI("ready", "Ready to sync");
    }
  }

  let gistSyncInFlight = false;
  let gistDebounceTimer = null;

  async function pushBackupToGist(isSilentAuto) {
    const cfg = loadGistCfg();
    const token = (cfg.token || "").trim();
    if (!token) {
      if (!isSilentAuto && typeof showActionToast === "function") {
        showActionToast("Paste your GitHub token first", null, null);
      }
      return false;
    }
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      cfg.lastStatus = "err";
      saveGistCfg(cfg);
      setGistStatusUI("warn", "Offline — saved locally");
      return false;
    }
    if (gistSyncInFlight) return false;
    gistSyncInFlight = true;
    setGistStatusUI("syncing", "Syncing...");
    try {
      const payload = buildFullBackupPayload();
      const body = {
        description: "Day Rhythm Hub Backup",
        public: false,
        files: {
          "day-rhythm-hub-backup.json": {
            content: JSON.stringify(payload, null, 2)
          }
        }
      };
      const gistId = (cfg.gistId || "").trim();
      const url = gistId
        ? ("https://api.github.com/gists/" + encodeURIComponent(gistId))
        : "https://api.github.com/gists";
      const method = gistId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: {
          "Accept": "application/vnd.github+json",
          "Authorization": "Bearer " + token,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const jsonRes = await res.json();
      if (jsonRes && jsonRes.id && !gistId) {
        cfg.gistId = String(jsonRes.id);
        const idIn = document.getElementById("bkpGistId");
        if (idIn) idIn.value = cfg.gistId;
      }
      cfg.lastSyncAt = new Date().toISOString();
      cfg.lastStatus = "ok";
      saveGistCfg(cfg);
      refreshGistStatusFromCfg();
      if (!isSilentAuto && typeof showActionToast === "function") {
        showActionToast("Backed up to private GitHub Gist", null, null);
      }
      return true;
    } catch (err) {
      cfg.lastStatus = "err";
      saveGistCfg(cfg);
      setGistStatusUI("warn", isSilentAuto ? "Offline / sync paused" : ("Sync failed (" + (err && err.message ? err.message : "error") + ")"));
      if (!isSilentAuto && typeof showActionToast === "function") {
        showActionToast("Gist backup failed — check token & connection", null, null);
      }
      return false;
    } finally {
      gistSyncInFlight = false;
    }
  }

  async function pullBackupFromGist() {
    const cfg = loadGistCfg();
    const token = (cfg.token || "").trim();
    const gistId = (cfg.gistId || "").trim();
    if (!token || !gistId) {
      if (typeof showActionToast === "function") {
        showActionToast("Enter both your GitHub token and Gist ID to restore", null, null);
      }
      return;
    }
    setGistStatusUI("syncing", "Fetching Gist...");
    try {
      const res = await fetch("https://api.github.com/gists/" + encodeURIComponent(gistId), {
        headers: {
          "Accept": "application/vnd.github+json",
          "Authorization": "Bearer " + token
        }
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const jsonRes = await res.json();
      const files = jsonRes && jsonRes.files ? jsonRes.files : {};
      const fileObj = files["day-rhythm-hub-backup.json"] || Object.values(files)[0];
      if (!fileObj || !fileObj.content) throw new Error("No backup file in Gist");
      const parsed = JSON.parse(fileObj.content);
      if (!parsed || !parsed.data || typeof parsed.data !== "object") throw new Error("Invalid backup format");
      const ok = window.confirm("Restore all Day Rhythm Hub data from your private GitHub Gist? Current device data will be replaced.");
      if (!ok) {
        refreshGistStatusFromCfg();
        return;
      }
      restoreBackupDataMap(parsed.data, "GitHub Gist");
    } catch (err) {
      setGistStatusUI("warn", "Restore failed");
      if (typeof showActionToast === "function") {
        showActionToast("Gist restore failed — check token & Gist ID", null, null);
      }
    }
  }

  function scheduleGistAutoSync() {
    const cfg = loadGistCfg();
    if (!cfg.autoSync || !cfg.token) return;
    if (gistDebounceTimer) clearTimeout(gistDebounceTimer);
    gistDebounceTimer = setTimeout(() => {
      pushBackupToGist(true);
    }, 5000);
  }
  window.scheduleGistAutoSync = scheduleGistAutoSync;

  // Hook save functions so auto-sync debounces cleanly whenever checks/bills/todos change
  ["saveState", "saveTodoState", "saveBudgetState", "saveProcurementState"].forEach((fnName) => {
    if (typeof window[fnName] === "function" && !window[fnName].__gistWrapped) {
      const orig = window[fnName];
      const wrapped = function() {
        const r = orig.apply(this, arguments);
        scheduleGistAutoSync();
        return r;
      };
      wrapped.__gistWrapped = true;
      window[fnName] = wrapped;
    }
  });
  // Also listen to storage-writing clicks/changes as a safety net for local scoped save functions
  document.addEventListener("change", (ev) => {
    const t = ev.target;
    if (!t || t.closest("#backupCenterOverlay")) return;
    scheduleGistAutoSync();
  });

  function renderBackupSnapshotList() {
    const listEl = document.getElementById("bkpSnapshotList");
    if (!listEl) return;
    const snaps = loadDailySnapshots();
    listEl.innerHTML = "";
    if (!snaps.length) {
      const emp = document.createElement("div");
      emp.className = "bkp-empty";
      emp.textContent = "No daily snapshots yet — your first snapshot saves automatically today.";
      listEl.appendChild(emp);
      return;
    }
    snaps.forEach((snap) => {
      const row = document.createElement("div");
      row.className = "bkp-snap-row";
      const info = document.createElement("div");
      info.className = "bkp-snap-info";
      info.innerHTML =
        '<div class="bkp-snap-date">📅 ' + String(snap.date || "") + '</div>' +
        '<div class="bkp-snap-meta">' + (snap.todoCount || 0) + ' To-Dos • ' + (snap.billCount || 0) + ' Bills</div>';
      const btns = document.createElement("div");
      btns.className = "bkp-snap-btns";
      const dlBtn = document.createElement("button");
      dlBtn.type = "button";
      dlBtn.className = "bkp-mini-btn";
      dlBtn.textContent = "⬇";
      dlBtn.title = "Download snapshot JSON";
      dlBtn.addEventListener("click", () => {
        const snapPayload = {
          app: "Day Rhythm Hub",
          version: 1,
          appVersion: APP_VER_LABEL,
          exportedAt: snap.savedAt || new Date().toISOString(),
          keyCount: Object.keys(snap.data || {}).length,
          data: snap.data || {},
          manual_readable_summary: buildManualReadableSummary()
        };
        window.downloadDayRhythmBackup(snapPayload, snap.date);
      });
      const restBtn = document.createElement("button");
      restBtn.type = "button";
      restBtn.className = "bkp-mini-btn is-restore";
      restBtn.textContent = "Restore";
      restBtn.addEventListener("click", () => {
        const ok = window.confirm("Restore snapshot from " + snap.date + "? This will replace your current device data.");
        if (!ok) return;
        restoreBackupDataMap(snap.data, "Snapshot " + snap.date);
      });
      btns.append(dlBtn, restBtn);
      row.append(info, btns);
      listEl.appendChild(row);
    });
  }

  function openBackupCenter() {
    ensureTodayDailySnapshot();
    const ov = document.getElementById("backupCenterOverlay");
    const cfg = loadGistCfg();
    const tokIn = document.getElementById("bkpGistToken");
    const idIn = document.getElementById("bkpGistId");
    const autoChk = document.getElementById("bkpGistAutoSync");
    if (tokIn) tokIn.value = cfg.token;
    if (idIn) idIn.value = cfg.gistId;
    if (autoChk) autoChk.checked = cfg.autoSync;
    refreshGistStatusFromCfg();
    renderBackupSnapshotList();
    if (typeof setQuickJumpOpen === "function") setQuickJumpOpen(false);
    if (ov) {
      ov.classList.remove("hidden");
      ov.setAttribute("aria-hidden", "false");
    }
  }
  function closeBackupCenter() {
    const ov = document.getElementById("backupCenterOverlay");
    if (ov) {
      ov.classList.add("hidden");
      ov.setAttribute("aria-hidden", "true");
    }
  }

  const openBkpBtn = document.getElementById("qjOpenBackupsBtn");
  if (openBkpBtn) openBkpBtn.addEventListener("click", openBackupCenter);
  const closeBkpBtn = document.getElementById("bkpCloseBtn");
  if (closeBkpBtn) closeBkpBtn.addEventListener("click", closeBackupCenter);
  const bkpOv = document.getElementById("backupCenterOverlay");
  if (bkpOv) {
    bkpOv.addEventListener("click", (ev) => { if (ev.target === bkpOv) closeBackupCenter(); });
  }
  const bkpDlBtn = document.getElementById("bkpDownloadNowBtn");
  if (bkpDlBtn) bkpDlBtn.addEventListener("click", () => window.downloadDayRhythmBackup());
  const bkpImpBtn = document.getElementById("bkpImportFileBtn");
  if (bkpImpBtn) {
    bkpImpBtn.addEventListener("click", () => {
      const inp = document.getElementById("qjImportFileInput");
      if (inp) inp.click();
    });
  }

  const tokIn = document.getElementById("bkpGistToken");
  const idIn = document.getElementById("bkpGistId");
  const autoChk = document.getElementById("bkpGistAutoSync");
  const persistGistInputs = () => {
    const cfg = loadGistCfg();
    if (tokIn) cfg.token = tokIn.value.trim();
    if (idIn) cfg.gistId = idIn.value.trim();
    if (autoChk) cfg.autoSync = Boolean(autoChk.checked);
    saveGistCfg(cfg);
    refreshGistStatusFromCfg();
  };
  if (tokIn) tokIn.addEventListener("input", persistGistInputs);
  if (idIn) idIn.addEventListener("input", persistGistInputs);
  if (autoChk) autoChk.addEventListener("change", () => {
    persistGistInputs();
    if (autoChk.checked) scheduleGistAutoSync();
  });
  const pushBtn = document.getElementById("bkpGistPushBtn");
  if (pushBtn) pushBtn.addEventListener("click", () => { persistGistInputs(); pushBackupToGist(false); });
  const pullBtn = document.getElementById("bkpGistPullBtn");
  if (pullBtn) pullBtn.addEventListener("click", () => { persistGistInputs(); pullBackupFromGist(); });

  // Bind To-Do inline dock Done button (closes dock & resets store cleanly)
  const todoDoneBtn = document.getElementById("todoDockDoneBtn");
  if (todoDoneBtn) {
    todoDoneBtn.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      const tripSelEl = document.getElementById("todoAddTripSel");
      if (tripSelEl) tripSelEl.value = "";
      if (typeof window.__syncUnifiedStoreUI === "function") window.__syncUnifiedStoreUI();
      if (typeof setTodoAddDockOpen === "function") setTodoAddDockOpen(false);
    });
  }

  // Run automatic daily local snapshot silently on first load of the day
  setTimeout(ensureTodayDailySnapshot, 450);

  // Restore last active screen if Android reloaded the tab (Home fallback)
  setTimeout(() => {
    try {
      const lastScr = window.localStorage.getItem(LAST_SCREEN_KEY);
      if (lastScr && lastScr !== "home" && lastScr !== "runner" && typeof SCREENS !== "undefined" && SCREENS[lastScr] && typeof showScreen === "function") {
        showScreen(lastScr, false);
      }
    } catch (e) {}
  }, 80);
})();
