/* Day Rhythm Hub v4.6.0 — Core State, Persistence, Migrations & Animations */
"use strict";

if (state && state.items && Array.isArray(state.items.morning)) {
  state.items.morning.forEach((it) => {
    if (it && (it.id === "m6" || /cook\s+breakfast/i.test(String(it.text || ""))) && (!it.emoji || !String(it.emoji).trim())) {
      it.emoji = "🍳";
    }
  });
}
saveState();

let selectedAddTag = "daily";
let selectedLeaveGroup = "prep";
let lastResetSnapshot = null;
let toastTimer = null;
let heroSpinTimer = null;

// DOM refs
const htmlEl = document.documentElement;
const bodyEl = document.body;
const outerFrame = document.getElementById("outerFrame");
const spencerianClock = document.getElementById("globalClock");
const brandMark = document.getElementById("globalBrandMark");
const motionToggle = document.getElementById("motionToggle");
const motionLabel = document.getElementById("motionLabel");
const schedulePill = document.getElementById("schedulePill");
const needleTrack = document.getElementById("needleTrack");
const mechNeedle = document.getElementById("mechNeedle");
const progressBox = document.getElementById("progressBox");
const heroEmojiEl = document.getElementById("heroEmoji");
const progressStatus = document.getElementById("progressStatus");
const progressFraction = document.getElementById("progressFraction");
const progressTrack = document.getElementById("progressTrack");
const progressFill = document.getElementById("progressFill");
const extrasProgressBox = document.getElementById("extrasProgressBox");
const extrasProgressLabel = document.getElementById("extrasProgressLabel");
const extrasProgressFraction = document.getElementById("extrasProgressFraction");
const extrasProgressTrack = document.getElementById("extrasProgressTrack");
const extrasProgressFill = document.getElementById("extrasProgressFill");
const viewPillBar = document.getElementById("viewPillBar");
const leaveModeBar = document.getElementById("leaveModeBar");
const leaveModeGeneralBtn = document.getElementById("leaveModeGeneralBtn");
const leaveModeWorkBtn = document.getElementById("leaveModeWorkBtn");
const leaveCountGeneral = document.getElementById("leaveCountGeneral");
const leaveCountWork = document.getElementById("leaveCountWork");
const leaveModeLeavingWorkBtn = document.getElementById("leaveModeLeavingWorkBtn");
const leaveCountLeavingWork = document.getElementById("leaveCountLeavingWork");
let editingLeaveItemId = null;
function getActiveLeavePoolKey() {
  if (state.leaveMode === "work") return "leave_work";
  if (state.leaveMode === "leaving_work") return "leave_leaving_work";
  return "leave";
}
function migrateLeaveItemsForPool(poolKey, list) {
  if (!Array.isArray(list)) return list;
  for (let i = list.length - 1; i >= 0; i--) {
    const it = list[i];
    if (!it) continue;
    const id = String(it.id || "");
    const txt = String(it.text || "").trim();
    // Remove redundant Feed Annie / Feed girls / Take meds items from Before You Leave
    if (id === "l1" || id === "l2" || id === "lw12" || id === "lw13" || (!it.custom && /^(take meds|feed (girls|annie))/i.test(txt))) {
      list.splice(i, 1);
      continue;
    }
    if (poolKey === "leave") {
      if (it.group === "prep") it.group = "actions";
      else if (it.group === "pocket") it.group = "inventory";
      else if (it.group !== "actions" && it.group !== "inventory") it.group = "inventory";
    } else if (poolKey === "leave_work") {
      if (id === "lw_teeth" || /^teeth$/i.test(txt)) it.group = "actions";
      else if (it.group === "gear" || it.group === "dock" || it.group === "prep") it.group = "inventory";
      else if (it.group !== "actions" && it.group !== "inventory") it.group = "inventory";
    } else if (poolKey === "leave_leaving_work") {
      if (it.group === "grab") it.group = "inventory";
      else if (it.group !== "actions" && it.group !== "inventory") it.group = "inventory";
    }
  }
  return list;
}
function getActiveLeaveList() {
  const poolKey = getActiveLeavePoolKey();
  const list = (state && state.items && state.items[poolKey]) ? state.items[poolKey] : (state && state.items ? state.items.leave : []);
  return migrateLeaveItemsForPool(poolKey, list);
}
function getActiveLeaveGroups() {
  if (state.leaveMode === "work") return LEAVE_GROUPS_WORK;
  if (state.leaveMode === "leaving_work") return LEAVE_GROUPS_LEAVING_WORK;
  return LEAVE_GROUPS_GENERAL;
}
function syncLeaveModeUI() {
  const mode = ["general", "work", "leaving_work"].includes(state.leaveMode) ? state.leaveMode : "general";
  htmlEl.setAttribute("data-leave-mode", mode);
  if (leaveModeGeneralBtn) {
    leaveModeGeneralBtn.classList.toggle("active", mode === "general");
    leaveModeGeneralBtn.setAttribute("aria-selected", String(mode === "general"));
  }
  if (leaveModeWorkBtn) {
    leaveModeWorkBtn.classList.toggle("active", mode === "work");
    leaveModeWorkBtn.setAttribute("aria-selected", String(mode === "work"));
  }
  if (leaveModeLeavingWorkBtn) {
    leaveModeLeavingWorkBtn.classList.toggle("active", mode === "leaving_work");
    leaveModeLeavingWorkBtn.setAttribute("aria-selected", String(mode === "leaving_work"));
  }
  if (bannerImgs && bannerImgs.leave) {
    if (bannerImgs.leave.dataset.loadedMode !== mode) { const _lSrc = getLeaveBgDataUri(mode); if (_lSrc) { bannerImgs.leave.src = _lSrc; bannerImgs.leave.dataset.loadedMode = mode; } }
    bannerImgs.leave.alt = mode === "leaving_work" ? "Nighttime view of purple LaVerne with flashing parking lights, Matt with backpack and key fob, and Coca-Cola Bottling Company glowing in the distance" : (mode === "work" ? "Matt at the Coca-Cola loading dock with yellow wheeled trailer stabilizing jack" : "Matt walking out the stone church door with Annabelle, Pebbles, toads, and tank jar");
  }
}
function switchLeaveMode(mode) {
  const next = ["general", "work", "leaving_work"].includes(mode) ? mode : "general";
  if (state.leaveMode === next) return;
  state.leaveMode = next;
  editingLeaveItemId = null;
  selectedLeaveGroup = next === "work" ? "gear" : (next === "leaving_work" ? "grab" : "prep");
  saveState();
  syncLeaveModeUI();
  applyThemeAndHeader("leave", false);
  renderAddTagSelector();
  renderChecklist(true);
  renderProgress("static");
  updateTabBadges();
}
const viewDailyBtn = document.getElementById("viewDailyBtn");
const viewTodaySpecialBtn = document.getElementById("viewTodaySpecialBtn");
const viewSpecialLabel = document.getElementById("viewSpecialLabel");
const specialTodayBadge = document.getElementById("specialTodayBadge");
const viewAllScheduledBtn = document.getElementById("viewAllScheduledBtn");
const checklistEl = document.getElementById("checklist");
const inlineSpecialCard = document.getElementById("inlineSpecialCard");
const inlineSpecialToggle = document.getElementById("inlineSpecialToggle");
const inlineSpecialTitle = document.getElementById("inlineSpecialTitle");
const inlineSpecialCount = document.getElementById("inlineSpecialCount");
const inlineSpecialList = document.getElementById("inlineSpecialList");
const addForm = document.getElementById("addForm");
const addInput = document.getElementById("addInput");
const freqSelector = document.getElementById("freqSelector");
const resetBtn = document.getElementById("resetBtn");
const toastEl = document.getElementById("toast");
const toastMsg = document.getElementById("toastMsg");
const toastUndo = document.getElementById("toastUndo");
const tabBtns = Array.from(document.querySelectorAll("[data-tab]"));
const bannerImgs = {
  morning: document.getElementById("banner-morning"),
  evening: document.getElementById("banner-evening"),
  leave: document.getElementById("banner-leave")
};

// Live Spencerian Date/Time Clock
function updateSpencerianClock() {
  const now = new Date();
  const datePart = now.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric"
  });
  const timePart = now.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });
  if (typeof window.__checkLogicalDayRollover === "function") {
    window.__checkLogicalDayRollover(now);
  }
  const clockStampKey = datePart + "|" + timePart;
  if (window.__lastClockStampKey === clockStampKey) return;
  window.__lastClockStampKey = clockStampKey;
  const gClockEl = document.getElementById("globalClock");
  if (gClockEl) {
    let dSpan = gClockEl.querySelector(".clock-date-script");
    let tSpan = gClockEl.querySelector(".clock-time-serif");
    if (!dSpan || !tSpan) {
      gClockEl.textContent = "";
      dSpan = document.createElement("span");
      dSpan.className = "clock-date-script";
      const sepSpan = document.createElement("span");
      sepSpan.className = "clock-time-sep";
      sepSpan.textContent = "\u2022";
      tSpan = document.createElement("span");
      tSpan.className = "clock-time-serif";
      gClockEl.append(dSpan, sepSpan, tSpan);
    }
    if (dSpan.textContent !== datePart) dSpan.textContent = datePart;
    if (tSpan.textContent !== timePart) tSpan.textContent = timePart;
  }
  const hDate = document.getElementById("hubClockDate");
  const hTime = document.getElementById("hubClockTime");
  if (hDate && hDate.textContent !== datePart) hDate.textContent = datePart;
  if (hTime && hTime.textContent !== timePart) hTime.textContent = timePart;
}
updateSpencerianClock();
setInterval(updateSpencerianClock, 1000);

// 1940s Mechanical Selector Needle Controller (slow start -> exponential accel -> damped spring bounce)
let currentNeedlePct = NEEDLE_POS[state.activeTab] !== undefined ? NEEDLE_POS[state.activeTab] : NEEDLE_POS.morning;
let needleRafId = null;

function setNeedlePosition(tabKey, animate) {
  if (needleRafId) {
    window.cancelAnimationFrame(needleRafId);
    needleRafId = null;
  }
  const isDayPart = NEEDLE_POS[tabKey] !== undefined;
  needleTrack.classList.toggle("parked", !isDayPart);
  if (!isDayPart) return;

  const targetPct = NEEDLE_POS[tabKey];
  if (!animate || state.motionPaused || Math.abs(targetPct - currentNeedlePct) < 0.05) {
    currentNeedlePct = targetPct;
    mechNeedle.style.left = targetPct + "%";
    return;
  }

  const startPct = currentNeedlePct;
  const delta = targetPct - startPct;
  const dir = delta >= 0 ? 1 : -1;
  const duration = 760;
  const driveSplit = 0.56;
  const overshootAmp = Math.min(7.2, Math.max(3.4, Math.abs(delta) * 0.135));
  const expMin = Math.pow(2, -9);
  const startTime = performance.now();

  function step(now) {
    const t = Math.min(1, (now - startTime) / duration);
    let pos;
    if (t < driveSplit) {
      const u = t / driveSplit;
      const eased = (Math.pow(2, 9 * (u - 1)) - expMin) / (1 - expMin);
      pos = startPct + delta * eased;
    } else {
      const v = (t - driveSplit) / (1 - driveSplit);
      const bounce = dir * overshootAmp * Math.exp(-4.5 * v) * Math.sin(v * Math.PI * 2.5);
      pos = targetPct + bounce;
    }
    currentNeedlePct = pos;
    mechNeedle.style.left = pos.toFixed(3) + "%";

    if (t < 1) {
      needleRafId = window.requestAnimationFrame(step);
    } else {
      currentNeedlePct = targetPct;
      mechNeedle.style.left = targetPct + "%";
      needleRafId = null;
    }
  }

  needleRafId = window.requestAnimationFrame(step);
}

