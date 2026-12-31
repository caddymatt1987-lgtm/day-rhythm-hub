/* Day Rhythm Hub v4.6.0 — Side Quests / Hobbies Workspaces */
"use strict";

// =======================================================================
// SIDE QUESTS MODULE (10 Categories • 3-Bucket Project Workspaces • Live Sync)
// =======================================================================
const HOBBIES_STORAGE_KEY = "day_rhythm_hobbies_v1";
const HOBBY_CATEGORIES = [
  { key: "giving",      emoji: "💙", label: "Giving",      procCat: "non_negotiable" },
  { key: "calligraphy", emoji: "✒️", label: "Calligraphy", procCat: "personal" },
  { key: "scripture",   emoji: "📖", label: "Scripture",   procCat: "personal" },
  { key: "home",        emoji: "🏠", label: "Home",        procCat: "personal" },
  { key: "animals",     emoji: "🐾", label: "Animals",     procCat: "pets_health" },
  { key: "tech_pi",     emoji: "🍓", label: "Tech / Pi",   procCat: "personal" },
  { key: "music",       emoji: "🎵", label: "Music",       procCat: "personal" },
  { key: "social",      emoji: "💬", label: "Social",      procCat: "personal" },
  { key: "personal",    emoji: "✨", label: "Personal",    procCat: "personal" },
  { key: "monster",     emoji: "⚡", label: "Monster",     procCat: "personal" },
  { key: "laverne",     emoji: "🚗", label: "LaVerne",     procCat: "car" }
];
const QUEST_BUCKETS = [
  { key: "research", emoji: "🔍", label: "Research / Look Up", shortLabel: "Research" },
  { key: "supplies", emoji: "🛒", label: "Supplies / Buy",     shortLabel: "Supplies" },
  { key: "steps",    emoji: "🛠️", label: "Steps / Build",      shortLabel: "Steps" }
];

function inferQuestBucket(item) {
  if (item && (item.bucket === "research" || item.bucket === "supplies" || item.bucket === "steps")) {
    return item.bucket;
  }
  const t = String((item && item.title) || "").toLowerCase();
  if (item && (Number(item.amount) > 0 || item.procurementId)) return "supplies";
  if (/\b(measure|compare|research|look up|check out|search|specs|dimensions|review|find )\b/i.test(t)) return "research";
  if (/\b(lightbox|cologne|beanie|buy|hardware|supplies|pack|pad|journal|highlighters|organizer|led|moss|filter|mesh|bracket|latch|food|drink|blanket|warmer|brush|paste|tuna|butter|sandwich)\b/i.test(t)) return "supplies";
  return "steps";
}

function defaultHobbiesState() {
  return {
    activeCat: "giving",
    migratedSideQuestsV1: true,
    seededSideQuestsPersonalV1: true,
    migratedCalligraphyLightboxV1: true,
    migratedSideQuestsWorkspaceV2: true,
    migratedMonsterTrackerV4615: true,
    projects: [
      {
        id: "hp_care_bags",
        cat: "giving",
        title: "Care Bags for Neighbors",
        items: [
          { id: "hi_cb1",  bucket: "supplies", emoji: "🪥", title: "Toothbrushes",         amount: 6,  checked: false, status: "idea", procurementId: null, todoId: null },
          { id: "hi_cb2",  bucket: "supplies", emoji: "🧴", title: "Toothpaste",           amount: 6,  checked: false, status: "idea", procurementId: null, todoId: null },
          { id: "hi_cb3",  bucket: "supplies", emoji: "🛍️", title: "Dollar Tree supplies", amount: 15, checked: false, status: "idea", procurementId: null, todoId: null },
          { id: "hi_cb4",  bucket: "supplies", emoji: "🧤", title: "Hand warmers",         amount: 15, checked: false, status: "idea", procurementId: null, todoId: null },
          { id: "hi_cb5",  bucket: "supplies", emoji: "🧣", title: "Blankets",             amount: 25, checked: false, status: "idea", procurementId: null, todoId: null },
          { id: "hi_cb6",  bucket: "supplies", emoji: "🧢", title: "Beanies",              amount: 20, checked: false, status: "idea", procurementId: null, todoId: null },
          { id: "hi_cb7",  bucket: "supplies", emoji: "🥫", title: "Non-perishable food",  amount: 18, checked: false, status: "idea", procurementId: null, todoId: null },
          { id: "hi_cb8",  bucket: "supplies", emoji: "🐟", title: "Tuna packs",           amount: 12, checked: false, status: "idea", procurementId: null, todoId: null },
          { id: "hi_cb9",  bucket: "supplies", emoji: "🥜", title: "Peanut butter",        amount: 10, checked: false, status: "idea", procurementId: null, todoId: null },
          { id: "hi_cb10", bucket: "supplies", emoji: "🥪", title: "Sandwiches",           amount: 15, checked: false, status: "idea", procurementId: null, todoId: null }
        ]
      },
      {
        id: "hp_giving_outreach",
        cat: "giving",
        title: "Giving & Outreach",
        items: [
          { id: "hi_gv1", bucket: "steps",    emoji: "🏷️", title: "Thrift store drop-off",   amount: 0,  checked: false, status: "idea", procurementId: null, todoId: null },
          { id: "hi_gv2", bucket: "supplies", emoji: "💵", title: "Dollar Tree outreach run", amount: 20, checked: false, status: "idea", procurementId: null, todoId: null },
          { id: "hi_gv3", bucket: "supplies", emoji: "🥤", title: "Buy drinks for outreach",  amount: 15, checked: false, status: "idea", procurementId: null, todoId: null },
          { id: "hi_gv4", bucket: "steps",    emoji: "⛪", title: "Church food bank",         amount: 0,  checked: false, status: "idea", procurementId: null, todoId: null },
          { id: "hi_gv5", bucket: "research", emoji: "🤝", title: "Plan SARC trip with AI",   amount: 0,  checked: false, status: "idea", procurementId: null, todoId: null }
        ]
      },
      {
        id: "hp_callig_1",
        cat: "calligraphy",
        title: "Spencerian & Small-Caps Practice",
        items: [
          { id: "hi_cal_lb", bucket: "supplies", emoji: "💡", title: "Lightbox", amount: 0, checked: false, status: "idea", procurementId: null, todoId: null }
        ]
      },
      {
        id: "hp_scrip_1",
        cat: "scripture",
        title: "Daily Word & Study Desk",
        items: [
          { id: "hi_scr1", bucket: "supplies", emoji: "📖", title: "Wide-margin study journal",  amount: 18, checked: false, status: "idea", procurementId: null, todoId: null },
          { id: "hi_scr2", bucket: "supplies", emoji: "✨", title: "No-bleed Bible highlighters", amount: 12, checked: false, status: "idea", procurementId: null, todoId: null }
        ]
      },
      {
        id: "hp_home_1",
        cat: "home",
        title: "Living Space Refresh",
        items: [
          { id: "hi_hm1", bucket: "supplies", emoji: "🏠", title: "Entryway key & shoe organizer", amount: 28, checked: false, status: "idea", procurementId: null, todoId: null },
          { id: "hi_hm2", bucket: "supplies", emoji: "💡", title: "Warm ambient desk LED strip",   amount: 22, checked: false, status: "idea", procurementId: null, todoId: null }
        ]
      },
      {
        id: "hp_toad_lid",
        cat: "animals",
        title: "Toad Enclosure Lid",
        items: [
          { id: "hi_tl_r1", bucket: "research", emoji: "📏", title: "Measure exact tank rim dimensions & lamp clearance", amount: 0,  checked: false, status: "idea", procurementId: null, todoId: null },
          { id: "hi_tl_r2", bucket: "research", emoji: "🔍", title: "Compare aluminum screen mesh vs ventilated acrylic", amount: 0,  checked: false, status: "idea", procurementId: null, todoId: null },
          { id: "hi_tl_s1", bucket: "supplies", emoji: "🕸️", title: "1/8\" aluminum screen mesh roll",                   amount: 12, checked: false, status: "idea", procurementId: null, todoId: null },
          { id: "hi_tl_s2", bucket: "supplies", emoji: "🔩", title: "Corner brackets & stainless lid latches",           amount: 8,  checked: false, status: "idea", procurementId: null, todoId: null },
          { id: "hi_tl_b1", bucket: "steps",    emoji: "🪚", title: "Cut frame rails to tank rim measurements",          amount: 0,  checked: false, status: "idea", procurementId: null, todoId: null },
          { id: "hi_tl_b2", bucket: "steps",    emoji: "🛠️", title: "Secure mesh tightly & test latch fit on tank",      amount: 0,  checked: false, status: "idea", procurementId: null, todoId: null }
        ]
      },
      {
        id: "hp_anim_1",
        cat: "animals",
        title: "Toad, Gecko & Aquarium Upgrades",
        items: [
          { id: "hi_an1", bucket: "supplies", emoji: "🐸", title: "Toad enclosure lid hardware", amount: 20, checked: false, status: "idea", procurementId: null, todoId: null },
          { id: "hi_an2", bucket: "supplies", emoji: "🦎", title: "Gecko moss & hide refresh",   amount: 18, checked: false, status: "idea", procurementId: null, todoId: null },
          { id: "hi_an3", bucket: "supplies", emoji: "🐠", title: "Aquarium filter media pack",  amount: 16, checked: false, status: "idea", procurementId: null, todoId: null }
        ]
      },
      {
        id: "hp_tech_pi_1",
        cat: "tech_pi",
        title: "Raspberry Pi & Retro Gaming",
        items: [
          { id: "hi_tp_r1", bucket: "research", emoji: "🍓", title: "Check Pi OS / Batocera image & controller compatibility", amount: 0, checked: false, status: "idea", procurementId: null, todoId: null },
          { id: "hi_tp_s1", bucket: "supplies", emoji: "💾", title: "High-endurance microSD card (128GB+)",                   amount: 18, checked: false, status: "idea", procurementId: null, todoId: null },
          { id: "hi_tp_b1", bucket: "steps",    emoji: "🕹️", title: "Flash image & configure Capcom arcade ROMs",             amount: 0, checked: false, status: "idea", procurementId: null, todoId: null }
        ]
      },
      {
        id: "hp_music_1",
        cat: "music",
        title: "New Jack Swing Crate & Audio",
        items: [
          { id: "hi_mu_r1", bucket: "research", emoji: "🎧", title: "Dig deep-cut 1990–1996 New Jack Swing 12\" mixes", amount: 0, checked: false, status: "idea", procurementId: null, todoId: null },
          { id: "hi_mu_b1", bucket: "steps",    emoji: "🎵", title: "Curate & sequence Spotify driving playlist",       amount: 0, checked: false, status: "idea", procurementId: null, todoId: null }
        ]
      },
      {
        id: "hp_social_cleanup",
        cat: "social",
        title: "Digital & Social Cleanup",
        items: [
          { id: "hi_soc1", bucket: "steps",    emoji: "👥", title: "Clean up Facebook friend list & profile",         amount: 0, checked: false, status: "idea", procurementId: null, todoId: null },
          { id: "hi_soc2", bucket: "steps",    emoji: "🖼️", title: "Save photos from Mom's profile (Angel & Dex)",    amount: 0, checked: false, status: "idea", procurementId: null, todoId: null },
          { id: "hi_soc3", bucket: "steps",    emoji: "📸", title: "Merge Google Photos libraries once and for all",  amount: 0, checked: false, status: "idea", procurementId: null, todoId: null },
          { id: "hi_soc4", bucket: "research", emoji: "🔎", title: "Search old Facebook account for friends",         amount: 0, checked: false, status: "idea", procurementId: null, todoId: null },
          { id: "hi_soc5", bucket: "steps",    emoji: "🗂️", title: "Upload recent photos to Albums",                  amount: 0, checked: false, status: "idea", procurementId: null, todoId: null },
          { id: "hi_soc6", bucket: "research", emoji: "💬", title: "Check out Facebook Dating",                       amount: 0, checked: false, status: "idea", procurementId: null, todoId: null }
        ]
      },
      {
        id: "hp_personal_gear",
        cat: "personal",
        title: "Personal Gear & Style",
        items: [
          { id: "hi_per1", bucket: "supplies", emoji: "✨", title: "Cologne",       amount: 0, checked: false, status: "idea", procurementId: null, todoId: null },
          { id: "hi_per2", bucket: "supplies", emoji: "🧢", title: "Ravens beanie", amount: 0, checked: false, status: "idea", procurementId: null, todoId: null }
        ]
      },
      {
        id: "hp_monster_collection",
        cat: "monster",
        title: "Monster Energy Collection Hunt",
        linkedStore: "Walmart",
        items: [
          { id: "hi_mn_1", bucket: "steps", emoji: "⚡", title: "Merge existing Monster cans into Have / Hunting list", amount: 0, checked: false, status: "idea", procurementId: null, todoId: null },
          { id: "hi_mn_2", bucket: "supplies", emoji: "🛒", title: "Hunt new Monster Energy flavors at Walmart", amount: 0, checked: false, status: "idea", procurementId: null, todoId: null }
        ]
      }
    ]
  };
}

