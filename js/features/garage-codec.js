/* Day Rhythm Hub v4.6.0 — Garage Codec CRT, Ambient Dove & Important Dates */
"use strict";

// =======================================================================
// GARAGE CODEC — LAVERNE DIAGNOSTICS (1998 PS1 MGS1 CRT + PROCUREMENT SYNC)
// =======================================================================
const GARAGE_STORAGE_KEY = "day_rhythm_garage_codec_v1";
const GARAGE_TIER_ORDER = ["high_alert", "soon", "pending", "installed"];
const GARAGE_TIER_META = {
  high_alert: { label: "! HIGH ALERT", color: "#ff1f3d", lifePct: 24 },
  soon:       { label: "SOON",         color: "#ffaa00", lifePct: 52 },
  pending:    { label: "PENDING",      color: "#b84dff", lifePct: 68 },
  installed:  { label: "INSTALLED",    color: "#00e0a4", lifePct: 100 }
};

const GARAGE_NODES = [
  {
    id: "struts",
    cat: "mechanical",
    procId: "proc_p3",
    label: "STRUTS / MOUNTS",
    shortLabel: "STRUTS / MOUNTS",
    defaultAmount: 400,
    defaultTier: "pending",
    x: 44,
    y: 55,
    note: "FRONT X-RAY STRUT TOWER • RIDE & ALIGNMENT"
  },
  {
    id: "springs",
    cat: "mechanical",
    procId: "proc_p4",
    label: "SPRINGS",
    shortLabel: "SPRINGS",
    defaultAmount: 100,
    defaultTier: "pending",
    x: 29,
    y: 51,
    note: "FRONT COIL SPRING ASSEMBLY • LOAD SUPPORT"
  },
  {
    id: "actuator",
    cat: "mechanical",
    procId: "proc_p1",
    label: "DOOR ACTUATOR / BLEND DOOR",
    shortLabel: "DOOR ACTUATOR",
    defaultAmount: 50,
    defaultTier: "pending",
    x: 67,
    y: 44,
    note: "CABIN HVAC / DRIVER DOOR ACTUATOR MODULE"
  },
  {
    id: "grille",
    cat: "bodywork",
    procId: null,
    label: "E&G GRILLE & FLYING LADY",
    shortLabel: "E&G GRILLE / LADY",
    defaultAmount: 0,
    defaultTier: "installed",
    x: 19,
    y: 54,
    note: "E&G GRILLE & FLYING LADY INSTALLED • TAP DOWN GRILLE EDGE (MALLET & BLANKET)"
  },
  {
    id: "bumper_clips",
    cat: "bodywork",
    procId: null,
    label: "BUMPER CLIPS / SIDE SKIRTS",
    shortLabel: "BUMPER / SKIRTS",
    defaultAmount: 0,
    defaultTier: "pending",
    x: 24,
    y: 69,
    note: "FRONT BUMPER ISSUE/CLIPS • REAR BUMPER DRIVER-SIDE ALIGNMENT • SIDE SKIRTS"
  },
  {
    id: "dents_trim",
    cat: "bodywork",
    procId: null,
    label: "DENTS / SIDE CHROME TRIM",
    shortLabel: "DENTS / CHROME",
    defaultAmount: 0,
    defaultTier: "pending",
    x: 61,
    y: 53,
    note: "DOOR & HAIL DENTS • SIDE CHROME / TRIM"
  },
  {
    id: "wrap_tint",
    cat: "bodywork",
    procId: null,
    label: "EXTERIOR WRAP / TINT",
    shortLabel: "WRAP / TINT",
    defaultAmount: 0,
    defaultTier: "pending",
    x: 56,
    y: 31,
    note: "FULL EXTERIOR WRAP & CABIN WINDOW TINT"
  },
  {
    id: "lights_fogs",
    cat: "bodywork",
    procId: null,
    label: "HEADLIGHTS / FOG LAMPS",
    shortLabel: "HEADLIGHTS / FOGS",
    defaultAmount: 0,
    defaultTier: "pending",
    x: 34,
    y: 61,
    note: "HEADLIGHT HOUSINGS & LOWER FOG LAMPS"
  },
  {
    id: "audio_pods",
    cat: "wishlist",
    procId: null,
    label: "SPEAKERS / DOOR PODS",
    shortLabel: "SPEAKERS / PODS",
    defaultAmount: 0,
    defaultTier: "pending",
    x: 64,
    y: 48,
    note: "SPEAKERS & CUSTOM DOOR PODS UPGRADE"
  },
  {
    id: "interior_mats",
    cat: "wishlist",
    procId: null,
    label: "SEAT COVERS / WITAMATS",
    shortLabel: "SEATS / WITAMATS",
    defaultAmount: 0,
    defaultTier: "pending",
    x: 54,
    y: 38,
    note: "CUSTOM SEAT COVERS & WITAMATS LINERS"
  },
  {
    id: "mirror_pi",
    cat: "wishlist",
    procId: null,
    label: "MIRROR CAM / PI OBD / SWITCHES",
    shortLabel: "MIRROR / PI OBD",
    defaultAmount: 0,
    defaultTier: "pending",
    x: 47,
    y: 30,
    note: "REAR-VIEW MIRROR CAM • PI OBD/VOICE • CUSTOM SWITCHES"
  },
  {
    id: "headliner",
    cat: "wishlist",
    procId: null,
    label: "DIAMOND-TUCK HEADLINER",
    shortLabel: "HEADLINER",
    defaultAmount: 0,
    defaultTier: "pending",
    x: 65,
    y: 23,
    note: "CUSTOM DIAMOND-TUCK CABIN HEADLINER"
  },
  {
    id: "exhaust_air",
    cat: "wishlist",
    procId: null,
    label: "EXHAUST / CAT DELETE / AIRBAGS",
    shortLabel: "EXHAUST / AIRBAGS",
    defaultAmount: 0,
    defaultTier: "pending",
    x: 84,
    y: 57,
    note: "EXHAUST / CAT DELETE & AIRBAG SUSPENSION"
  },
  {
    id: "oil_change",
    cat: "mechanical",
    procId: null,
    label: "OIL CHANGE",
    shortLabel: "OIL CHANGE",
    defaultAmount: 0,
    defaultTier: "soon",
    x: 37,
    y: 48,
    note: "ROUTINE ENGINE OIL & FILTER CHANGE"
  },
  {
    id: "trans_fluid",
    cat: "mechanical",
    procId: null,
    label: "TRANSMISSION FLUID CHANGE",
    shortLabel: "TRANS FLUID",
    defaultAmount: 0,
    defaultTier: "pending",
    x: 49,
    y: 59,
    note: "TRANSMISSION FLUID DRAIN & REFILL"
  },
  {
    id: "crankcase_psi",
    cat: "mechanical",
    procId: null,
    label: "CHECK CRANKCASE PRESSURE",
    shortLabel: "CRANKCASE PSI",
    defaultAmount: 0,
    defaultTier: "soon",
    x: 41,
    y: 45,
    note: "DIAGNOSTIC CHECK — CRANKCASE PRESSURE & PCV"
  },
  {
    id: "washer_sys",
    cat: "mechanical",
    procId: null,
    label: "WINDSHIELD WASHER SYSTEM",
    shortLabel: "WASHER SYS",
    defaultAmount: 0,
    defaultTier: "pending",
    x: 46,
    y: 37,
    note: "INSPECT WINDSHIELD WASHER PUMP / LINES / NOZZLES"
  },
  {
    id: "hub_rings",
    cat: "mechanical",
    procId: null,
    label: "HUB-CENTRIC RINGS",
    shortLabel: "HUB RINGS",
    defaultAmount: 0,
    defaultTier: "soon",
    x: 26,
    y: 66,
    note: "INSTALL HUB-CENTRIC RINGS (WAX WHEELS & SHINE TIRES)"
  },
  {
    id: "sand_mirrors",
    cat: "bodywork",
    procId: null,
    label: "SAND MIRRORS & SIDE TRIM",
    shortLabel: "SAND MIRRORS",
    defaultAmount: 0,
    defaultTier: "soon",
    x: 52,
    y: 41,
    note: "SAND SIDE MIRRORS & SIDE TRIM PREP FOR WRAP"
  },
  {
    id: "bedliner_edge",
    cat: "bodywork",
    procId: null,
    label: "LOWER EDGE BEDLINER",
    shortLabel: "BEDLINER EDGE",
    defaultAmount: 0,
    defaultTier: "pending",
    x: 56,
    y: 69,
    note: "APPLY BEDLINER ALONG LOWER ROCKER / BOTTOM EDGE"
  },
  {
    id: "avs_chrome",
    cat: "bodywork",
    procId: null,
    label: "AVS SHADES CHROME EDGING",
    shortLabel: "AVS CHROME",
    defaultAmount: 0,
    defaultTier: "pending",
    x: 61,
    y: 35,
    note: "ADD CHROME EDGING FOR AVS WINDOW SHADES"
  }
];