// Stardust + Larger 100%-Opaque Mini-Emoji Burst Engine
function createBurstEngine() {
  const canvas = document.getElementById("burstCanvas");
  const ctx = canvas.getContext("2d");
  let width = window.innerWidth;
  let height = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let particles = [];
  let rafId = null;
  let lastTime = 0;

  const THEME_PALETTES = {
    morning: ["#fef08a", "#fbbf24", "#f59e0b", "#7dd3fc", "#ffffff"],
    evening: ["#e0e7ff", "#a5b4fc", "#c4b5fd", "#818cf8", "#ffffff"],
    leave: ["#f6e3be", "#d9a752", "#b88034", "#a8c686", "#ffffff"]
  };

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawn(x, y, themeKey, count, emojiChar, miniEmojiCount) {
    if (state.motionPaused) return;
    const colors = THEME_PALETTES[themeKey] || THEME_PALETTES.morning;
    const n = count || 18;
    for (let i = 0; i < n; i++) {
      const angle = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.52;
      const speed = 52 + Math.random() * 102;
      particles.push({
        kind: "dust",
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 16,
        size: 2.5 + Math.random() * 3.5,
        color: colors[i % colors.length],
        life: 0,
        maxLife: 0.72 + Math.random() * 0.42,
        twinklePhase: Math.random() * Math.PI * 2,
        star: Math.random() < 0.65
      });
    }

    if (emojiChar) {
      const mCount = miniEmojiCount || 5;
      for (let j = 0; j < mCount; j++) {
        const angle = (Math.PI * 2 * j) / mCount + (Math.random() - 0.5) * 0.55;
        const speed = 68 + Math.random() * 78;
        particles.push({
          kind: "emoji",
          emoji: emojiChar,
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 26,
          /* 2x larger than before: 1.0x - 1.25x normal emoji size (~24px - 30px) */
          scale: 1.0 + Math.random() * 0.25,
          rot: (Math.random() - 0.5) * 0.7,
          rotSpeed: (Math.random() < 0.5 ? -1 : 1) * (2.2 + Math.random() * 3.0),
          life: 0,
          maxLife: 0.92 + Math.random() * 0.34,
          glowColor: colors[0]
        });
      }
    }

    if (!rafId) {
      lastTime = 0;
      rafId = window.requestAnimationFrame(tick);
    }
  }

  function drawSparkle(p, alpha, nowSec) {
    ctx.save();
    const twinkle = 0.68 + 0.32 * Math.sin(nowSec * 14 + p.twinklePhase);
    ctx.globalAlpha = Math.max(0, alpha * twinkle);
    ctx.fillStyle = p.color;
    ctx.shadowColor = p.color;
    ctx.shadowBlur = 10;
    ctx.translate(p.x, p.y);
    if (p.star) {
      const r = p.size * 1.5;
      const inner = r * 0.3;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? r : inner;
        const a = (i * Math.PI) / 4;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, p.size * 0.78, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawMiniEmoji(p, alpha) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.scale(p.scale, p.scale);
    ctx.font = '23px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = p.glowColor;
    ctx.shadowBlur = 8;
    ctx.fillText(p.emoji, 0, 0);
    ctx.restore();
  }

  function tick(nowMs) {
    const dt = lastTime ? Math.min(0.05, (nowMs - lastTime) / 1000) : 0.016;
    lastTime = nowMs;
    const nowSec = nowMs / 1000;
    ctx.clearRect(0, 0, width, height);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        particles.splice(i, 1);
        continue;
      }
      const prog = p.life / p.maxLife;
      if (p.kind === "emoji") {
        p.vx *= 0.96;
        p.vy *= 0.96;
        p.vy += 40 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.rotSpeed * dt;
        /* 100% solid/opaque through the burst, fading cleanly only in the final 22% */
        const alpha = prog < 0.78 ? 1 : (1 - prog) / 0.22;
        drawMiniEmoji(p, alpha);
      } else {
        p.vx *= 0.948;
        p.vy *= 0.948;
        p.vy += 26 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const alpha = prog < 0.14 ? prog / 0.14 : 1 - (prog - 0.14) / 0.86;
        drawSparkle(p, alpha, nowSec);
      }
    }

    if (particles.length > 0) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      ctx.clearRect(0, 0, width, height);
      rafId = null;
    }
  }

  function clear() {
    particles = [];
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    ctx.clearRect(0, 0, width, height);
  }

  let __lastCanvasW = window.innerWidth, __lastCanvasH = window.innerHeight, __canvasResizeT = null;
  window.addEventListener("resize", () => {
    const nw = window.innerWidth, nh = window.innerHeight;
    // Ignore mobile Firefox/Chrome URL-bar retract/expand vertical-only resize during scroll
    if (Math.abs(nw - __lastCanvasW) <= 2 && Math.abs(nh - __lastCanvasH) < 160) return;
    __lastCanvasW = nw; __lastCanvasH = nh;
    if (__canvasResizeT) clearTimeout(__canvasResizeT);
    __canvasResizeT = setTimeout(resize, 120);
  }, { passive: true });
  resize();
  return { spawn, clear };
}

const burstEngine = createBurstEngine();

function triggerBurstFromElement(el, count, emojiChar, miniEmojiCount) {
  if (!el || state.motionPaused) return;
  const rect = el.getBoundingClientRect();
  burstEngine.spawn(
    rect.left + rect.width / 2,
    rect.top + rect.height / 2,
    state.activeTab,
    count,
    emojiChar,
    miniEmojiCount
  );
}

const PET_CARE_GROUPS = [
  { key: "annie_pebbles", emoji: "🐾", label: "Annie & Pebbles" },
  { key: "aquatic", emoji: "🐠", label: "Fish / Aquatic Tank (Sebastian, loaches & frogs)" },
  { key: "toads", emoji: "🐸", label: "Poppy & Dozer (toads)" },
  { key: "rocko", emoji: "🦎", label: "Rocko (gecko)" }
];

function inferPetCareGroup(item) {
  if (!item) return null;
  if (item.petGroup && PET_CARE_GROUPS.some((g) => g.key === item.petGroup)) return item.petGroup;
  const txt = String(item.text || "").toLowerCase();
  if (/\b(rocko|gecko)\b/.test(txt)) return "rocko";
  if (/\b(poppy|dozer|toad|toads)\b/.test(txt)) return "toads";
  if (/\b(annie|annabelle|pebbles)\b/.test(txt)) return "annie_pebbles";
  if (/\b(aquatic|aquarium|fish|sebastian|loach|loaches|frog|frogs)\b/.test(txt)) return "aquatic";
  return null;
}

function migratePetFeedingItems(itemsObj, specialsArr) {
  if (itemsObj && Array.isArray(itemsObj.morning)) {
    const m = itemsObj.morning;
    for (let i = m.length - 1; i >= 0; i--) {
      if (m[i] && m[i].id === "m4_rocko") m.splice(i, 1);
    }
    const m4 = m.find((it) => it && (it.id === "m4" || /^feed pets\b/i.test(String(it.text || ""))));
    if (m4) {
      m4.id = "m4";
      m4.emoji = "🍽️";
      m4.text = "Feed Annie & Pebbles";
      m4.cat = "pets";
      m4.petGroup = "annie_pebbles";
      delete m4.freq;
    }
    const m5 = m.find((it) => it && it.id === "m5");
    if (m5) m5.petGroup = "annie_pebbles";

    const ensureMorningPet = (id, emoji, text, petGroup, freq, afterId) => {
      const existing = m.find((it) => it && it.id === id);
      if (existing) {
        existing.emoji = emoji;
        existing.text = text;
        existing.cat = "pets";
        existing.petGroup = petGroup;
        if (freq) existing.freq = freq;
        else delete existing.freq;
        return;
      }
      const item = { id, emoji, text, checked: false, custom: false, cat: "pets", petGroup };
      if (freq) item.freq = freq;
      const idx = m.findIndex((it) => it && it.id === afterId);
      if (idx >= 0) m.splice(idx + 1, 0, item);
      else m.push(item);
    };
    ensureMorningPet("m4_aquatic", "🐠", "Feed fish / aquatic tank", "aquatic", null, "m5");
    ensureMorningPet("m4_toads_water", "💧", "Change water", "toads", null, "m4_aquatic");
    ensureMorningPet("m4_toads", "🦗", "Feed Poppy & Dozer", "toads", "mf", "m4_toads_water");
    ensureMorningPet("m4_rocko_mist", "💦", "Mist enclosure", "rocko", null, "m4_toads");
  }
  if (itemsObj && Array.isArray(itemsObj.evening)) {
    const e = itemsObj.evening;
    const e3 = e.find((it) => it && (it.id === "e3" || /^feed pets\b/i.test(String(it.text || ""))));
    if (e3) {
      e3.id = "e3";
      e3.emoji = "🍽️";
      e3.text = "Feed Annie & Pebbles";
      e3.cat = "pets";
      e3.petGroup = "annie_pebbles";
      delete e3.freq;
    }
    const e4 = e.find((it) => it && it.id === "e4");
    if (e4) e4.petGroup = "annie_pebbles";

    const ensureEveningPet = (id, emoji, text, petGroup, freq, afterId) => {
      const existing = e.find((it) => it && it.id === id);
      if (existing) {
        existing.emoji = emoji;
        existing.text = text;
        existing.cat = "pets";
        existing.petGroup = petGroup;
        if (freq) existing.freq = freq;
        else delete existing.freq;
        return;
      }
      const item = { id, emoji, text, checked: false, custom: false, cat: "pets", petGroup };
      if (freq) item.freq = freq;
      const idx = e.findIndex((it) => it && it.id === afterId);
      if (idx >= 0) e.splice(idx + 1, 0, item);
      else e.push(item);
    };
    ensureEveningPet("e3_aquatic", "🐠", "Feed fish / aquatic tank", "aquatic", null, "e4");
    for (let i = e.length - 1; i >= 0; i--) {
      if (e[i] && e[i].id === "e3_rocko_mist") e.splice(i, 1);
    }
    ensureEveningPet("e3_rocko", "🦎", "Feed Rocko", "rocko", "mwfsun", "e3_aquatic");
  }
  if (Array.isArray(specialsArr)) {
    for (let i = specialsArr.length - 1; i >= 0; i--) {
      const sp = specialsArr[i];
      if (sp && (sp.id === "s_mwf1" || sp.id === "s_mwf2" || sp.id === "s_mf1")) {
        specialsArr.splice(i, 1);
      }
    }
  }
}

