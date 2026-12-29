/* Day Rhythm Hub v4.6.1 — LaVerne (1997 Cadillac DeVille) 9-Wing Reconciled Build Hub */
"use strict";

const LAVERNE_STORAGE_KEY = "day_rhythm_laverne_v1";

const LAVERNE_CATEGORIES = [
  {
    key: "bodywork",
    emoji: "🎨",
    label: "Bodywork & Wrap",
    banner: "assets/laverne/bodywork-wrap.webp",
    subtitle: "TeckWrap Passionate Purple (RB04-HD), Practice Vinyl & U-POL Primer",
    hobbySub: "bodywork",
    hobbyProjId: "hp_lav_wrap_primer",
    cards: [
      {
        id: "lav_card_wrap_plan",
        title: "Passionate Purple Wrap & Budget Set-Asides",
        status: "READY TO ROLL",
        statusTone: "ready",
        hobbySub: "bodywork",
        hobbyProjId: "hp_lav_wrap_primer",
        budgetRef: "j1_wrap",
        summary: "TeckWrap Gloss Metallic Passionate Purple (RB04-HD, 5ft × 59ft + 16ft = 75 ft bundle). Synced with Budget wrap savings, Practice Vinyl, Trunk Rack & Custom Plate.",
        items: [
          { id: "lv_bw_prac", text: "Practice Vinyl (Dec 18 Budget — TBD)", note: "Synced w/ Budget • Buy lane", checked: false, budgetId: "d18_7" },
          { id: "lv_bw_w1", text: "Wrap — First Half ($450, Jan 1) & Second Half ($450, Jan 15)", note: "TeckWrap RB04-HD 75 ft bundle • Budget savings set-aside", checked: false, budgetId: "j1_wrap" },
          { id: "lv_bw_rack", text: "Trunk Rack Down Payment ($50, Jan 1) & Custom License Plate ($130)", note: "Synced w/ Budget & Side Quests", checked: false, budgetId: "j1_rack" }
        ]
      },
      {
        id: "lav_card_primer_done",
        title: "U-POL Primer — Completed Panels",
        status: "PRIMER DONE",
        statusTone: "done",
        hobbySub: "bodywork",
        hobbyProjId: "hp_lav_wrap_primer",
        summary: "Panels already primed and ready for Passionate Purple wrap.",
        items: [
          { id: "lv_bw_pd1", text: "Both side mirrors & driver's door Bondo window strip", note: "U-POL primer complete", checked: true },
          { id: "lv_bw_pd2", text: "Front passenger door, front passenger fender & front bumper", note: "U-POL primer complete", checked: true },
          { id: "lv_bw_pd3", text: "Rear driver's door & rear driver's quarter panel", note: "U-POL primer complete", checked: true }
        ]
      },
      {
        id: "lav_card_primer_rem",
        title: "U-POL Primer Remaining & Exterior Trim",
        status: "IN PROGRESS",
        statusTone: "progress",
        hobbySub: "bodywork",
        hobbyProjId: "hp_lav_wrap_primer",
        summary: "Remaining primer coats plus Garage Codec exterior bodywork & trim items.",
        items: [
          { id: "lv_bw_pr1", text: "Roof (2 coats) & hood center crown (1 final coat)", note: "Remaining U-POL primer", checked: false },
          { id: "lv_bw_pr2", text: "Driver's front fender & door (1 coat each), trunk lid & rear bumper (1 coat each)", note: "Remaining U-POL primer", checked: false },
          { id: "lv_bw_pr3", text: "Rear passenger quarter (1 coat) & rear passenger door (1 light finishing coat)", note: "Remaining U-POL primer", checked: false },
          { id: "lv_bw_tr1", text: "Sand mirrors & side trim moldings / emblems; tap down E&G grille edge", note: "Garage Codec (sand_mirrors, grille)", checked: false },
          { id: "lv_bw_tr2", text: "Bumper clips, side skirts, door/hail dents, lower edge bedliner & AVS chrome edging", note: "Garage Codec (bumper_clips, dents_trim, bedliner_edge, avs_chrome)", checked: false }
        ]
      }
    ]
  },
  {
    key: "engine",
    emoji: "🔧",
    label: "Engine & Mechanical",
    banner: "assets/laverne/engine-mechanical.webp",
    subtitle: "4.6L Northstar V8 — Valve Cover Job, Oil, Transmission & Tune-Up",
    hobbySub: "mechanical",
    hobbyProjId: "hp_lav_mech_valvecover",
    cards: [
      {
        id: "lav_card_valve_cover",
        title: "Valve Cover Job",
        status: "READY TO ROLL",
        statusTone: "ready",
        hobbySub: "mechanical",
        hobbyProjId: "hp_lav_mech_valvecover",
        budgetRef: "j15_eng",
        summary: "Paired with Jan 15 Engine & Cooling Parts ($150) budget entry and Side Quests.",
        items: [
          { id: "lv_en_vc1", text: "Valve cover gasket replacement", note: "Jan 15 Engine & Cooling Parts ($150)", checked: false, budgetId: "j15_eng" },
          { id: "lv_en_vc2", text: "Torque strut mounts", note: "Replace while top-end is open", checked: false }
        ]
      },
      {
        id: "lav_card_fluids",
        title: "Oil, Transmission & Tune-Up",
        status: "PLANNED",
        statusTone: "planned",
        hobbySub: "mechanical",
        hobbyProjId: "hp_lav_mech_fluids",
        budgetRef: "j15_oil",
        summary: "Routine Northstar service synced with Budget (Jan 15 Oil Change $80) & Garage Codec.",
        items: [
          { id: "lv_en_fl1", text: "Oil Change ($80, Jan 15 Budget)", note: "Garage Codec (oil_change) • Buy lane", checked: false, budgetId: "j15_oil" },
          { id: "lv_en_fl2", text: "Transmission Fluid Change", note: "Drain & refill (Garage Codec: trans_fluid)", checked: false },
          { id: "lv_en_fl3", text: "Spark Plug Wires ($50) & Grease Gun / Red Grease", note: "Side Quests mechanical • Buy lane", checked: false },
          { id: "lv_en_fl4", text: "Sunday routine: Check car fluids & inspect under hood", note: "Daily Rhythm Sunday Extra (s_sun6)", checked: false }
        ]
      }
    ]
  },
  {
    key: "sensors",
    emoji: "🩺",
    label: "Engine Sensors & Diagnostics",
    banner: "assets/laverne/engine-sensors.webp",
    subtitle: "OBD-II / Pi Diagnostics, Multimeter Checks, Sensors & Harness",
    hobbySub: "mechanical",
    hobbyProjId: "hp_lav_mech_fluids",
    cards: [
      {
        id: "lav_card_sensors",
        title: "Engine Sensors, Pressure & PCV Checks",
        status: "READY TO ROLL",
        statusTone: "ready",
        hobbySub: "mechanical",
        hobbyProjId: "hp_lav_mech_valvecover",
        summary: "Electrical sensors and engine health diagnostics reconciled from Garage Codec & Side Quests.",
        items: [
          { id: "lv_sn_1", text: "Oil Pressure Sensor replacement & connector check", note: "Side Quests mechanical • Buy lane", checked: false },
          { id: "lv_sn_2", text: "Check Crankcase Pressure & PCV valve", note: "Garage Codec (crankcase_psi — Soon)", checked: false },
          { id: "lv_sn_3", text: "Intake & valve-cover harness / sensor connector inspection", note: "Check brittle looms & grounds during Valve Cover Job", checked: false }
        ]
      },
      {
        id: "lav_card_obd",
        title: "OBD-II / Pi OBD & Multimeter Diagnostics",
        status: "IN PROGRESS",
        statusTone: "progress",
        hobbySub: "mechanical",
        hobbyProjId: "hp_lav_mech_hvac",
        summary: "Live telemetry, fault-code sweeps, and FSM multimeter verification.",
        items: [
          { id: "lv_sn_obd1", text: "Pi OBD / Mirror Cam diagnostics integration", note: "Garage Codec (mirror_pi)", checked: false },
          { id: "lv_sn_obd2", text: "Multimeter resting-state & ground checks before wiring taps", note: "Verify logic levels per 1997 GM FSM", checked: false }
        ]
      }
    ]
  },
  {
    key: "electrical",
    emoji: "⚡",
    label: "Electrical & Switches",
    banner: "assets/laverne/electrical-switches.webp",
    subtitle: "5-Gang Nilight Dash Panel, Flash-to-Pass IPC C2 Pin B8 & Washer",
    hobbySub: "mechanical",
    hobbyProjId: "hp_lav_mech_hvac",
    cards: [
      {
        id: "lav_card_nilight",
        title: "5-Gang Nilight 3-Pin Switch Panel",
        status: "IN PROGRESS",
        statusTone: "progress",
        hobbySub: "mechanical",
        hobbyProjId: "hp_lav_mech_hvac",
        summary: "Recessed pocket mount under Twilight Sentinel switch (prepped for future 5-pin swappable-icon switches).",
        items: [
          { id: "lv_el_ni1", text: "Fit recessed pocket under Twilight Sentinel switch in dash foam/vinyl", note: "Clean flush dash integration", checked: false },
          { id: "lv_el_ni2", text: "Switch auto-courtesy ground wire only", note: "Keeps manual overhead dome lights working while disabling door-open lights during car work", checked: false },
          { id: "lv_el_ni3", text: "Leave Pin 3 LED ground unplugged", note: "Prevents unwanted switch glow", checked: false }
        ]
      },
      {
        id: "lav_card_ftp",
        title: "Flash-to-Pass Switch & Auxiliary Circuits",
        status: "READY TO ROLL",
        statusTone: "ready",
        hobbySub: "mechanical",
        hobbyProjId: "hp_lav_mech_hvac",
        summary: "1997 GM FSM verified: low-current computer logic input to IPC Connector C2, Pin B8 → Class 2 serial data → PZM → Relay R4 ('C').",
        items: [
          { id: "lv_el_fp1", text: "Verify IPC Connector C2, Pin B8 resting state behind digital cluster", note: "Multimeter check before connecting power", checked: false },
          { id: "lv_el_fp2", text: "Wire relay-free day-and-night momentary tap using 18–20 AWG wire", note: "Triggers PZM to ground High/Low Beam Relay R4 ('C')", checked: false },
          { id: "lv_el_ws1", text: "Windshield Washer System (pump, lines & nozzles)", note: "Garage Codec (washer_sys — Pending)", checked: false }
        ]
      }
    ]
  },
  {
    key: "suspension",
    emoji: "🛞",
    label: "Suspension & Stance",
    banner: "assets/laverne/suspension-stance.webp",
    subtitle: "Struts, Coils, Tie Rods, Brakes & Greed Deuce Clearance",
    hobbySub: "mechanical",
    hobbyProjId: "hp_lav_mech_struts",
    cards: [
      {
        id: "lav_card_front_susp",
        title: "Front Struts, Coils & Steering",
        status: "PLANNED",
        statusTone: "planned",
        hobbySub: "mechanical",
        hobbyProjId: "hp_lav_mech_struts",
        budgetRef: "proc_p3",
        summary: "Front strut tower refresh, steering linkage, and wheel bearings synced with Procurement & Garage Codec.",
        items: [
          { id: "lv_su_fr1", text: "Front Struts / Mounts ($400) & Front Coil Springs ($100)", note: "Procurement (proc_p3) & Garage Codec (struts, springs)", checked: false, procId: "proc_p3" },
          { id: "lv_su_fr2", text: "Outer Tie Rod Ends (TTXES3452, $100) & Inner Tie Rod Ends (Delphi TA5298, $100)", note: "Side Quests mechanical • Buy lane", checked: false },
          { id: "lv_su_fr3", text: "Wheel Bearings (TTX TXF513121, $80/pair) & Tool Rental ($50)", note: "Tie rod end tool & pulley puller", checked: false }
        ]
      },
      {
        id: "lav_card_rear_brakes",
        title: "Rear Suspension, Brakes & Stance",
        status: "PLANNED",
        statusTone: "planned",
        hobbySub: "mechanical",
        hobbyProjId: "hp_lav_mech_rear_brakes",
        summary: "Rear shocks/airbags, brake lines, steering pump & final 4-wheel alignment with rear fender skirts.",
        items: [
          { id: "lv_su_rr1", text: "Rear Shocks & Springs ($250) / Airbags stance check", note: "Side Quests & Garage Codec (exhaust_air)", checked: false },
          { id: "lv_su_rr2", text: "Brake Lines ($30) & Power Steering Pump ($60)", note: "Safety & steering assist • Buy lane", checked: false },
          { id: "lv_su_rr3", text: "Greed Deuce clearance & 4-wheel alignment check", note: "Post-suspension install", checked: false }
        ]
      }
    ]
  },
  {
    key: "cooling",
    emoji: "🌡️",
    label: "Cooling System",
    banner: "assets/laverne/cooling-system.webp",
    subtitle: "Radiator, Coolant Flush, Hoses, Fan Shroud & Thermostat",
    hobbySub: "mechanical",
    hobbyProjId: "hp_lav_mech_valvecover",
    cards: [
      {
        id: "lav_card_cooling",
        title: "Northstar Cooling Overhaul & Checks",
        status: "READY TO ROLL",
        statusTone: "ready",
        hobbySub: "mechanical",
        hobbyProjId: "hp_lav_mech_valvecover",
        budgetRef: "j15_eng",
        summary: "Critical Northstar cooling reliability — paired directly with Jan 15 Engine & Cooling Parts ($150).",
        items: [
          { id: "lv_co_1", text: "Replace upper radiator hose", note: "Jan 15 Engine & Cooling Parts ($150)", checked: false, budgetId: "j15_eng" },
          { id: "lv_co_2", text: "Replace coolant tensioner & water pump belt", note: "Eliminate slip / belt wear", checked: false },
          { id: "lv_co_3", text: "Radiator & surge tank coolant flush + bleed air pockets", note: "Verify clean flow & cap pressure", checked: false },
          { id: "lv_co_4", text: "Inspect dual cooling fan shroud, relays & thermostat temp", note: "Confirm steady operating temp in Texas heat", checked: false }
        ]
      }
    ]
  },
  {
    key: "interior",
    emoji: "🛋️",
    label: "Interior & Audio",
    banner: "assets/laverne/interior-audio.webp",
    subtitle: "Tan Leather Cabin, Woodgrain, Headliner, HVAC & Door Pods",
    hobbySub: "bodywork",
    hobbyProjId: "hp_lav_interior",
    cards: [
      {
        id: "lav_card_cabin",
        title: "Tan Leather, Woodgrain, HVAC & Audio",
        status: "IN PROGRESS",
        statusTone: "progress",
        hobbySub: "bodywork",
        hobbyProjId: "hp_lav_interior",
        budgetRef: "proc_p1",
        summary: "Cabin comfort, blend door actuator, speakers/door pods, seat covers/Witamats & diamond-tuck headliner.",
        items: [
          { id: "lv_in_cb1", text: "Door Actuator / Blend Door Actuator ($50)", note: "Procurement (proc_p1) & Garage Codec (actuator)", checked: false, procId: "proc_p1" },
          { id: "lv_in_cb2", text: "Speakers / Door Pods & Seat Covers / Witamats", note: "Garage Codec (audio_pods, interior_mats)", checked: false },
          { id: "lv_in_cb3", text: "Diamond-Tuck Headliner & Woodgrain Trim (Wood Veneer Contact Cement)", note: "Garage Codec (headliner) & Side Quests", checked: false },
          { id: "lv_in_cb4", text: "Deep vacuum tan carpet & condition tan leather seats", note: "Wet/dry vac + crevice pass", checked: false }
        ]
      },
      {
        id: "lav_card_upholstery",
        title: "Custom Upholstery & Vacuum Bagging (~$100)",
        status: "PLANNED",
        statusTone: "planned",
        hobbySub: "bodywork",
        hobbyProjId: "hp_lav_bagging",
        summary: "Caramel/Chocolate/Ivory vinyl, scrim foam, Cowles chrome stripping & vacuum bagging kit.",
        items: [
          { id: "lv_in_up1", text: "Caramel Diamond-Tuck, Chocolate & Ivory Natural-Grain Vinyl ($25/yd each) + 1/4\" Scrim Foam ($20)", note: "Walmart / Amazon • Buy lane", checked: false },
          { id: "lv_in_up2", text: "Cowles Chrome Stripping (1/4\" & 1/8\", $20), Rubbing Alcohol & 80-Grit Sandpaper", note: "Side Quests interior prep", checked: false },
          { id: "lv_in_up3", text: "Vacuum Bagging Kit (~$100: Twist-Lock Port, Film, 1/4\" NPT Fitting, Tacky Tape, Release Film, Breather)", note: "FGDepot / Side Quests", checked: false }
        ]
      }
    ]
  },
  {
    key: "lighting",
    emoji: "💡",
    label: "Lighting & Under-Dash",
    banner: "assets/laverne/lighting-exhaust.webp",
    subtitle: "Under-Dash Purple LEDs, Headlights, Fog Lamps & Exhaust",
    hobbySub: "bodywork",
    hobbyProjId: "hp_lav_wrap_primer",
    cards: [
      {
        id: "lav_card_lighting",
        title: "Under-Dash Glow, Headlights & Fog Lamps",
        status: "IN PROGRESS",
        statusTone: "progress",
        hobbySub: "bodywork",
        hobbyProjId: "hp_lav_wrap_primer",
        summary: "Under-dash purple footwell/puddle lighting, headlight/fog refresh & Flash-to-Pass verification.",
        items: [
          { id: "lv_li_1", text: "Under-dash purple footwell LED strip & courtesy rocker glow wiring", note: "Multimeter-verified switched ground & clean hidden loom", checked: false },
          { id: "lv_li_2", text: "Headlight housings & lower fog lamps refresh", note: "Garage Codec (lights_fogs)", checked: false },
          { id: "lv_li_3", text: "Test Flash-to-Pass high-beam response (day & night)", note: "Tied to IPC C2 Pin B8 / Relay R4", checked: false }
        ]
      },
      {
        id: "lav_card_exhaust",
        title: "Exhaust / Cat Delete & Underside Check",
        status: "PLANNED",
        statusTone: "planned",
        hobbySub: "mechanical",
        hobbyProjId: "hp_lav_mech_fluids",
        summary: "Northstar V8 exhaust tone, hangers, and clean rear bumper exit (Garage Codec: exhaust_air).",
        items: [
          { id: "lv_li_ex1", text: "Exhaust / Cat Delete planning & hanger / heat-shield check", note: "Garage Codec (exhaust_air)", checked: false },
          { id: "lv_li_ex2", text: "Check tips & rear bumper clearance", note: "Clean symmetrical exit", checked: false }
        ]
      }
    ]
  },
  {
    key: "detailing",
    emoji: "✨",
    label: "Detailing & Wheels",
    banner: "assets/laverne/detailing-wheels.webp",
    subtitle: "Greed Deuce Two-Blade Chrome, Vogue Tyres & Wet/Dry Vac",
    hobbySub: "mechanical",
    hobbyProjId: "hp_lav_mech_struts",
    cards: [
      {
        id: "lav_card_wheels",
        title: "Greed Deuce Wheels & Vogue Tyres",
        status: "READY TO ROLL",
        statusTone: "ready",
        hobbySub: "mechanical",
        hobbyProjId: "hp_lav_mech_struts",
        summary: "Chunky two-blade deep-dish mirror-chrome Greed Deuce wheels with matching chrome center caps & white/gold Vogue tyres.",
        items: [
          { id: "lv_dt_wh1", text: "Install Hub-Centric Rings", note: "Garage Codec (hub_rings — Soon)", checked: false },
          { id: "lv_dt_wh2", text: "Polish two-blade Greed Deuce faces & chrome center caps", note: "Mirror-chrome shine, no exposed lugs", checked: false },
          { id: "lv_dt_wh3", text: "Scrub & dress Vogue whitewalls + thin yellow/gold stripe", note: "Crisp white/gold sidewall contrast", checked: false }
        ]
      },
      {
        id: "lav_card_vac",
        title: "Wet/Dry Vac & Detailing Kit",
        status: "RESEARCH",
        statusTone: "research",
        hobbySub: "bodywork",
        hobbyProjId: "hp_lav_interior",
        budgetRef: "proc_s1",
        summary: "Compact corded wet/dry vac synced with Procurement (proc_s1, $75): leaning Hyper Tough 3-Gal 3.5 Peak HP AT18203P-3B over Armor All 2.5-Gal VOM205P 0901.",
        items: [
          { id: "lv_dt_vc1", text: "Vacuum Cleaner ($75 Soon) — Hyper Tough 3-Gal 3.5 Peak HP (AT18203P-3B)", note: "Standard 1-1/4\" attachments + crevice tool • Procurement (proc_s1)", checked: false, procId: "proc_s1" },
          { id: "lv_dt_vc2", text: "Chrome polish, microfiber towels & spray detailer restock", note: "Keep grille, Flying Lady & wheels spotless", checked: false }
        ]
      }
    ]
  }
];

