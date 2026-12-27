/* Day Rhythm Hub v4.6.0 — Unified Side Quest Sync, Per-Project Rollup & Auto-Update Checker */
"use strict";

// =======================================================================
// v4.6.0 UNIFIED HOBBIES <-> TO-DO <-> BUDGET ENGINE, SIDE QUEST JUMP,
// READY-TO-ROLL, NEXT-STEP SYNC, ANALYZER ROLLUP & AUTO-UPDATE CHECKER
// =======================================================================

function resolveHobbyRefForItem(obj) {
  if (!obj || typeof hobbiesState === "undefined" || !hobbiesState || !Array.isArray(hobbiesState.projects)) return null;
  const qItemId = obj.questItemId || (String(obj.procurementId || obj.id || "").startsWith("proc_hob_") ? String(obj.procurementId || obj.id).replace(/^proc_hob_/, "") : "");
  const qProjId = obj.questProjId || "";
  if (qItemId) {
    for (const proj of hobbiesState.projects) {
      const it = (proj.items || []).find((x) => x && x.id === qItemId);
      if (it) {
        return { cat: proj.cat, subCat: proj.subCat || "", projId: proj.id, projTitle: proj.title, itemId: it.id, bucket: it.bucket || inferQuestBucket(it) };
      }
    }
  }
  if (qProjId) {
    const proj = hobbiesState.projects.find((p) => p && p.id === qProjId);
    if (proj) {
      return { cat: proj.cat, subCat: proj.subCat || "", projId: proj.id, projTitle: proj.title, itemId: "", bucket: "" };
    }
  }
  const procId = obj.procurementId || (String(obj.id || "").startsWith("proc_") ? obj.id : "");
  if (procId) {
    for (const proj of hobbiesState.projects) {
      const it = (proj.items || []).find((x) => x && x.procurementId === procId);
      if (it) {
        return { cat: proj.cat, subCat: proj.subCat || "", projId: proj.id, projTitle: proj.title, itemId: it.id, bucket: it.bucket || inferQuestBucket(it) };
      }
    }
  }
  // Fallback: match note "From Side Quests -> <ProjTitle>"
  const noteStr = String(obj.notes || obj.note || "");
  const mNote = noteStr.match(/From Side Quests\s*[→>-]+\s*(.+)$/i);
  if (mNote) {
    const targetTitle = mNote[1].trim().toLowerCase();
    const proj = hobbiesState.projects.find((p) => String(p.title || "").trim().toLowerCase() === targetTitle);
    if (proj) {
      return { cat: proj.cat, subCat: proj.subCat || "", projId: proj.id, projTitle: proj.title, itemId: "", bucket: "" };
    }
  }
  return null;
}

window.jumpToSideQuest = function jumpToSideQuest(ref) {
  if (!ref || typeof hobbiesState === "undefined" || !hobbiesState) return;
  if (typeof closeShopTripOverlay === "function" && activeShopTripStore) {
    closeShopTripOverlay();
  }
  if (ref.cat && HOBBY_CATEGORIES.some((c) => c.key === ref.cat)) {
    hobbiesState.activeCat = ref.cat;
  }
  if (hobbiesState.activeCat === "laverne" && (ref.subCat === "mechanical" || ref.subCat === "bodywork")) {
    hobbiesState.activeLaverneSub = ref.subCat;
  }
  if (ref.projId && ref.bucket) {
    projActiveBucket[ref.projId] = ref.bucket;
  }
  saveHobbiesState();
  if (typeof showScreen === "function") showScreen("hobbies", false);
  renderHobbiesScreen();
  setTimeout(() => {
    const itemEl = ref.itemId ? document.querySelector('[data-quest-item-id="' + ref.itemId + '"]') : null;
    const projEl = ref.projId ? document.querySelector('[data-quest-proj-id="' + ref.projId + '"]') : null;
    const target = itemEl || projEl;
    if (target) {
      try { target.scrollIntoView({ behavior: (state && state.motionPaused) ? "auto" : "smooth", block: "center" }); } catch (e) {}
      target.classList.add("is-quest-jump-highlight");
      setTimeout(() => target.classList.remove("is-quest-jump-highlight"), 2200);
    }
  }, 70);
};

