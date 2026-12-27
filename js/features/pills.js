/* Day Rhythm Hub v4.6.0 — Collapsible Medications & Pill Tracker */
"use strict";

// === COLLAPSIBLE MEDICATIONS STATE (COLLAPSIBLE_MEDS_V1) ===
var MED_COLLAPSE_STORAGE_KEY = "day_rhythm_med_collapse_v2";
var _medCollapseCache = null;

function getMedCollapseMap() {
  if (_medCollapseCache && typeof _medCollapseCache === "object") return _medCollapseCache;
  var defaults = {
    morning: false,
    night: false,
    morning_me: true,
    morning_annie: true,
    night_me: true,
    night_annie: true
  };
  try {
    var raw = window.localStorage.getItem(MED_COLLAPSE_STORAGE_KEY);
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        _medCollapseCache = Object.assign({}, defaults, parsed);
        return _medCollapseCache;
      }
    }
  } catch (e) {}
  _medCollapseCache = defaults;
  return _medCollapseCache;
}

function saveMedCollapseMap(mapObj) {
  _medCollapseCache = mapObj;
  try {
    window.localStorage.setItem(MED_COLLAPSE_STORAGE_KEY, JSON.stringify(mapObj));
  } catch (e) {}
}

function isMedSectionCollapsed(key) {
  var m = getMedCollapseMap();
  return Boolean(m[key]);
}

function toggleMedSectionCollapsed(key) {
  var m = getMedCollapseMap();
  m[key] = !Boolean(m[key]);
  saveMedCollapseMap(m);
  return m[key];
}

// === PILL TRACKER & NESTED MEDS (PILL_TRACKER_V1) ===
var PILL_TRACKER_STORAGE_KEY = "day_rhythm_pill_tracker_v1";

var DEFAULT_PILL_TRACKER_ITEMS = [
  // Annie (7 unique)
  { key: "annie_denamarin", owner: "annie", name: "Denamarin", note: "Liver", slots: ["Morning"], dosesPerDay: 1, pillsLeft: "", lastRefillDate: "", defaultOut: false },
  { key: "annie_dasuquin", owner: "annie", name: "Dasuquin", note: "Joints", slots: ["Morning"], dosesPerDay: 1, pillsLeft: "", lastRefillDate: "", defaultOut: false },
  { key: "annie_vetmedin", owner: "annie", name: "Vetmedin", note: "Heart", slots: ["Night"], dosesPerDay: 1, pillsLeft: "", lastRefillDate: "", defaultOut: false },
  { key: "annie_ursodiol", owner: "annie", name: "Ursodiol", note: "Gallbladder", slots: ["Night"], dosesPerDay: 1, pillsLeft: "", lastRefillDate: "", defaultOut: false },
  { key: "annie_lignans", owner: "annie", name: "Lignans & Melatonin", note: "", slots: ["Morning", "Night"], dosesPerDay: 2, pillsLeft: "", lastRefillDate: "", defaultOut: false },
  { key: "annie_gabapentin", owner: "annie", name: "Gabapentin", note: "Nerves", slots: ["Morning", "Night"], dosesPerDay: 2, pillsLeft: "", lastRefillDate: "", defaultOut: false },
  { key: "annie_cbd", owner: "annie", name: "CBD Oil", note: "", slots: ["Morning", "Night"], dosesPerDay: 2, pillsLeft: "", lastRefillDate: "", defaultOut: false },
  // Me (7 unique)
  { key: "me_olmesartan", owner: "me", name: "Olmesartan", note: "", slots: ["Morning"], dosesPerDay: 1, pillsLeft: 0, lastRefillDate: "", defaultOut: true },
  { key: "me_metoprolol", owner: "me", name: "Metoprolol", note: "", slots: ["Night"], dosesPerDay: 1, pillsLeft: 0, lastRefillDate: "", defaultOut: true },
  { key: "me_buspar", owner: "me", name: "Buspar", note: "", slots: ["Morning", "Night"], dosesPerDay: 2, pillsLeft: "", lastRefillDate: "", defaultOut: false },
  { key: "me_finasteride", owner: "me", name: "Finasteride", note: "", slots: ["Morning"], dosesPerDay: 1, pillsLeft: "", lastRefillDate: "", defaultOut: false },
  { key: "me_sertraline", owner: "me", name: "Sertraline", note: "", slots: ["Night"], dosesPerDay: 1, pillsLeft: "", lastRefillDate: "", defaultOut: false },
  { key: "me_omeprazole", owner: "me", name: "Omeprazole", note: "", slots: ["Night"], dosesPerDay: 1, pillsLeft: "", lastRefillDate: "", defaultOut: false },
  { key: "me_hair_tonic", owner: "me", name: "Hair Tonic", note: "", slots: ["Morning", "Night"], dosesPerDay: 2, pillsLeft: "", lastRefillDate: "", defaultOut: false }
];