function loadHobbiesState() {
  try {
    const raw = window.localStorage.getItem(HOBBIES_STORAGE_KEY);
    if (!raw) return defaultHobbiesState();
    const p = JSON.parse(raw);
    if (!p || !Array.isArray(p.projects)) return defaultHobbiesState();
    const def = defaultHobbiesState();
    let mutated = false;
    if (!p.migratedSideQuestsV1) {
      const ensureProj = (projId) => {
        const defProj = def.projects.find((dp) => dp.id === projId);
        if (!defProj) return;
        const existing = p.projects.find((ep) => ep.id === projId);
        if (!existing) {
          p.projects.push(JSON.parse(JSON.stringify(defProj)));
        } else if (projId === "hp_care_bags") {
          const existingTitles = new Set((existing.items || []).map((x) => String(x.title || "").toLowerCase()));
          defProj.items.forEach((di) => {
            if (!existingTitles.has(di.title.toLowerCase())) {
              existing.items.push(JSON.parse(JSON.stringify(di)));
            }
          });
        }
      };
      ensureProj("hp_care_bags");
      ensureProj("hp_giving_outreach");
      ensureProj("hp_social_cleanup");
      p.migratedSideQuestsV1 = true;
      mutated = true;
    }
    if (!p.seededSideQuestsPersonalV1) {
      const defPer = def.projects.find((dp) => dp.id === "hp_personal_gear");
      if (defPer && !p.projects.some((ep) => ep.id === "hp_personal_gear")) {
        p.projects.push(JSON.parse(JSON.stringify(defPer)));
      }
      p.seededSideQuestsPersonalV1 = true;
      mutated = true;
    }
    if (!p.migratedCalligraphyLightboxV1) {
      const calProj = p.projects.find((ep) => ep.id === "hp_callig_1" || ep.cat === "calligraphy");
      if (calProj) {
        const oldIds = new Set(["hi_cal1", "hi_cal2", "hi_cal3"]);
        const oldTitles = new Set(["walnut ink bottle", "rhodia practice pad", "fine pointed nibs pack"]);
        calProj.items = (calProj.items || []).filter((it) => !oldIds.has(String(it.id || "")) && !oldTitles.has(String(it.title || "").trim().toLowerCase()));
        if (!calProj.items.some((it) => it.id === "hi_cal_lb" || String(it.title || "").trim().toLowerCase() === "lightbox")) {
          calProj.items.unshift({ id: "hi_cal_lb", bucket: "supplies", emoji: "💡", title: "Lightbox", amount: 0, checked: false, status: "idea", procurementId: null, todoId: null });
        }
      }
      p.migratedCalligraphyLightboxV1 = true;
      mutated = true;
    }
    if (!p.migratedSideQuestsWorkspaceV2) {
      p.projects.forEach((proj) => {
        (proj.items || []).forEach((it) => {
          if (!it.bucket) it.bucket = inferQuestBucket(it);
          if (typeof it.checked !== "boolean") it.checked = (it.status === "owned");
          if (typeof it.todoId === "undefined") it.todoId = null;
        });
      });
      ["hp_toad_lid", "hp_tech_pi_1", "hp_music_1"].forEach((pid) => {
        const defP = def.projects.find((dp) => dp.id === pid);
        if (!defP) return;
        const alreadyHas = p.projects.some((ep) => ep.id === pid || (pid === "hp_toad_lid" && String(ep.title || "").toLowerCase().includes("toad enclosure lid")));
        if (!alreadyHas) {
          if (pid === "hp_toad_lid") {
            const firstAnimIdx = p.projects.findIndex((ep) => ep.cat === "animals");
            if (firstAnimIdx >= 0) p.projects.splice(firstAnimIdx, 0, JSON.parse(JSON.stringify(defP)));
            else p.projects.push(JSON.parse(JSON.stringify(defP)));
          } else {
            p.projects.push(JSON.parse(JSON.stringify(defP)));
          }
        }
      });
      p.migratedSideQuestsWorkspaceV2 = true;
      mutated = true;
    }
    if (!p.migratedMonsterTrackerV4615) {
      const defMn = def.projects.find((dp) => dp.id === "hp_monster_collection");
      if (defMn && !p.projects.some((ep) => ep.id === "hp_monster_collection")) {
        p.projects.push(JSON.parse(JSON.stringify(defMn)));
      }
      p.migratedMonsterTrackerV4615 = true;
      mutated = true;
    }
    const next = {
      activeCat: HOBBY_CATEGORIES.some((c) => c.key === p.activeCat) ? p.activeCat : "giving",
      migratedSideQuestsV1: true,
      seededSideQuestsPersonalV1: true,
      migratedCalligraphyLightboxV1: true,
      migratedSideQuestsWorkspaceV2: true,
      migratedMonsterTrackerV4615: true,
      projects: p.projects
    };
    if (mutated) {
      try { window.localStorage.setItem(HOBBIES_STORAGE_KEY, JSON.stringify(next)); } catch (e) {}
    }
    return next;
  } catch (e) {
    return defaultHobbiesState();
  }
}