function createSideQuestJumpPill(ref, compact) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "sq-jump-pill" + (compact ? " is-compact" : "");
  btn.textContent = compact ? "🧭 Quest" : "🧭 Side Quest";
  btn.title = "Jump to Side Quests → " + (ref.projTitle || ref.cat || "Project");
  btn.setAttribute("aria-label", btn.title);
  btn.addEventListener("click", (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
    window.jumpToSideQuest(ref);
  });
  return btn;
}

function computeProjectReadyStatus(proj) {
  if (!proj || !Array.isArray(proj.items)) return null;
  const supplyItems = proj.items.filter((it) => it && (it.bucket || inferQuestBucket(it)) === "supplies");
  const linkedSupplies = supplyItems.filter((it) => Boolean(it.procurementId));
  const pool = linkedSupplies.length > 0 ? linkedSupplies : supplyItems;
  if (!pool.length) {
    const hasOpenSteps = proj.items.some((it) => it && !it.checked);
    return hasOpenSteps ? { ready: true, label: "✓ Ready to start" } : null;
  }
  let unboughtCount = 0;
  let unboughtSum = 0;
  pool.forEach((it) => {
    let isBought = Boolean(it.checked);
    let liveAmt = Number(it.amount) || 0;
    if (it.procurementId && typeof procurementState !== "undefined" && procurementState && Array.isArray(procurementState.items)) {
      const lp = procurementState.items.find((p) => p && p.id === it.procurementId);
      if (lp) {
        isBought = lp.status === "done";
        if (Number(lp.amount) > 0) liveAmt = Number(lp.amount);
      }
    }
    if (!isBought) {
      unboughtCount += 1;
      unboughtSum += liveAmt;
    }
  });
  if (unboughtCount === 0) {
    return { ready: true, label: "✓ Ready to start" };
  }
  const sumStr = unboughtSum > 0 ? (" (" + fmtMoney(unboughtSum) + ")") : "";
  return {
    ready: false,
    label: "Needs " + unboughtCount + (unboughtCount === 1 ? " item" : " items") + sumStr
  };
}

function syncProjectNextStepToTodo(proj, targetIso, showPromotionToast) {
  if (!proj || !Array.isArray(proj.items) || typeof todoState === "undefined" || !todoState || !Array.isArray(todoState.items)) return;
  const steps = proj.items.filter((it) => it && (it.bucket || inferQuestBucket(it)) === "steps");
  const pool = steps.length ? steps : proj.items.filter((it) => it && (it.bucket || inferQuestBucket(it)) === "research");
  const nextStep = pool.find((it) => !it.checked) || null;
  const todayIso = targetIso || ((typeof getTodayISO === "function") ? getTodayISO() : "");
  const dt = (todayIso && typeof parseISODate === "function") ? parseISODate(todayIso) : null;
  const dayKey = dt ? TODO_DAY_KEYS[dt.getDay()] : "soon";
  const badge = todayIso ? ("Today" + (dt ? (" • " + _MW_MONTHS[dt.getMonth()] + " " + dt.getDate()) : "")) : "";

  // Remove any OTHER uncompleted next-step-sync todos for this project so To-Do stays tight
  pool.forEach((st) => {
    if (nextStep && st.id === nextStep.id) return;
    if (st.todoId) {
      const tObj = todoState.items.find((t) => t.id === st.todoId);
      if (tObj && tObj.isNextStepSync && !tObj.checked) {
        todoState.items = todoState.items.filter((t) => t.id !== st.todoId);
        st.todoId = null;
        if (st.status === "todo") st.status = "idea";
      }
    }
  });

  if (!nextStep) {
    saveTodoState();
    saveHobbiesState();
    return;
  }

  const existing = nextStep.todoId ? todoState.items.find((t) => t.id === nextStep.todoId) : null;
  if (!existing) {
    const newId = "td_sq_" + nextStep.id + "_" + Date.now();
    todoState.items.unshift({
      id: newId,
      text: nextStep.title,
      emoji: nextStep.emoji || autoContextEmoji(nextStep.title, "🛠️"),
      cat: dayKey,
      dueDate: todayIso,
      assignedDay: dt ? dayKey : "",
      assignedDateLabel: badge,
      checked: false,
      skipped: false,
      rhythmBlock: "",
      rhythmHidden: false,
      questItemId: nextStep.id,
      questProjId: proj.id,
      questProjTitle: proj.title,
      questCat: proj.cat,
      isNextStepSync: true
    });
    nextStep.todoId = newId;
    nextStep.status = "todo";
    saveTodoState();
    saveHobbiesState();
    if (showPromotionToast && typeof showActionToast === "function") {
      showActionToast('Next step teed up: "' + nextStep.title + '" → To-Do', null, null);
    }
  }
}