const GARAGE_MAINT_LOG = [
  { date: "12/07", mi: "79.0K", item: "Radiator Cap Replaced", type: "PART" },
  { date: "10/23", mi: "77.8K", item: "Lucas Fuel System Treatment", type: "FLUID" },
  { date: "10/12", mi: "77.3K", item: "Sway Bar Links Replaced (Mevotech Supreme)", type: "PART" },
  { date: "09/28", mi: "77.0K", item: "Transmission Fluid Replaced (7qt / 15qt, ~1/2 New)", type: "FLUID" },
  { date: "07/30", mi: "75.5K", item: "Horns Replaced", type: "PART" },
  { date: "07/30", mi: "75.5K", item: "Royal Purple Ice Coolant Additive", type: "FLUID" },
  { date: "06/17", mi: "74.7K", item: "E&G Classics Grille Installed", type: "COSMETIC" },
  { date: "06/01", mi: "74.4K", item: "Window Tint (1%)", type: "COSMETIC" },
  { date: "05/27", mi: "74.4K", item: "Front PCV Grommet Replaced", type: "PART" },
  { date: "05/26", mi: "74.4K", item: "Front PCV Hose Replaced", type: "PART" },
  { date: "05/23", mi: "74.0K", item: "Thermostat Replaced", type: "PART" },
  { date: "05/23", mi: "74.0K", item: "Final Coolant Fill (70/30 Dex-Cool / Distilled)", type: "FLUSH" },
  { date: "04/28", mi: "74.0K", item: "Blue Devil Coolant Flush", type: "FLUSH" },
  { date: "04/22", mi: "74.0K", item: "Thermocure Coolant Flush", type: "FLUSH" },
  { date: "04/22", mi: "74.0K", item: "IAC Motor Replaced", type: "PART" },
  { date: "02/26", mi: "73.7K", item: "Engine Coolant Temp Sensor Replaced", type: "PART" },
  { date: "02/26", mi: "73.5K", item: "Throttle Body Small Inlet/Outlet Hoses (x2)", type: "PART" },
  { date: "02/26", mi: "73.5K", item: "Rubber Isolators — Heater Hoses (x3)", type: "PART" },
  { date: "02/26", mi: "73.5K", item: "MAF Sensor Gasket Replaced & Cleaned", type: "PART" },
  { date: "02/26", mi: "73.5K", item: "Throttle Body Gasket Replaced", type: "PART" },
  { date: "02/26", mi: "73.5K", item: "Throttle Body Cleaned (2x)", type: "MAINT" },
  { date: "02/26", mi: "73.5K", item: "LiquiMoly Hydraulic Lifter Additive", type: "FLUID" },
  { date: "02/26", mi: "73.5K", item: "O'Reilly Complete Fuel System Cleaner", type: "FLUID" },
  { date: "02/26", mi: "73.0K", item: "Driver's Window Switch Replaced", type: "PART" },
  { date: "01/26", mi: "73.0K", item: "Idler Pulley Replaced", type: "PART" },
  { date: "01/26", mi: "73.0K", item: "Belt Tensioner Replaced", type: "PART" },
  { date: "01/26", mi: "73.0K", item: "Drive Belt Replaced", type: "PART" },
  { date: "01/17", mi: "73.0K", item: "Rislone Oil Seal Stop Leak", type: "FLUID" },
  { date: "01/17", mi: "73.0K", item: "PCV Valve Replaced", type: "PART" },
  { date: "01/10", mi: "72.0K", item: "Rear Valve Cover Gasket Replaced", type: "PART" },
  { date: "01/10", mi: "—",     item: "Torque Strut Nut Replaced", type: "PART" },
  { date: "01/05", mi: "72.0K", item: "Ignition Coil Replaced (Cyl. 2 & 5)", type: "PART" },
  { date: "01/01", mi: "73.0K", item: "Rear PCV Elbow & Grommet Replaced", type: "PART" },
  { date: "12/26", mi: "72.0K", item: "Spark Plugs Replaced — Iridium (Cyl. 1, 3, 5 & 7)", type: "PART" },
  { date: "12/26", mi: "—",     item: "Intake Manifold Gasket / Backfire Valve Fixed", type: "PART" },
  { date: "10/04", mi: "71.0K", item: "Fuel Filter Replaced", type: "PART" },
  { date: "10/04", mi: "71.0K", item: "Fuel Pump Replaced", type: "PART" },
  { date: "09/20", mi: "72.0K", item: "Ignition Coils Replaced (Cyl. 6&7, 1&4, 3&8)", type: "PART" },
  { date: "09/20", mi: "71.0K", item: "Throttle Body Cleaned", type: "MAINT" },
  { date: "09/20", mi: "—",     item: "LED License Plate Light", type: "LIGHTING" },
  { date: "09/20", mi: "—",     item: "LED Headlights — Low Beam", type: "LIGHTING" },
  { date: "09/20", mi: "—",     item: "LED Side Markers", type: "LIGHTING" }
];
let gcSelectedMaintIdx = 0;