function getVisibleDailyItems(key) {
  if (!state || !state.items || !Array.isArray(state.items[key])) return [];
  migratePetFeedingItems(state.items, state.specials);
  if (typeof migrateMedItems === "function") migrateMedItems(state.items);
  return state.items[key].filter((it) => !it || !it.freq || isScheduledToday(it.freq));
}

function getCoreDailyItems(key) {
  return getVisibleDailyItems(key).filter((it) => !isExtraOrSpecialItem(it));
}

function getScheduledInlineExtras() {
  const out = [];
  for (const k of ["morning", "evening"]) {
    const vis = getVisibleDailyItems(k);
    for (const it of vis) {
      if (isExtraOrSpecialItem(it)) out.push(it);
    }
  }
  return out;
}

function getTodaySpecials() {
  const nativeSpecials = state.specials.filter((s) => !s.fromTodo && (s.freq === "today_only" || isScheduledToday(s.freq)));
  const mirrored = (typeof window.__getMirroredTodoItems === "function") ? window.__getMirroredTodoItems("extras") : [];
  return [...nativeSpecials, ...mirrored];
}

function getAllTodayExtras() {
  const combined = [...getScheduledInlineExtras(), ...getTodaySpecials()];
  const seen = new Set();
  return combined.filter((it) => {
    if (!it) return false;
    const id = String(it.id || "");
    if (id && seen.has(id)) return false;
    if (id) seen.add(id);
    return true;
  });
}

function getProgressContext() {
  const key = (state.activeTab && TAB_META[state.activeTab]) ? state.activeTab : "morning";
  if (state.activeTab !== key) state.activeTab = key;
  const meta = TAB_META[key];
  if (key === "leave") {
    if (state.leaveMode === "leaving_work") {
      return {
        items: getActiveLeaveList(),
        emoji: "🏁",
        title: "Before Leaving Work",
        completeText: "Clocked out & clear — head home!"
      };
    }
    const isWork = state.leaveMode === "work";
    return {
      items: getActiveLeaveList(),
      emoji: isWork ? "🏭" : "⛪",
      title: isWork ? "Before Work Shift" : "Before You Leave — General",
      completeText: isWork ? "Dock shift ready — roll out!" : "All set — walk out in peace!"
    };
  }
  return {
    items: getCoreDailyItems(key),
    emoji: meta.emoji,
    title: meta.progressTitle,
    completeText: meta.completeText
  };
}

function showToast(message, allowUndo) {
  if (toastTimer) {
    clearTimeout(toastTimer);
    toastTimer = null;
  }
  toastMsg.textContent = message;
  toastUndo.style.display = allowUndo ? "inline-flex" : "none";
  toastEl.classList.add("show");
  toastTimer = setTimeout(() => {
    toastEl.classList.remove("show");
    if (allowUndo) {
      lastResetSnapshot = null;
    }
  }, 6000);
}

function hideToast() {
  if (toastTimer) {
    clearTimeout(toastTimer);
    toastTimer = null;
  }
  toastEl.classList.remove("show");
}

function updateTabBadges() {
  for (const key of ["morning", "evening", "leave"]) {
    const list = key === "leave" ? getActiveLeaveList() : getCoreDailyItems(key);
    const done = list.filter((i) => i.checked).length;
    const total = list.length;
    const countEl = document.getElementById("count-" + key);
    const btnEl = document.getElementById("tab-" + key);
    if (countEl) {
      countEl.textContent = total > 0 && done === total ? "✓ " + done + "/" + total : done + "/" + total;
    }
    if (btnEl) {
      btnEl.classList.toggle("tab-done", total > 0 && done === total);
    }
  }
  const genList = state.items.leave || [];
  const genDone = genList.filter((i) => i.checked).length;
  if (leaveCountGeneral) {
    leaveCountGeneral.textContent = genList.length > 0 && genDone === genList.length ? "✓ " + genDone + "/" + genList.length : genDone + "/" + genList.length;
  }
  const wrkList = state.items.leave_work || [];
  const wrkDone = wrkList.filter((i) => i.checked).length;
  if (leaveCountWork) {
    leaveCountWork.textContent = wrkList.length > 0 && wrkDone === wrkList.length ? "✓ " + wrkDone + "/" + wrkList.length : wrkDone + "/" + wrkList.length;
  }
  const lwOutList = state.items.leave_leaving_work || [];
  const lwOutDone = lwOutList.filter((i) => i.checked).length;
  if (leaveCountLeavingWork) {
    leaveCountLeavingWork.textContent = lwOutList.length > 0 && lwOutDone === lwOutList.length ? "✓ " + lwOutDone + "/" + lwOutList.length : lwOutDone + "/" + lwOutList.length;
  }

  const allExtras = getAllTodayExtras();
  const remaining = allExtras.filter((s) => !s.checked).length;
  viewSpecialLabel.textContent = "Today (" + TODAY.shortDay + ")";
  specialTodayBadge.textContent = String(allExtras.length);
  specialTodayBadge.classList.toggle("zero", allExtras.length === 0);
  specialTodayBadge.title = remaining + " extra remaining today";
}

function animateHeroEmoji(mode) {
  if (heroSpinTimer) {
    clearTimeout(heroSpinTimer);
    heroSpinTimer = null;
  }
  heroEmojiEl.classList.remove("swell", "complete-spin");

  if (state.motionPaused) return;

  if (mode === "swell") {
    void heroEmojiEl.offsetWidth;
    heroEmojiEl.classList.add("swell");
  } else if (mode === "complete") {
    const heroChar = heroEmojiEl.textContent || "✨";
    heroEmojiEl.classList.remove("radiant-glow");
    progressBox.classList.add("animating-hero");
    void heroEmojiEl.offsetWidth;
    heroEmojiEl.classList.add("complete-spin");
    setTimeout(() => {
      triggerBurstFromElement(heroEmojiEl, 20, heroChar, 6);
    }, 790);
    heroSpinTimer = setTimeout(() => {
      heroEmojiEl.classList.remove("complete-spin");
      progressBox.classList.remove("animating-hero");
      const ctx = getProgressContext();
      if (ctx.items.length > 0 && ctx.items.every((i) => i.checked)) {
        heroEmojiEl.classList.add("radiant-glow");
      }
    }, 1230);
  }
}

function renderProgress(transitionMode) {
  const ctx = getProgressContext();
  const total = ctx.items.length;
  const done = ctx.items.filter((i) => i.checked).length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  const isComplete = total > 0 && done === total;

  heroEmojiEl.textContent = ctx.emoji;
  progressFraction.textContent = done + " / " + total + " done";
  progressFill.style.width = pct + "%";
  progressTrack.setAttribute("aria-valuenow", String(pct));
  progressStatus.textContent = isComplete ? ctx.completeText : ctx.title;
  progressBox.classList.toggle("complete", isComplete);
  outerFrame.classList.toggle("is-complete", isComplete);

  if (transitionMode === "just-completed") {
    if (state.motionPaused) {
      heroEmojiEl.classList.add("radiant-glow");
    } else {
      animateHeroEmoji("complete");
    }
  } else if (transitionMode === "increased") {
    heroEmojiEl.classList.toggle("radiant-glow", isComplete);
    animateHeroEmoji("swell");
  } else {
    if (heroSpinTimer) {
      clearTimeout(heroSpinTimer);
      heroSpinTimer = null;
    }
    heroEmojiEl.classList.remove("swell", "complete-spin");
    progressBox.classList.remove("animating-hero");
    heroEmojiEl.classList.toggle("radiant-glow", isComplete);
  }

  renderExtrasProgress();
}

function renderExtrasProgress() {
  const isLeave = state.activeTab === "leave";
  extrasProgressBox.classList.toggle("hidden", isLeave);
  if (isLeave) return;

  const todayExtras = getAllTodayExtras();
  const total = todayExtras.length;
  const done = todayExtras.filter((s) => s.checked).length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  const isComplete = total > 0 && done === total;

  extrasProgressBox.classList.toggle("is-empty", total === 0);
  extrasProgressBox.classList.toggle("complete", isComplete);
  extrasProgressLabel.textContent = isComplete ? "EXTRAS ✨" : "EXTRAS";
  extrasProgressFraction.textContent = total === 0
    ? "None today"
    : (isComplete ? "✓ " + done + " / " + total + " (" + pct + "%)" : done + " / " + total + " (" + pct + "%)");
  extrasProgressFill.style.width = pct + "%";
  extrasProgressTrack.setAttribute("aria-valuenow", String(pct));
}