const LAVERNE_ITEM_STATUSES = ["Planned", "Ordered", "Ready", "In Progress", "Done"];

function loadLaVerneState() {
  try {
    const raw = window.localStorage.getItem(LAVERNE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        return {
          activeTab: typeof parsed.activeTab === "string" ? parsed.activeTab : "bodywork",
          checks: (parsed.checks && typeof parsed.checks === "object") ? parsed.checks : {},
          overrides: (parsed.overrides && typeof parsed.overrides === "object") ? parsed.overrides : {},
          deletedIds: Array.isArray(parsed.deletedIds) ? parsed.deletedIds : [],
          customItems: Array.isArray(parsed.customItems) ? parsed.customItems : []
        };
      }
    }
  } catch (e) {}
  return { activeTab: "bodywork", checks: {}, overrides: {}, deletedIds: [], customItems: [] };
}

const laverneState = loadLaVerneState();
let lavEditingItemId = null;
let lavAddingCatKey = null;

function saveLaVerneState() {
  try {
    window.localStorage.setItem(LAVERNE_STORAGE_KEY, JSON.stringify(laverneState));
  } catch (e) {}
}

function isLaVerneItemChecked(item) {
  if (!item) return false;
  if (Object.prototype.hasOwnProperty.call(laverneState.checks, item.id)) {
    return Boolean(laverneState.checks[item.id]);
  }
  const ov = laverneState.overrides && laverneState.overrides[item.id];
  if (ov && ov.status === "Done") return true;
  return Boolean(item.checked);
}