function clearProjectNextStepSync(proj) {
  if (!proj || !Array.isArray(proj.items) || typeof todoState === "undefined" || !todoState || !Array.isArray(todoState.items)) return;
  proj.items.forEach((it) => {
    if (!it || !it.todoId) return;
    const tObj = todoState.items.find((t) => t.id === it.todoId);
    if (tObj && tObj.isNextStepSync && !tObj.checked) {
      todoState.items = todoState.items.filter((t) => t.id !== it.todoId);
      it.todoId = null;
      if (it.status === "todo") it.status = "idea";
    }
  });
  saveTodoState();
  saveHobbiesState();
  renderTodoList();
}

function mirrorTodoCheckToHobbies(todoItem) {
  if (!todoItem || !todoItem.questItemId || typeof hobbiesState === "undefined" || !hobbiesState) return;
  for (const proj of hobbiesState.projects) {
    const it = (proj.items || []).find((x) => x && x.id === todoItem.questItemId);
    if (it) {
      it.checked = Boolean(todoItem.checked);
      it.status = it.checked ? "owned" : "todo";
      saveHobbiesState();
      if (it.checked && proj.nextStepSync) {
        syncProjectNextStepToTodo(proj, null, true);
        renderTodoList();
      }
      if (activeScreen === "hobbies") renderHobbiesScreen();
      break;
    }
  }
}

function unlinkQuestTodoById(todoId, questItemId) {
  if (typeof hobbiesState === "undefined" || !hobbiesState) return;
  for (const proj of hobbiesState.projects) {
    const it = (proj.items || []).find((x) => x && (x.todoId === todoId || (questItemId && x.id === questItemId)));
    if (it) {
      it.todoId = null;
      if (it.status === "todo") it.status = it.checked ? "owned" : "idea";
      saveHobbiesState();
      if (activeScreen === "hobbies") renderHobbiesScreen();
      break;
    }
  }
}

function mirrorProcurementStatusToHobbies(procItem) {
  if (!procItem || typeof hobbiesState === "undefined" || !hobbiesState) return;
  for (const proj of hobbiesState.projects) {
    const it = (proj.items || []).find((x) => x && (x.procurementId === procItem.id || (procItem.questItemId && x.id === procItem.questItemId)));
    if (it) {
      it.checked = procItem.status === "done";
      it.status = it.checked ? "owned" : "budgeted";
      saveHobbiesState();
      break;
    }
  }
}

function inferHobbyProjectForExpense(ex) {
  const direct = resolveHobbyRefForItem(ex);
  if (direct) {
    const catMeta = HOBBY_CATEGORIES.find((c) => c.key === direct.cat) || { emoji: "🧭", label: direct.cat };
    return { key: direct.projId || direct.cat, label: direct.projTitle || catMeta.label, emoji: catMeta.emoji, ref: direct };
  }
  const txt = (String((ex && ex.name) || "") + " " + String((ex && ex.note) || "")).toLowerCase();
  if (/\b(laverne|cadillac|wrap|trunk rack|rearview|mirror cam|center cap|tint|emblem|flowmaster|cornering|engine|cooling|transmission|oil change|strut)\b/.test(txt) || (ex && ex.cat === "car")) {
    return { key: "cat_laverne", label: "LaVerne (1997 DeVille)", emoji: "🚗", ref: { cat: "laverne", subCat: "mechanical", projId: "", projTitle: "LaVerne", itemId: "", bucket: "" } };
  }
  if (/\b(calligraphy|lightbox|nib|spencerian|walnut ink)\b/.test(txt)) {
    return { key: "cat_calligraphy", label: "Calligraphy", emoji: "✒️", ref: { cat: "calligraphy", subCat: "", projId: "hp_callig_1", projTitle: "Spencerian & Small-Caps Practice", itemId: "", bucket: "" } };
  }
  if (/\b(care bag|giving|outreach|neighbor|church food)\b/.test(txt)) {
    return { key: "cat_giving", label: "Giving & Care Bags", emoji: "💙", ref: { cat: "giving", subCat: "", projId: "hp_care_bags", projTitle: "Care Bags for Neighbors", itemId: "", bucket: "" } };
  }
  if (/\b(toad|gecko|rocko|poppy|dozer|aquarium|fish|annie|pebbles|vca|pet)\b/.test(txt)) {
    return { key: "cat_animals", label: "Animals & Habitats", emoji: "🐾", ref: { cat: "animals", subCat: "", projId: "hp_toad_lid", projTitle: "Toad Enclosure Lid", itemId: "", bucket: "" } };
  }
  if (/\b(raspberry pi|microsd|batocera|retro|capcom)\b/.test(txt)) {
    return { key: "cat_tech_pi", label: "Tech / Raspberry Pi", emoji: "🍓", ref: { cat: "tech_pi", subCat: "", projId: "hp_tech_pi_1", projTitle: "Raspberry Pi & Retro Gaming", itemId: "", bucket: "" } };
  }
  return null;
}