function buildItemElement(item, poolType) {
  const isSpecial = poolType === "special";
  const dueToday = isSpecial ? isScheduledToday(item.freq) : true;
  const li = document.createElement("li");
  li.className = "check-item" + (item.checked ? " checked" : "") + (item.skipped ? " skipped" : "") + (isSpecial && !dueToday ? " off-day" : "");
  if (typeof bindLongPressSkip === "function") bindLongPressSkip(li, () => skipRhythmItem(item.id, poolType, li));
  li.dataset.id = item.id;
  li.setAttribute("role", "checkbox");
  li.setAttribute("aria-checked", String(item.checked));
  li.setAttribute("tabindex", "0");

  const box = document.createElement("span");
  box.className = "check-box";
  box.setAttribute("aria-hidden", "true");
  box.innerHTML = '<svg class="check-svg" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>';

  const emojiWrap = document.createElement("span");
  emojiWrap.className = "item-emoji";
  emojiWrap.setAttribute("aria-hidden", "true");

  const emojiGlyph = document.createElement("span");
  emojiGlyph.className = "item-emoji-glyph";
  emojiGlyph.textContent = item.emoji;
  emojiWrap.appendChild(emojiGlyph);

  const mainWrap = document.createElement("span");
  mainWrap.className = "item-main";

  const textSpan = document.createElement("span");
  textSpan.className = "item-text";
  textSpan.textContent = item.text;
  mainWrap.appendChild(textSpan);
  const medOut = (typeof isMedCurrentlyOut === "function") ? isMedCurrentlyOut(item) : Boolean(item.outOfStock);
  if (medOut) {
    const outTag = document.createElement("span");
    outTag.className = "med-out-pill";
    outTag.textContent = "Currently Out";
    mainWrap.appendChild(outTag);
  }
  if (item.isShoppingTrip && item.tripStore) {
    li.classList.add("is-trip-parent");
    const tripOpen = getStoreOpenProcItems(item.tripStore);
    const sessionSet = (typeof shopTripSessionIds !== "undefined" && shopTripSessionIds) ? shopTripSessionIds : new Set();
    const storeKey = String(item.tripStore).toLowerCase();
    const tripVisible = (typeof procurementState !== "undefined" && procurementState && Array.isArray(procurementState.items))
      ? procurementState.items.filter((p) => p && p.store && p.store.toLowerCase() === storeKey && (p.status === "open" || sessionSet.has(p.id)))
      : tripOpen;
    if (tripVisible.length > 0) li.classList.add("has-trip-children");
    const tripSum = tripOpen.reduce((s, p) => s + (Number(p.amount) || 0), 0);
    if (tripSum > 0) {
      const totalPill = document.createElement("span");
      totalPill.className = "todo-trip-grand-total";
      totalPill.textContent = (typeof fmtShopTripDollars === "function") ? fmtShopTripDollars(tripSum) : ("$" + tripSum.toFixed(2));
      totalPill.title = item.tripStore + " trip grand total";
      mainWrap.appendChild(totalPill);
    }
    const peekBtn = document.createElement("button");
    peekBtn.type = "button";
    peekBtn.className = "todo-trip-peek";
    const _tripPc = (typeof getCurrentPaycheckForTrip === "function") ? getCurrentPaycheckForTrip(item.dueDate || item.tripStore) : null;
    const _pcTag = _tripPc ? (" • " + _tripPc.name) : "";
    const _cntLbl = tripOpen.length > 0 ? (tripOpen.length + (tripOpen.length === 1 ? " item" : " items")) : "+ Items";
    peekBtn.textContent = _cntLbl + _pcTag + " ▾";
    peekBtn.title = "Open " + item.tripStore + " Shopping Trip list";
    peekBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      openShopTripOverlay(item.tripStore);
    });
    mainWrap.appendChild(peekBtn);
  }

  if (isSpecial) {
    const badgeRow = document.createElement("span");
    badgeRow.className = "item-badges";

    const freqBadge = document.createElement("span");
    freqBadge.className = "freq-badge";
    freqBadge.textContent = FREQ_SHORT[item.freq] || item.freq;
    badgeRow.appendChild(freqBadge);

    const dueHint = document.createElement("span");
    dueHint.className = "due-hint" + (dueToday ? " is-due" : "");
    dueHint.textContent = dueToday ? "Due today" : "Scheduled";
    badgeRow.appendChild(dueHint);

    if (item.fromTodo) {
      const originBadge = document.createElement("span");
      originBadge.className = "todo-origin-badge";
      originBadge.textContent = "From To-Do";
      badgeRow.appendChild(originBadge);
    }

    mainWrap.appendChild(badgeRow);
  } else if (isExtraOrSpecialItem(item) && !item.isTodoMirror) {
    li.classList.add("is-inline-extra");
    const extraTag = document.createElement("span");
    extraTag.className = "extra-inline-badge";
    const fShort = item.freq ? (FREQ_SHORT[item.freq] || item.freq) : "";
    extraTag.textContent = fShort ? ("EXTRA • " + fShort) : "EXTRA";
    extraTag.title = "Counted in EXTRAS progress bar, not Core";
    mainWrap.appendChild(extraTag);
  }

  li.appendChild(box);
  li.appendChild(emojiWrap);
  li.appendChild(mainWrap);

  if (item.isTodoMirror || (isSpecial && item.fromTodo)) {
    li.classList.add("is-todo-mirror");
    const actRow = document.createElement("div");
    actRow.className = "rhythm-mirror-actions";
    if (!isSpecial) {
      const originBadge = document.createElement("span");
      originBadge.className = "todo-origin-badge";
      originBadge.textContent = "TO-DO";
      actRow.appendChild(originBadge);
    }
    if (item.isTodoMirror && typeof linkTodoToRhythmBlock === "function") {
      const blkSel = document.createElement("select");
      blkSel.className = "todo-rhythm-select";
      blkSel.setAttribute("aria-label", "Move mirrored task to another block");
      [
        { k: "morning", l: "☀️ Morning" },
        { k: "evening", l: "🌙 Bedtime" },
        { k: "extras", l: "✨ Extras" }
      ].forEach((b) => {
        const o = document.createElement("option");
        o.value = b.k; o.textContent = b.l;
        if ((item.rhythmBlock || "morning") === b.k) o.selected = true;
        blkSel.appendChild(o);
      });
      blkSel.addEventListener("click", (ev) => ev.stopPropagation());
      blkSel.addEventListener("change", (ev) => {
        ev.stopPropagation();
        linkTodoToRhythmBlock(item.todoId || item.id, blkSel.value);
      });
      actRow.appendChild(blkSel);
    }
    const retBtn = document.createElement("button");
    retBtn.type = "button";
    retBtn.className = "return-todo-btn";
    retBtn.textContent = "× Unlink";
    retBtn.title = "Remove from Daily Rhythm (stays on To-Do List)";
    retBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      if (typeof window.__unlinkMirroredTodo === "function") {
        window.__unlinkMirroredTodo(item.todoId || item.id);
      } else if (typeof window.__returnSpecialToTodo === "function") {
        window.__returnSpecialToTodo(item.id);
      }
    });
    actRow.appendChild(retBtn);
    mainWrap.appendChild(actRow);
  }

  if (!isSpecial && state.activeTab === "leave") {
    if (editingLeaveItemId === item.id) {
      mainWrap.innerHTML = "";
      const editWrap = document.createElement("div");
      editWrap.className = "leave-inline-edit-wrap";
      const editInput = document.createElement("input");
      editInput.type = "text";
      editInput.className = "leave-inline-edit-input";
      editInput.value = item.text;
      editInput.maxLength = 120;
      editInput.setAttribute("aria-label", "Edit checklist item");
      const saveBtn = document.createElement("button");
      saveBtn.type = "button";
      saveBtn.className = "leave-inline-save-btn";
      saveBtn.textContent = "Save";
      const cancelBtn = document.createElement("button");
      cancelBtn.type = "button";
      cancelBtn.className = "leave-inline-cancel-btn";
      cancelBtn.textContent = "✕";
      const commitEdit = () => {
        const nextText = editInput.value.trim();
        if (nextText) {
          item.text = nextText;
          item.emoji = autoContextEmoji(nextText, item.emoji);
          saveState();
        }
        editingLeaveItemId = null;
        renderChecklist(false);
      };
      saveBtn.addEventListener("click", (ev) => { ev.stopPropagation(); commitEdit(); });
      cancelBtn.addEventListener("click", (ev) => { ev.stopPropagation(); editingLeaveItemId = null; renderChecklist(false); });
      editInput.addEventListener("click", (ev) => ev.stopPropagation());
      editInput.addEventListener("keydown", (ev) => {
        ev.stopPropagation();
        if (ev.key === "Enter") { ev.preventDefault(); commitEdit(); }
        if (ev.key === "Escape") { ev.preventDefault(); editingLeaveItemId = null; renderChecklist(false); }
      });
      editWrap.appendChild(editInput);
      editWrap.appendChild(saveBtn);
      editWrap.appendChild(cancelBtn);
      mainWrap.appendChild(editWrap);
      setTimeout(() => { editInput.focus(); editInput.select(); }, 0);
    } else {
      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "leave-edit-btn";
      editBtn.setAttribute("aria-label", "Edit " + item.text);
      editBtn.title = "Edit item";
      editBtn.textContent = "✎";
      editBtn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        editingLeaveItemId = item.id;
        renderChecklist(false);
      });
      li.appendChild(editBtn);
    }
  }

  if (item.custom) {
    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "delete-btn";
    delBtn.setAttribute("aria-label", "Remove " + item.text);
    delBtn.title = "Remove custom item";
    delBtn.textContent = "×";
    delBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      deleteCustomItem(item.id, poolType);
    });
    li.appendChild(delBtn);
  }
  if (typeof createItemNoteButton === "function") {
    const drNoteBtn = createItemNoteButton("rhythm:" + item.id, item.text || "Daily Item");
    drNoteBtn.classList.add("is-rhythm-note-btn");
    li.appendChild(drNoteBtn);
  }

  li.addEventListener("click", () => {
    if (editingLeaveItemId === item.id) return;
    toggleItem(item.id, poolType, li);
  });
  li.addEventListener("keydown", (ev) => {
    if (ev.key === " " || ev.key === "Enter") {
      ev.preventDefault();
      toggleItem(item.id, poolType, li);
    }
  });

  return li;
}

function renderAddTagSelector() {
  freqSelector.innerHTML = "";
  const label = document.createElement("span");
  label.className = "freq-selector-label";

  if (state.activeTab === "leave") {
    const groups = getActiveLeaveGroups();
    if (!groups.some((g) => g.key === selectedLeaveGroup)) {
      selectedLeaveGroup = groups[0].key;
    }
    label.textContent = "Group:";
    freqSelector.appendChild(label);
    for (const g of groups) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "freq-pill" + (selectedLeaveGroup === g.key ? " selected" : "");
      btn.textContent = g.label;
      btn.setAttribute("aria-pressed", String(selectedLeaveGroup === g.key));
      btn.addEventListener("click", () => {
        selectedLeaveGroup = g.key;
        renderAddTagSelector();
      });
      freqSelector.appendChild(btn);
    }
  } else {
    label.textContent = "Schedule:";
    freqSelector.appendChild(label);
    const opts = [
      { key: "daily", label: "Daily" },
      { key: "mwf", label: "M/W/F" },
      { key: "mf", label: "M/F" },
      { key: "sat", label: "Sat" },
      { key: "sat_biweekly", label: "Bi-wkly Sat" },
      { key: "sun", label: "Sun" },
      { key: "monthly", label: "Monthly (1st)" }
    ];
    for (const opt of opts) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "freq-pill" + (selectedAddTag === opt.key ? " selected" : "");
      btn.textContent = opt.label;
      btn.setAttribute("aria-pressed", String(selectedAddTag === opt.key));
      btn.addEventListener("click", () => {
        selectedAddTag = opt.key;
        renderAddTagSelector();
      });
      freqSelector.appendChild(btn);
    }
  }
}

function resolveRhythmGroupKey(item, keyProp, fallbackKey, poolType) {
  if (!item) return fallbackKey;
  let k = item[keyProp] || fallbackKey;
  if (poolType === "tab" && keyProp === "cat") {
    const id = String(item.id || "");
    const txt = String(item.text || "").toLowerCase();
    if (k === "start_faith") {
      k = (id === "m3" || /scripture|bible|prayer/.test(txt)) ? "faith" : "personal";
    } else if (k === "kitchen_prep") {
      k = (id === "m8" || /sink|teeth|contacts|hair|beard/.test(txt)) ? "personal" : "home";
    } else if (k === "quick_reset" || k === "bedtime") {
      k = "personal";
    } else if (k === "reset") {
      k = "home";
    } else if (k === "unwind") {
      k = (id === "e6" || /scripture|bible|prayer/.test(txt)) ? "faith" : "personal";
    }
  }
  return k;
}