function getEffectiveLaVerneItem(rawItem, defaultCatKey, cardStatus) {
  const ov = (laverneState.overrides && laverneState.overrides[rawItem.id]) || {};
  const checked = isLaVerneItemChecked(rawItem);
  const status = ov.status || rawItem.status || (checked ? "Done" : (cardStatus || "Planned"));
  return {
    id: rawItem.id,
    text: (ov.text !== undefined && ov.text !== "") ? ov.text : rawItem.text,
    note: ov.note !== undefined ? ov.note : (rawItem.note || ""),
    status,
    cost: ov.cost !== undefined ? ov.cost : (rawItem.cost !== undefined ? rawItem.cost : ""),
    catKey: ov.catKey || rawItem.catKey || defaultCatKey,
    checked,
    isCustom: Boolean(rawItem.isCustom)
  };
}

function getMovedInDefaultItemsForCat(targetCatKey) {
  const deletedSet = new Set(laverneState.deletedIds || []);
  const moved = [];
  LAVERNE_CATEGORIES.forEach((cat) => {
    if (cat.key === targetCatKey) return;
    (cat.cards || []).forEach((card) => {
      (card.items || []).forEach((it) => {
        if (deletedSet.has(it.id)) return;
        const ov = laverneState.overrides && laverneState.overrides[it.id];
        if (ov && ov.catKey === targetCatKey) {
          moved.push(getEffectiveLaVerneItem(it, cat.key, card.status));
        }
      });
    });
  });
  return moved;
}