function loadGarageState() {
  const fallback = {
    selectedId: "struts",
    filter: "all",
    sfxOn: true,
    glitchOn: true,
    tiers: {
      struts: "pending",
      springs: "pending",
      actuator: "pending",
      grille: "installed"
    },
    budgetLinks: {},
    customNodes: [],
    customMaintLog: []
  };
  try {
    const raw = localStorage.getItem(GARAGE_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return {
      selectedId: parsed.selectedId || fallback.selectedId,
      filter: parsed.filter || "all",
      sfxOn: parsed.sfxOn !== false,
      glitchOn: parsed.glitchOn !== false,
      tiers: Object.assign({}, fallback.tiers, parsed.tiers || {}),
      budgetLinks: (parsed.budgetLinks && typeof parsed.budgetLinks === "object") ? parsed.budgetLinks : {},
      customNodes: Array.isArray(parsed.customNodes) ? parsed.customNodes : [],
      customMaintLog: Array.isArray(parsed.customMaintLog) ? parsed.customMaintLog : []
    };
  } catch (e) {
    return fallback;
  }
}

function getAllGarageNodes() {
  const custom = (typeof garageState !== "undefined" && garageState && Array.isArray(garageState.customNodes)) ? garageState.customNodes : [];
  return [...custom, ...GARAGE_NODES];
}

function getAllGarageMaintLog() {
  const custom = (typeof garageState !== "undefined" && garageState && Array.isArray(garageState.customMaintLog)) ? garageState.customMaintLog : [];
  return [...custom, ...GARAGE_MAINT_LOG];
}

function getLinkedProcForGarageNode(node) {
  if (!node || typeof procurementState === "undefined" || !procurementState || !Array.isArray(procurementState.items)) return null;
  const linkId = (garageState.budgetLinks && garageState.budgetLinks[node.id]) || node.procId;
  if (!linkId) return null;
  const found = procurementState.items.find((it) => it.id === linkId && it.status !== "done");
  return found || null;
}

function sendGarageNodeToBudget(node) {
  if (!node || typeof procurementState === "undefined") return;
  const live = getGarageNodeLive(node);
  const existing = getLinkedProcForGarageNode(node);
  if (existing) {
    showActionToast('"' + node.shortLabel + '" is already in Budget → Procurement', "View Procurement →", () => {
      showScreen("budget", true);
      if (typeof setBudgetSubView === "function") setBudgetSubView("procurement");
    });
    return;
  }
  const procId = "proc_gc_" + node.id + "_" + Date.now();
  const prettyTitle = node.shortLabel.charAt(0).toUpperCase() + node.shortLabel.slice(1).toLowerCase();
  const emoji = (typeof autoContextEmoji === "function") ? autoContextEmoji(prettyTitle, "🚗") : "🚗";
  procurementState.items.unshift({
    id: procId,
    emoji,
    title: prettyTitle,
    amount: Number(live.amount) || 0,
    category: "car",
    tier: "soon",
    assignedPaycheckId: null,
    status: "open",
    notes: "From GARAGE CODEC • LaVerne",
    showInTodo: false,
    garageNodeId: node.id
  });
  if (!garageState.budgetLinks) garageState.budgetLinks = {};
  garageState.budgetLinks[node.id] = procId;
  saveGarageState();
  saveProcurementState();
  if (typeof renderProcurementView === "function") renderProcurementView();
  renderBudgetScreen();
  renderGarageCodec(false);
  showMoveToast('Sent "' + prettyTitle + '" → Budget (Procurement)', () => {
    procurementState.items = procurementState.items.filter((it) => it.id !== procId);
    if (garageState.budgetLinks) delete garageState.budgetLinks[node.id];
    saveGarageState();
    saveProcurementState();
    if (typeof renderProcurementView === "function") renderProcurementView();
    renderBudgetScreen();
    renderGarageCodec(false);
  });
}

function moveBackGarageNodeFromBudget(node) {
  if (!node || typeof procurementState === "undefined") return;
  const linkId = (garageState.budgetLinks && garageState.budgetLinks[node.id]) || node.procId;
  const removedProc = linkId ? procurementState.items.find((it) => it.id === linkId) : null;
  const removedExps = (linkId && typeof budgetState !== "undefined" && budgetState && Array.isArray(budgetState.expenses))
    ? budgetState.expenses.filter((e) => e.procurementId === linkId)
    : [];
  if (linkId) {
    procurementState.items = procurementState.items.filter((it) => it.id !== linkId);
    if (typeof budgetState !== "undefined" && budgetState && Array.isArray(budgetState.expenses)) {
      budgetState.expenses = budgetState.expenses.filter((e) => e.procurementId !== linkId);
      saveBudgetState();
    }
    saveProcurementState();
  }
  if (garageState.budgetLinks) delete garageState.budgetLinks[node.id];
  saveGarageState();
  if (typeof renderProcurementView === "function") renderProcurementView();
  renderBudgetScreen();
  if (typeof syncQuickJumpBadges === "function") syncQuickJumpBadges();
  renderGarageCodec(false);
  showMoveToast('Moved "' + node.shortLabel + '" back to GARAGE CODEC', () => {
    if (removedProc) {
      procurementState.items.unshift(removedProc);
      saveProcurementState();
    }
    if (removedExps.length && typeof budgetState !== "undefined" && budgetState && Array.isArray(budgetState.expenses)) {
      budgetState.expenses.push(...removedExps);
      saveBudgetState();
    }
    if (linkId) {
      if (!garageState.budgetLinks) garageState.budgetLinks = {};
      garageState.budgetLinks[node.id] = linkId;
      saveGarageState();
    }
    if (typeof renderProcurementView === "function") renderProcurementView();
    renderBudgetScreen();
    renderGarageCodec(false);
  });
}

const garageState = loadGarageState();
function saveGarageState() {
  try {
    localStorage.setItem(GARAGE_STORAGE_KEY, JSON.stringify(garageState));
  } catch (e) {}
}

function isGarageMotionOff() {
  return Boolean(
    state.motionPaused ||
    document.body.classList.contains("motion-paused") ||
    document.body.classList.contains("reduce-motion")
  );
}

function getGarageNodeLive(node) {
  let tier = garageState.tiers[node.id] || node.defaultTier;
  let amount = node.defaultAmount;
  let title = node.label;
  const linkId = (garageState.budgetLinks && garageState.budgetLinks[node.id]) || node.procId;
  let linked = null;
  if (linkId && typeof procurementState !== "undefined" && procurementState && Array.isArray(procurementState.items)) {
    linked = procurementState.items.find((it) => it.id === linkId);
    if (linked) {
      title = String(linked.title || node.label).toUpperCase();
      amount = Number(linked.amount) || 0;
      if (linked.status === "done") {
        tier = "installed";
      } else if (linked.tier === "right_now") {
        tier = "high_alert";
      } else if (linked.tier === "soon") {
        tier = "soon";
      } else {
        tier = "pending";
      }
      garageState.tiers[node.id] = tier;
    }
  }
  return { tier, amount, title, linked };
}

function applyGarageTierToProcurement(node, nextTier) {
  garageState.tiers[node.id] = nextTier;
  const linkId = (garageState.budgetLinks && garageState.budgetLinks[node.id]) || node.procId;
  if (nextTier === "installed") {
    const now = new Date();
    const dateStr = String(now.getMonth() + 1).padStart(2, "0") + "/" + String(now.getDate()).padStart(2, "0");
    if (!Array.isArray(garageState.customMaintLog)) garageState.customMaintLog = [];
    const alreadyLogged = garageState.customMaintLog.some((m) => m.nodeId === node.id && m.date === dateStr);
    if (!alreadyLogged) {
      garageState.customMaintLog.unshift({
        date: dateStr,
        mi: "—",
        item: node.shortLabel || node.label,
        type: node.cat === "bodywork" ? "BODY" : "PART",
        nodeId: node.id
      });
    }
    if (linkId && typeof procurementState !== "undefined" && procurementState && Array.isArray(procurementState.items)) {
      procurementState.items = procurementState.items.filter((it) => it.id !== linkId);
      if (typeof budgetState !== "undefined" && budgetState && Array.isArray(budgetState.expenses)) {
        budgetState.expenses = budgetState.expenses.filter((e) => e.procurementId !== linkId);
        saveBudgetState();
      }
      if (typeof saveProcurementState === "function") saveProcurementState();
      if (typeof renderProcurementView === "function") renderProcurementView();
      if (typeof renderBudgetScreen === "function") renderBudgetScreen();
    }
    if (garageState.budgetLinks) delete garageState.budgetLinks[node.id];
    saveGarageState();
    showActionToast('Marked "' + (node.shortLabel || node.label) + '" Installed → Logged in Maint Log', null, null);
    return;
  }
  saveGarageState();
  if (linkId && typeof procurementState !== "undefined" && procurementState && Array.isArray(procurementState.items)) {
    const linked = procurementState.items.find((it) => it.id === linkId);
    if (linked) {
      linked.status = "open";
      if (nextTier === "high_alert") linked.tier = "right_now";
      else if (nextTier === "soon") linked.tier = "soon";
      else linked.tier = "pending";
      if (linked.tier !== "assigned") linked.assignedPaycheckId = null;
      if (typeof syncLinkedPaycheckExpense === "function") syncLinkedPaycheckExpense(linked);
      if (typeof saveProcurementState === "function") saveProcurementState();
      if (typeof renderProcurementView === "function") renderProcurementView();
      if (typeof renderTodoList === "function") renderTodoList();
    }
  }
}

// Web Audio API Synthesized 1998 PS1 Magnet-Ball Clack + Double-Pip Lock
let gcAudioCtx = null;
function getGcAudioCtx() {
  if (!garageState.sfxOn) return null;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!gcAudioCtx) gcAudioCtx = new Ctx();
    if (gcAudioCtx.state === "suspended") gcAudioCtx.resume();
    return gcAudioCtx;
  } catch (e) {
    return null;
  }
}

function playGarageLockSfx() {
  const ctx = getGcAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  // 1. ~118ms damped FM/AM metallic magnet-ball buzz-clack
  const carrier = ctx.createOscillator();
  const mod = ctx.createOscillator();
  const modGain = ctx.createGain();
  const mainGain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  carrier.type = "triangle";
  carrier.frequency.setValueAtTime(320, now);
  carrier.frequency.exponentialRampToValueAtTime(142, now + 0.118);

  mod.type = "square";
  mod.frequency.setValueAtTime(1180, now);
  mod.frequency.exponentialRampToValueAtTime(420, now + 0.118);

  modGain.gain.setValueAtTime(240, now);
  modGain.gain.exponentialRampToValueAtTime(8, now + 0.118);

  filter.type = "bandpass";
  filter.frequency.setValueAtTime(1350, now);
  filter.Q.setValueAtTime(2.6, now);

  mainGain.gain.setValueAtTime(0.001, now);
  mainGain.gain.linearRampToValueAtTime(0.16, now + 0.006);
  mainGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.118);

  mod.connect(modGain);
  modGain.connect(carrier.frequency);
  carrier.connect(filter);
  filter.connect(mainGain);
  mainGain.connect(ctx.destination);

  carrier.start(now);
  mod.start(now);
  carrier.stop(now + 0.122);
  mod.stop(now + 0.122);

  // 2. Crisp double-pip codec lock tone
  [0.032, 0.072].forEach((offset, idx) => {
    const pip = ctx.createOscillator();
    const pipGain = ctx.createGain();
    pip.type = "sine";
    pip.frequency.setValueAtTime(idx === 0 ? 1760 : 2349, now + offset);
    pipGain.gain.setValueAtTime(0.0001, now + offset);
    pipGain.gain.linearRampToValueAtTime(0.065, now + offset + 0.004);
    pipGain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.03);
    pip.connect(pipGain);
    pipGain.connect(ctx.destination);
    pip.start(now + offset);
    pip.stop(now + offset + 0.034);
  });
}