function renderGroupedList(containerEl, items, groupsDef, keyProp, fallbackKey, poolType) {
  containerEl.innerHTML = "";
  const validKeys = new Set(groupsDef.map((gd) => gd.key));
  for (const g of groupsDef) {
    const groupItems = items.filter((i) => {
      let rk = resolveRhythmGroupKey(i, keyProp, fallbackKey, poolType);
      if (!validKeys.has(rk)) rk = fallbackKey;
      return rk === g.key;
    });
    if (groupItems.length === 0) continue;
    const gh = document.createElement("li");
    gh.className = "group-header";
    gh.dataset.groupKey = g.key;
    const doneCount = groupItems.filter((i) => i.checked).length;
    gh.innerHTML = '<span>' + g.label + '</span><span class="group-sub">' + doneCount + "/" + groupItems.length + "</span>";
    containerEl.appendChild(gh);
    if (g.key === "pets") {
      const byPet = new Map();
      const ungrouped = [];
      for (const item of groupItems) {
        const pg = inferPetCareGroup(item);
        if (pg) {
          if (!byPet.has(pg)) byPet.set(pg, []);
          byPet.get(pg).push(item);
        } else {
          ungrouped.push(item);
        }
      }
      for (const pgDef of PET_CARE_GROUPS) {
        const petItems = byPet.get(pgDef.key);
        if (!petItems || !petItems.length) continue;
        const psh = document.createElement("li");
        psh.className = "pet-sub-header";
        psh.dataset.petGroup = pgDef.key;
        const pDone = petItems.filter((i) => i.checked).length;
        psh.innerHTML =
          '<span class="pet-sub-title">' + pgDef.label + '</span>' +
          '<span class="pet-sub-count">' + pDone + "/" + petItems.length + '</span>';
        containerEl.appendChild(psh);
        for (const item of petItems) {
          const liEl = buildItemElement(item, poolType);
          liEl.classList.add("is-pet-nested");
          containerEl.appendChild(liEl);
        }
      }
      for (const item of ungrouped) {
        containerEl.appendChild(buildItemElement(item, poolType));
      }
    } else if (groupItems.some((i) => i && i.medGroup)) {
      const isNightMeds = groupItems.some((i) => i && String(i.medGroup || "").startsWith("night_"));
      const medSlotTitle = isNightMeds ? "Night Meds" : "Morning Meds";
      const ownerDefs = isNightMeds
        ? [
            { key: "night_me", label: "Me" },
            { key: "night_annie", label: "Annie" }
          ]
        : [
            { key: "morning_me", label: "Me" },
            { key: "morning_annie", label: "Annie" }
          ];
      let insertedMedBlock = false;
      for (const item of groupItems) {
        if (item && item.medGroup) {
          if (!insertedMedBlock) {
            insertedMedBlock = true;
            const medItemsAll = groupItems.filter((x) => x && x.medGroup);
            const medSlotKey = isNightMeds ? "night" : "morning";
            const slotCollapsed = (typeof isMedSectionCollapsed === "function") ? isMedSectionCollapsed(medSlotKey) : false;
            const activeOwnerGroups = ownerDefs.filter((od) => medItemsAll.some((x) => x.medGroup === od.key));
            const doneOwnerGroups = activeOwnerGroups.filter((od) => {
              const oItems = medItemsAll.filter((x) => x.medGroup === od.key);
              return oItems.length > 0 && oItems.every((x) => x.checked);
            }).length;

            const mh = document.createElement("li");
            mh.className = "med-block-header is-collapsible" + (slotCollapsed ? " is-collapsed" : "");
            mh.dataset.medSlot = medSlotKey;
            mh.setAttribute("role", "button");
            mh.setAttribute("tabindex", "0");
            mh.setAttribute("aria-expanded", String(!slotCollapsed));
            mh.innerHTML =
              '<span class="med-block-title"><span class="med-chev" aria-hidden="true">▾</span>' + medSlotTitle + ' <span class="med-block-frac">' + doneOwnerGroups + '/' + activeOwnerGroups.length + '</span></span>' +
              '<button type="button" class="med-pill-count-btn" data-open-pills="1">Pill Count</button>';
            const jumpBtn = mh.querySelector("[data-open-pills]");
            if (jumpBtn) {
              jumpBtn.addEventListener("click", (ev) => {
                ev.stopPropagation();
                if (typeof showScreen === "function") showScreen("pills", false);
              });
            }
            const toggleSlotBlock = () => {
              const nextCollapsed = (typeof toggleMedSectionCollapsed === "function")
                ? toggleMedSectionCollapsed(medSlotKey)
                : !mh.classList.contains("is-collapsed");
              mh.classList.toggle("is-collapsed", nextCollapsed);
              mh.setAttribute("aria-expanded", String(!nextCollapsed));
              const children = containerEl.querySelectorAll('[data-med-parent-slot="' + medSlotKey + '"]');
              children.forEach((el) => el.classList.toggle("is-med-hidden", nextCollapsed));
            };
            mh.addEventListener("click", (ev) => {
              if (ev.target && ev.target.closest && ev.target.closest("[data-open-pills]")) return;
              ev.stopPropagation();
              toggleSlotBlock();
            });
            mh.addEventListener("keydown", (ev) => {
              if (ev.key === "Enter" || ev.key === " ") {
                ev.preventDefault();
                toggleSlotBlock();
              }
            });
            containerEl.appendChild(mh);

            for (const od of ownerDefs) {
              const oItems = medItemsAll.filter((x) => x.medGroup === od.key);
              if (!oItems.length) continue;
              const isOwnerDone = oItems.every((x) => x.checked);
              const ownerCollapsed = (typeof isMedSectionCollapsed === "function") ? isMedSectionCollapsed(od.key) : true;
              const oh = document.createElement("li");
              oh.className = "med-owner-header is-collapsible" + (isOwnerDone ? " is-checked" : "") + (ownerCollapsed ? " is-collapsed" : "") + (slotCollapsed ? " is-med-hidden" : "");
              oh.dataset.medOwner = od.key;
              oh.dataset.medParentSlot = medSlotKey;
              oh.setAttribute("role", "button");
              oh.setAttribute("tabindex", "0");
              oh.setAttribute("aria-expanded", String(!ownerCollapsed));

              const chkBtn = document.createElement("button");
              chkBtn.type = "button";
              chkBtn.className = "med-owner-chk" + (isOwnerDone ? " is-checked" : "");
              chkBtn.setAttribute("role", "checkbox");
              chkBtn.setAttribute("aria-checked", String(isOwnerDone));
              chkBtn.setAttribute("aria-label", "Mark " + od.label + " " + medSlotTitle + " done");
              chkBtn.innerHTML = '<span class="med-owner-chk-mark" aria-hidden="true">✓</span>';

              const labelSpan = document.createElement("span");
              labelSpan.className = "med-owner-label";
              labelSpan.textContent = od.label;

              const rightWrap = document.createElement("span");
              rightWrap.className = "med-owner-right";
              rightWrap.innerHTML =
                '<span class="med-owner-ref-count">' + oItems.length + ' meds</span>' +
                '<span class="med-owner-chev" aria-hidden="true">▾</span>';

              oh.appendChild(chkBtn);
              oh.appendChild(labelSpan);
              oh.appendChild(rightWrap);

              const toggleOwnerCheck = (ev) => {
                if (ev) {
                  ev.preventDefault();
                  ev.stopPropagation();
                }
                const nextChecked = !oItems.every((x) => x.checked);
                oItems.forEach((x) => {
                  const prevChecked = Boolean(x.checked);
                  x.checked = nextChecked;
                  if (prevChecked !== nextChecked && x.medKey && typeof window.recordMedDoseTaken === "function") {
                    window.recordMedDoseTaken(x.medKey, x.medGroup || medSlotKey, nextChecked);
                  }
                });
                chkBtn.classList.toggle("is-checked", nextChecked);
                chkBtn.setAttribute("aria-checked", String(nextChecked));
                oh.classList.toggle("is-checked", nextChecked);
                const subRows = containerEl.querySelectorAll('li.med-ref-item[data-med-owner="' + od.key + '"]');
                subRows.forEach((el) => el.classList.toggle("is-owner-done", nextChecked));
                if (typeof saveState === "function") saveState();
                if (typeof updateTabBadges === "function") updateTabBadges();
                if (typeof renderProgress === "function") renderProgress("animate");
                if (typeof updateGroupSubCounts === "function") updateGroupSubCounts(containerEl, items, keyProp, fallbackKey);
              };
              chkBtn.addEventListener("click", toggleOwnerCheck);

              const toggleOwnerBlock = () => {
                const nextOwnerCollapsed = (typeof toggleMedSectionCollapsed === "function")
                  ? toggleMedSectionCollapsed(od.key)
                  : !oh.classList.contains("is-collapsed");
                oh.classList.toggle("is-collapsed", nextOwnerCollapsed);
                oh.setAttribute("aria-expanded", String(!nextOwnerCollapsed));
                const subRows = containerEl.querySelectorAll('li.med-ref-item[data-med-owner="' + od.key + '"]');
                subRows.forEach((el) => el.classList.toggle("is-med-owner-hidden", nextOwnerCollapsed));
              };
              oh.addEventListener("click", (ev) => {
                if (ev.target && ev.target.closest && ev.target.closest(".med-owner-chk")) return;
                ev.stopPropagation();
                toggleOwnerBlock();
              });
              oh.addEventListener("keydown", (ev) => {
                if (ev.target && ev.target.closest && ev.target.closest(".med-owner-chk")) return;
                if (ev.key === "Enter" || ev.key === " ") {
                  ev.preventDefault();
                  toggleOwnerBlock();
                }
              });
              containerEl.appendChild(oh);

              // Reference-only medication rows (NO checkboxes)
              for (const mi of oItems) {
                const refLi = document.createElement("li");
                refLi.className = "med-ref-item" + (isOwnerDone ? " is-owner-done" : "") + (slotCollapsed ? " is-med-hidden" : "") + (ownerCollapsed ? " is-med-owner-hidden" : "");
                refLi.dataset.medParentSlot = medSlotKey;
                refLi.dataset.medOwner = od.key;
                const dot = document.createElement("span");
                dot.className = "med-ref-dot";
                dot.setAttribute("aria-hidden", "true");
                dot.textContent = "•";
                const txt = document.createElement("span");
                txt.className = "med-ref-text";
                txt.textContent = mi.text;
                refLi.appendChild(dot);
                refLi.appendChild(txt);
                const medOut = (typeof isMedCurrentlyOut === "function") ? isMedCurrentlyOut(mi) : Boolean(mi.outOfStock);
                if (medOut) {
                  const outTag = document.createElement("span");
                  outTag.className = "med-out-pill";
                  outTag.textContent = "Currently Out";
                  refLi.appendChild(outTag);
                }
                containerEl.appendChild(refLi);
              }
            }
          }
        } else {
          containerEl.appendChild(buildItemElement(item, poolType));
        }
      }
    } else {
      for (const item of groupItems) {
        containerEl.appendChild(buildItemElement(item, poolType));
      }
    }
  }
}

function updateGroupSubCounts(containerEl, items, keyProp, fallbackKey) {
  const headers = containerEl.querySelectorAll(".group-header");
  for (const gh of headers) {
    const gk = gh.dataset.groupKey;
    if (!gk) continue;
    const groupItems = items.filter((i) => resolveRhythmGroupKey(i, keyProp, fallbackKey, keyProp === "cat" ? "tab" : "") === gk);
    const sub = gh.querySelector(".group-sub");
    if (sub) {
      sub.textContent = groupItems.filter((i) => i.checked).length + "/" + groupItems.length;
    }
  }
  const petSubs = containerEl.querySelectorAll(".pet-sub-header");
  for (const psh of petSubs) {
    const pg = psh.dataset.petGroup;
    if (!pg) continue;
    const petItems = items.filter((i) => (i[keyProp] || fallbackKey) === "pets" && inferPetCareGroup(i) === pg);
    const sub = psh.querySelector(".pet-sub-count");
    if (sub) {
      sub.textContent = petItems.filter((i) => i.checked).length + "/" + petItems.length;
    }
  }
  const medHeaders = containerEl.querySelectorAll(".med-block-header");
  for (const mh of medHeaders) {
    const slot = mh.dataset.medSlot;
    const keys = slot === "night" ? ["night_me", "night_annie"] : ["morning_me", "morning_annie"];
    const activeKeys = keys.filter((k) => items.some((i) => i && i.medGroup === k));
    const doneKeys = activeKeys.filter((k) => {
      const oItems = items.filter((i) => i && i.medGroup === k);
      return oItems.length > 0 && oItems.every((i) => i.checked);
    }).length;
    const frac = mh.querySelector(".med-block-frac");
    if (frac) frac.textContent = doneKeys + "/" + activeKeys.length;
  }
  const ownerHeaders = containerEl.querySelectorAll(".med-owner-header");
  for (const oh of ownerHeaders) {
    const ok = oh.dataset.medOwner;
    if (!ok) continue;
    const oItems = items.filter((i) => i && i.medGroup === ok);
    const isDone = oItems.length > 0 && oItems.every((i) => i.checked);
    oh.classList.toggle("is-checked", isDone);
    const chk = oh.querySelector(".med-owner-chk");
    if (chk) {
      chk.classList.toggle("is-checked", isDone);
      chk.setAttribute("aria-checked", String(isDone));
    }
  }
}