function renderBudgetAnalyzerHobbyRollup(data) {
  const wrap = document.getElementById("baHobbyRollupWrap");
  if (!wrap) return;
  const activePc = (typeof getActivePaycheck === "function") ? getActivePaycheck() : null;
  const scopeBills = (baScope === "check" && budgetState && Array.isArray(budgetState.expenses))
    ? budgetState.expenses.filter((ex) => ex && ex.paycheckId === (activePc ? activePc.id : budgetState.activePaycheckId) && !ex.isCredit && !ex.held && (Number(ex.amount) || 0) > 0)
    : (data && Array.isArray(data.slices) ? data.slices.flatMap((s) => s.bills || []) : []);

  // Strict deduplication by procurementId / expense id so nested shopping trip items are never double-counted
  const seenIds = new Set();
  const groups = new Map();
  let hobbyGrandTotal = 0;

  scopeBills.forEach((ex) => {
    const dedupKey = ex.procurementId ? ("proc:" + ex.procurementId) : ("ex:" + (ex.id || ex.name));
    if (seenIds.has(dedupKey)) return;
    seenIds.add(dedupKey);
    const amt = Number(ex.amount) || 0;
    if (amt <= 0) return;
    const match = inferHobbyProjectForExpense(ex);
    if (!match) return;
    if (!groups.has(match.key)) {
      groups.set(match.key, { label: match.label, emoji: match.emoji, ref: match.ref, total: 0, count: 0 });
    }
    const g = groups.get(match.key);
    g.total += amt;
    g.count += 1;
    hobbyGrandTotal += amt;
  });

  const sorted = Array.from(groups.values()).sort((a, b) => b.total - a.total);
  wrap.innerHTML = "";
  const head = document.createElement("div");
  head.className = "ba-hobby-rollup-head";
  head.innerHTML =
    '<span class="ba-hobby-rollup-title">🧭 Side Quests Spend (' + (baScope === "check" ? (activePc ? activePc.name : "Active Check") : "Monthly") + ')</span>' +
    '<span class="ba-hobby-rollup-total">' + fmtMoney(hobbyGrandTotal) + '</span>';
  wrap.appendChild(head);

  if (!sorted.length) {
    const emp = document.createElement("div");
    emp.className = "ba-hobby-rollup-empty";
    emp.textContent = "No Side Quest or hobby-linked spend on this period yet.";
    wrap.appendChild(emp);
    return;
  }

  const list = document.createElement("div");
  list.className = "ba-hobby-rollup-list";
  sorted.forEach((g) => {
    const row = document.createElement("button");
    row.type = "button";
    row.className = "ba-hobby-rollup-row";
    row.title = "Jump to Side Quests → " + g.label;
    row.innerHTML =
      '<span class="ba-hobby-rollup-left">' +
        '<span>' + g.emoji + '</span>' +
        '<span class="ba-hobby-rollup-name">' + g.label + '</span>' +
        '<span class="ba-hobby-rollup-cnt">(' + g.count + ')</span>' +
      '</span>' +
      '<span class="ba-hobby-rollup-amt">' + fmtMoney(g.total) + ' ↗</span>';
    row.addEventListener("click", () => window.jumpToSideQuest(g.ref));
    list.appendChild(row);
  });
  wrap.appendChild(list);
}