function playGarageCycleSfx() {
  const ctx = getGcAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "square";
  osc.frequency.setValueAtTime(620, now);
  osc.frequency.setValueAtTime(980, now + 0.035);
  gain.gain.setValueAtTime(0.055, now);
  gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.09);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.095);
}

function playGarageGlitchSfx() {
  const ctx = getGcAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const bufferSize = Math.floor(ctx.sampleRate * 0.095);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.setValueAtTime(2100, now);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
  noise.connect(bp);
  bp.connect(gain);
  gain.connect(ctx.destination);
  noise.start(now);
}

// Timers management (clean cancellation on node switch or screen leave)
let gcTypeTimers = [];
let gcBlinkInterval = null;
let gcGlitchTimeout = null;
let gcGlitchClearTimeout = null;

function clearGarageTypeTimers() {
  gcTypeTimers.forEach((t) => clearTimeout(t));
  gcTypeTimers = [];
  if (gcBlinkInterval) {
    clearInterval(gcBlinkInterval);
    gcBlinkInterval = null;
  }
}

function stopGarageCodecTimers() {
  clearGarageTypeTimers();
  if (gcGlitchTimeout) {
    clearTimeout(gcGlitchTimeout);
    gcGlitchTimeout = null;
  }
  if (gcGlitchClearTimeout) {
    clearTimeout(gcGlitchClearTimeout);
    gcGlitchClearTimeout = null;
  }
  const stg = document.getElementById("gcStage");
  if (stg) stg.classList.remove("is-glitching");
}

function triggerGarageGlitch(manual) {
  const stg = document.getElementById("gcStage");
  const sigTag = document.getElementById("gcSignalTag");
  if (!stg) return;
  if (isGarageMotionOff()) {
    if (manual && sigTag) {
      sigTag.textContent = "SIG: MOTION OFF";
      setTimeout(() => { if (sigTag) sigTag.textContent = "140.85"; }, 1200);
    }
    return;
  }
  stg.classList.remove("is-glitching");
  void stg.offsetWidth;
  stg.classList.add("is-glitching");
  if (sigTag) sigTag.textContent = "SPLIT!";
  if (manual) playGarageGlitchSfx();
  if (gcGlitchClearTimeout) clearTimeout(gcGlitchClearTimeout);
  gcGlitchClearTimeout = setTimeout(() => {
    stg.classList.remove("is-glitching");
    if (sigTag) sigTag.textContent = "140.85";
  }, 290);
}

function scheduleNextGarageGlitch() {
  if (gcGlitchTimeout) {
    clearTimeout(gcGlitchTimeout);
    gcGlitchTimeout = null;
  }
  if (!garageState.glitchOn || isGarageMotionOff() || activeScreen !== "garage") return;
  const delayMs = 12000 + Math.floor(Math.random() * 8000);
  gcGlitchTimeout = setTimeout(() => {
    if (activeScreen === "garage" && garageState.glitchOn && !isGarageMotionOff()) {
      triggerGarageGlitch(false);
      scheduleNextGarageGlitch();
    }
  }, delayMs);
}

const gcSvgLayer = document.getElementById("gcSvgLayer");
const gcHotspotsLayer = document.getElementById("gcHotspotsLayer");
const gcCallout = document.getElementById("gcCallout");
const gcCalloutText = document.getElementById("gcCalloutText");
const gcCalloutCursor = document.getElementById("gcCalloutCursor");
const gcCallStrip = document.getElementById("gcCallStrip");
const gcBayCost = document.getElementById("gcBayCost");
const gcBayName = document.getElementById("gcBayName");
const gcBayNote = document.getElementById("gcBayNote");
const gcLifeLabel = document.getElementById("gcLifeLabel");
const gcLifeFill = document.getElementById("gcLifeFill");
const gcLifePct = document.getElementById("gcLifePct");
const gcNodeStrip = document.getElementById("gcNodeStrip");
const gcSfxToggle = document.getElementById("gcSfxToggle");
const gcGlitchToggle = document.getElementById("gcGlitchToggle");
const gcTestSplitBtn = document.getElementById("gcTestSplitBtn");
const gcBackBtn = document.getElementById("gcBackBtn");

function renderGarageCalloutAndLeader(node, live, animate) {
  clearGarageTypeTimers();
  if (!gcSvgLayer || !gcCallout || !gcCalloutText || !gcCalloutCursor) return;

  const svgW = 1000;
  const svgH = 562.5;
  const nx = (node.x / 100) * svgW;
  const ny = (node.y / 100) * svgH;
  const flipLeft = node.x > 52;

  // 90-degree orthogonal leader line kept strictly inside stage bounds
  const elbowY = Math.max(82, ny - 135);
  const endX = flipLeft ? Math.max(120, nx - 145) : Math.min(860, nx + 135);
  const pathD = "M " + nx.toFixed(1) + " " + ny.toFixed(1) +
                " L " + nx.toFixed(1) + " " + elbowY.toFixed(1) +
                " L " + endX.toFixed(1) + " " + elbowY.toFixed(1);

  const rectSize = 36;
  gcSvgLayer.innerHTML =
    '<rect class="gc-reticle-box" x="' + (nx - rectSize / 2).toFixed(1) + '" y="' + (ny - rectSize / 2).toFixed(1) + '" width="' + rectSize + '" height="' + rectSize + '" />' +
    '<path class="gc-leader-path" id="gcLeaderPath" d="' + pathD + '" />' +
    '<rect x="' + (endX - 3).toFixed(1) + '" y="' + (elbowY - 3).toFixed(1) + '" width="6" height="6" fill="#00f0ff" />';

  const pathEl = document.getElementById("gcLeaderPath");
  const motionOff = isGarageMotionOff() || !animate;
  if (pathEl && !motionOff) {
    const totalLen = pathEl.getTotalLength ? pathEl.getTotalLength() : 320;
    pathEl.style.strokeDasharray = String(totalLen);
    pathEl.style.strokeDashoffset = String(totalLen);
    void pathEl.getBoundingClientRect();
    pathEl.classList.add("is-drawing");
    pathEl.style.strokeDashoffset = "0";
  }

  // Anchor callout box strictly inside overflow:hidden 16:9 stage
  const topPct = Math.max(10, Math.min(72, (elbowY / svgH) * 100 - 4));
  const endXPct = (endX / svgW) * 100;
  gcCallout.style.display = "block";
  gcCallout.style.top = topPct.toFixed(1) + "%";
  gcCallout.classList.toggle("is-left-flip", flipLeft);

  if (flipLeft) {
    const rightPct = Math.max(4, 100 - endXPct + 1.2);
    const maxW = Math.max(24, Math.min(54, endXPct - 4));
    gcCallout.style.left = "auto";
    gcCallout.style.right = rightPct.toFixed(1) + "%";
    gcCallout.style.maxWidth = maxW.toFixed(1) + "%";
  } else {
    const leftPct = Math.max(4, endXPct + 1.2);
    const maxW = Math.max(24, Math.min(54, 100 - leftPct - 3));
    gcCallout.style.right = "auto";
    gcCallout.style.left = leftPct.toFixed(1) + "%";
    gcCallout.style.maxWidth = maxW.toFixed(1) + "%";
  }

  const costSuffix = live.amount > 0 ? (" $" + live.amount) : " [OK]";
  const fullText = live.title + costSuffix;

  // Pre-size callout box to exact final dimensions (0px jump/expansion)
  const sizerEl = document.getElementById("gcCalloutSizer");
  if (sizerEl) {
    sizerEl.textContent = fullText + "_";
  }

  if (motionOff) {
    gcCalloutText.textContent = fullText;
    gcCalloutCursor.classList.remove("is-hidden");
    return;
  }

  // Sequence: flash '_' twice quickly -> rapid ~19ms/char typing -> 3 Hz (333ms) blinking '_'
  gcCalloutText.textContent = "";
  gcCalloutCursor.classList.remove("is-hidden");

  const flashSteps = [
    { ms: 65, hidden: true },
    { ms: 130, hidden: false },
    { ms: 195, hidden: true },
    { ms: 255, hidden: false }
  ];
  flashSteps.forEach((step) => {
    gcTypeTimers.push(setTimeout(() => {
      gcCalloutCursor.classList.toggle("is-hidden", step.hidden);
    }, step.ms));
  });

  const startTypingAt = 275;
  const charDelay = 19;
  for (let i = 1; i <= fullText.length; i++) {
    gcTypeTimers.push(setTimeout(() => {
      gcCalloutText.textContent = fullText.slice(0, i);
    }, startTypingAt + i * charDelay));
  }

  const doneAt = startTypingAt + fullText.length * charDelay + 40;
  gcTypeTimers.push(setTimeout(() => {
    let cursorOn = true;
    gcCalloutCursor.classList.remove("is-hidden");
    gcBlinkInterval = setInterval(() => {
      if (isGarageMotionOff()) {
        gcCalloutCursor.classList.remove("is-hidden");
        clearInterval(gcBlinkInterval);
        gcBlinkInterval = null;
        return;
      }
      cursorOn = !cursorOn;
      gcCalloutCursor.classList.toggle("is-hidden", !cursorOn);
    }, 333);
  }, doneAt));
}