function getStatusToneClass(status) {
  const s = String(status || "").toLowerCase();
  if (s === "done" || s === "ready") return "is-done";
  if (s === "in progress") return "is-progress";
  if (s === "ordered") return "is-ordered";
  return "is-planned";
}

function jumpFromLaVerneToSideQuest(hobbySub, hobbyProjId) {
  if (typeof hobbiesState !== "undefined" && hobbiesState) {
    hobbiesState.activeCat = "laverne";
    if (hobbySub === "mechanical" || hobbySub === "bodywork") {
      hobbiesState.activeLaverneSub = hobbySub;
    }
    if (typeof saveHobbiesState === "function") saveHobbiesState();
  }
  showScreen("hobbies", true);
  if (hobbyProjId) {
    setTimeout(() => {
      const card = document.querySelector('[data-hobby-proj-id="' + hobbyProjId + '"]');
      if (card) card.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 180);
  }
}

function jumpFromLaVerneToBudget() {
  showScreen("budget", true);
  if (typeof switchBudgetMode === "function") {
    switchBudgetMode("procurement");
  }
}

function buildLaVerneEditableItemLi(effItem, onRefresh) {
  const li = document.createElement("li");
  li.className = "lav-check-item" + (effItem.checked ? " is-checked" : "") + (lavEditingItemId === effItem.id ? " is-editing" : "");

  if (lavEditingItemId === effItem.id) {
    const form = document.createElement("div");
    form.className = "lav-inline-edit-form";

    const titleIn = document.createElement("input");
    titleIn.type = "text";
    titleIn.className = "lav-edit-in";
    titleIn.value = effItem.text;
    titleIn.placeholder = "Item title";

    const noteIn = document.createElement("input");
    noteIn.type = "text";
    noteIn.className = "lav-edit-in";
    noteIn.value = effItem.note || "";
    noteIn.placeholder = "Notes / specs (optional)";

    const row2 = document.createElement("div");
    row2.className = "lav-edit-row-2";

    const statusSel = document.createElement("select");
    statusSel.className = "lav-edit-sel";
    LAVERNE_ITEM_STATUSES.forEach((st) => {
      const opt = document.createElement("option");
      opt.value = st;
      opt.textContent = st;
      if (st === effItem.status) opt.selected = true;
      statusSel.appendChild(opt);
    });

    const costIn = document.createElement("input");
    costIn.type = "number";
    costIn.step = "0.01";
    costIn.min = "0";
    costIn.className = "lav-edit-in lav-edit-cost";
    costIn.value = effItem.cost !== "" && effItem.cost != null ? effItem.cost : "";
    costIn.placeholder = "$ Cost";

    row2.append(statusSel, costIn);

    const catSel = document.createElement("select");
    catSel.className = "lav-edit-sel";
    LAVERNE_CATEGORIES.forEach((c) => {
      const opt = document.createElement("option");
      opt.value = c.key;
      opt.textContent = c.emoji + " " + c.label;
      if (c.key === effItem.catKey) opt.selected = true;
      catSel.appendChild(opt);
    });

    const btnRow = document.createElement("div");
    btnRow.className = "lav-edit-actions";

    const cancelBtn = document.createElement("button");
    cancelBtn.type = "button";
    cancelBtn.className = "lav-btn-ghost";
    cancelBtn.textContent = "Cancel";
    cancelBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      lavEditingItemId = null;
      onRefresh();
    });

    const saveBtn = document.createElement("button");
    saveBtn.type = "button";
    saveBtn.className = "lav-btn-save";
    saveBtn.textContent = "Save";
    saveBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const nextText = titleIn.value.trim() || effItem.text;
      const nextNote = noteIn.value.trim();
      const nextStatus = statusSel.value || "Planned";
      const nextCost = costIn.value.trim() === "" ? "" : Math.max(0, Number(costIn.value) || 0);
      const nextCat = catSel.value || effItem.catKey;
      const nextChecked = nextStatus === "Done" ? true : (effItem.status === "Done" && nextStatus !== "Done" ? false : effItem.checked);

      if (effItem.isCustom) {
        const ci = (laverneState.customItems || []).find((x) => x && x.id === effItem.id);
        if (ci) {
          ci.text = nextText;
          ci.note = nextNote;
          ci.status = nextStatus;
          ci.cost = nextCost;
          ci.catKey = nextCat;
          ci.checked = nextChecked;
        }
      } else {
        laverneState.overrides[effItem.id] = {
          text: nextText,
          note: nextNote,
          status: nextStatus,
          cost: nextCost,
          catKey: nextCat
        };
      }
      laverneState.checks[effItem.id] = nextChecked;
      lavEditingItemId = null;
      saveLaVerneState();
      onRefresh();
    });

    btnRow.append(cancelBtn, saveBtn);
    form.append(titleIn, noteIn, row2, catSel, btnRow);
    li.appendChild(form);
    return li;
  }

  const box = document.createElement("button");
  box.type = "button";
  box.className = "lav-check-box";
  box.title = effItem.checked ? "Mark undone" : "Mark done";
  box.innerHTML = '<svg class="check-svg" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>';
  box.addEventListener("click", (e) => {
    e.stopPropagation();
    const nextVal = !effItem.checked;
    laverneState.checks[effItem.id] = nextVal;
    if (effItem.isCustom) {
      const ci = (laverneState.customItems || []).find((x) => x && x.id === effItem.id);
      if (ci) {
        ci.checked = nextVal;
        ci.status = nextVal ? "Done" : (ci.status === "Done" ? "Planned" : ci.status);
      }
    } else if (laverneState.overrides[effItem.id]) {
      if (nextVal) laverneState.overrides[effItem.id].status = "Done";
      else if (laverneState.overrides[effItem.id].status === "Done") laverneState.overrides[effItem.id].status = "Planned";
    }
    saveLaVerneState();
    onRefresh();
  });

  const txtWrap = document.createElement("div");
  txtWrap.className = "lav-check-main";
  const topLine = document.createElement("div");
  topLine.className = "lav-check-top-line";
  const txt = document.createElement("span");
  txt.className = "lav-check-text";
  txt.textContent = effItem.text;
  topLine.appendChild(txt);

  const metaLine = document.createElement("div");
  metaLine.className = "lav-item-meta-line";
  if (effItem.status) {
    const stPill = document.createElement("span");
    stPill.className = "lav-item-status-pill " + getStatusToneClass(effItem.status);
    stPill.textContent = effItem.status;
    metaLine.appendChild(stPill);
  }
  if (effItem.cost !== "" && effItem.cost != null && Number(effItem.cost) > 0) {
    const cPill = document.createElement("span");
    cPill.className = "lav-item-cost-pill";
    cPill.textContent = "$" + Number(effItem.cost).toFixed(2);
    metaLine.appendChild(cPill);
  }
  txtWrap.append(topLine, metaLine);

  if (effItem.note) {
    const note = document.createElement("span");
    note.className = "lav-check-note";
    note.textContent = effItem.note;
    txtWrap.appendChild(note);
  }
  txtWrap.style.cursor = "pointer";
  txtWrap.title = "Tap to edit item";
  txtWrap.addEventListener("click", (e) => {
    e.stopPropagation();
    lavEditingItemId = effItem.id;
    onRefresh();
  });

  const actWrap = document.createElement("div");
  actWrap.className = "lav-item-actions";

  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.className = "lav-item-act-btn";
  editBtn.textContent = "✎";
  editBtn.title = "Edit item";
  editBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    lavEditingItemId = effItem.id;
    onRefresh();
  });

  const delBtn = document.createElement("button");
  delBtn.type = "button";
  delBtn.className = "lav-item-act-btn is-del";
  delBtn.textContent = "×";
  delBtn.title = "Delete item";
  delBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (effItem.isCustom) {
      laverneState.customItems = (laverneState.customItems || []).filter((x) => x && x.id !== effItem.id);
    } else {
      if (!laverneState.deletedIds.includes(effItem.id)) laverneState.deletedIds.push(effItem.id);
    }
    delete laverneState.checks[effItem.id];
    delete laverneState.overrides[effItem.id];
    saveLaVerneState();
    onRefresh();
  });

  actWrap.append(editBtn, delBtn);
  li.append(box, txtWrap, actWrap);
  return li;
}