// Bind upgraded Shopping Trip Edit bar controls once
(function bindShopTripEditControlsOnce() {
  const tog = document.getElementById("shopTripEditToggleBtn");
  const stSel = document.getElementById("shopTripStoreSelect");
  const dtIn = document.getElementById("shopTripDateInput");
  const pcSel = document.getElementById("shopTripPaycheckSelect");

  if (tog && !tog.dataset.boundV460) {
    tog.dataset.boundV460 = "1";
    tog.addEventListener("click", (ev) => {
      ev.stopPropagation();
      shopTripEditOpen = !shopTripEditOpen;
      syncShopTripEditBarUI();
      renderShopTripOverlay();
    });
  }

  if (stSel && !stSel.dataset.boundV460) {
    stSel.dataset.boundV460 = "1";
    stSel.addEventListener("change", () => {
      let nextStore = stSel.value;
      if (nextStore === "__custom__") {
        nextStore = promptCustomStore();
        if (!nextStore) { syncShopTripEditBarUI(); return; }
      }
      if (!nextStore || !activeShopTripStore || nextStore.toLowerCase() === activeShopTripStore.toLowerCase()) return;
      const oldStoreLower = activeShopTripStore.toLowerCase();
      // Swap store name across matching To-Do trip, Procurement items, and linked Budget expenses
      if (typeof todoState !== "undefined" && todoState && Array.isArray(todoState.items)) {
        todoState.items.forEach((t) => {
          if (t && t.isShoppingTrip && t.tripStore && t.tripStore.toLowerCase() === oldStoreLower && !t.checked) {
            t.tripStore = nextStore;
            t.text = nextStore;
            t.emoji = getShopStoreMeta(nextStore).icon;
          }
        });
        saveTodoState();
      }
      if (typeof procurementState !== "undefined" && procurementState && Array.isArray(procurementState.items)) {
        procurementState.items.forEach((p) => {
          if (p && p.store && p.store.toLowerCase() === oldStoreLower && p.status === "open") {
            p.store = nextStore;
            if (typeof syncLinkedPaycheckExpense === "function") syncLinkedPaycheckExpense(p);
          }
        });
      }
      activeShopTripStore = nextStore;
      if (typeof syncAllProcurementViews === "function") syncAllProcurementViews();
      renderShopTripOverlay();
      syncShopTripEditBarUI();
      if (typeof showActionToast === "function") showActionToast("Switched trip store → " + nextStore, null, null);
    });
  }

  if (dtIn && !dtIn.dataset.boundV460) {
    dtIn.dataset.boundV460 = "1";
    dtIn.addEventListener("change", () => {
      const iso = dtIn.value;
      const tripTodo = findTripTodoForStore(activeShopTripStore);
      if (tripTodo && iso && typeof assignTodoToDay === "function") {
        assignTodoToDay(tripTodo.id, iso);
        const matchedPc = getPaycheckForDateISO(iso);
        if (matchedPc && pcSel) {
          pcSel.value = matchedPc.id;
          getStoreOpenProcItems(activeShopTripStore).forEach((p) => {
            p.assignedPaycheckId = matchedPc.id;
            p.tier = "assigned";
            if (typeof syncLinkedPaycheckExpense === "function") syncLinkedPaycheckExpense(p);
          });
          if (typeof syncAllProcurementViews === "function") syncAllProcurementViews();
        }
        updateShopTripTotalsLive();
      }
    });
  }

  if (pcSel && !pcSel.dataset.boundV460) {
    pcSel.dataset.boundV460 = "1";
    pcSel.addEventListener("change", () => {
      const pcId = pcSel.value;
      if (!pcId || !activeShopTripStore) return;
      getStoreOpenProcItems(activeShopTripStore).forEach((p) => {
        p.assignedPaycheckId = pcId;
        p.tier = "assigned";
        if (typeof syncLinkedPaycheckExpense === "function") syncLinkedPaycheckExpense(p);
      });
      if (typeof syncAllProcurementViews === "function") syncAllProcurementViews();
      renderShopTripOverlay();
    });
  }
})();