const hobbiesState = loadHobbiesState();
let openAddHobbyProjId = null;
let editingHobbyItemId = null;
const projActiveBucket = {};

function saveHobbiesState() {
  try { window.localStorage.setItem(HOBBIES_STORAGE_KEY, JSON.stringify(hobbiesState)); } catch (e) {}
}

function getLinkedTodoForQuestItem(item) {
  if (!item || !item.todoId || typeof todoState === "undefined" || !todoState || !Array.isArray(todoState.items)) return null;
  const found = todoState.items.find((t) => t.id === item.todoId) || null;
  if (!found) {
    item.todoId = null;
    if (item.status === "todo") item.status = "idea";
  }
  return found;
}

function getHobbyItemLiveStatus(item) {
  if (item.procurementId && typeof procurementState !== "undefined" && procurementState && Array.isArray(procurementState.items)) {
    const linked = procurementState.items.find((p) => p.id === item.procurementId);
    if (linked) {
      if (linked.status === "done") {
        item.status = "owned";
        item.checked = true;
        return "owned";
      }
      item.checked = false;
      return "budgeted";
    } else if (item.status === "budgeted") {
      item.status = "idea";
      item.procurementId = null;
    }
  }
  const linkedTodo = getLinkedTodoForQuestItem(item);
  if (linkedTodo) {
    item.checked = Boolean(linkedTodo.checked);
    return "todo";
  }
  return item.checked ? "owned" : (item.status || "idea");
}

function toggleQuestItemChecked(proj, item) {
  const linkedProc = (item.procurementId && typeof procurementState !== "undefined" && procurementState && Array.isArray(procurementState.items))
    ? procurementState.items.find((p) => p.id === item.procurementId)
    : null;
  const linkedTodo = getLinkedTodoForQuestItem(item);
  const nextChecked = !Boolean(item.checked);
  item.checked = nextChecked;
  if (linkedProc) {
    linkedProc.status = nextChecked ? "done" : "open";
    item.status = nextChecked ? "owned" : "budgeted";
    saveHobbiesState();
    syncAllProcurementViews();
    renderHobbiesScreen();
    return;
  }
  if (linkedTodo) {
    linkedTodo.checked = nextChecked;
    linkedTodo.skipped = false;
    saveTodoState();
    saveHobbiesState();
    if (nextChecked && proj && proj.nextStepSync && typeof syncProjectNextStepToTodo === "function") {
      syncProjectNextStepToTodo(proj, null, true);
    }
    syncDailyRhythmMirrorViews();
    renderTodoList();
    renderHobbiesScreen();
    return;
  }
  item.status = nextChecked ? "owned" : "idea";
  saveHobbiesState();
  if (nextChecked && proj && proj.nextStepSync && typeof syncProjectNextStepToTodo === "function") {
    syncProjectNextStepToTodo(proj, null, true);
  }
  renderHobbiesScreen();
}

function moveHobbyItemToBudget(proj, item) {
  if (typeof procurementState === "undefined" || !procurementState || !Array.isArray(procurementState.items)) return;
  const catMeta = HOBBY_CATEGORIES.find((c) => c.key === proj.cat) || HOBBY_CATEGORIES[0];
  const procId = "proc_hob_" + item.id;
  const prevStatus = item.status || "idea";
  const prevProcId = item.procurementId || null;
  let existing = procurementState.items.find((p) => p.id === procId);
  let createdNew = false;
  if (!existing) {
    procurementState.items.unshift({
      id: procId,
      emoji: item.emoji || autoContextEmoji(item.title, catMeta.emoji),
      title: item.title,
      amount: Math.max(0, Number(item.amount) || 0),
      category: catMeta.procCat || "personal",
      tier: "soon",
      assignedPaycheckId: null,
      status: "open",
      notes: "From Side Quests → " + proj.title,
      questItemId: item.id,
      questProjId: proj.id,
      questProjTitle: proj.title,
      questCat: proj.cat,
      showInTodo: false
    });
    createdNew = true;
  }
  item.status = "budgeted";
  item.procurementId = procId;
  saveHobbiesState();
  syncAllProcurementViews();
  renderHobbiesScreen();
  showMoveToast('Added "' + item.title + '" → Budget (Procurement)', () => {
    if (createdNew) {
      procurementState.items = procurementState.items.filter((p) => p.id !== procId);
    }
    item.status = prevStatus;
    item.procurementId = prevProcId;
    saveHobbiesState();
    syncAllProcurementViews();
    renderHobbiesScreen();
  });
}

function moveHobbyItemBackFromBudget(item) {
  const pid = item.procurementId;
  const removedProc = (pid && typeof procurementState !== "undefined" && procurementState && Array.isArray(procurementState.items))
    ? procurementState.items.find((p) => p.id === pid)
    : null;
  const removedExps = (pid && typeof budgetState !== "undefined" && budgetState && Array.isArray(budgetState.expenses))
    ? budgetState.expenses.filter((e) => e.procurementId === pid)
    : [];
  const prevStatus = item.status || "budgeted";
  if (pid && typeof procurementState !== "undefined" && procurementState && Array.isArray(procurementState.items)) {
    procurementState.items = procurementState.items.filter((p) => p.id !== pid);
    if (typeof budgetState !== "undefined" && budgetState && Array.isArray(budgetState.expenses)) {
      budgetState.expenses = budgetState.expenses.filter((e) => e.procurementId !== pid);
    }
  }
  item.status = "idea";
  item.procurementId = null;
  saveHobbiesState();
  syncAllProcurementViews();
  renderHobbiesScreen();
  showMoveToast('Removed "' + item.title + '" from Budget', () => {
    if (removedProc && typeof procurementState !== "undefined" && procurementState && Array.isArray(procurementState.items)) {
      procurementState.items.unshift(removedProc);
    }
    if (removedExps.length && typeof budgetState !== "undefined" && budgetState && Array.isArray(budgetState.expenses)) {
      budgetState.expenses.push(...removedExps);
    }
    item.status = prevStatus;
    item.procurementId = pid;
    saveHobbiesState();
    syncAllProcurementViews();
    renderHobbiesScreen();
  });
}

function moveQuestStepToTodo(proj, item, targetIso) {
  if (!targetIso || typeof todoState === "undefined" || !todoState || !Array.isArray(todoState.items)) return;
  const todayIso = getTodayISO();
  const maxIso = getWeekDaysMeta(1)[6].iso;
  if (targetIso < todayIso || targetIso > maxIso) {
    showMoveToast("Choose a date from today through end of next week", null);
    return;
  }
  const dt = parseISODate(targetIso);
  const dayKey = dt ? TODO_DAY_KEYS[dt.getDay()] : "pending";
  const isToday = targetIso === todayIso;
  const shortName = TODO_DAY_SHORT[dayKey].charAt(0) + TODO_DAY_SHORT[dayKey].slice(1).toLowerCase();
  const datePart = dt ? (_MW_MONTHS[dt.getMonth()] + " " + dt.getDate()) : "";
  const badge = (isToday ? "Today" : shortName) + (datePart ? (" • " + datePart) : "");

  const prevTodoId = item.todoId || null;
  const prevStatus = item.status || "idea";
  const existingTodo = prevTodoId ? todoState.items.find((t) => t.id === prevTodoId) : null;
  const prevTodoSnap = existingTodo ? JSON.parse(JSON.stringify(existingTodo)) : null;

  let newTodoId = prevTodoId;
  if (existingTodo) {
    existingTodo.cat = dayKey;
    existingTodo.dueDate = targetIso;
    existingTodo.assignedDay = dayKey;
    existingTodo.assignedDateLabel = badge;
    existingTodo.rhythmHidden = false;
    if (isToday && !existingTodo.rhythmBlock) existingTodo.rhythmBlock = "morning";
  } else {
    newTodoId = "td_sq_" + item.id + "_" + Date.now();
    todoState.items.unshift({
      id: newTodoId,
      text: item.title,
      emoji: item.emoji || autoContextEmoji(item.title, "🛠️"),
      cat: dayKey,
      dueDate: targetIso,
      assignedDay: dayKey,
      assignedDateLabel: badge,
      checked: Boolean(item.checked),
      skipped: false,
      rhythmBlock: isToday ? "morning" : "",
      rhythmHidden: false,
      questItemId: item.id,
      questProjId: proj.id,
      questProjTitle: proj.title,
      questCat: proj.cat
    });
  }
  item.todoId = newTodoId;
  item.status = "todo";
  saveTodoState();
  saveHobbiesState();
  syncDailyRhythmMirrorViews();
  renderTodoList();
  renderHobbiesScreen();
  showMoveToast('Scheduled "' + item.title + '" → To-Do (' + badge + ')', () => {
    if (prevTodoSnap && existingTodo) {
      Object.assign(existingTodo, prevTodoSnap);
    } else {
      todoState.items = todoState.items.filter((t) => t.id !== newTodoId);
    }
    item.todoId = prevTodoId;
    item.status = prevStatus;
    saveTodoState();
    saveHobbiesState();
    syncDailyRhythmMirrorViews();
    renderTodoList();
    renderHobbiesScreen();
  });
}