function renderGarageCodec(animateCallout) {
  if (!gcHotspotsLayer || !gcNodeStrip) return;
  const allGarageNodes = getAllGarageNodes();
  const selectedNode = allGarageNodes.find((n) => n.id === garageState.selectedId) || allGarageNodes[0];
  const selectedLive = getGarageNodeLive(selectedNode);
  const tierMeta = GARAGE_TIER_META[selectedLive.tier] || GARAGE_TIER_META.pending;

  const shortTierLabel = {
    high_alert: "ALERT",
    soon:       "SOON",
    pending:    "PEND",
    installed:  "OK"
  };
  const filterShort = {
    all:        "ALL",
    high_alert: "ALERT",
    soon:       "SOON",
    pending:    "PEND",
    installed:  "OK",
    bodywork:   "BODYWORK",
    wishlist:   "WISHLIST",
    maint_log:  "MAINT LOG"
  };
  const filterDeckShort = {
    all:        "ALL",
    high_alert: "ALERT",
    soon:       "SOON",
    pending:    "PEND",
    installed:  "OK",
    bodywork:   "BODY",
    wishlist:   "WISH",
    maint_log:  "LOG"
  };
  const nodeMatchesGarageFilter = (node, live, filt) => {
    if (filt === "all") return true;
    if (filt === "bodywork") return node.cat === "bodywork";
    if (filt === "wishlist") return node.cat === "wishlist";
    return live.tier === filt;
  };

  // Render hotspots on upper LaVerne wireframe + crisp master list table rows below
  gcHotspotsLayer.innerHTML = "";
  gcNodeStrip.innerHTML = "";

  allGarageNodes.forEach((node) => {
    const live = getGarageNodeLive(node);
    const matchesFilter = nodeMatchesGarageFilter(node, live, garageState.filter);
    const isSel = node.id === selectedNode.id;
    const linkedProc = getLinkedProcForGarageNode(node);
    const isBudgeted = Boolean(linkedProc && live.tier !== "installed");

    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "gc-hotspot" + (isSel ? " is-selected" : "") + (matchesFilter ? "" : " is-dimmed");
    dot.dataset.nodeId = node.id;
    dot.dataset.tier = live.tier;
    dot.style.left = node.x + "%";
    dot.style.top = node.y + "%";
    dot.setAttribute("aria-label", live.title);
    dot.addEventListener("click", () => {
      garageState.selectedId = node.id;
      saveGarageState();
      playGarageLockSfx();
      renderGarageCodec(true);
    });
    gcHotspotsLayer.appendChild(dot);

    const row = document.createElement("div");
    row.className = "gc-part-row" + (isSel ? " is-selected" : "") + (matchesFilter ? "" : " is-dimmed") + (isBudgeted ? " is-budgeted" : "");
    row.setAttribute("role", "listitem");
    row.tabIndex = 0;

    const nameEl = document.createElement("span");
    nameEl.className = "gc-part-name";
    nameEl.textContent = node.shortLabel;

    const costEl = document.createElement("span");
    costEl.className = "gc-part-cost";
    costEl.textContent = live.amount > 0 ? ("$" + live.amount) : "--";

    const tierEl = document.createElement("span");
    tierEl.className = "gc-part-tier";
    tierEl.dataset.tier = live.tier;
    tierEl.textContent = shortTierLabel[live.tier] || "PEND";

    const budgetCell = document.createElement("span");
    budgetCell.className = "gc-budget-cell";
    if (live.tier !== "installed") {
      if (isBudgeted) {
        const linkedPc = linkedProc.assignedPaycheckId && typeof budgetState !== "undefined"
          ? (budgetState.paychecks || []).find((p) => p.id === linkedProc.assignedPaycheckId)
          : null;
        const tag = document.createElement("span");
        tag.className = "gc-budgeted-tag";
        const tagDetail = linkedPc ? linkedPc.name : (linkedProc.amount > 0 ? ("$" + linkedProc.amount) : "BUDGET");
        tag.textContent = "BUDGETED";
        tag.title = "In Budget → Procurement (" + tagDetail + ")";
        const backBtn = document.createElement("button");
        backBtn.type = "button";
        backBtn.className = "gc-moveback-btn";
        backBtn.textContent = "↩";
        backBtn.title = "Move Back from Budget to GARAGE CODEC";
        backBtn.setAttribute("aria-label", "Move Back " + node.shortLabel);
        backBtn.addEventListener("click", (ev) => {
          ev.stopPropagation();
          moveBackGarageNodeFromBudget(node);
        });
        budgetCell.append(tag, backBtn);
      } else {
        const toBtn = document.createElement("button");
        toBtn.type = "button";
        toBtn.className = "gc-to-budget-btn";
        toBtn.textContent = "→ Budget";
        toBtn.title = "Send to Budget → Procurement (Car / LaVerne)";
        toBtn.addEventListener("click", (ev) => {
          ev.stopPropagation();
          sendGarageNodeToBudget(node);
        });
        budgetCell.appendChild(toBtn);
      }
    }

    row.append(nameEl, costEl, tierEl, budgetCell);
    row.addEventListener("click", () => {
      garageState.selectedId = node.id;
      saveGarageState();
      playGarageLockSfx();
      renderGarageCodec(true);
      centerGarageViewport(node.x, true);
    });
    if (garageState.filter !== "maint_log") {
      gcNodeStrip.appendChild(row);
    }
  });

  const gcPartsTableHead = document.getElementById("gcPartsTableHead");
  const gcLogTabBtn = document.getElementById("gcLogTabBtn");
  const isMaintLog = garageState.filter === "maint_log";
  if (gcLogTabBtn) {
    gcLogTabBtn.classList.toggle("is-active", isMaintLog);
  }
  if (gcPartsTableHead) {
    gcPartsTableHead.classList.toggle("is-maint-log", isMaintLog);
    const fullMaintLog = getAllGarageMaintLog();
    if (isMaintLog) {
      gcPartsTableHead.innerHTML = '<span>DATE</span><span>MI</span><span>LAST COMPLETED (' + fullMaintLog.length + ')</span><span>TYPE</span>';
    } else {
      gcPartsTableHead.innerHTML = '<span>PART</span><span>EST</span><span style="text-align:center;">TIER</span><span style="text-align:right;">BUDGET</span>';
    }
  }

  if (isMaintLog) {
    gcNodeStrip.innerHTML = "";
    getAllGarageMaintLog().forEach((entry, idx) => {
      const mrow = document.createElement("button");
      mrow.type = "button";
      mrow.className = "gc-maint-row" + (idx === gcSelectedMaintIdx ? " is-selected" : "");
      mrow.setAttribute("role", "listitem");

      const dEl = document.createElement("span");
      dEl.className = "gc-maint-date";
      dEl.textContent = entry.date;

      const mEl = document.createElement("span");
      mEl.className = "gc-maint-mi";
      mEl.textContent = entry.mi;

      const iEl = document.createElement("span");
      iEl.className = "gc-maint-item";
      iEl.textContent = entry.item;

      const tEl = document.createElement("span");
      tEl.className = "gc-maint-type";
      tEl.dataset.mtype = entry.type;
      tEl.textContent = entry.type;

      mrow.append(dEl, mEl, iEl, tEl);
      mrow.addEventListener("click", () => {
        gcSelectedMaintIdx = idx;
        playGarageLockSfx();
        renderGarageCodec(true);
      });
      gcNodeStrip.appendChild(mrow);
    });
  }

  // Selected bar CALL-style cutout strip & cost
  if (gcCallStrip) {
    gcCallStrip.dataset.tier = selectedLive.tier;
    gcCallStrip.textContent = tierMeta.label;
  }
  if (gcBayCost) {
    gcBayCost.textContent = selectedLive.amount > 0 ? ("$" + selectedLive.amount) : "ACTIVE";
  }
  const gcFilterBadge = document.getElementById("gcFilterBadge");
  if (gcFilterBadge) {
    gcFilterBadge.textContent = "FLT:" + (filterShort[garageState.filter] || "ALL");
  }
  if (gcLifeLabel && gcLifeFill && gcLifePct) {
    gcLifeLabel.textContent = selectedLive.tier === "installed" ? "SYS" : "LIFE";
    gcLifeFill.style.width = tierMeta.lifePct + "%";
    gcLifeFill.style.setProperty("--gc-life-color", tierMeta.color);
    gcLifePct.textContent = tierMeta.lifePct + "%";
  }

  // Physical deck indicator lamp + diegetic etched micro-labels
  const gcDeckLamp = document.getElementById("gcDeckLamp");
  if (gcDeckLamp) {
    gcDeckLamp.style.background = tierMeta.color;
  }
  const gcLblFilter = document.getElementById("gcLblFilter");
  if (gcLblFilter) {
    gcLblFilter.textContent = "FLT:" + (filterDeckShort[garageState.filter] || "ALL");
  }
  const gcLblGlitch = document.getElementById("gcLblGlitch");
  if (gcLblGlitch) {
    gcLblGlitch.textContent = garageState.glitchOn ? "GLITCH:ON" : "GLITCH:OFF";
    gcLblGlitch.classList.toggle("is-off", !garageState.glitchOn);
  }
  const gcLblSfx = document.getElementById("gcLblSfx");
  if (gcLblSfx) {
    gcLblSfx.textContent = garageState.sfxOn ? "SFX:ON" : "SFX:OFF";
    gcLblSfx.classList.toggle("is-off", !garageState.sfxOn);
  }
  if (gcSfxToggle) gcSfxToggle.setAttribute("aria-pressed", String(garageState.sfxOn));
  if (gcGlitchToggle) gcGlitchToggle.setAttribute("aria-pressed", String(garageState.glitchOn));

  const fullMaintLogForSel = getAllGarageMaintLog();
  if (isMaintLog && fullMaintLogForSel[gcSelectedMaintIdx]) {
    const mEntry = fullMaintLogForSel[gcSelectedMaintIdx];
    if (gcCallStrip) {
      gcCallStrip.dataset.tier = "installed";
      gcCallStrip.textContent = "COMPLETED";
    }
    if (gcBayCost) {
      gcBayCost.textContent = mEntry.mi !== "—" ? mEntry.mi : mEntry.date;
    }
    if (gcLifeLabel && gcLifeFill && gcLifePct) {
      gcLifeLabel.textContent = "LOG";
      gcLifeFill.style.width = "100%";
      gcLifeFill.style.setProperty("--gc-life-color", "#00e0a4");
      gcLifePct.textContent = fullMaintLogForSel.length + "/" + fullMaintLogForSel.length;
    }
    const logLive = {
      tier: "installed",
      amount: 0,
      title: (mEntry.date + " " + (mEntry.mi !== "—" ? mEntry.mi + " " : "") + mEntry.item).toUpperCase()
    };
    renderGarageCalloutAndLeader(selectedNode, logLive, animateCallout);
  } else {
    renderGarageCalloutAndLeader(selectedNode, selectedLive, animateCallout);
  }
}