// One-time v4.6.0 migration: ensure hobby buy items in Procurement never bounce to To-Do and have quest metadata
(function migrateV460UnifiedHobbiesOnce() {
  try {
    if (typeof procurementState === "undefined" || !procurementState || !Array.isArray(procurementState.items)) return;
    let changed = false;
    procurementState.items.forEach((p) => {
      if (!p) return;
      if (isHobbyProcurementItem(p)) {
        if (p.showInTodo) { p.showInTodo = false; changed = true; }
        if (!p.questProjId) {
          const ref = resolveHobbyRefForItem(p);
          if (ref) {
            p.questItemId = ref.itemId || p.questItemId || "";
            p.questProjId = ref.projId || "";
            p.questProjTitle = ref.projTitle || "";
            p.questCat = ref.cat || "";
            changed = true;
          }
        }
      }
    });
    if (changed) saveProcurementState();
  } catch (e) {}
})();

// === v4.6.0: cache: 'no-store' Auto-Update Checker (preserves localStorage) ===
(function initAutoUpdateChecker() {
  if (!window.location || !/^https?:/i.test(window.location.protocol)) return;
  let lastCheckTs = 0;
  let bannerShown = false;

  function compareSemver(a, b) {
    const pa = String(a || "0.0.0").split(".").map((n) => parseInt(n, 10) || 0);
    const pb = String(b || "0.0.0").split(".").map((n) => parseInt(n, 10) || 0);
    for (let i = 0; i < 3; i++) {
      if ((pa[i] || 0) > (pb[i] || 0)) return 1;
      if ((pa[i] || 0) < (pb[i] || 0)) return -1;
    }
    return 0;
  }

  function showUpdateBanner(remoteVer) {
    if (bannerShown || document.getElementById("drhUpdateBanner")) return;
    bannerShown = true;
    const bar = document.createElement("div");
    bar.id = "drhUpdateBanner";
    bar.className = "drh-update-banner";
    bar.innerHTML = '<span>✨ v' + remoteVer + ' is live</span>';
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "Tap to Refresh ↻";
    btn.addEventListener("click", () => {
      const base = window.location.pathname || "";
      window.location.replace(base + "?v=" + encodeURIComponent(remoteVer) + "&t=" + Date.now());
    });
    bar.appendChild(btn);
    document.body.appendChild(bar);
  }

  async function checkLiveVersion() {
    const now = Date.now();
    if (now - lastCheckTs < 300000) return;
    lastCheckTs = now;
    try {
      const res = await fetch("js/core/config.js?chk=" + now, { cache: "no-store" });
      let remoteVer = null;
      if (res && res.ok) {
        const txt = await res.text();
        const m = txt.match(/APP_VERSION\s*=\s*["'](\d+\.\d+\.\d+)["']/);
        if (m && m[1]) remoteVer = m[1];
      }
      if (!remoteVer) {
        const base = window.location.pathname || "./";
        const res2 = await fetch(base + "?chk=" + now, { cache: "no-store" });
        if (res2 && res2.ok) {
          const txt2 = await res2.text();
          const m2 = txt2.match(/name=["']app-version["']\s+content=["'](\d+\.\d+\.\d+)["']/i)
            || txt2.match(/APP_VERSION\s*=\s*["'](\d+\.\d+\.\d+)["']/);
          if (m2 && m2[1]) remoteVer = m2[1];
        }
      }
      if (remoteVer && compareSemver(remoteVer, APP_VERSION) > 0) {
        showUpdateBanner(remoteVer);
      }
    } catch (e) {}
  }

  setTimeout(checkLiveVersion, 3500);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") checkLiveVersion();
  });
})();

// === v4.6.0: 1-tap cache-busting reload button (keeps localStorage intact) ===
(function bindHardReloadBtn() {
  const btn = document.getElementById("qjHardReloadBtn");
  if (!btn || btn.dataset.boundReload) return;
  btn.dataset.boundReload = "1";
  btn.addEventListener("click", (ev) => {
    ev.stopPropagation();
    const base = (window.location && window.location.pathname) ? window.location.pathname : "";
    window.location.replace(base + "?v=" + APP_VERSION + "&t=" + Date.now());
  });
})();