function loadPillTrackerState() {
  let saved = {};
  try {
    const raw = window.localStorage.getItem(PILL_TRACKER_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") saved = parsed;
    }
  } catch (err) {}
  return DEFAULT_PILL_TRACKER_ITEMS.map((def) => {
    const s = saved[def.key] || {};
    const pillsLeft = (s.pillsLeft !== undefined) ? s.pillsLeft : def.pillsLeft;
    const dosesPerDay = (Number(s.dosesPerDay) > 0) ? Number(s.dosesPerDay) : def.dosesPerDay;
    const lastRefillDate = (typeof s.lastRefillDate === "string") ? s.lastRefillDate : def.lastRefillDate;
    return { ...def, pillsLeft, dosesPerDay, lastRefillDate };
  });
}

var pillTrackerItems = loadPillTrackerState();

function savePillTrackerState() {
  try {
    const map = {};
    pillTrackerItems.forEach((it) => {
      map[it.key] = {
        pillsLeft: it.pillsLeft,
        dosesPerDay: it.dosesPerDay,
        lastRefillDate: it.lastRefillDate || ""
      };
    });
    window.localStorage.setItem(PILL_TRACKER_STORAGE_KEY, JSON.stringify(map));
  } catch (err) {}
  syncPillTrackerBadge();
}

function computePillDaysRemaining(it) {
  if (it.pillsLeft === "" || it.pillsLeft === null || it.pillsLeft === undefined) return null;
  const count = Number(it.pillsLeft);
  if (!Number.isFinite(count)) return null;
  if (count <= 0) return 0;
  const dpd = Math.max(0.25, Number(it.dosesPerDay) || 1);
  return Math.floor(count / dpd);
}

function isMedCurrentlyOut(dailyItem) {
  if (!dailyItem) return false;
  if (dailyItem.medKey) {
    const list = Array.isArray(pillTrackerItems) ? pillTrackerItems : (Array.isArray(DEFAULT_PILL_TRACKER_ITEMS) ? loadPillTrackerState() : null);
    const found = list ? list.find((p) => p.key === dailyItem.medKey) : null;
    if (found) {
      const days = computePillDaysRemaining(found);
      if (days === 0) return true;
      if (days !== null && days > 0) return false;
      return Boolean(found.defaultOut);
    }
  }
  return Boolean(dailyItem.outOfStock);
}

function syncPillTrackerBadge() {
  const badge = document.getElementById("qjBadgePills");
  if (!badge || !Array.isArray(pillTrackerItems)) return;
  let alerts = 0;
  pillTrackerItems.forEach((it) => {
    const days = computePillDaysRemaining(it);
    if (days !== null && days <= 7) alerts++;
  });
  badge.textContent = String(alerts);
  badge.classList.toggle("hidden", alerts <= 0);
}