function moveQuestItemBackFromTodo(item) {
  const tid = item.todoId;
  const removedTodo = (tid && typeof todoState !== "undefined" && todoState && Array.isArray(todoState.items))
    ? todoState.items.find((t) => t.id === tid)
    : null;
  const prevStatus = item.status || "todo";
  if (tid && typeof todoState !== "undefined" && todoState && Array.isArray(todoState.items)) {
    todoState.items = todoState.items.filter((t) => t.id !== tid);
  }
  item.todoId = null;
  item.status = item.checked ? "owned" : "idea";
  saveTodoState();
  saveHobbiesState();
  syncDailyRhythmMirrorViews();
  renderTodoList();
  renderHobbiesScreen();
  showMoveToast('Removed "' + item.title + '" from To-Do', () => {
    if (removedTodo && typeof todoState !== "undefined" && todoState && Array.isArray(todoState.items)) {
      todoState.items.unshift(removedTodo);
    }
    item.todoId = tid;
    item.status = prevStatus;
    saveTodoState();
    saveHobbiesState();
    syncDailyRhythmMirrorViews();
    renderTodoList();
    renderHobbiesScreen();
  });
}

let pendingTodoForQuest = null;
function openTodoToQuestModal(todoItem) {
  if (!todoItem) return;
  if (todoItem.questItemId) {
    for (const proj of hobbiesState.projects) {
      if ((proj.items || []).some((it) => it.id === todoItem.questItemId)) {
        hobbiesState.activeCat = proj.cat;
        saveHobbiesState();
        renderHobbiesScreen();
        if (typeof showScreen === "function") showScreen("hobbies", false);
        return;
      }
    }
  }
  pendingTodoForQuest = todoItem;
  const ov = document.getElementById("todoToQuestOverlay");
  const sub = document.getElementById("t2qTaskPreview");
  const catSel = document.getElementById("t2qCatSelect");
  const projSel = document.getElementById("t2qProjSelect");
  const newProjIn = document.getElementById("t2qNewProjInput");
  const bucketSel = document.getElementById("t2qBucketSelect");
  if (!ov || !catSel || !projSel || !bucketSel) return;

  sub.textContent = (todoItem.emoji ? todoItem.emoji + " " : "") + todoItem.text;
  catSel.innerHTML = "";
  HOBBY_CATEGORIES.filter((c) => c.key !== "bodywork").forEach((c) => {
    const o = document.createElement("option");
    o.value = c.key;
    o.textContent = c.emoji + " " + c.label;
    catSel.appendChild(o);
  });
  catSel.value = hobbiesState.activeCat !== "bodywork" ? hobbiesState.activeCat : "personal";

  const populateProjects = () => {
    const cKey = catSel.value;
    projSel.innerHTML = "";
    const matches = hobbiesState.projects.filter((p) => p.cat === cKey);
    matches.forEach((p) => {
      const o = document.createElement("option");
      o.value = p.id;
      o.textContent = p.title;
      projSel.appendChild(o);
    });
    const newOpt = document.createElement("option");
    newOpt.value = "__new__";
    newOpt.textContent = "+ New Project…";
    projSel.appendChild(newOpt);
    if (matches.length) {
      projSel.value = matches[0].id;
      if (newProjIn) { newProjIn.style.display = "none"; newProjIn.value = ""; }
    } else {
      projSel.value = "__new__";
      if (newProjIn) { newProjIn.style.display = "block"; }
    }
  };
  catSel.onchange = populateProjects;
  projSel.onchange = () => {
    if (newProjIn) newProjIn.style.display = projSel.value === "__new__" ? "block" : "none";
  };
  populateProjects();
  bucketSel.value = inferQuestBucket({ title: todoItem.text });

  ov.classList.remove("hidden");
  ov.setAttribute("aria-hidden", "false");
}

function closeTodoToQuestModal() {
  const ov = document.getElementById("todoToQuestOverlay");
  if (!ov) return;
  ov.classList.add("hidden");
  ov.setAttribute("aria-hidden", "true");
  pendingTodoForQuest = null;
}

function bindTodoToQuestModalOnce() {
  const ov = document.getElementById("todoToQuestOverlay");
  const closeBtn = document.getElementById("t2qCloseBtn");
  const form = document.getElementById("t2qForm");
  if (!ov || !form || ov.dataset.t2qBound === "1") return;
  ov.dataset.t2qBound = "1";
  if (closeBtn) {
    closeBtn.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      closeTodoToQuestModal();
    });
  }
  ov.addEventListener("click", (ev) => {
    if (ev.target === ov) closeTodoToQuestModal();
  });
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && !ov.classList.contains("hidden")) {
      closeTodoToQuestModal();
    }
  });
  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const todoItem = pendingTodoForQuest;
    if (!todoItem) { closeTodoToQuestModal(); return; }
    const catKey = document.getElementById("t2qCatSelect").value;
    const projVal = document.getElementById("t2qProjSelect").value;
    const newProjName = (document.getElementById("t2qNewProjInput").value || "").trim();
    const bucketKey = document.getElementById("t2qBucketSelect").value || "steps";

    let createdProjId = null;
    let targetProj = null;
    if (projVal === "__new__") {
      const pTitle = newProjName || ((HOBBY_CATEGORIES.find((c) => c.key === catKey) || {}).label + " Project");
      createdProjId = "hp_" + Date.now() + "_" + Math.floor(Math.random() * 1000);
      targetProj = { id: createdProjId, cat: catKey, title: pTitle, items: [] };
      hobbiesState.projects.push(targetProj);
    } else {
      targetProj = hobbiesState.projects.find((p) => p.id === projVal);
    }
    if (!targetProj) { closeTodoToQuestModal(); return; }

    const isScheduledOnDay = Boolean(todoItem.dueDate);
    const newQuestItemId = "hi_td_" + Date.now() + "_" + Math.floor(Math.random() * 1000);
    const newQuestItem = {
      id: newQuestItemId,
      bucket: bucketKey,
      emoji: todoItem.emoji || autoContextEmoji(todoItem.text, "✨"),
      title: todoItem.text,
      amount: 0,
      checked: Boolean(todoItem.checked),
      status: isScheduledOnDay ? "todo" : (todoItem.checked ? "owned" : "idea"),
      procurementId: null,
      todoId: isScheduledOnDay ? todoItem.id : null
    };
    targetProj.items.push(newQuestItem);
    projActiveBucket[targetProj.id] = bucketKey;

    const removedTodoIdx = isScheduledOnDay ? -1 : todoState.items.findIndex((t) => t.id === todoItem.id);
    const removedTodoSnap = (!isScheduledOnDay && removedTodoIdx >= 0) ? JSON.parse(JSON.stringify(todoItem)) : null;
    if (isScheduledOnDay) {
      todoItem.questItemId = newQuestItemId;
      todoItem.questProjTitle = targetProj.title;
    } else if (removedTodoIdx >= 0) {
      todoState.items.splice(removedTodoIdx, 1);
    }

    saveTodoState();
    saveHobbiesState();
    syncDailyRhythmMirrorViews();
    renderTodoList();
    renderHobbiesScreen();
    closeTodoToQuestModal();

    showMoveToast(
      (isScheduledOnDay ? 'Linked "' : 'Moved "') + todoItem.text + '" → Side Quests (' + targetProj.title + ')',
      () => {
        targetProj.items = targetProj.items.filter((x) => x.id !== newQuestItemId);
        if (createdProjId) {
          hobbiesState.projects = hobbiesState.projects.filter((p) => p.id !== createdProjId);
        }
        if (isScheduledOnDay) {
          delete todoItem.questItemId;
          delete todoItem.questProjTitle;
        } else if (removedTodoSnap) {
          todoState.items.splice(Math.max(0, removedTodoIdx), 0, removedTodoSnap);
        }
        saveTodoState();
        saveHobbiesState();
        syncDailyRhythmMirrorViews();
        renderTodoList();
        renderHobbiesScreen();
      }
    );
  });
}
bindTodoToQuestModalOnce();
document.addEventListener("DOMContentLoaded", bindTodoToQuestModalOnce);

window.copyTextToClipboardSafe = function copyTextToClipboardSafe(text) {
  const str = String(text || "");
  const fallbackCopy = () => {
    try {
      const ta = document.createElement("textarea");
      ta.value = str;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0;";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    } catch (e) {}
  };
  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    navigator.clipboard.writeText(str).catch(fallbackCopy);
  } else {
    fallbackCopy();
  }
};