function renderLaVerneWingInto(hostEl) {
  if (!hostEl) return;
  hostEl.innerHTML = "";
  const activeCat = LAVERNE_CATEGORIES.find((c) => c.key === laverneState.activeTab) || LAVERNE_CATEGORIES[0];
  const deletedSet = new Set(laverneState.deletedIds || []);
  const refresh = () => renderLaVerneWingInto(hostEl);

  const shell = document.createElement("div");
  shell.className = "lav-embedded-shell";

  // Top header bar with Garage Codec quick button
  const headBar = document.createElement("div");
  headBar.className = "lav-embed-top";
  headBar.innerHTML =
    '<div class="lav-embed-title-wrap">' +
      '<div class="lav-embed-title">🚗 LaVerne — 1997 Cadillac DeVille</div>' +
      '<div class="lav-embed-sub">9 Build Wings • Tap any item to edit, move, or check off</div>' +
    '</div>';
  const codecBtn = document.createElement("button");
  codecBtn.type = "button";
  codecBtn.className = "lav-codec-side-btn";
  codecBtn.innerHTML = '<span aria-hidden="true">📟</span><span>Garage Codec</span>';
  codecBtn.title = "Open Garage Codec CRT Diagnostics";
  codecBtn.addEventListener("click", () => {
    if (typeof showScreen === "function") showScreen("garage", true);
  });
  headBar.appendChild(codecBtn);
  shell.appendChild(headBar);

  // 1. 9-tab horizontal rail
  const railEl = document.createElement("div");
  railEl.className = "lav-tab-rail";
  railEl.setAttribute("role", "tablist");
  railEl.setAttribute("aria-label", "LaVerne 9 build categories");
  LAVERNE_CATEGORIES.forEach((cat) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "lav-tab-btn" + (cat.key === activeCat.key ? " is-active" : "");
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", String(cat.key === activeCat.key));
    btn.innerHTML = '<span class="lav-tab-emoji">' + cat.emoji + '</span><span class="lav-tab-lbl">' + cat.label + '</span>';
    btn.addEventListener("click", () => {
      laverneState.activeTab = cat.key;
      lavEditingItemId = null;
      lavAddingCatKey = null;
      saveLaVerneState();
      refresh();
      const nextActive = hostEl.querySelector(".lav-tab-btn.is-active");
      if (nextActive) nextActive.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    });
    railEl.appendChild(btn);
  });
  shell.appendChild(railEl);

  // Gather active items across cards + moved-in + custom items for progress count
  const movedIn = getMovedInDefaultItemsForCat(activeCat.key);
  const customForCat = (laverneState.customItems || [])
    .filter((ci) => ci && ci.catKey === activeCat.key)
    .map((ci) => getEffectiveLaVerneItem(ci, activeCat.key, ci.status || "Planned"));

  let doneCount = 0;
  let totalCount = 0;
  const resolvedCards = activeCat.cards.map((card) => {
    const items = (card.items || [])
      .filter((it) => {
        if (deletedSet.has(it.id)) return false;
        const ov = laverneState.overrides && laverneState.overrides[it.id];
        if (ov && ov.catKey && ov.catKey !== activeCat.key) return false;
        return true;
      })
      .map((it) => getEffectiveLaVerneItem(it, activeCat.key, card.status));
    items.forEach((it) => {
      totalCount++;
      if (it.checked) doneCount++;
    });
    return { card, items };
  });
  movedIn.concat(customForCat).forEach((it) => {
    totalCount++;
    if (it.checked) doneCount++;
  });

  // 2. 16:9 Custom Hero Banner
  const heroEl = document.createElement("div");
  heroEl.className = "lav-hero-banner";
  const img = document.createElement("img");
  img.className = "lav-hero-img";
  img.src = activeCat.banner;
  img.alt = "LaVerne — " + activeCat.label;
  img.loading = "eager";
  const scrim = document.createElement("div");
  scrim.className = "lav-hero-scrim";
  scrim.setAttribute("aria-hidden", "true");
  const overlay = document.createElement("div");
  overlay.className = "lav-hero-overlay";
  overlay.innerHTML =
    '<div class="lav-hero-top-row">' +
      '<span class="lav-hero-badge">' + activeCat.emoji + ' ' + activeCat.label + '</span>' +
      '<span class="lav-hero-prog">' + doneCount + ' / ' + totalCount + ' Done</span>' +
    '</div>' +
    '<p class="lav-hero-sub">' + activeCat.subtitle + '</p>';
  heroEl.append(img, scrim, overlay);
  shell.appendChild(heroEl);

  // + Add Item bar directly inside each of the 9 category tabs
  const addBar = document.createElement("div");
  addBar.className = "lav-add-bar";
  if (lavAddingCatKey === activeCat.key) {
    const addForm = document.createElement("form");
    addForm.className = "lav-inline-edit-form";
    const tIn = document.createElement("input");
    tIn.type = "text"; tIn.className = "lav-edit-in"; tIn.placeholder = "New item in " + activeCat.label + "..."; tIn.required = true;
    const nIn = document.createElement("input");
    nIn.type = "text"; nIn.className = "lav-edit-in"; nIn.placeholder = "Notes / specs (optional)";
    const r2 = document.createElement("div");
    r2.className = "lav-edit-row-2";
    const stSel = document.createElement("select");
    stSel.className = "lav-edit-sel";
    LAVERNE_ITEM_STATUSES.forEach((st) => {
      const opt = document.createElement("option");
      opt.value = st; opt.textContent = st;
      stSel.appendChild(opt);
    });
    const cIn = document.createElement("input");
    cIn.type = "number"; cIn.step = "0.01"; cIn.min = "0"; cIn.className = "lav-edit-in lav-edit-cost"; cIn.placeholder = "$ Cost";
    r2.append(stSel, cIn);

    const acts = document.createElement("div");
    acts.className = "lav-edit-actions";
    const cancelBtn = document.createElement("button");
    cancelBtn.type = "button"; cancelBtn.className = "lav-btn-ghost"; cancelBtn.textContent = "Cancel";
    cancelBtn.addEventListener("click", () => { lavAddingCatKey = null; refresh(); });
    const saveBtn = document.createElement("button");
    saveBtn.type = "submit"; saveBtn.className = "lav-btn-save"; saveBtn.textContent = "+ Add Item";
    acts.append(cancelBtn, saveBtn);
    addForm.append(tIn, nIn, r2, acts);
    addForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const txt = tIn.value.trim();
      if (!txt) return;
      const st = stSel.value || "Planned";
      const newId = "lav_custom_" + Date.now();
      laverneState.customItems.push({
        id: newId,
        catKey: activeCat.key,
        text: txt,
        note: nIn.value.trim(),
        status: st,
        cost: cIn.value.trim() === "" ? "" : Math.max(0, Number(cIn.value) || 0),
        checked: st === "Done",
        isCustom: true
      });
      if (st === "Done") laverneState.checks[newId] = true;
      lavAddingCatKey = null;
      saveLaVerneState();
      refresh();
    });
    addBar.appendChild(addForm);
  } else {
    const openAddBtn = document.createElement("button");
    openAddBtn.type = "button";
    openAddBtn.className = "lav-add-trigger-btn";
    openAddBtn.textContent = "+ Add Item to " + activeCat.label;
    openAddBtn.addEventListener("click", () => {
      lavAddingCatKey = activeCat.key;
      lavEditingItemId = null;
      refresh();
    });
    addBar.appendChild(openAddBtn);
  }
  shell.appendChild(addBar);

  // 3. Category Project Cards
  const contentEl = document.createElement("div");
  contentEl.className = "lav-content";

  // Custom / Moved-In items card (if any)
  const extraItems = customForCat.concat(movedIn);
  if (extraItems.length) {
    const extraCard = document.createElement("article");
    extraCard.className = "lav-project-card";
    const eh = document.createElement("div");
    eh.className = "lav-card-head";
    eh.innerHTML = '<div class="lav-card-title-wrap"><h3 class="lav-card-title">Custom &amp; Moved Items</h3><span class="lav-status-pill is-progress">' + extraItems.length + ' Items</span></div>';
    const elist = document.createElement("ul");
    elist.className = "lav-checklist";
    extraItems.forEach((it) => elist.appendChild(buildLaVerneEditableItemLi(it, refresh)));
    extraCard.append(eh, elist);
    contentEl.appendChild(extraCard);
  }

  resolvedCards.forEach(({ card, items }) => {
    const cardEl = document.createElement("article");
    cardEl.className = "lav-project-card";

    const headEl = document.createElement("div");
    headEl.className = "lav-card-head";
    const titleWrap = document.createElement("div");
    titleWrap.className = "lav-card-title-wrap";
    const h3 = document.createElement("h3");
    h3.className = "lav-card-title";
    h3.textContent = card.title;
    const pill = document.createElement("span");
    pill.className = "lav-status-pill is-" + (card.statusTone || "planned");
    pill.textContent = card.status;
    titleWrap.append(h3, pill);

    const summaryEl = document.createElement("p");
    summaryEl.className = "lav-card-summary";
    summaryEl.textContent = card.summary;
    headEl.append(titleWrap, summaryEl);

    const listEl = document.createElement("ul");
    listEl.className = "lav-checklist";
    items.forEach((effItem) => {
      listEl.appendChild(buildLaVerneEditableItemLi(effItem, refresh));
    });

    const jumpRow = document.createElement("div");
    jumpRow.className = "lav-jump-row";
    const bgBtn = document.createElement("button");
    bgBtn.type = "button";
    bgBtn.className = "lav-jump-pill is-budget";
    bgBtn.textContent = "⚖️ Budget / Buy →";
    bgBtn.addEventListener("click", () => jumpFromLaVerneToBudget());
    const gcBtn = document.createElement("button");
    gcBtn.type = "button";
    gcBtn.className = "lav-jump-pill is-codec";
    gcBtn.textContent = "📟 Garage Codec";
    gcBtn.addEventListener("click", () => showScreen("garage", true));
    jumpRow.append(bgBtn, gcBtn);

    cardEl.append(headEl, listEl, jumpRow);
    contentEl.appendChild(cardEl);
  });

  shell.appendChild(contentEl);
  hostEl.appendChild(shell);
}
window.renderLaVerneWingInto = renderLaVerneWingInto;

function renderLaVerneScreen() {
  const host = document.getElementById("lavContent");
  if (host) renderLaVerneWingInto(host);
}

(function bindLaVerneNavButtons() {
  const openCodecBtn = document.getElementById("lavOpenCodecBtn");
  if (openCodecBtn) {
    openCodecBtn.addEventListener("click", () => {
      showScreen("garage", true);
    });
  }
  const gcToLavBtn = document.getElementById("gcToLaverneBtn");
  if (gcToLavBtn) {
    gcToLavBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      if (typeof stopGarageCodecTimers === "function") stopGarageCodecTimers();
      if (typeof hobbiesState !== "undefined" && hobbiesState) {
        hobbiesState.activeCat = "laverne";
        if (typeof saveHobbiesState === "function") saveHobbiesState();
      }
      showScreen("hobbies", true);
    });
  }
})();