function migrateMedItems(itemsObj) {
  if (!itemsObj) return;
  const morningMeds = [
    { id: "m2_a_dena", emoji: "💊", text: "Denamarin (Liver)", checked: false, custom: false, cat: "start_faith", medGroup: "morning_annie", medKey: "annie_denamarin" },
    { id: "m2_a_dasu", emoji: "💊", text: "Dasuquin (Joints)", checked: false, custom: false, cat: "start_faith", medGroup: "morning_annie", medKey: "annie_dasuquin" },
    { id: "m2_a_lig", emoji: "💊", text: "Lignan and Melatonin", checked: false, custom: false, cat: "start_faith", medGroup: "morning_annie", medKey: "annie_lignans" },
    { id: "m2_a_cbd", emoji: "💧", text: "CBD Oil", checked: false, custom: false, cat: "start_faith", medGroup: "morning_annie", medKey: "annie_cbd" },
    { id: "m2_a_gaba", emoji: "💊", text: "Gabapentin (Nerves)", checked: false, custom: false, cat: "start_faith", medGroup: "morning_annie", medKey: "annie_gabapentin" },
    { id: "m2_m_olme", emoji: "💊", text: "Olmesartan", checked: false, custom: false, cat: "start_faith", medGroup: "morning_me", medKey: "me_olmesartan", outOfStock: true },
    { id: "m2_m_fina", emoji: "💊", text: "Finasteride", checked: false, custom: false, cat: "start_faith", medGroup: "morning_me", medKey: "me_finasteride" },
    { id: "m2_m_busp", emoji: "💊", text: "Buspar", checked: false, custom: false, cat: "start_faith", medGroup: "morning_me", medKey: "me_buspar" },
    { id: "m2_m_hair", emoji: "🧴", text: "Hair Tonic", checked: false, custom: false, cat: "start_faith", medGroup: "morning_me", medKey: "me_hair_tonic" }
  ];
  const nightMeds = [
    { id: "e8_a_vetm", emoji: "💊", text: "Vetmedin (Heart)", checked: false, custom: false, cat: "bedtime", medGroup: "night_annie", medKey: "annie_vetmedin" },
    { id: "e8_a_urso", emoji: "💊", text: "Ursodiol (Gallbladder)", checked: false, custom: false, cat: "bedtime", medGroup: "night_annie", medKey: "annie_ursodiol" },
    { id: "e8_a_lig", emoji: "💊", text: "Lignans and Melatonin", checked: false, custom: false, cat: "bedtime", medGroup: "night_annie", medKey: "annie_lignans" },
    { id: "e8_a_gaba", emoji: "💊", text: "Gabapentin", checked: false, custom: false, cat: "bedtime", medGroup: "night_annie", medKey: "annie_gabapentin" },
    { id: "e8_a_cbd", emoji: "💧", text: "CBD Oil", checked: false, custom: false, cat: "bedtime", medGroup: "night_annie", medKey: "annie_cbd" },
    { id: "e8_m_meto", emoji: "💊", text: "Metoprolol", checked: false, custom: false, cat: "bedtime", medGroup: "night_me", medKey: "me_metoprolol", outOfStock: true },
    { id: "e8_m_sert", emoji: "💊", text: "Sertraline", checked: false, custom: false, cat: "bedtime", medGroup: "night_me", medKey: "me_sertraline" },
    { id: "e8_m_busp", emoji: "💊", text: "Buspar", checked: false, custom: false, cat: "bedtime", medGroup: "night_me", medKey: "me_buspar" },
    { id: "e8_m_omep", emoji: "💊", text: "Omeprazole", checked: false, custom: false, cat: "bedtime", medGroup: "night_me", medKey: "me_omeprazole" },
    { id: "e8_m_hair", emoji: "🧴", text: "Hair Tonic", checked: false, custom: false, cat: "bedtime", medGroup: "night_me", medKey: "me_hair_tonic" }
  ];
  if (Array.isArray(itemsObj.morning)) {
    const m = itemsObj.morning;
    const oldIdx = m.findIndex((it) => it && (it.id === "m2" || /^take morning meds$/i.test(String(it.text || "").trim())));
    const hadChecked = oldIdx >= 0 ? Boolean(m[oldIdx].checked) : false;
    if (oldIdx >= 0) m.splice(oldIdx, 1);
    let insertAt = oldIdx >= 0 ? oldIdx : Math.max(0, m.findIndex((it) => it && it.id === "m1") + 1);
    morningMeds.forEach((def) => {
      const ex = m.find((it) => it && it.id === def.id);
      if (ex) {
        ex.emoji = def.emoji;
        ex.text = def.text;
        ex.cat = def.cat;
        ex.medGroup = def.medGroup;
        ex.medKey = def.medKey;
        if (def.outOfStock) ex.outOfStock = true;
      } else {
        m.splice(insertAt, 0, { ...def, checked: hadChecked });
        insertAt++;
      }
    });
  }
  if (Array.isArray(itemsObj.evening)) {
    const e = itemsObj.evening;
    const oldIdx = e.findIndex((it) => it && (it.id === "e8" || /^take night meds$/i.test(String(it.text || "").trim())));
    const hadChecked = oldIdx >= 0 ? Boolean(e[oldIdx].checked) : false;
    if (oldIdx >= 0) e.splice(oldIdx, 1);
    let insertAt = oldIdx >= 0 ? oldIdx : e.length;
    nightMeds.forEach((def) => {
      const ex = e.find((it) => it && it.id === def.id);
      if (ex) {
        ex.emoji = def.emoji;
        ex.text = def.text;
        ex.cat = def.cat;
        ex.medGroup = def.medGroup;
        ex.medKey = def.medKey;
        if (def.outOfStock) ex.outOfStock = true;
      } else {
        e.splice(insertAt, 0, { ...def, checked: hadChecked });
        insertAt++;
      }
    });
  }
}