window.buildGeminiQuestPrompt = function buildGeminiQuestPrompt(proj, item) {
  const catObj = HOBBY_CATEGORIES.find((c) => c.key === (proj && proj.cat));
  const catLbl = catObj ? catObj.label : String((proj && proj.cat) || "Side Quest");
  const parts = [catLbl];
  if (proj && proj.cat === "laverne") {
    parts.push(proj.subCat === "mechanical" ? "Mechanical" : "Bodywork");
  }
  if (proj && proj.title) parts.push(proj.title);
  const ctxBits = [];
  if (item && item.note) ctxBits.push(String(item.note).trim());
  if (item && Number(item.amount) > 0) ctxBits.push("Est. " + fmtMoney(item.amount));
  const titleStr = String((item && item.title) || "").trim();
  return "[" + parts.join(" / ") + "]: " + titleStr + (ctxBits.length ? (" (" + ctxBits.join(" • ") + ")") : "");
};

window.askGeminiAboutQuestItem = function askGeminiAboutQuestItem(proj, item) {
  const prompt = window.buildGeminiQuestPrompt(proj, item);
  const url = "https://gemini.google.com/app?q=" + encodeURIComponent(prompt);
  let launched = false;
  try {
    const win = window.open(url, "_blank", "noopener");
    if (win) launched = true;
  } catch (err) {
    launched = false;
  }
  if (!launched) {
    if (typeof window.copyTextToClipboardSafe === "function") {
      window.copyTextToClipboardSafe(prompt);
    }
    if (typeof showMoveToast === "function") {
      showMoveToast("Direct launch blocked — prompt copied for Gemini");
    } else if (typeof showActionToast === "function") {
      showActionToast("Direct launch blocked — prompt copied for Gemini", null, null);
    }
  }
};