function centerGarageViewport(targetXPct, smooth) {
  const vp = document.getElementById("gcWireframeViewport");
  if (!vp) return;
  const maxScroll = Math.max(0, vp.scrollWidth - vp.clientWidth);
  if (maxScroll <= 0) return;
  let dest = maxScroll / 2;
  if (typeof targetXPct === "number") {
    const px = (targetXPct / 100) * vp.scrollWidth;
    dest = Math.max(0, Math.min(maxScroll, px - vp.clientWidth / 2));
  }
  if (smooth && !isGarageMotionOff() && typeof vp.scrollTo === "function") {
    vp.scrollTo({ left: dest, behavior: "smooth" });
  } else {
    vp.scrollLeft = dest;
  }
}

function openGarageCodecScreen() {
  renderGarageCodec(true);
  requestAnimationFrame(() => centerGarageViewport(null, false));
  scheduleNextGarageGlitch();
}

if (gcBackBtn) {
  gcBackBtn.addEventListener("click", () => {
    stopGarageCodecTimers();
    showScreen("hub", true);
  });
}

if (gcCallStrip) {
  gcCallStrip.addEventListener("click", () => {
    const _allNodes = getAllGarageNodes();
    const selectedNode = _allNodes.find((n) => n.id === garageState.selectedId) || _allNodes[0];
    const live = getGarageNodeLive(selectedNode);
    const idx = GARAGE_TIER_ORDER.indexOf(live.tier);
    const nextTier = GARAGE_TIER_ORDER[(idx + 1) % GARAGE_TIER_ORDER.length];
    applyGarageTierToProcurement(selectedNode, nextTier);
    playGarageCycleSfx();
    renderGarageCodec(false);
  });
}

document.querySelectorAll("[data-gc-filter]").forEach((btn) => {
  btn.addEventListener("click", () => {
    garageState.filter = btn.dataset.gcFilter || "all";
    saveGarageState();
    // If current node doesn't match filter, snap to first matching node
    if (garageState.filter !== "all") {
      const cur = GARAGE_NODES.find((n) => n.id === garageState.selectedId);
      if (!cur || getGarageNodeLive(cur).tier !== garageState.filter) {
        const match = GARAGE_NODES.find((n) => getGarageNodeLive(n).tier === garageState.filter);
        if (match) garageState.selectedId = match.id;
      }
    }
    playGarageCycleSfx();
    renderGarageCodec(true);
  });
});

const gcKnobFilter = document.getElementById("gcKnobFilter");
const gcFilterCycle = ["all", "high_alert", "soon", "pending", "installed", "bodywork", "wishlist", "maint_log"];
if (gcKnobFilter) {
  gcKnobFilter.addEventListener("click", () => {
    const idx = gcFilterCycle.indexOf(garageState.filter);
    garageState.filter = gcFilterCycle[(idx + 1) % gcFilterCycle.length];
    saveGarageState();
    const matchesCur = (node) => {
      if (!node) return false;
      if (garageState.filter === "all") return true;
      if (garageState.filter === "bodywork") return node.cat === "bodywork";
      if (garageState.filter === "wishlist") return node.cat === "wishlist";
      return getGarageNodeLive(node).tier === garageState.filter;
    };
    if (garageState.filter !== "all") {
      const cur = GARAGE_NODES.find((n) => n.id === garageState.selectedId);
      if (!matchesCur(cur)) {
        const match = GARAGE_NODES.find((n) => matchesCur(n));
        if (match) garageState.selectedId = match.id;
      }
    }
    playGarageCycleSfx();
    renderGarageCodec(true);
    const sel = GARAGE_NODES.find((n) => n.id === garageState.selectedId);
    if (sel) centerGarageViewport(sel.x, true);
  });
}

const gcLogTabBtn = document.getElementById("gcLogTabBtn");
if (gcLogTabBtn) {
  gcLogTabBtn.addEventListener("click", () => {
    garageState.filter = (garageState.filter === "maint_log") ? "all" : "maint_log";
    saveGarageState();
    playGarageCycleSfx();
    renderGarageCodec(true);
  });
}

const gcKnobTier = document.getElementById("gcKnobTier");
if (gcKnobTier) {
  gcKnobTier.addEventListener("click", () => {
    const _allNodes = getAllGarageNodes();
    const selectedNode = _allNodes.find((n) => n.id === garageState.selectedId) || _allNodes[0];
    const live = getGarageNodeLive(selectedNode);
    const idx = GARAGE_TIER_ORDER.indexOf(live.tier);
    const nextTier = GARAGE_TIER_ORDER[(idx + 1) % GARAGE_TIER_ORDER.length];
    applyGarageTierToProcurement(selectedNode, nextTier);
    playGarageCycleSfx();
    renderGarageCodec(false);
  });
}

if (gcSfxToggle) {
  gcSfxToggle.addEventListener("click", () => {
    garageState.sfxOn = !garageState.sfxOn;
    saveGarageState();
    if (garageState.sfxOn) playGarageCycleSfx();
    renderGarageCodec(false);
  });
}

if (gcGlitchToggle) {
  gcGlitchToggle.addEventListener("click", () => {
    garageState.glitchOn = !garageState.glitchOn;
    saveGarageState();
    playGarageCycleSfx();
    renderGarageCodec(false);
    if (garageState.glitchOn) scheduleNextGarageGlitch();
    else if (gcGlitchTimeout) { clearTimeout(gcGlitchTimeout); gcGlitchTimeout = null; }
  });
}