function renderPillTracker() {
  const annieGrid = document.getElementById("pillsGridAnnie");
  const meGrid = document.getElementById("pillsGridMe");
  const outEl = document.getElementById("pillsKpiOut");
  const lowEl = document.getElementById("pillsKpiLow");
  const totEl = document.getElementById("pillsKpiTotal");
  if (!annieGrid || !meGrid) return;

  annieGrid.innerHTML = "";
  meGrid.innerHTML = "";

  let outCount = 0;
  let lowCount = 0;
  pillTrackerItems.forEach((it) => {
    const days = computePillDaysRemaining(it);
    if (days === 0) outCount++;
    else if (days !== null && days <= 7) lowCount++;
  });
  if (outEl) outEl.textContent = String(outCount);
  if (lowEl) lowEl.textContent = String(lowCount);
  if (totEl) totEl.textContent = String(pillTrackerItems.length);
  syncPillTrackerBadge();

  const buildCard = (it) => {
    const days = computePillDaysRemaining(it);
    const statusCls = days === 0 ? "is-out" : (days !== null && days <= 7 ? "is-low" : (days !== null ? "is-ok" : "is-unset"));
    const daysText = days === 0 ? "0 days" : (days !== null ? (days + (days === 1 ? " day" : " days")) : "Set count");
    const daysSub = days === 0 ? "OUT OF STOCK" : (days !== null && days <= 7 ? "LOW STOCK" : (days !== null ? "REMAINING" : "TAP COUNT"));

    const card = document.createElement("div");
    card.className = "pill-card " + statusCls;

    const top = document.createElement("div");
    top.className = "pill-card-top";

    const leftInfo = document.createElement("div");
    leftInfo.className = "pill-card-title-wrap";

    const nameRow = document.createElement("div");
    nameRow.className = "pill-card-name";
    nameRow.textContent = it.name + (it.note ? (" (" + it.note + ")") : "");
    leftInfo.appendChild(nameRow);

    const badgesRow = document.createElement("div");
    badgesRow.className = "pill-card-badges";
    it.slots.forEach((sl) => {
      const b = document.createElement("span");
      b.className = "pill-slot-badge " + (sl === "Morning" ? "is-am" : "is-pm");
      b.textContent = sl === "Morning" ? "☀ Morning" : "🌙 Night";
      badgesRow.appendChild(b);
    });
    if (days === 0) {
      const ob = document.createElement("span");
      ob.className = "med-out-pill";
      ob.textContent = "Currently Out";
      badgesRow.appendChild(ob);
    }
    leftInfo.appendChild(badgesRow);
    top.appendChild(leftInfo);

    const daysBox = document.createElement("div");
    daysBox.className = "pill-days-box " + statusCls;
    daysBox.innerHTML = '<span class="pill-days-val">' + daysText + '</span><span class="pill-days-sub">' + daysSub + '</span>';
    top.appendChild(daysBox);
    card.appendChild(top);

    const controls = document.createElement("div");
    controls.className = "pill-card-controls";

    // Count stepper + direct numeric input
    const countGroup = document.createElement("div");
    countGroup.className = "pill-ctrl-group";
    const countLbl = document.createElement("span");
    countLbl.className = "pill-ctrl-lbl";
    countLbl.textContent = "Pills Left";
    countGroup.appendChild(countLbl);

    const stepper = document.createElement("div");
    stepper.className = "pill-stepper";
    const minusBtn = document.createElement("button");
    minusBtn.type = "button";
    minusBtn.className = "pill-step-btn";
    minusBtn.textContent = "−";
    minusBtn.setAttribute("aria-label", "Decrease count for " + it.name);

    const countInput = document.createElement("input");
    countInput.type = "number";
    countInput.min = "0";
    countInput.step = "1";
    countInput.inputMode = "numeric";
    countInput.className = "pill-count-input";
    countInput.placeholder = "—";
    countInput.value = (it.pillsLeft === "" || it.pillsLeft === null || it.pillsLeft === undefined) ? "" : String(it.pillsLeft);
    countInput.setAttribute("aria-label", "Pills remaining for " + it.name);

    const plusBtn = document.createElement("button");
    plusBtn.type = "button";
    plusBtn.className = "pill-step-btn";
    plusBtn.textContent = "+";
    plusBtn.setAttribute("aria-label", "Increase count for " + it.name);

    const updateCardInPlace = () => {
      const d = computePillDaysRemaining(it);
      const sCls = d === 0 ? "is-out" : (d !== null && d <= 7 ? "is-low" : (d !== null ? "is-ok" : "is-unset"));
      const dText = d === 0 ? "0 days" : (d !== null ? (d + (d === 1 ? " day" : " days")) : "Set count");
      const dSub = d === 0 ? "OUT OF STOCK" : (d !== null && d <= 7 ? "LOW STOCK" : (d !== null ? "REMAINING" : "TAP COUNT"));

      card.classList.remove("is-out", "is-low", "is-ok", "is-unset");
      card.classList.add(sCls);

      daysBox.classList.remove("is-out", "is-low", "is-ok", "is-unset");
      daysBox.classList.add(sCls);
      const valSpan = daysBox.querySelector(".pill-days-val");
      const subSpan = daysBox.querySelector(".pill-days-sub");
      if (valSpan) valSpan.textContent = dText;
      if (subSpan) subSpan.textContent = dSub;

      const existingOut = badgesRow.querySelector(".med-out-pill");
      if (d === 0 && !existingOut) {
        const ob = document.createElement("span");
        ob.className = "med-out-pill";
        ob.textContent = "Currently Out";
        badgesRow.appendChild(ob);
      } else if (d !== 0 && existingOut) {
        existingOut.remove();
      }

      countInput.value = (it.pillsLeft === "" || it.pillsLeft === null || it.pillsLeft === undefined) ? "" : String(it.pillsLeft);

      // Refresh top KPI counters in place without tearing down the grid
      let oCnt = 0;
      let lCnt = 0;
      pillTrackerItems.forEach((p) => {
        const pd = computePillDaysRemaining(p);
        if (pd === 0) oCnt++;
        else if (pd !== null && pd <= 7) lCnt++;
      });
      if (outEl) outEl.textContent = String(oCnt);
      if (lowEl) lowEl.textContent = String(lCnt);
      if (totEl) totEl.textContent = String(pillTrackerItems.length);
      syncPillTrackerBadge();
    };

    const commitCount = (val) => {
      if (val === "" || val === null || val === undefined) {
        it.pillsLeft = "";
      } else {
        const n = Math.max(0, Math.round(Number(val) || 0));
        it.pillsLeft = n;
      }
      savePillTrackerState();
      updateCardInPlace();
    };
    minusBtn.addEventListener("click", () => {
      const cur = (it.pillsLeft === "" || it.pillsLeft === null) ? 0 : Number(it.pillsLeft) || 0;
      commitCount(Math.max(0, cur - 1));
    });
    plusBtn.addEventListener("click", () => {
      const cur = (it.pillsLeft === "" || it.pillsLeft === null) ? 0 : Number(it.pillsLeft) || 0;
      commitCount(cur + 1);
    });
    countInput.addEventListener("change", () => commitCount(countInput.value.trim()));

    stepper.appendChild(minusBtn);
    stepper.appendChild(countInput);
    stepper.appendChild(plusBtn);
    countGroup.appendChild(stepper);
    controls.appendChild(countGroup);

    // Doses / day selector
    const doseGroup = document.createElement("div");
    doseGroup.className = "pill-ctrl-group is-dose";
    const doseLbl = document.createElement("span");
    doseLbl.className = "pill-ctrl-lbl";
    doseLbl.textContent = "Doses / Day";
    doseGroup.appendChild(doseLbl);

    const doseInput = document.createElement("input");
    doseInput.type = "number";
    doseInput.min = "0.5";
    doseInput.step = "0.5";
    doseInput.inputMode = "decimal";
    doseInput.className = "pill-dose-input";
    doseInput.value = String(it.dosesPerDay || 1);
    doseInput.setAttribute("aria-label", "Doses per day for " + it.name);
    doseInput.addEventListener("change", () => {
      const v = Number(doseInput.value);
      it.dosesPerDay = (Number.isFinite(v) && v > 0) ? v : 1;
      doseInput.value = String(it.dosesPerDay);
      savePillTrackerState();
      updateCardInPlace();
    });
    doseGroup.appendChild(doseInput);
    controls.appendChild(doseGroup);

    // Last Refill / Order Date (blank by default)
    const dateGroup = document.createElement("div");
    dateGroup.className = "pill-ctrl-group is-date";
    const dateLbl = document.createElement("span");
    dateLbl.className = "pill-ctrl-lbl";
    dateLbl.textContent = "Last Refill / Order";
    dateGroup.appendChild(dateLbl);

    const dateInput = document.createElement("input");
    dateInput.type = "date";
    dateInput.className = "pill-date-input";
    dateInput.value = it.lastRefillDate || "";
    dateInput.setAttribute("aria-label", "Last refill or order date for " + it.name);
    dateInput.addEventListener("change", () => {
      it.lastRefillDate = dateInput.value || "";
      savePillTrackerState();
    });
    dateGroup.appendChild(dateInput);
    controls.appendChild(dateGroup);

    card.appendChild(controls);
    return card;
  };

  pillTrackerItems.forEach((it) => {
    const el = buildCard(it);
    if (it.owner === "annie") annieGrid.appendChild(el);
    else meGrid.appendChild(el);
  });
}

(function bindPillTrackerControlsOnce() {
  const backBtn = document.getElementById("pillsBackRhythmBtn");
  if (backBtn) {
    backBtn.addEventListener("click", () => {
      if (typeof navigateBackOneStep === "function") navigateBackOneStep();
      else if (typeof showScreen === "function") showScreen("rhythm", false);
    });
  }
  syncPillTrackerBadge();
})();