window.__ensureV420SideQuestProjects = function __ensureV420SideQuestProjects() {
  if (!hobbiesState || !Array.isArray(hobbiesState.projects)) return;
  if (hobbiesState.seededLaVerneAndWishlistV420) return;

  const seedProjects = [
    // Moved from Wishlist -> Animals
    {
      id: "hp_animals_vivarium",
      cat: "animals",
      title: "Vivarium & Enclosure Supplies",
      items: [
        { id: "hi_av1", bucket: "supplies", emoji: "🪨", title: "LECA or Volcanic Rock", amount: 0, note: "Moved from Wishlist", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_av2", bucket: "supplies", emoji: "🌿", title: "Landscaping Drainage Fabric", amount: 0, note: "Moved from Wishlist", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_av3", bucket: "supplies", emoji: "🦎", title: "Zilla Substrate", amount: 0, note: "Moved from Wishlist", checked: false, status: "idea", procurementId: null, todoId: null }
      ]
    },
    // LaVerne -> Bodywork (Primer/Wrap + Codec Bodywork + Moved Interior/Bagging/Plate)
    {
      id: "hp_lav_wrap_primer",
      cat: "laverne",
      subCat: "bodywork",
      title: "Wrap & U-POL Primer Status",
      items: [
        { id: "hi_lw1", bucket: "supplies", emoji: "💜", title: "TeckWrap Gloss Metallic Passionate Purple (RB04-HD)", amount: 0, note: "5ft × 59ft + 16ft (75 ft bundle)", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_lw2", bucket: "steps", emoji: "🎨", title: "Roof — U-POL primer (2 coats)", amount: 0, note: "Remaining primer panel", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_lw3", bucket: "steps", emoji: "🎨", title: "Hood center crown — U-POL primer (1 final coat)", amount: 0, note: "Remaining primer panel", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_lw4", bucket: "steps", emoji: "🎨", title: "Driver's front fender & door — U-POL primer (1 coat each)", amount: 0, note: "Remaining primer panel", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_lw5", bucket: "steps", emoji: "🎨", title: "Trunk lid & rear bumper — U-POL primer (1 coat each)", amount: 0, note: "Remaining primer panel", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_lw6", bucket: "steps", emoji: "🎨", title: "Rear passenger quarter & door — U-POL primer", amount: 0, note: "Quarter 1 coat • door 1 light finishing coat", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_lw7", bucket: "steps", emoji: "✨", title: "Side trim moldings, emblems & mirrors — sand & prep", amount: 0, note: "Prep for wrap (Garage Codec)", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_lw8", bucket: "steps", emoji: "🔩", title: "Bumper clips, rear bumper alignment & side skirts", amount: 0, note: "Garage Codec bodywork", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_lw9", bucket: "steps", emoji: "🔨", title: "Door & hail dents / side chrome trim", amount: 0, note: "Garage Codec bodywork", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_lw10", bucket: "steps", emoji: "🛡️", title: "Lower edge bedliner along rocker / bottom edge", amount: 0, note: "Garage Codec bodywork", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_lw11", bucket: "steps", emoji: "✨", title: "AVS window shades chrome edging", amount: 0, note: "Garage Codec bodywork", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_lw12", bucket: "supplies", emoji: "💡", title: "Headlight housings & lower fog lamps", amount: 0, note: "Garage Codec bodywork", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_lw13", bucket: "steps", emoji: "🔨", title: "Tap down E&G grille edge (mallet & blanket)", amount: 0, note: "E&G grille & Flying Lady installed", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_lw14", bucket: "supplies", emoji: "🪪", title: "Custom License Plate", amount: 130, note: "Moved from Wishlist", checked: false, status: "idea", procurementId: null, todoId: null }
      ]
    },
    {
      id: "hp_lav_interior",
      cat: "laverne",
      subCat: "bodywork",
      title: "Interior & Upholstery",
      items: [
        { id: "hi_li1", bucket: "supplies", emoji: "🧵", title: "Caramel Diamond-Tuck Vinyl", amount: 25, note: "$25/yd • Walmart", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_li2", bucket: "supplies", emoji: "🍫", title: "Chocolate Natural-Grain Vinyl", amount: 25, note: "$25/yd • Walmart", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_li3", bucket: "supplies", emoji: "🤍", title: "Ivory Natural-Grain Vinyl", amount: 25, note: "$25/yd • Walmart", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_li4", bucket: "supplies", emoji: "🧽", title: '1/4" Scrim Foam', amount: 20, note: "Amazon", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_li5", bucket: "supplies", emoji: "✨", title: 'Cowles Chrome Stripping (1/4" & 1/8")', amount: 20, note: "Amazon", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_li6", bucket: "supplies", emoji: "🪵", title: "Wood Veneer Contact Cement", amount: 0, note: "Moved from Wishlist", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_li7", bucket: "supplies", emoji: "🧴", title: "Rubbing Alcohol", amount: 0, note: "Moved from Wishlist", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_li8", bucket: "supplies", emoji: "🪚", title: "80-Grit Sandpaper", amount: 0, note: "Moved from Wishlist", checked: false, status: "idea", procurementId: null, todoId: null }
      ]
    },
    {
      id: "hp_lav_bagging",
      cat: "laverne",
      subCat: "bodywork",
      title: "Vacuum Bagging Supplies (~$100)",
      items: [
        { id: "hi_lb1", bucket: "supplies", emoji: "🔩", title: "Twist-Lock Vacuum Bagging Port", amount: 40, note: "FGDepot", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_lb2", bucket: "supplies", emoji: "🛍️", title: "Vacuum Bagging Film or Reusable Bag", amount: 20, note: "Moved from Wishlist", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_lb3", bucket: "supplies", emoji: "🔧", title: '1/4" NPT Vacuum Fitting', amount: 5, note: "Moved from Wishlist", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_lb4", bucket: "supplies", emoji: "🩹", title: "Tacky Tape", amount: 15, note: "Moved from Wishlist", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_lb5", bucket: "supplies", emoji: "📄", title: "Release Film", amount: 7, note: "Moved from Wishlist", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_lb6", bucket: "supplies", emoji: "🧶", title: "Polyester Breather", amount: 7, note: "Moved from Wishlist", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_lb7", bucket: "supplies", emoji: "⚙️", title: "Small Fasteners, Nuts & Washers", amount: 0, note: "Moved from Wishlist", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_lb8", bucket: "supplies", emoji: "🗜️", title: "Clamps", amount: 0, note: "Moved from Wishlist", checked: false, status: "idea", procurementId: null, todoId: null }
      ]
    },
    // LaVerne -> Mechanical (Grouped by Job — Mirrored from Garage Codec + Hub + Wishlist)
    {
      id: "hp_lav_mech_valvecover",
      cat: "laverne",
      subCat: "mechanical",
      title: "Valve Cover & Cooling Job",
      items: [
        { id: "hi_lmv1", bucket: "supplies", emoji: "🔧", title: "Valve cover gasket", amount: 0, note: "Valve Cover Job (Garage Codec / Hub)", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_lmv2", bucket: "supplies", emoji: "🌡️", title: "Upper radiator hose", amount: 0, note: "Valve Cover & Cooling Job", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_lmv3", bucket: "supplies", emoji: "⚙️", title: "Coolant tensioner", amount: 0, note: "Valve Cover & Cooling Job", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_lmv4", bucket: "supplies", emoji: "➰", title: "Water pump belt", amount: 0, note: "Valve Cover & Cooling Job", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_lmv5", bucket: "supplies", emoji: "🔩", title: "Torque strut mounts", amount: 0, note: "Valve Cover & Cooling Job", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_lmv6", bucket: "steps", emoji: "🩺", title: "Check crankcase pressure & PCV", amount: 0, note: "Diagnostic check (Garage Codec — Soon)", checked: false, status: "idea", procurementId: null, todoId: null }
      ]
    },
    {
      id: "hp_lav_mech_struts",
      cat: "laverne",
      subCat: "mechanical",
      title: "Front Struts, Suspension & Steering",
      items: [
        { id: "hi_lms1", bucket: "supplies", emoji: "🔧", title: "Struts / Mounts", amount: 400, note: "Front strut tower • ride & alignment (Garage Codec)", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_lms2", bucket: "supplies", emoji: "🌀", title: "Front Coil Springs", amount: 100, note: "Front coil spring assembly • load support (Garage Codec)", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_lms3", bucket: "supplies", emoji: "🔩", title: "Outer Tie Rod Ends (TTXES3452)", amount: 100, note: "TTXES3452 • Moved from Wishlist", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_lms4", bucket: "supplies", emoji: "🔩", title: "Inner Tie Rod Ends (Delphi TA5298)", amount: 100, note: "TA5298 Delphi • Moved from Wishlist", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_lms5", bucket: "supplies", emoji: "🛠️", title: "Tie Rod End Tool & Pulley Puller", amount: 50, note: "Tool rental • Moved from Wishlist", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_lms6", bucket: "supplies", emoji: "⚙️", title: "Wheel Bearings (TTX TXF513121)", amount: 80, note: "$80/pair • Moved from Wishlist", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_lms7", bucket: "steps", emoji: "🛞", title: "Install Hub-Centric Rings", amount: 0, note: "Garage Codec — Soon (wax wheels & shine tires)", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_lms8", bucket: "supplies", emoji: "💧", title: "Power Steering Pump", amount: 60, note: "Moved from Wishlist", checked: false, status: "idea", procurementId: null, todoId: null }
      ]
    },
    {
      id: "hp_lav_mech_rear_brakes",
      cat: "laverne",
      subCat: "mechanical",
      title: "Rear Suspension & Brakes",
      items: [
        { id: "hi_lmr1", bucket: "supplies", emoji: "🛞", title: "Rear Shocks & Springs", amount: 250, note: "Moved from Wishlist", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_lmr2", bucket: "supplies", emoji: "🛑", title: "Brake Lines", amount: 30, note: "Moved from Wishlist", checked: false, status: "idea", procurementId: null, todoId: null }
      ]
    },
    {
      id: "hp_lav_mech_fluids",
      cat: "laverne",
      subCat: "mechanical",
      title: "Oil, Fluids & Tune-Up",
      items: [
        { id: "hi_lmf1", bucket: "steps", emoji: "🛢️", title: "Oil Change", amount: 0, note: "Routine engine oil & filter change (Garage Codec — Soon)", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_lmf2", bucket: "steps", emoji: "⚙️", title: "Transmission Fluid Change", amount: 0, note: "Drain & refill (Garage Codec — Pending)", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_lmf3", bucket: "supplies", emoji: "📟", title: "Oil Pressure Sensor", amount: 0, note: "Moved from Wishlist", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_lmf4", bucket: "supplies", emoji: "⚡", title: "Spark Plug Wires", amount: 50, note: "Moved from Wishlist", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_lmf5", bucket: "supplies", emoji: "🛢️", title: "Grease Gun & Red Grease", amount: 0, note: "Moved from Wishlist", checked: false, status: "idea", procurementId: null, todoId: null }
      ]
    },
    {
      id: "hp_lav_mech_hvac",
      cat: "laverne",
      subCat: "mechanical",
      title: "Cabin HVAC & Windshield Washer",
      items: [
        { id: "hi_lmh1", bucket: "supplies", emoji: "🚪", title: "Door Actuator / Blend Door Actuator", amount: 50, note: "Cabin HVAC / driver door actuator module (Garage Codec)", checked: false, status: "idea", procurementId: null, todoId: null },
        { id: "hi_lmh2", bucket: "steps", emoji: "💦", title: "Windshield Washer System", amount: 0, note: "Inspect pump, lines & nozzles (Garage Codec — Pending)", checked: false, status: "idea", procurementId: null, todoId: null }
      ]
    }
  ];

  seedProjects.forEach((sp) => {
    if (!hobbiesState.projects.some((p) => p.id === sp.id)) {
      hobbiesState.projects.push(sp);
    }
  });
  hobbiesState.seededLaVerneAndWishlistV420 = true;
  saveHobbiesState();
};

function renderHobbiesScreen() {
  const bar = document.getElementById("hobbiesCatBar");
  const body = document.getElementById("hobbiesBody");
  if (!bar || !body) return;

  bar.innerHTML = "";
  HOBBY_CATEGORIES.forEach((cat) => {
    const btn = document.createElement("button");
    btn.type = "button";
    const isActive = hobbiesState.activeCat === cat.key;
    btn.className = "hobbies-cat-btn" + (isActive ? " is-active" : "");
    btn.setAttribute("aria-pressed", String(isActive));
    btn.innerHTML = "<span>" + cat.emoji + "</span><span>" + cat.label + "</span>";
    btn.addEventListener("click", () => {
      hobbiesState.activeCat = cat.key;
      openAddHobbyProjId = null;
      editingHobbyItemId = null;
      saveHobbiesState();
      renderHobbiesScreen();
    });
    bar.appendChild(btn);
  });

  body.innerHTML = "";
  if (hobbiesState.activeCat === "bodywork") {
    hobbiesState.activeCat = "laverne";
  }
  if (typeof window.__ensureV420SideQuestProjects === "function") {
    window.__ensureV420SideQuestProjects();
  }
  if (hobbiesState.activeCat === "laverne") {
    // v4.6.9: All LaVerne side-quest items migrated into the 9 swipeable wing cards (redundant bottom section removed)
    if (typeof window.migrateLaVerneSideQuestsV469 === "function") {
      window.migrateLaVerneSideQuestsV469();
    }
    if (typeof window.renderLaVerneWingInto === "function") {
      const lavHost = document.createElement("div");
      lavHost.className = "hobbies-laverne-wing-host";
      body.appendChild(lavHost);
      window.renderLaVerneWingInto(lavHost);
    }
    return;
  }
  if (hobbiesState.activeCat === "monster") {
    if (typeof window.renderMonsterTrackerInto === "function") {
      const mnHost = document.createElement("div");
      mnHost.className = "hobbies-monster-host";
      body.appendChild(mnHost);
      window.renderMonsterTrackerInto(mnHost);
    }
  }
  if (hobbiesState.activeCat === "personal" && typeof window.getMonsterTrackerStats === "function") {
    const ms = window.getMonsterTrackerStats();
    const sc = document.createElement("button");
    sc.type = "button";
    sc.className = "mn-personal-shortcut";
    sc.innerHTML =
      '<span class="mn-ps-left"><strong>⚡ Monster Energy Collection Tracker</strong>' +
      '<small>' + ms.have + ' Have • ' + ms.hunting + ' Hunting • Linked to Walmart</small></span>' +
      '<span class="mn-ps-go">Open →</span>';
    sc.addEventListener("click", () => {
      hobbiesState.activeCat = "monster";
      saveHobbiesState();
      renderHobbiesScreen();
    });
    body.appendChild(sc);
  }

  const _tIso = (typeof getTodayISO === "function") ? getTodayISO() : "";
  const _mIso = (typeof getWeekDaysMeta === "function") ? getWeekDaysMeta(1)[6].iso : "";
  const _weekGroups = (typeof getWeekDaysMeta === "function" && typeof getWeekRangeLabel === "function")
    ? [
        { lbl: "This Week (" + getWeekRangeLabel(0) + ")", days: getWeekDaysMeta(0).filter((ch) => ch.iso >= _tIso && ch.iso <= _mIso) },
        { lbl: "Next Week (" + getWeekRangeLabel(1) + ")", days: getWeekDaysMeta(1).filter((ch) => ch.iso >= _tIso && ch.iso <= _mIso) }
      ]
    : [];

  const catProjects = hobbiesState.projects.filter((p) => {
    if (p.cat !== hobbiesState.activeCat) return false;
    if (hobbiesState.activeCat === "laverne") {
      const sub = p.subCat || "bodywork";
      return sub === (hobbiesState.activeLaverneSub || "mechanical");
    }
    return true;
  });
  catProjects.forEach((proj) => {
    (proj.items || []).forEach((it) => {
      if (!it.bucket) it.bucket = inferQuestBucket(it);
    });

    if (!projActiveBucket[proj.id]) {
      const firstWithItems = QUEST_BUCKETS.find((b) => proj.items.some((it) => it.bucket === b.key));
      projActiveBucket[proj.id] = firstWithItems ? firstWithItems.key : "research";
    }
    const activeBkt = projActiveBucket[proj.id];

    let totalEst = 0, budCnt = 0, todoCnt = 0, doneCnt = 0;
    const bktCounts = { research: 0, supplies: 0, steps: 0 };
    proj.items.forEach((it) => {
      const st = getHobbyItemLiveStatus(it);
      bktCounts[it.bucket] = (bktCounts[it.bucket] || 0) + 1;
      totalEst += Number(it.amount) || 0;
      if (st === "budgeted") budCnt++;
      else if (st === "todo") todoCnt++;
      if (it.checked || st === "owned") doneCnt++;
    });

    const card = document.createElement("div");
    card.className = "hobby-proj-card";
    card.dataset.questProjId = proj.id;

    const head = document.createElement("div");
    head.className = "hobby-proj-head";
    const top = document.createElement("div");
    top.className = "hobby-proj-top";
    const titleEl = document.createElement("span");
    titleEl.className = "hobby-proj-title";
    titleEl.textContent = proj.title;

    const addToggle = document.createElement("button");
    addToggle.type = "button";
    addToggle.className = "btn-tier-primary";
    addToggle.textContent = openAddHobbyProjId === proj.id ? "Close" : "+ Item";
    addToggle.addEventListener("click", () => {
      openAddHobbyProjId = openAddHobbyProjId === proj.id ? null : proj.id;
      renderHobbiesScreen();
    });
    top.append(titleEl, addToggle);

    // v4.6.0: Ready-to-Roll live status badge computed from linked buy items in Budget/Shopping Trips
    const readyInfo = (typeof computeProjectReadyStatus === "function") ? computeProjectReadyStatus(proj) : null;
    const actionSteps = proj.items.filter((it) => it.bucket === "steps");
    const nextStepItem = actionSteps.find((it) => !it.checked) || null;

    const rollups = document.createElement("div");
    rollups.className = "hobby-proj-rollups";
    rollups.innerHTML =
      (readyInfo ? ('<span class="hobby-ready-pill ' + (readyInfo.ready ? 'is-ready' : 'is-needs') + '">' + readyInfo.label + '</span>') : '') +
      (totalEst > 0 ? '<span class="hobby-rollup-pill">Est. ' + fmtMoney(totalEst) + '</span>' : '') +
      '<span class="hobby-rollup-pill is-owned">Done ' + doneCnt + '/' + proj.items.length + '</span>' +
      (budCnt > 0 ? '<span class="hobby-rollup-pill is-budgeted">In Budget ' + budCnt + '</span>' : '') +
      (todoCnt > 0 ? '<span class="hobby-rollup-pill is-todo-link">In To-Do ' + todoCnt + '</span>' : '');

    if (actionSteps.length > 0) {
      const nsBtn = document.createElement("button");
      nsBtn.type = "button";
      nsBtn.className = "hobby-nextstep-btn" + (proj.nextStepSync ? " is-on" : "");
      nsBtn.setAttribute("aria-pressed", String(Boolean(proj.nextStepSync)));
      nsBtn.title = proj.nextStepSync
        ? "Next-Step Sync ON: only the current next step syncs to To-Do (tap to turn off)"
        : "Sync only the current next action step to To-Do (auto-promotes next step when checked off)";
      nsBtn.textContent = proj.nextStepSync ? "⚡ Next-Step Sync: On" : "⚡ Sync Next Step";
      nsBtn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        proj.nextStepSync = !proj.nextStepSync;
        saveHobbiesState();
        if (proj.nextStepSync && typeof syncProjectNextStepToTodo === "function") {
          syncProjectNextStepToTodo(proj, null, false);
        } else if (!proj.nextStepSync && typeof clearProjectNextStepSync === "function") {
          clearProjectNextStepSync(proj);
        }
        renderHobbiesScreen();
      });
      rollups.appendChild(nsBtn);
    }

    const bktTabs = document.createElement("div");
    bktTabs.className = "quest-bucket-tabs";
    QUEST_BUCKETS.forEach((b) => {
      const tab = document.createElement("button");
      tab.type = "button";
      const isSel = activeBkt === b.key;
      tab.className = "quest-bucket-tab" + (isSel ? " is-active" : "");
      tab.setAttribute("aria-pressed", String(isSel));
      tab.innerHTML = '<span>' + b.emoji + ' ' + b.shortLabel + '</span><span class="qbt-cnt">' + (bktCounts[b.key] || 0) + '</span>';
      tab.addEventListener("click", () => {
        projActiveBucket[proj.id] = b.key;
        renderHobbiesScreen();
      });
      bktTabs.appendChild(tab);
    });

    head.append(top, rollups, bktTabs);
    card.appendChild(head);

    const ul = document.createElement("ul");
    ul.className = "hobby-items-list";
    const bktItems = proj.items.filter((it) => it.bucket === activeBkt);

    if (!bktItems.length) {
      const emptyLi = document.createElement("li");
      emptyLi.className = "quest-bucket-empty";
      const bMeta = QUEST_BUCKETS.find((b) => b.key === activeBkt) || QUEST_BUCKETS[0];
      emptyLi.textContent = "No items in " + bMeta.label + " yet — tap + Item to add one.";
      ul.appendChild(emptyLi);
    }

    bktItems.forEach((item) => {
      const st = getHobbyItemLiveStatus(item);
      const linkedTodo = getLinkedTodoForQuestItem(item);
      const isLinkedBudget = st === "budgeted" || Boolean(item.procurementId);
      const isLinkedTodo = Boolean(linkedTodo);
      const isLinked = isLinkedBudget || isLinkedTodo;

      const li = document.createElement("li");
      li.className = "hobby-item-row"
        + (isLinked ? " is-active-linked" : "")
        + (item.checked ? " is-checked-done" : "");
      li.dataset.questItemId = item.id;

      if (editingHobbyItemId === item.id) {
        const eForm = document.createElement("div");
        eForm.className = "hobby-add-inline";
        const tIn = document.createElement("input");
        tIn.type = "text"; tIn.value = item.title; tIn.maxLength = 140;
        const aIn = document.createElement("input");
        aIn.type = "number"; aIn.step = "0.01"; aIn.min = "0"; aIn.placeholder = "$ Est."; aIn.value = item.amount || "";
        const bSel = document.createElement("select");
        bSel.className = "quest-inline-select";
        QUEST_BUCKETS.forEach((b) => {
          const o = document.createElement("option");
          o.value = b.key; o.textContent = b.emoji + " " + b.shortLabel;
          if (item.bucket === b.key) o.selected = true;
          bSel.appendChild(o);
        });
        const sBtn = document.createElement("button");
        sBtn.type = "button"; sBtn.className = "btn-tier-primary"; sBtn.textContent = "Save";
        sBtn.addEventListener("click", () => {
          if (tIn.value.trim()) {
            item.title = tIn.value.trim();
            item.amount = Math.max(0, parseFloat(aIn.value) || 0);
            item.bucket = bSel.value;
            item.emoji = autoContextEmoji(item.title, item.emoji);
            if (linkedTodo) {
              linkedTodo.text = item.title;
              saveTodoState();
              renderTodoList();
            }
            if (item.procurementId && typeof procurementState !== "undefined" && procurementState && Array.isArray(procurementState.items)) {
              const lp = procurementState.items.find((p) => p.id === item.procurementId);
              if (lp) {
                lp.title = item.title;
                lp.amount = item.amount;
                if (typeof syncLinkedPaycheckExpense === "function") syncLinkedPaycheckExpense(lp);
                saveProcurementState();
                renderProcurementView();
                renderBudgetScreen();
              }
            }
            saveHobbiesState();
          }
          editingHobbyItemId = null;
          renderHobbiesScreen();
        });
        const cBtn = document.createElement("button");
        cBtn.type = "button"; cBtn.className = "btn-tier-secondary"; cBtn.textContent = "Cancel";
        cBtn.addEventListener("click", () => { editingHobbyItemId = null; renderHobbiesScreen(); });
        eForm.append(tIn, activeBkt === "supplies" ? aIn : bSel, sBtn, cBtn);
        if (activeBkt === "supplies") eForm.insertBefore(bSel, sBtn);
        li.appendChild(eForm);
        ul.appendChild(li);
        return;
      }

      const topRow = document.createElement("div");
      topRow.className = "hobby-item-top";

      const chkBtn = document.createElement("button");
      chkBtn.type = "button";
      chkBtn.className = "quest-item-chk" + (item.checked ? " is-checked" : "");
      chkBtn.setAttribute("aria-pressed", String(Boolean(item.checked)));
      chkBtn.setAttribute("aria-label", (item.checked ? "Uncheck " : "Check ") + item.title);
      chkBtn.textContent = item.checked ? "✓" : "";
      chkBtn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        toggleQuestItemChecked(proj, item);
      });

      const em = document.createElement("span");
      em.textContent = item.emoji || "✨";

      const ttl = document.createElement("span");
      ttl.className = "hobby-item-title";
      ttl.textContent = item.title;

      topRow.append(chkBtn, em, ttl);
      if (activeBkt === "steps" && nextStepItem && nextStepItem.id === item.id) {
        const nuTag = document.createElement("span");
        nuTag.className = "hobby-nextup-tag";
        nuTag.textContent = "Next Up";
        topRow.appendChild(nuTag);
      }

      if (activeBkt === "supplies" || Number(item.amount) > 0) {
        const amtPill = document.createElement("span");
        amtPill.className = "hobby-item-amt";
        amtPill.textContent = fmtMoney(item.amount);
        topRow.appendChild(amtPill);
      }

      if (isLinkedBudget) {
        const badge = document.createElement("button");
        badge.type = "button";
        badge.className = "hobby-status-badge is-clickable " + (item.checked ? "is-owned" : "is-budgeted");
        badge.textContent = item.checked ? "Purchased ✓" : "In Budget ↗";
        badge.title = "Jump to Store Trips";
        badge.addEventListener("click", (ev) => {
          ev.stopPropagation();
          if (typeof showScreen === "function") showScreen("budget", false);
          if (typeof switchBudgetMode === "function") switchBudgetMode("procurement");
        });
        topRow.appendChild(badge);
      } else if (isLinkedTodo) {
        const badge = document.createElement("button");
        badge.type = "button";
        badge.className = "hobby-status-badge is-clickable " + (item.checked ? "is-owned" : "is-todo-linked");
        const dayLbl = linkedTodo.assignedDateLabel || linkedTodo.dueDate || "Scheduled";
        badge.textContent = item.checked ? ("Done • " + dayLbl) : ("In To-Do • " + dayLbl + " ↗");
        badge.title = "Jump to To-Do";
        badge.addEventListener("click", (ev) => {
          ev.stopPropagation();
          if (typeof showScreen === "function") showScreen("todo", false);
        });
        topRow.appendChild(badge);
      }

      const askGemBtn = document.createElement("button");
      askGemBtn.type = "button";
      askGemBtn.className = "quest-ask-gemini-btn";
      askGemBtn.textContent = "✦ Ask";
      askGemBtn.title = "Ask Gemini directly about this item";
      askGemBtn.setAttribute("aria-label", "Ask Gemini about " + item.title);
      askGemBtn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        if (typeof window.askGeminiAboutQuestItem === "function") {
          window.askGeminiAboutQuestItem(proj, item);
        }
      });
      topRow.appendChild(askGemBtn);

      const actRow = document.createElement("div");
      actRow.className = "hobby-item-actions";

      if (isLinkedBudget) {
        const backBtn = document.createElement("button");
        backBtn.type = "button";
        backBtn.className = "btn-tier-secondary";
        backBtn.textContent = "Move Back";
        backBtn.addEventListener("click", () => moveHobbyItemBackFromBudget(item));
        actRow.appendChild(backBtn);
      } else if (isLinkedTodo) {
        const backBtn = document.createElement("button");
        backBtn.type = "button";
        backBtn.className = "btn-tier-secondary";
        backBtn.textContent = "Move Back";
        backBtn.addEventListener("click", () => moveQuestItemBackFromTodo(item));
        actRow.appendChild(backBtn);
      } else {
        if (activeBkt === "supplies") {
          const budBtn = document.createElement("button");
          budBtn.type = "button";
          budBtn.className = "btn-tier-primary";
          budBtn.textContent = "→ Budget";
          budBtn.addEventListener("click", () => moveHobbyItemToBudget(proj, item));
          actRow.appendChild(budBtn);
        } else if (activeBkt === "steps") {
          const daySel = document.createElement("select");
          daySel.className = "quest-day-select";
          daySel.setAttribute("aria-label", "Send " + item.title + " to Day");
          const ph = document.createElement("option");
          ph.value = "";
          ph.textContent = "→ Day ▾";
          ph.selected = true;
          daySel.appendChild(ph);
          _weekGroups.forEach((grp) => {
            if (!grp.days.length) return;
            const og = document.createElement("optgroup");
            og.label = grp.lbl;
            grp.days.forEach((ch) => {
              const o = document.createElement("option");
              o.value = ch.iso;
              o.textContent = ch.optionLabel;
              og.appendChild(o);
            });
            daySel.appendChild(og);
          });
          daySel.addEventListener("change", () => {
            if (daySel.value) moveQuestStepToTodo(proj, item, daySel.value);
          });
          actRow.appendChild(daySel);
        }
      }

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "btn-tier-secondary";
      editBtn.textContent = "✎";
      editBtn.title = "Edit item";
      editBtn.addEventListener("click", () => { editingHobbyItemId = item.id; renderHobbiesScreen(); });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn-tier-destructive";
      delBtn.textContent = "×";
      delBtn.title = "Delete item";
      delBtn.addEventListener("click", () => {
        if (typeof pushToRecycleBin === "function") {
          pushToRecycleBin({
            kind: "side_quest_item",
            title: item.title || "Side Quest Item",
            originLabel: "Side Quests • " + (proj.title || proj.cat || "Project"),
            payload: item,
            meta: { projectId: proj.id, projectTitle: proj.title || "", cat: proj.cat || "personal" }
          });
        }
        proj.items = proj.items.filter((x) => x.id !== item.id);
        saveHobbiesState();
        renderHobbiesScreen();
      });
      const sqNoteBtn = (typeof createItemNoteButton === "function") ? createItemNoteButton("quest:" + item.id, item.title || "Side Quest Item") : null;
      if (sqNoteBtn) actRow.append(sqNoteBtn, editBtn, delBtn);
      else actRow.append(editBtn, delBtn);

      li.append(topRow, actRow);
      ul.appendChild(li);
    });

    card.appendChild(ul);

    if (openAddHobbyProjId === proj.id) {
      const addForm = document.createElement("form");
      addForm.className = "hobby-add-inline";
      const tIn = document.createElement("input");
      tIn.type = "text";
      tIn.placeholder = activeBkt === "research" ? "Measurement, spec, link, or question..." : (activeBkt === "supplies" ? "Supply / item to buy..." : "Build or action step...");
      tIn.maxLength = 140;
      const aIn = document.createElement("input");
      aIn.type = "number"; aIn.step = "0.01"; aIn.min = "0"; aIn.placeholder = "$ Est.";
      const subBtn = document.createElement("button");
      subBtn.type = "submit"; subBtn.className = "btn-tier-primary"; subBtn.textContent = "+ Add";
      addForm.appendChild(tIn);
      if (activeBkt === "supplies") addForm.appendChild(aIn);
      addForm.appendChild(subBtn);
      addForm.addEventListener("submit", (ev) => {
        ev.preventDefault();
        const title = tIn.value.trim();
        if (!title) return;
        proj.items.push({
          id: "hi_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
          bucket: activeBkt,
          emoji: autoContextEmoji(title, activeBkt === "research" ? "🔍" : (activeBkt === "supplies" ? "🛒" : "🛠️")),
          title,
          amount: activeBkt === "supplies" ? Math.max(0, parseFloat(aIn.value) || 0) : 0,
          checked: false,
          status: "idea",
          procurementId: null,
          todoId: null
        });
        openAddHobbyProjId = null;
        saveHobbiesState();
        renderHobbiesScreen();
      });
      card.appendChild(addForm);
    }

    body.appendChild(card);
  });

  const newProjForm = document.createElement("form");
  newProjForm.className = "hobby-new-proj-bar";
  const npIn = document.createElement("input");
  npIn.type = "text"; npIn.placeholder = "+ New project under " + (HOBBY_CATEGORIES.find((c) => c.key === hobbiesState.activeCat) || {}).label + "..."; npIn.maxLength = 80;
  const npBtn = document.createElement("button");
  npBtn.type = "submit"; npBtn.className = "btn-tier-primary"; npBtn.textContent = "+ Project";
  newProjForm.append(npIn, npBtn);
  newProjForm.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const t = npIn.value.trim();
    if (!t) return;
    const newId = "hp_" + Date.now() + "_" + Math.floor(Math.random() * 1000);
    hobbiesState.projects.push({
      id: newId,
      cat: hobbiesState.activeCat,
        subCat: hobbiesState.activeCat === "laverne" ? (hobbiesState.activeLaverneSub || "mechanical") : undefined,
      title: t,
      items: []
    });
    projActiveBucket[newId] = "research";
    saveHobbiesState();
    renderHobbiesScreen();
  });
  body.appendChild(newProjForm);
}

renderHobbiesScreen();

renderWishlist();
renderReferenceList();
renderSportsMenu();