if (gcTestSplitBtn) {
  gcTestSplitBtn.addEventListener("click", () => {
    triggerGarageGlitch(true);
  });
}

// One-time seed: Teeth whitening strips (Next Week: Dec 27 – Jan 3) in Evening Rhythm
try {
  if (!window.localStorage.getItem("day_rhythm_seeded_whitening_nw_v1") && state && state.items && Array.isArray(state.items.evening)) {
    const hasWhitening = state.items.evening.some((it) => it && (it.id === "e9_whitening_nw" || /teeth whitening strips/i.test(String(it.text || ""))));
    if (!hasWhitening) {
      const newItem = { id: "e9_whitening_nw", emoji: "😁", text: "Teeth whitening strips (Next Week: Dec 27 – Jan 3)", checked: false, custom: false, cat: "bedtime" };
      const e7Idx = state.items.evening.findIndex((it) => it && it.id === "e7");
      if (e7Idx >= 0) state.items.evening.splice(e7Idx + 1, 0, newItem);
      else state.items.evening.push(newItem);
      if (typeof saveState === "function") saveState();
      if (typeof renderChecklist === "function") renderChecklist(false);
      if (typeof updateTabBadges === "function") updateTabBadges();
      if (typeof renderProgress === "function") renderProgress("static");
    }
    window.localStorage.setItem("day_rhythm_seeded_whitening_nw_v1", "1");
  }
} catch (e) {}

// ----- 16-BIT SNES PIXEL-ART WHITE DOVE AMBIENT FLIGHT (PARENT HUB) -----
(function initHubDoveEngine() {
  const hubScreen = document.getElementById("screen-hub");
  const doveLayer = document.getElementById("hubDoveLayer");
  if (!hubScreen || !doveLayer) return;

  let spawnTimer = null;
  let activeRaf = null;
  let activeNodes = [];

  function isDoveAllowed() {
    if (document.hidden) return false;
    if (typeof activeScreen !== "undefined" && activeScreen !== "hub") return false;
    if (!hubScreen.classList.contains("active")) return false;
    if (typeof state !== "undefined" && state && state.motionPaused) return false;
    if (document.body.classList.contains("motion-paused") || document.body.classList.contains("reduce-motion")) return false;
    return true;
  }

  function clearActiveFlight() {
    if (activeRaf) {
      cancelAnimationFrame(activeRaf);
      activeRaf = null;
    }
    for (let i = 0; i < activeNodes.length; i++) {
      if (activeNodes[i] && activeNodes[i].parentNode) {
        activeNodes[i].parentNode.removeChild(activeNodes[i]);
      }
    }
    activeNodes = [];
    doveLayer.innerHTML = "";
  }

  function scheduleNextDove(delayMs) {
    if (spawnTimer) {
      clearTimeout(spawnTimer);
      spawnTimer = null;
    }
    const wait = typeof delayMs === "number" ? delayMs : (12000 + Math.random() * 16000);
    spawnTimer = setTimeout(() => {
      spawnTimer = null;
      if (!isDoveAllowed()) {
        scheduleNextDove(4500);
        return;
      }
      launchDoveFlight();
    }, wait);
  }

  function spawnDoveMote(x, y) {
    if (!isDoveAllowed()) return;
    const mote = document.createElement("span");
    mote.className = "hub-dove-mote";
    const driftX = (Math.random() - 0.5) * 14;
    const driftY = 6 + Math.random() * 10;
    const life = 580 + Math.random() * 240;
    const born = performance.now();
    mote.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)";
    mote.style.opacity = "0.9";
    doveLayer.appendChild(mote);
    activeNodes.push(mote);

    function tickMote(now) {
      if (!mote.parentNode || !isDoveAllowed()) {
        if (mote.parentNode) mote.parentNode.removeChild(mote);
        return;
      }
      const p = Math.min(1, (now - born) / life);
      const cx = x + driftX * p;
      const cy = y + driftY * p;
      mote.style.transform = "translate3d(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px,0) scale(" + (1 - p * 0.45).toFixed(2) + ")";
      mote.style.opacity = String((1 - p) * 0.85);
      if (p < 1) {
        requestAnimationFrame(tickMote);
      } else if (mote.parentNode) {
        mote.parentNode.removeChild(mote);
      }
    }
    requestAnimationFrame(tickMote);
  }

  function launchDoveFlight() {
    clearActiveFlight();
    if (!isDoveAllowed()) {
      scheduleNextDove();
      return;
    }
    const rect = doveLayer.getBoundingClientRect();
    const w = rect.width || 360;
    const h = rect.height || 490;

    // Spawn right around the sunlit gap between Matt and Jesus
    const startX = w * (0.45 + Math.random() * 0.08) - 36;
    const startY = h * (0.50 + Math.random() * 0.08) - 26;
    const dir = Math.random() < 0.68 ? 1 : -1;
    const endX = dir > 0 ? (w + 96) : -96;
    const endY = -74 - Math.random() * 26;
    const duration = 6400 + Math.random() * 1600;
    const frameMs = 115;

    const dove = document.createElement("div");
    dove.className = "hub-dove-sprite is-tappable-dove";
    dove.setAttribute("role", "button");
    dove.setAttribute("tabindex", "0");
    dove.setAttribute("aria-label", "Play Matt SNES Runner mini-game");
    dove.title = "Tap dove for SNES Runner!";
    const triggerRunner = (ev) => {
      if (ev) { ev.stopPropagation(); ev.preventDefault(); }
      if (typeof openSnesRunnerScreen === "function") openSnesRunnerScreen();
    };
    dove.addEventListener("click", triggerRunner);
    dove.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") triggerRunner(ev);
    });
    doveLayer.appendChild(dove);
    activeNodes.push(dove);

    const startTime = performance.now();
    let lastMoteTime = startTime;

    function step(now) {
      if (!isDoveAllowed()) {
        clearActiveFlight();
        scheduleNextDove(5000);
        return;
      }
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Smooth gentle upward-diagonal arc with natural wing-stroke bob
      const easeX = t * (0.86 + 0.14 * t);
      const easeY = Math.pow(t, 0.92);
      const bob = Math.sin(elapsed / 195) * 4.2;
      const x = startX + (endX - startX) * easeX;
      const y = startY + (endY - startY) * easeY + bob;

      // 4-frame SNES wing cycle (72px per frame)
      const frameIdx = Math.floor(elapsed / frameMs) % 4;
      dove.style.backgroundPosition = (-frameIdx * 72) + "px 0px";

      // Gentle fade-in from the sunlit gap and clean fade-out past frame edge
      let alpha = 1;
      if (t < 0.11) alpha = t / 0.11;
      else if (t > 0.86) alpha = Math.max(0, (1 - t) / 0.14);
      const scale = 0.84 + 0.18 * Math.min(1, t * 2.2);
      const tilt = dir > 0 ? -9 : 9;
      dove.style.opacity = alpha.toFixed(3);
      dove.style.transform =
        "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0) " +
        "scaleX(" + (dir * scale).toFixed(3) + ") scaleY(" + scale.toFixed(3) + ") " +
        "rotate(" + tilt + "deg)";

      // Faint trailing golden pixel motes
      if (now - lastMoteTime > 165 && t > 0.06 && t < 0.88) {
        lastMoteTime = now;
        const tailX = x + (dir > 0 ? 14 : 56);
        const tailY = y + 30 + (Math.random() - 0.5) * 8;
        spawnDoveMote(tailX, tailY);
      }

      if (t < 1) {
        activeRaf = requestAnimationFrame(step);
      } else {
        clearActiveFlight();
        scheduleNextDove();
      }
    }

    activeRaf = requestAnimationFrame(step);
  }

  // React cleanly to Motion On/Off or leaving Parent Hub
  const mo = new MutationObserver(() => {
    if (!isDoveAllowed()) {
      clearActiveFlight();
    } else if (!activeRaf && !spawnTimer) {
      scheduleNextDove(5500 + Math.random() * 2500);
    }
  });
  mo.observe(document.body, { attributes: true, attributeFilter: ["class"] });
  mo.observe(hubScreen, { attributes: true, attributeFilter: ["class"] });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) clearActiveFlight();
  });

  // Initial gentle appearance 5.5–7.5s after Hub load, then every 12–28s
  scheduleNextDove(5500 + Math.random() * 2000);
})();