function renderInlineSpecials() {
  const showInline = state.activeTab !== "leave" && state.listView === "daily";
  const todaySpecials = getTodaySpecials();
  if (!showInline || todaySpecials.length === 0) {
    inlineSpecialCard.classList.add("hidden");
    return;
  }
  inlineSpecialCard.classList.remove("hidden");
  inlineSpecialCard.classList.toggle("collapsed", state.inlineSpecialCollapsed);
  inlineSpecialToggle.setAttribute("aria-expanded", String(!state.inlineSpecialCollapsed));
  inlineSpecialTitle.textContent = "Today's Special (" + getEffectiveDayInfo().shortDay + ")";
  const done = todaySpecials.filter((s) => s.checked).length;
  inlineSpecialCount.textContent = done + " / " + todaySpecials.length + " done";

  renderGroupedList(inlineSpecialList, todaySpecials, EXTRAS_CATEGORIES, "cat", "custom", "special");
}

function renderChecklist(animateList) {
  const key = state.activeTab;
  checklistEl.innerHTML = "";

  if (animateList) {
    checklistEl.classList.remove("animating");
    void checklistEl.offsetWidth;
    checklistEl.classList.add("animating");
  }

  const isLeave = key === "leave";
  if (leaveModeBar) leaveModeBar.classList.toggle("hidden", !isLeave);
  viewPillBar.classList.toggle("hidden", isLeave);
  viewDailyBtn.classList.toggle("active", state.listView === "daily");
  viewTodaySpecialBtn.classList.toggle("active", state.listView === "today-special");
  viewAllScheduledBtn.classList.toggle("active", state.listView === "all-scheduled");

  if (isLeave) {
    const groups = getActiveLeaveGroups();
    renderGroupedList(checklistEl, getActiveLeaveList(), groups, "group", groups[0].key, "tab");
    renderInlineSpecials();
    return;
  }

  if (state.listView === "today-special") {
    const todaySpecials = getTodaySpecials();
    if (todaySpecials.length === 0) {
      const empty = document.createElement("li");
      empty.style.cssText = "text-align:center; padding:20px 12px; color:var(--text-muted); font-size:13px; line-height:1.45; background:var(--item-bg);";
      empty.textContent = "No special M/W/F, M/F, Saturday, Sunday, or Monthly (1st) extras scheduled for " + TODAY.fullDay + ". Tap All Scheduled to preview upcoming days.";
      checklistEl.appendChild(empty);
    } else {
      renderGroupedList(checklistEl, todaySpecials, EXTRAS_CATEGORIES, "cat", "custom", "special");
    }
    renderInlineSpecials();
    return;
  }

  if (state.listView === "all-scheduled") {
    if (state.specials.length === 0) {
      const empty = document.createElement("li");
      empty.style.cssText = "text-align:center; padding:20px 12px; color:var(--text-muted); font-size:13.5px; background:var(--item-bg);";
      empty.textContent = "No scheduled extras yet — pick a schedule tag below to add one ✨";
      checklistEl.appendChild(empty);
    } else {
      renderGroupedList(checklistEl, state.specials, EXTRAS_CATEGORIES, "cat", "custom", "special");
    }
    renderInlineSpecials();
    return;
  }

  const mirroredTabItems = (typeof window.__getMirroredTodoItems === "function") ? window.__getMirroredTodoItems(key) : [];
  const dailyList = [...getVisibleDailyItems(key), ...mirroredTabItems];
  if (dailyList.length === 0) {
    const empty = document.createElement("li");
    empty.style.cssText = "text-align:center; padding:20px 12px; color:var(--text-muted); font-size:13.5px; background:var(--item-bg);";
    empty.textContent = "No daily items yet — add one below ✨";
    checklistEl.appendChild(empty);
  } else {
    renderGroupedList(checklistEl, dailyList, TAB_CATEGORIES[key], "cat", "custom", "tab");
  }
  renderInlineSpecials();
}

function applyThemeAndHeader(tabKey, animateNeedle) {
  if (!tabKey || tabKey === "midday" || !TAB_META[tabKey]) tabKey = "morning";
  const meta = TAB_META[tabKey];
  htmlEl.setAttribute("data-theme", tabKey);
  syncLeaveModeUI();
  if (tabKey === "leave") {
    if (state.leaveMode === "leaving_work") {
      brandMark.textContent = "🏁";
      schedulePill.style.display = "";
      schedulePill.textContent = "🏁 Leaving Work • Forklift & End-of-Day Check";
      addInput.placeholder = "Add a leaving-work item or step...";
    } else {
      const isWork = state.leaveMode === "work";
      brandMark.textContent = isWork ? "🏭" : "⛪";
      if (isWork) {
        schedulePill.textContent = "";
        schedulePill.style.display = "none";
      } else {
        schedulePill.style.display = "";
        schedulePill.textContent = "⛪ General • Errands, Church & Going Out";
      }
      addInput.placeholder = isWork ? "Add a work shift item..." : "Add a general before-you-leave item...";
    }
  } else {
    brandMark.textContent = meta.emoji;
    schedulePill.style.display = "";
    schedulePill.textContent = meta.emoji + " " + meta.subLabel;
    addInput.placeholder = meta.placeholder;
  }

  for (const k of ["morning", "evening", "leave"]) {
    if (bannerImgs[k]) bannerImgs[k].classList.toggle("active", k === tabKey);
  }

  for (const btn of tabBtns) {
    const active = btn.dataset.tab === tabKey;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", String(active));
  }

  setNeedlePosition(tabKey, Boolean(animateNeedle));

  if (particleEngine) {
    particleEngine.setTheme(tabKey);
  }
}

function switchTab(tabKey) {
  if (!tabKey || tabKey === "midday" || !TAB_META[tabKey]) tabKey = "morning";
  if (!TAB_META[tabKey]) return;
  const changed = state.activeTab !== tabKey;
  state.activeTab = tabKey;
  if (tabKey !== "leave" && state.listView !== "daily") {
    state.listView = "daily";
  }
  saveState();
  applyThemeAndHeader(tabKey, true);
  renderAddTagSelector();
  renderProgress("static");
  updateTabBadges();
  renderChecklist(changed);
}
window.switchTab = switchTab;

function switchListView(nextView) {
  if (!["daily", "today-special", "all-scheduled"].includes(nextView)) return;
  const changed = state.listView !== nextView;
  state.listView = nextView;
  if (nextView === "today-special" && selectedAddTag === "daily") {
    selectedAddTag = TODAY.day === 0 ? "sun" : (TODAY.day === 6 ? "sat" : "mwf");
  } else if (nextView === "daily") {
    selectedAddTag = "daily";
  }
  saveState();
  renderAddTagSelector();
  renderProgress("static");
  updateTabBadges();
  renderChecklist(changed);
}

function toggleItem(itemId, poolType, liEl) {
  if (String(itemId || "").startsWith("mirror_td_") && typeof window.__toggleMirroredTodoItem === "function") {
    window.__toggleMirroredTodoItem(itemId, poolType, liEl);
    return;
  }
  const pool = poolType === "special" ? state.specials : (state.activeTab === "leave" ? getActiveLeaveList() : state.items[state.activeTab]);
  const target = pool.find((i) => i.id === itemId);
  if (!target) return;

  const ctxBefore = getProgressContext();
  const doneBefore = ctxBefore.items.filter((i) => i.checked).length;
  const totalBefore = ctxBefore.items.length;
  const wasComplete = totalBefore > 0 && doneBefore === totalBefore;

  if (liEl && liEl.dataset.skipJustTriggered === "1") return;
  if (target.skipped) { target.skipped = false; target.checked = false; saveState(); if (liEl) { liEl.classList.remove("skipped", "checked"); liEl.setAttribute("aria-checked", "false"); } updateTabBadges(); renderProgress("static"); renderExtrasProgress(); return; }
  const nextChecked = !target.checked;
  target.checked = nextChecked;
  target.skipped = false;
  if (target.medKey && typeof window.recordMedDoseTaken === "function") {
    window.recordMedDoseTaken(target.medKey, target.medGroup || state.activeTab, nextChecked);
  }
  saveState();

  if (liEl) {
    liEl.classList.toggle("checked", nextChecked);
    liEl.setAttribute("aria-checked", String(nextChecked));
    const glyph = liEl.querySelector(".item-emoji-glyph");
    const emojiWrap = liEl.querySelector(".item-emoji");
    if (glyph) {
      glyph.classList.remove("spin-complete");
      liEl.classList.remove("animating-emoji");
      if (nextChecked && !state.motionPaused) {
        liEl.classList.add("animating-emoji");
        void glyph.offsetWidth;
        glyph.classList.add("spin-complete");
        const burstEmoji = target.emoji;
        setTimeout(() => {
          triggerBurstFromElement(emojiWrap || glyph, 18, burstEmoji, 5);
        }, 770);
        setTimeout(() => {
          liEl.classList.remove("animating-emoji");
        }, 1210);
      }
    }
  }

  if (poolType === "special") {
    const ts = getTodaySpecials();
    const sd = ts.filter((s) => s.checked).length;
    inlineSpecialCount.textContent = sd + " / " + ts.length + " done";
    if (state.listView === "daily") {
      updateGroupSubCounts(inlineSpecialList, ts, "cat", "custom");
    } else if (state.listView === "today-special") {
      updateGroupSubCounts(checklistEl, ts, "cat", "custom");
    } else {
      updateGroupSubCounts(checklistEl, state.specials, "cat", "custom");
    }
  } else if (state.activeTab === "leave") {
    const groups = getActiveLeaveGroups();
    updateGroupSubCounts(checklistEl, getActiveLeaveList(), "group", groups[0].key);
  } else {
    updateGroupSubCounts(checklistEl, state.items[state.activeTab], "cat", "custom");
  }

  const ctxAfter = getProgressContext();
  const doneAfter = ctxAfter.items.filter((i) => i.checked).length;
  const totalAfter = ctxAfter.items.length;
  const isNowComplete = totalAfter > 0 && doneAfter === totalAfter;

  let progressMode = "static";
  if (isNowComplete && !wasComplete) {
    progressMode = "just-completed";
  } else if (doneAfter > doneBefore) {
    progressMode = "increased";
  }

  renderProgress(progressMode);
  updateTabBadges();
}