// ----- EDITABLE IMPORTANT DATES (localStorage: day_rhythm_important_dates_v1) -----
(function initEditableImportantDates() {
  const IMP_KEY = "day_rhythm_important_dates_v1";
  const wrapEl = document.getElementById("impDatesDrawerWrap");
  const triggerEl = document.getElementById("impDatesTrigger");
  const cardEl = document.getElementById("importantDatesCard");
  const countPillEl = document.getElementById("impDatesCountPill");
  const listEl = document.getElementById("importantDatesList");
  const addBtn = document.getElementById("impDateAddBtn");
  if (!listEl || !addBtn) return;

  let impOpen = false;
  let impTouchStartY = null;
  let impSuppressClick = false;
  function setImpOpen(next) {
    impOpen = Boolean(next);
    if (cardEl) {
      cardEl.classList.toggle("is-open", impOpen);
      cardEl.setAttribute("aria-hidden", String(!impOpen));
    }
    if (triggerEl) {
      triggerEl.setAttribute("aria-expanded", String(impOpen));
    }
  }
  if (triggerEl && cardEl && wrapEl) {
    triggerEl.addEventListener("click", (ev) => {
      ev.stopPropagation();
      if (impSuppressClick) { impSuppressClick = false; return; }
      setImpOpen(!impOpen);
    });
    triggerEl.addEventListener("touchstart", (ev) => {
      if (ev.touches && ev.touches.length === 1) impTouchStartY = ev.touches[0].clientY;
    }, { passive: true });
    triggerEl.addEventListener("touchend", (ev) => {
      if (impTouchStartY === null || !ev.changedTouches || !ev.changedTouches.length) return;
      const dy = ev.changedTouches[0].clientY - impTouchStartY;
      impTouchStartY = null;
      if (dy > 20 && !impOpen) { impSuppressClick = true; setImpOpen(true); }
      else if (dy < -20 && impOpen) { impSuppressClick = true; setImpOpen(false); }
    }, { passive: true });

    let panelTouchY = null;
    cardEl.addEventListener("touchstart", (ev) => {
      if (ev.touches && ev.touches.length === 1) panelTouchY = ev.touches[0].clientY;
    }, { passive: true });
    cardEl.addEventListener("touchend", (ev) => {
      if (panelTouchY === null || !ev.changedTouches || !ev.changedTouches.length) return;
      const dy = ev.changedTouches[0].clientY - panelTouchY;
      panelTouchY = null;
      if (dy < -28 && cardEl.scrollTop <= 2 && impOpen) setImpOpen(false);
    }, { passive: true });

    cardEl.addEventListener("click", (ev) => ev.stopPropagation());
    document.addEventListener("click", (ev) => {
      if (impOpen && !wrapEl.contains(ev.target)) setImpOpen(false);
    });
    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape" && impOpen) setImpOpen(false);
    });
  }

  const DEFAULT_IMP_DATES = [
    { id: "imp_1", emoji: "⚖️", label: "Lawsuit (wait for court stuff by mail)", date: "Jan 12" },
    { id: "imp_2", emoji: "🛡️", label: "Assault Victim (ADA Luis Echeveria; wait by phone/mail/email)", date: "Jan 15" },
    { id: "imp_3", emoji: "🚦", label: "Traffic Court", date: "Mar 15" }
  ];

  function loadImpDates() {
    try {
      const raw = window.localStorage.getItem(IMP_KEY);
      if (!raw) return DEFAULT_IMP_DATES.map((d) => ({ ...d }));
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return DEFAULT_IMP_DATES.map((d) => ({ ...d }));
      return parsed.map((d) => ({
        id: String(d.id || "imp_" + Date.now() + "_" + Math.floor(Math.random() * 1000)),
        emoji: String(d.emoji || "").trim() || "📌",
        label: String(d.label || "").trim(),
        date: String(d.date || "").trim()
      })).filter((d) => d.label.length > 0);
    } catch (e) {
      return DEFAULT_IMP_DATES.map((d) => ({ ...d }));
    }
  }

  let impDates = loadImpDates();
  let editingImpId = null;
  let addingImp = false;

  function saveImpDates() {
    try { window.localStorage.setItem(IMP_KEY, JSON.stringify(impDates)); } catch (e) {}
  }

  function buildEditForm(initial, onSave, onCancel, onDelete) {
    const row = document.createElement("div");
    row.className = "imp-edit-row";

    const emIn = document.createElement("input");
    emIn.type = "text";
    emIn.className = "imp-edit-emoji";
    emIn.maxLength = 4;
    emIn.placeholder = "Auto";
    emIn.title = "Optional emoji (auto-assigned if left blank)";
    emIn.value = initial.emoji || "";

    const lblIn = document.createElement("input");
    lblIn.type = "text";
    lblIn.className = "imp-edit-label";
    lblIn.maxLength = 140;
    lblIn.placeholder = "Important date description...";
    lblIn.value = initial.label || "";

    const dateIn = document.createElement("input");
    dateIn.type = "text";
    dateIn.className = "imp-edit-date";
    dateIn.maxLength = 24;
    dateIn.placeholder = "Jan 25";
    dateIn.value = initial.date || "";

    const saveB = document.createElement("button");
    saveB.type = "button";
    saveB.className = "inline-save-btn";
    saveB.textContent = "Save";
    saveB.addEventListener("click", () => {
      const lbl = lblIn.value.trim();
      if (!lbl) return;
      const autoEm = (typeof autoContextEmoji === "function") ? autoContextEmoji(lbl, "📌") : "📌";
      const em = emIn.value.trim() || autoEm;
      const dt = dateIn.value.trim() || "TBD";
      onSave({ emoji: em, label: lbl, date: dt });
    });

    const cancelB = document.createElement("button");
    cancelB.type = "button";
    cancelB.className = "inline-cancel-btn";
    cancelB.textContent = "Cancel";
    cancelB.addEventListener("click", onCancel);

    row.append(emIn, lblIn, dateIn, saveB, cancelB);
    if (typeof onDelete === "function") {
      const delB = document.createElement("button");
      delB.type = "button";
      delB.className = "icon-mini-btn danger";
      delB.textContent = "×";
      delB.title = "Delete important date";
      delB.addEventListener("click", onDelete);
      row.appendChild(delB);
    }

    setTimeout(() => { try { lblIn.focus(); } catch (e) {} }, 10);
    return row;
  }

  function renderImpDates() {
    if (countPillEl) countPillEl.textContent = String(impDates.length);
    listEl.innerHTML = "";
    impDates.forEach((item) => {
      if (editingImpId === item.id) {
        listEl.appendChild(buildEditForm(
          item,
          (vals) => {
            item.emoji = vals.emoji;
            item.label = vals.label;
            item.date = vals.date;
            editingImpId = null;
            saveImpDates();
            renderImpDates();
          },
          () => { editingImpId = null; renderImpDates(); },
          () => {
            impDates = impDates.filter((x) => x.id !== item.id);
            editingImpId = null;
            saveImpDates();
            renderImpDates();
          }
        ));
        return;
      }
      const row = document.createElement("div");
      row.className = "important-date-row is-editable";
      row.title = "Tap to edit or delete";
      row.innerHTML =
        '<span class="imp-date-left"><span>' + item.emoji + '</span><span></span></span>' +
        '<span class="imp-date-line" aria-hidden="true"></span>' +
        '<span class="imp-date-right"></span>' +
        '<span class="imp-mini-edit-cue" aria-hidden="true">✎</span>';
      row.querySelector(".imp-date-left span:last-child").textContent = item.label;
      row.querySelector(".imp-date-right").textContent = item.date;
      const gcalBtn = document.createElement("button");
      gcalBtn.type = "button";
      gcalBtn.className = "imp-gcal-btn";
      gcalBtn.textContent = "📅";
      gcalBtn.title = "Add to Google Calendar";
      gcalBtn.setAttribute("aria-label", "Add " + item.label + " to Google Calendar");
      gcalBtn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const iso = parseFlexibleDateToISO(item.date);
        openGoogleCalendarTemplate((item.emoji ? item.emoji + " " : "") + item.label, iso, "Important Date from Day Rhythm Hub (" + item.date + ")");
      });
      row.appendChild(gcalBtn);
      row.addEventListener("click", () => {
        addingImp = false;
        editingImpId = item.id;
        renderImpDates();
      });
      listEl.appendChild(row);
    });

    if (addingImp) {
      listEl.appendChild(buildEditForm(
        { emoji: "", label: "", date: "" },
        (vals) => {
          impDates.push({
            id: "imp_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
            emoji: vals.emoji,
            label: vals.label,
            date: vals.date
          });
          addingImp = false;
          saveImpDates();
          renderImpDates();
        },
        () => { addingImp = false; renderImpDates(); }
      ));
    }
  }

  addBtn.addEventListener("click", () => {
    editingImpId = null;
    addingImp = !addingImp;
    renderImpDates();
  });

  renderImpDates();
})();