function deleteCustomItem(itemId, poolType) {
  const pool = poolType === "special" ? state.specials : (state.activeTab === "leave" ? getActiveLeaveList() : state.items[state.activeTab]);
  const idx = pool.findIndex((i) => i.id === itemId && i.custom);
  if (idx === -1) return;
  const _rbDeletedDaily = pool[idx];
  const _rbPoolKey = poolType === "special" ? "specials" : (state.activeTab === "leave" ? getActiveLeavePoolKey() : state.activeTab);
  const _rbTabLabels = { morning: "Morning", evening: "Evening", leave: "Before You Leave", leave_work: "Before Work", leave_leaving_work: "Leaving Work", specials: "Today's Special" };
  if (typeof pushToRecycleBin === "function") {
    pushToRecycleBin({
      kind: "daily_custom",
      title: _rbDeletedDaily.text || "Custom Rhythm Item",
      originLabel: "Daily Rhythm • " + (_rbTabLabels[_rbPoolKey] || _rbPoolKey),
      payload: _rbDeletedDaily,
      meta: { poolType, poolKey: _rbPoolKey }
    });
  }
  pool.splice(idx, 1);
  saveState();
  renderChecklist(false);
  renderProgress("static");
  updateTabBadges();
}

function addCustomItem(rawText) {
  const text = rawText.trim();
  if (!text) return;
  const emoji = autoContextEmoji(text);

  if (state.activeTab === "leave") {
    const groups = getActiveLeaveGroups();
    const grp = groups.some((g) => g.key === selectedLeaveGroup) ? selectedLeaveGroup : groups[0].key;
    getActiveLeaveList().push({
      id: "c_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      emoji,
      text,
      checked: false,
      custom: true,
      group: grp
    });
  } else if (selectedAddTag === "daily") {
    state.items[state.activeTab].push({
      id: "c_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      emoji,
      text,
      checked: false,
      custom: true,
      cat: "custom"
    });
    if (state.listView !== "daily") {
      state.listView = "daily";
    }
  } else {
    state.specials.push({
      id: "cs_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      emoji,
      text,
      checked: false,
      custom: true,
      freq: selectedAddTag,
      cat: "custom"
    });
    if (!isScheduledToday(selectedAddTag)) {
      state.listView = "all-scheduled";
      showToast("Added to " + FREQ_LABELS[selectedAddTag] + " schedule", false);
    } else {
      state.inlineSpecialCollapsed = false;
    }
  }

  saveState();
  renderChecklist(false);
  renderProgress("static");
  updateTabBadges();
}

function resetActiveList() {
  const key = state.activeTab;
  const resettingSpecials = key !== "leave" && state.listView !== "daily";
  const poolKey = resettingSpecials ? "special" : (key === "leave" ? getActiveLeavePoolKey() : key);
  const pool = resettingSpecials ? state.specials : state.items[poolKey];
  const anyChecked = pool.some((i) => i.checked);
  const label = resettingSpecials
    ? "Scheduled extras"
    : (key === "leave"
        ? (state.leaveMode === "leaving_work" ? "Before You Leave (Leaving Work)" : (state.leaveMode === "work" ? "Before You Leave (Work)" : "Before You Leave (General)"))
        : TAB_META[key].name + " list");

  if (!anyChecked) {
    showToast(label + " is already clear", false);
    return;
  }
  lastResetSnapshot = {
    poolType: poolKey,
    checkedIds: pool.filter((i) => i.checked).map((i) => i.id)
  };
  for (const item of pool) {
    if (item.checked && item.medKey && typeof window.recordMedDoseTaken === "function") {
      window.recordMedDoseTaken(item.medKey, item.medGroup || poolKey, false);
    }
    item.checked = false;
  }
  saveState();
  renderChecklist(false);
  renderProgress("static");
  updateTabBadges();
  showToast(label + " reset", true);
}

function undoReset() {
  if (!lastResetSnapshot) return;
  const { poolType, checkedIds } = lastResetSnapshot;
  const idSet = new Set(checkedIds);
  const pool = poolType === "special" ? state.specials : state.items[poolType];
  for (const item of pool) {
    if (idSet.has(item.id)) {
      if (!item.checked && item.medKey && typeof window.recordMedDoseTaken === "function") {
        window.recordMedDoseTaken(item.medKey, item.medGroup || poolType, true);
      }
      item.checked = true;
    }
  }
  lastResetSnapshot = null;
  saveState();
  hideToast();
  renderChecklist(false);
  renderProgress("static");
  updateTabBadges();
}

// Wire events (direct + delegated fallback on #screen-rhythm so day-part taps always fire cleanly)
const rhythmScreenForTabs = document.getElementById("screen-rhythm");
if (rhythmScreenForTabs) {
  rhythmScreenForTabs.addEventListener("click", (ev) => {
    const btn = ev.target && ev.target.closest ? ev.target.closest("[data-tab]") : null;
    if (!btn || !btn.dataset || !btn.dataset.tab) return;
    ev.stopPropagation();
    switchTab(btn.dataset.tab);
  });
} else {
  for (const btn of tabBtns) {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  }
}

if (leaveModeGeneralBtn) leaveModeGeneralBtn.addEventListener("click", () => switchLeaveMode("general"));
if (leaveModeWorkBtn) leaveModeWorkBtn.addEventListener("click", () => switchLeaveMode("work"));
if (leaveModeLeavingWorkBtn) leaveModeLeavingWorkBtn.addEventListener("click", () => switchLeaveMode("leaving_work"));
viewDailyBtn.addEventListener("click", () => switchListView("daily"));
viewTodaySpecialBtn.addEventListener("click", () => switchListView("today-special"));
viewAllScheduledBtn.addEventListener("click", () => switchListView("all-scheduled"));

inlineSpecialToggle.addEventListener("click", () => {
  state.inlineSpecialCollapsed = !state.inlineSpecialCollapsed;
  saveState();
  renderInlineSpecials();
});

addForm.addEventListener("submit", (ev) => {
  ev.preventDefault();
  if (!addInput.value.trim()) return;
  addCustomItem(addInput.value);
  addInput.value = "";
});

resetBtn.addEventListener("click", resetActiveList);
toastUndo.addEventListener("click", undoReset);

// Ambient Canvas Particle Engine
function createParticleEngine() {
  const canvas = document.getElementById("ambientCanvas");
  const ctx = canvas.getContext("2d");
  let width = window.innerWidth;
  let height = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let theme = state.activeTab;
  let paused = state.motionPaused;
  let rafId = null;
  let lastTime = 0;

  let motes = [];
  let leaves = [];
  let stars = [];
  let shootingStars = [];
  let shootCooldown = 2.6;

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seedParticles();
    if (paused) {
      drawFrame(0);
    }
  }

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function seedParticles() {
    const areaFactor = Math.min(1.25, Math.max(0.65, (width * height) / 900000));

    motes = [];
    const moteCount = Math.round(52 * areaFactor);
    for (let i = 0; i < moteCount; i++) {
      motes.push({
        x: rand(0, width),
        y: rand(0, height),
        r: rand(1.4, 3.8),
        vy: rand(-14, -30),
        vx: rand(-5, 5),
        phase: rand(0, Math.PI * 2),
        twinkleSpeed: rand(0.9, 2.2),
        hue: Math.random() < 0.72 ? "gold" : "sky"
      });
    }

    leaves = [];
    const leafColors = [
      "rgba(245, 185, 86, 0.38)",
      "rgba(232, 146, 78, 0.34)",
      "rgba(254, 243, 199, 0.36)",
      "rgba(217, 119, 87, 0.32)",
      "rgba(186, 230, 253, 0.30)"
    ];
    const leafCount = Math.round(20 * areaFactor);
    for (let i = 0; i < leafCount; i++) {
      leaves.push({
        x: rand(0, width),
        y: rand(0, height),
        size: rand(7.5, 13.5),
        vy: rand(14, 28),
        vx: rand(-9, 12),
        swayAmp: rand(10, 26),
        swaySpeed: rand(0.6, 1.4),
        rot: rand(0, Math.PI * 2),
        rotSpeed: rand(-0.7, 0.7),
        phase: rand(0, Math.PI * 2),
        color: leafColors[i % leafColors.length]
      });
    }

    stars = [];
    const starCount = Math.round(92 * areaFactor);
    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: rand(0, width),
        y: rand(0, height * 0.88),
        r: rand(0.8, 2.2),
        baseAlpha: rand(0.25, 0.86),
        phase: rand(0, Math.PI * 2),
        speed: rand(0.7, 2.4),
        tint: Math.random() < 0.3 ? "#c7d2fe" : "#f8fafc"
      });
    }
    shootingStars = [];
  }

  function spawnShootingStar() {
    const startX = rand(width * 0.15, width * 0.85);
    const startY = rand(height * 0.04, height * 0.32);
    const angle = rand(0.32, 0.58);
    const speed = rand(420, 620);
    shootingStars.push({
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      len: rand(75, 125),
      life: 0,
      maxLife: rand(0.75, 1.15)
    });
  }

  function drawMorning(dt, t) {
    const pulse = 0.055 + Math.sin(t * 0.7) * 0.018;
    const grad = ctx.createRadialGradient(width * 0.5, 0, 10, width * 0.5, 0, Math.max(width, height) * 0.65);
    grad.addColorStop(0, "rgba(253, 224, 71, " + pulse.toFixed(3) + ")");
    grad.addColorStop(0.45, "rgba(251, 191, 36, " + (pulse * 0.45).toFixed(3) + ")");
    grad.addColorStop(1, "rgba(251, 191, 36, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    for (const m of motes) {
      m.y += m.vy * dt;
      m.x += (m.vx + Math.sin(t * 0.9 + m.phase) * 7) * dt;
      if (m.y < -12) {
        m.y = height + 12;
        m.x = rand(0, width);
      }
      if (m.x < -12) m.x = width + 12;
      if (m.x > width + 12) m.x = -12;

      const alpha = 0.24 + 0.44 * (0.5 + 0.5 * Math.sin(t * m.twinkleSpeed + m.phase));
      const glow = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 3.3);
      if (m.hue === "gold") {
        glow.addColorStop(0, "rgba(254, 240, 138, " + alpha.toFixed(3) + ")");
        glow.addColorStop(0.5, "rgba(251, 191, 36, " + (alpha * 0.48).toFixed(3) + ")");
        glow.addColorStop(1, "rgba(251, 191, 36, 0)");
      } else {
        glow.addColorStop(0, "rgba(224, 242, 254, " + (alpha * 0.85).toFixed(3) + ")");
        glow.addColorStop(1, "rgba(125, 211, 252, 0)");
      }
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r * 3.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawLeave(dt, t) {
    const pulse = 0.055 + Math.sin(t * 0.55) * 0.015;
    const grad = ctx.createRadialGradient(width * 0.35, 0, 10, width * 0.35, 0, Math.max(width, height) * 0.65);
    grad.addColorStop(0, "rgba(246, 227, 190, " + pulse.toFixed(3) + ")");
    grad.addColorStop(0.5, "rgba(217, 167, 82, " + (pulse * 0.45).toFixed(3) + ")");
    grad.addColorStop(1, "rgba(217, 167, 82, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    for (const m of motes) {
      m.y += m.vy * 0.52 * dt;
      m.x += (m.vx * 0.6 + Math.sin(t * 0.65 + m.phase) * 9) * dt;
      if (m.y < -12) {
        m.y = height + 12;
        m.x = rand(0, width);
      }
      if (m.x < -12) m.x = width + 12;
      if (m.x > width + 12) m.x = -12;

      const alpha = 0.22 + 0.4 * (0.5 + 0.5 * Math.sin(t * m.twinkleSpeed * 0.8 + m.phase));
      const glow = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 3.2);
      glow.addColorStop(0, "rgba(246, 227, 190, " + alpha.toFixed(3) + ")");
      glow.addColorStop(0.5, "rgba(217, 167, 82, " + (alpha * 0.45).toFixed(3) + ")");
      glow.addColorStop(1, "rgba(217, 167, 82, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r * 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawMidday(dt, t) {
    for (let i = 0; i < Math.min(28, motes.length); i++) {
      const m = motes[i];
      m.y += m.vy * 0.45 * dt;
      m.x += Math.sin(t * 0.6 + m.phase) * 5 * dt;
      if (m.y < -10) {
        m.y = height + 10;
        m.x = rand(0, width);
      }
      const alpha = 0.18 + 0.32 * (0.5 + 0.5 * Math.sin(t * m.twinkleSpeed + m.phase));
      ctx.fillStyle = "rgba(254, 249, 195, " + alpha.toFixed(3) + ")";
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const lf of leaves) {
      lf.y += lf.vy * dt;
      lf.x += (lf.vx + Math.sin(t * lf.swaySpeed + lf.phase) * lf.swayAmp * 0.45) * dt;
      lf.rot += lf.rotSpeed * dt;

      if (lf.y > height + 24) {
        lf.y = -24;
        lf.x = rand(0, width);
      }
      if (lf.x < -30) lf.x = width + 30;
      if (lf.x > width + 30) lf.x = -30;

      ctx.save();
      ctx.translate(lf.x, lf.y);
      ctx.rotate(lf.rot);
      const s = lf.size;
      ctx.fillStyle = lf.color;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.bezierCurveTo(s * 0.85, -s * 0.35, s * 0.75, s * 0.55, 0, s);
      ctx.bezierCurveTo(-s * 0.75, s * 0.55, -s * 0.85, -s * 0.35, 0, -s);
      ctx.fill();

      ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.8);
      ctx.lineTo(0, s * 0.85);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawEvening(dt, t) {
    for (const st of stars) {
      const twinkle = 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(t * st.speed + st.phase));
      const alpha = st.baseAlpha * twinkle;
      ctx.fillStyle = st.tint === "#c7d2fe"
        ? "rgba(199, 210, 254, " + alpha.toFixed(3) + ")"
        : "rgba(248, 250, 252, " + alpha.toFixed(3) + ")";
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      ctx.fill();

      if (st.r > 1.55) {
        ctx.strokeStyle = "rgba(224, 231, 255, " + (alpha * 0.45).toFixed(3) + ")";
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(st.x - st.r * 2.1, st.y);
        ctx.lineTo(st.x + st.r * 2.1, st.y);
        ctx.moveTo(st.x, st.y - st.r * 2.1);
        ctx.lineTo(st.x, st.y + st.r * 2.1);
        ctx.stroke();
      }
    }

    shootCooldown -= dt;
    if (shootCooldown <= 0 && !paused) {
      spawnShootingStar();
      shootCooldown = rand(4.5, 9.5);
    }

    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const s = shootingStars[i];
      s.life += dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      const prog = s.life / s.maxLife;
      if (prog >= 1) {
        shootingStars.splice(i, 1);
        continue;
      }
      const alpha = Math.sin(prog * Math.PI) * 0.85;
      const mag = Math.hypot(s.vx, s.vy) || 1;
      const tailX = s.x - (s.vx / mag) * s.len;
      const tailY = s.y - (s.vy / mag) * s.len;

      const grad = ctx.createLinearGradient(s.x, s.y, tailX, tailY);
      grad.addColorStop(0, "rgba(248, 250, 252, " + alpha.toFixed(3) + ")");
      grad.addColorStop(0.35, "rgba(165, 180, 252, " + (alpha * 0.65).toFixed(3) + ")");
      grad.addColorStop(1, "rgba(165, 180, 252, 0)");

      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();
    }
  }

  function drawFrame(nowMs) {
    const dt = lastTime ? Math.min(0.05, (nowMs - lastTime) / 1000) : 0.016;
    lastTime = nowMs;
    const t = nowMs / 1000;

    ctx.clearRect(0, 0, width, height);
    if (theme === "morning") {
      drawMorning(dt, t);
    } else if (theme === "midday") {
      drawMidday(dt, t);
    } else if (theme === "leave") {
      drawLeave(dt, t);
    } else {
      drawEvening(dt, t);
    }
  }

  function loop(nowMs) {
    drawFrame(nowMs);
    if (!paused) {
      rafId = window.requestAnimationFrame(loop);
    }
  }

  function start() {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    lastTime = 0;
    if (!paused) {
      rafId = window.requestAnimationFrame(loop);
    } else {
      drawFrame(performance.now());
    }
  }

  function setPaused(nextPaused) {
    paused = Boolean(nextPaused);
    canvas.classList.toggle("paused", paused);
    if (paused) {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    } else {
      start();
    }
  }

  function setTheme(nextTheme) {
    theme = nextTheme;
    if (paused) {
      drawFrame(performance.now());
    }
  }

  let __lastCanvasW = window.innerWidth, __lastCanvasH = window.innerHeight, __canvasResizeT = null;
  window.addEventListener("resize", () => {
    const nw = window.innerWidth, nh = window.innerHeight;
    // Ignore mobile Firefox/Chrome URL-bar retract/expand vertical-only resize during scroll
    if (Math.abs(nw - __lastCanvasW) <= 2 && Math.abs(nh - __lastCanvasH) < 160) return;
    __lastCanvasW = nw; __lastCanvasH = nh;
    if (__canvasResizeT) clearTimeout(__canvasResizeT);
    __canvasResizeT = setTimeout(resize, 120);
  }, { passive: true });
  resize();
  setPaused(paused);
  if (!paused) start();

  return { setTheme, setPaused };
}

function syncMotionButton() {
  document.querySelectorAll("[data-motion-toggle]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(state.motionPaused));
    const lbl = btn.querySelector(".motion-label-text");
    if (lbl) lbl.textContent = state.motionPaused ? "Motion Off" : "Motion On";
  });
  bodyEl.classList.toggle("motion-paused", state.motionPaused);
  if (state.motionPaused) {
    burstEngine.clear();
    setNeedlePosition(state.activeTab, false);
  }
}

const particleEngine = createParticleEngine();

motionToggle.addEventListener("click", () => {
  state.motionPaused = !state.motionPaused;
  saveState();
  syncMotionButton();
  particleEngine.setPaused(state.motionPaused);
});

// Initial render
syncMotionButton();
applyThemeAndHeader(state.activeTab, false);
renderAddTagSelector();
renderChecklist(false);
renderProgress("static");
updateTabBadges();

if (didAutoResetToday) {
  showToast("Fresh day — checklists reset ✨", false);
}

/* =======================================================================
   SHARED GLOBAL CHECK-OFF EMOJI ANIMATION (SWELL 2.5x -> SPIN-COLLAPSE -> STARDUST)
   Used across To-Do List, Budget, Shopping/Wishlist, and Reference!
   ======================================================================= */
function triggerGlobalEmojiCheckAnim(rowEl, emojiChar) {
  if (state.motionPaused || !rowEl) return;
  const glyph = rowEl.querySelector(".item-emoji-glyph");
  const emojiWrap = rowEl.querySelector(".item-emoji");
  if (glyph) {
    glyph.classList.remove("animating-check");
    void glyph.offsetWidth;
    glyph.classList.add("animating-check");
    setTimeout(() => {
      glyph.classList.remove("animating-check");
    }, 1220);
  }
  if (emojiWrap) {
    setTimeout(() => {
      if (!state.motionPaused) {
        triggerBurstFromElement(emojiWrap, 18, emojiChar || "✨", 5);
      }
    }, 560);
  }
}

// Wire all Motion toggles across all screens
document.querySelectorAll("[data-motion-toggle]").forEach((btn) => {
  if (btn.id === "motionToggle") return;
  btn.addEventListener("click", () => {
    state.motionPaused = !state.motionPaused;
    saveState();
    syncMotionButton();
    particleEngine.setPaused(state.motionPaused);
  });
});

// ----- DAILY RHYTHM MANUAL SCHEDULE OVERRIDE -----
const rhythmOverrideBtn = document.getElementById("rhythmOverrideBtn");
const rhythmOverrideDrawer = document.getElementById("rhythmOverrideDrawer");
const rhythmOverridePills = document.getElementById("rhythmOverridePills");
const rhythmOverrideReset = document.getElementById("rhythmOverrideReset");

const RHYTHM_OVERRIDE_OPTS = [
  { key: "auto", label: "Auto (" + TODAY.shortDay + ")" },
  { key: "mon", label: "Mon" },
  { key: "tue", label: "Tue" },
  { key: "wed", label: "Wed" },
  { key: "thu", label: "Thu" },
  { key: "fri", label: "Fri" },
  { key: "sat", label: "Sat (Off-Wk)" },
  { key: "sat_biweekly", label: "Bi-wkly Sat" },
  { key: "sun", label: "Sun" }
];

function syncRhythmOverrideUI() {
  const eff = getEffectiveDayInfo();
  const isManual = state.scheduleOverride && state.scheduleOverride !== "auto";
  rhythmOverrideBtn.textContent = isManual ? ("📅 Override: " + eff.label) : ("📅 Schedule: Auto (" + TODAY.shortDay + ")");
  rhythmOverrideBtn.classList.toggle("is-active", isManual);
  viewSpecialLabel.textContent = "Today (" + eff.shortDay + ")";
  inlineSpecialTitle.textContent = "Today's Special (" + eff.shortDay + ")";

  rhythmOverridePills.innerHTML = "";
  RHYTHM_OVERRIDE_OPTS.forEach((opt) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "override-pill" + ((state.scheduleOverride || "auto") === opt.key ? " active" : "");
    b.textContent = opt.label;
    b.addEventListener("click", () => {
      state.scheduleOverride = opt.key;
      saveState();
      syncRhythmOverrideUI();
      updateTabBadges();
      renderProgress("static");
      renderExtrasProgress();
      renderChecklist(false);
      renderInlineSpecials();
    });
    rhythmOverridePills.appendChild(b);
  });
}

rhythmOverrideBtn.addEventListener("click", () => {
  const isOpen = rhythmOverrideDrawer.classList.toggle("open");
  rhythmOverrideBtn.setAttribute("aria-expanded", String(isOpen));
});
rhythmOverrideReset.addEventListener("click", () => {
  state.scheduleOverride = "auto";
  saveState();
  syncRhythmOverrideUI();
  updateTabBadges();
  renderProgress("static");
  renderExtrasProgress();
  renderChecklist(false);
  renderInlineSpecials();
});
syncRhythmOverrideUI();
