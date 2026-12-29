/* Day Rhythm Hub v4.6.0 — Screen Router & Parent Hub Wheel */
"use strict";

// =======================================================================
// SCREEN ROUTER + PARENT HUB WHEEL + GHOST SLICE LIFT & ZOOM TRANSITION
// =======================================================================
const SCREENS = {
  hub: document.getElementById("screen-hub"),
  rhythm: document.getElementById("screen-rhythm"),
  todo: document.getElementById("screen-todo"),
  budget: document.getElementById("screen-budget"),
  sports: document.getElementById("screen-sports"),
  reference: document.getElementById("screen-reference"),
  scripture: document.getElementById("screen-scripture"),
  hobbies: document.getElementById("screen-hobbies"),
  laverne: document.getElementById("screen-laverne"),
  garage: document.getElementById("screen-garage"),
  pills: document.getElementById("screen-pills"),
  analyzer: document.getElementById("screen-analyzer"),
  runner: document.getElementById("screen-runner")
};

const hubMechNeedle = document.getElementById("hubMechNeedle");
const hubGhostLayer = document.getElementById("hubGhostLayer");
const hubSlices = Array.from(document.querySelectorAll("[data-hub-target]"));
const sportsFab = document.getElementById("sportsFab");
const referenceFab = document.getElementById("referenceFab");
const scriptureFab = document.getElementById("scriptureFab");

const HUB_ANGLES = { rhythm: 0, todo: 120, budget: 240 };
let activeScreen = "hub";
let currentHubAngle = 0;
let hubNeedleAnimId = null;
let hubTransitioning = false;

function setHubNeedleAngle(deg) {
  currentHubAngle = deg;
  if (hubMechNeedle) {
    hubMechNeedle.setAttribute("transform", "rotate(" + deg.toFixed(2) + " 180 180)");
  }
}

function animateHubNeedleTo(targetKey) {
  const targetAngle = HUB_ANGLES[targetKey] !== undefined ? HUB_ANGLES[targetKey] : 0;
  if (hubNeedleAnimId) {
    cancelAnimationFrame(hubNeedleAnimId);
    hubNeedleAnimId = null;
  }
  if (state.motionPaused) {
    setHubNeedleAngle(targetAngle);
    return;
  }
  const startAngle = ((currentHubAngle % 360) + 360) % 360;
  let delta = targetAngle - startAngle;
  if (delta > 180) delta -= 360;
  if (delta < -180) delta += 360;
  if (Math.abs(delta) < 1) delta = 14;
  const dir = delta >= 0 ? 1 : -1;
  const duration = 560;
  const driveSplit = 0.56;
  const overshootAmp = Math.min(18, Math.max(9, Math.abs(delta) * 0.14));
  const expMin = Math.pow(2, -9);
  const startTime = performance.now();

  function step(now) {
    const t = Math.min(1, (now - startTime) / duration);
    let pos;
    if (t < driveSplit) {
      const u = t / driveSplit;
      const eased = (Math.pow(2, 9 * (u - 1)) - expMin) / (1 - expMin);
      pos = startAngle + (targetAngle - startAngle) * eased;
    } else {
      const v = (t - driveSplit) / (1 - driveSplit);
      const bounce = dir * overshootAmp * Math.exp(-4.5 * v) * Math.sin(v * Math.PI * 2.5);
      pos = targetAngle + bounce;
    }
    setHubNeedleAngle(pos);
    if (t < 1) {
      hubNeedleAnimId = requestAnimationFrame(step);
    } else {
      setHubNeedleAngle(targetAngle);
      hubNeedleAnimId = null;
    }
  }
  hubNeedleAnimId = requestAnimationFrame(step);
}

function spawnZoomingGhostSlice(targetKey) {
  const orig = document.getElementById("hubSlice-" + targetKey);
  const wheelSvg = document.getElementById("hubWheelSvg");
  if (!orig || !hubGhostLayer || !wheelSvg) return;
  hubGhostLayer.innerHTML = "";
  const ghostSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  ghostSvg.setAttribute("class", "hub-ghost-svg");
  ghostSvg.setAttribute("viewBox", "0 0 360 360");
  const defs = wheelSvg.querySelector("defs");
  if (defs) ghostSvg.appendChild(defs.cloneNode(true));
  const clone = orig.cloneNode(true);
  clone.removeAttribute("id");
  clone.classList.add("hub-ghost-slice");
  const p = clone.querySelector(".slice-path");
  if (p) {
    p.setAttribute("stroke", "#fff8d6");
    p.setAttribute("stroke-width", "3.2");
  }
  ghostSvg.appendChild(clone);
  hubGhostLayer.appendChild(ghostSvg);
}

const navHistory = [];
let isNavPopping = false;

function navigateBackOneStep() {
  if (activeScreen === "sports") {
    if (typeof sportsViewMode !== "undefined") {
      if (sportsViewMode === "choose") {
        sportsViewMode = (typeof sportsChooseReturnMode !== "undefined" && sportsChooseReturnMode) || "matchup";
        if (typeof renderSportsMenu === "function") renderSportsMenu();
        return;
      }
      if (sportsViewMode === "profile") {
        sportsViewMode = (typeof sportsPrevViewMode !== "undefined" && sportsPrevViewMode) || "matchup";
        if (typeof renderSportsMenu === "function") renderSportsMenu();
        return;
      }
      if (sportsViewMode === "matchup") {
        sportsViewMode = "overview";
        if (typeof renderSportsMenu === "function") renderSportsMenu();
        return;
      }
    }
  }
  let targetPrev = null;
  while (navHistory.length > 0) {
    const candidate = navHistory.pop();
    if (candidate && SCREENS[candidate] && candidate !== activeScreen) {
      targetPrev = candidate;
      break;
    }
  }
  if (!targetPrev) {
    if (activeScreen === "hub") return;
    targetPrev = "hub";
  }
  isNavPopping = true;
  try {
    showScreen(targetPrev, true);
  } finally {
    isNavPopping = false;
  }
}

function showScreen(nextKey, useCenterFade) {
  if (nextKey === "laverne") {
    if (typeof hobbiesState !== "undefined" && hobbiesState) {
      hobbiesState.activeCat = "laverne";
      if (typeof saveHobbiesState === "function") saveHobbiesState();
    }
    nextKey = "hobbies";
  }
  if (!SCREENS[nextKey]) return;
  if (!isNavPopping && typeof activeScreen === "string" && activeScreen && activeScreen !== nextKey) {
    if (navHistory[navHistory.length - 1] !== activeScreen) {
      navHistory.push(activeScreen);
      if (navHistory.length > 50) navHistory.shift();
    }
  }
  activeScreen = nextKey;
  document.body.dataset.screen = nextKey;
  if (nextKey && nextKey !== "runner") {
    try { window.localStorage.setItem("drh_last_screen_v1", nextKey); } catch (e) {}
  }
  document.body.classList.toggle("mk-fullscreen-active", nextKey === "sports" && sportsViewMode === "choose");

  Object.keys(SCREENS).forEach((k) => {
    const el = SCREENS[k];
    el.classList.remove("active", "center-fade-in", "hub-fading-out");
    if (k === nextKey) {
      el.classList.add("active");
      if (useCenterFade && !state.motionPaused) {
        void el.offsetWidth;
        el.classList.add("center-fade-in");
      }
    }
  });

  if (nextKey === "rhythm") {
    setNeedlePosition(state.activeTab, false);
    updateTabBadges();
    renderProgress("static");
    renderExtrasProgress();
    renderChecklist(false);
    renderInlineSpecials();
  } else if (nextKey === "hub") {
    hubGhostLayer.innerHTML = "";
    refreshHubStats();
  } else if (nextKey === "todo") {
    renderTodoList();
  } else if (nextKey === "budget") {
    renderBudgetScreen();
    renderWishlist();
  } else if (nextKey === "sports") {
    sportsScope = "all";
    if (sportsViewMode === "profile" || sportsViewMode === "choose") sportsViewMode = "matchup";
    const _listOnOpen = getFilteredSportsGames();
    if (!_listOnOpen.some((g) => g.id === sportsSelectedGameId)) {
      sportsSelectedGameId = pickCurrentSportsGameId(_listOnOpen);
    }
    renderSportsMenu();
    if (typeof window.__onSportsCenterOpened === "function") window.__onSportsCenterOpened();
  } else if (nextKey === "reference") {
    renderReferenceList();
    if (typeof renderRefFutureParts === "function") renderRefFutureParts();
  } else if (nextKey === "scripture") {
    renderDailyScripture();
  } else if (nextKey === "pills") {
    if (typeof renderPillTracker === "function") renderPillTracker();
  } else if (nextKey === "analyzer") {
    if (typeof renderBudgetAnalyzer === "function") renderBudgetAnalyzer();
  } else if (nextKey === "runner") {
    if (typeof initSnesRunnerView === "function") initSnesRunnerView();
  } else if (nextKey === "laverne") {
    if (typeof renderLaVerneScreen === "function") renderLaVerneScreen();
  } else if (nextKey === "garage") {
    if (typeof openGarageCodecScreen === "function") openGarageCodecScreen();
  }
  if (nextKey !== "garage" && typeof stopGarageCodecTimers === "function") {
    stopGarageCodecTimers();
  }
  if (nextKey !== "sports" && typeof window.__onSportsCenterClosed === "function") {
    window.__onSportsCenterClosed();
  }
  if (nextKey !== "runner" && typeof stopSnesRunnerLoop === "function") {
    stopSnesRunnerLoop();
  }
  if (nextKey === "rhythm" && typeof renderRhythmImportantDateChip === "function") {
    renderRhythmImportantDateChip();
  }
  if (typeof syncGlobalShell === "function") syncGlobalShell(nextKey);
  window.scrollTo({ top: 0, behavior: "instant" });
}

function selectHubSlice(targetKey) {
  if (hubTransitioning || !SCREENS[targetKey]) return;
  hubSlices.forEach((s) => s.classList.toggle("is-selected", s.dataset.hubTarget === targetKey));

  if (state.motionPaused) {
    setHubNeedleAngle(HUB_ANGLES[targetKey] || 0);
    showScreen(targetKey, false);
    return;
  }

  hubTransitioning = true;
  // 1. Needle moves with exponential accel + damped spring bounce
  animateHubNeedleTo(targetKey);
  // 2. Ghost slice lifts up and glows brightly
  setTimeout(() => {
    spawnZoomingGhostSlice(targetKey);
    SCREENS.hub.classList.add("hub-fading-out");
  }, 380);
  // 3. As the lifted slice zooms in, the selected screen fades in at the exact same cadence
  setTimeout(() => {
    showScreen(targetKey, true);
  }, 720);
  // 4. Clean up ghost layer once zoom completes
  setTimeout(() => {
    hubTransitioning = false;
    hubGhostLayer.innerHTML = "";
  }, 1320);
}

hubSlices.forEach((sliceEl) => {
  const target = sliceEl.dataset.hubTarget;
  sliceEl.addEventListener("click", () => selectHubSlice(target));
  sliceEl.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter" || ev.key === " ") {
      ev.preventDefault();
      selectHubSlice(target);
    }
  });
});

document.querySelectorAll("[data-hub-quick]").forEach((cell) => {
  cell.addEventListener("click", () => selectHubSlice(cell.dataset.hubQuick));
});

document.querySelectorAll("[data-go-hub]").forEach((btn) => {
  btn.addEventListener("click", () => showScreen("hub", true));
});

if (sportsFab) {
  sportsFab.addEventListener("click", () => {
    sportsLeague = "nfl";
    sportsScope = "my";
    sportsViewMode = "matchup";
    sportsSelectedGameId = "g_ravens_dec20";
    showScreen("sports", true);
  });
}
if (referenceFab) {
  referenceFab.addEventListener("click", () => showScreen("reference", true));
}
if (scriptureFab) {
  scriptureFab.addEventListener("click", () => showScreen("scripture", true));
}

// Custom action toast helper
let customToastAction = null;
function showActionToast(message, btnText, onBtnClick) {
  toastMsg.textContent = message;
  if (btnText && typeof onBtnClick === "function") {
    customToastAction = onBtnClick;
    toastUndo.textContent = btnText;
    toastUndo.style.display = "inline-block";
  } else {
    customToastAction = null;
    toastUndo.style.display = "none";
  }
  toastEl.classList.add("show");
  clearTimeout(window.__customToastTimer);
  window.__customToastTimer = setTimeout(() => {
    toastEl.classList.remove("show");
    customToastAction = null;
    toastUndo.textContent = "Undo";
  }, 5500);
}

function showMoveToast(message, undoFn) {
  toastMsg.textContent = message;
  if (typeof undoFn === "function") {
    customToastAction = undoFn;
    toastUndo.textContent = "Undo";
    toastUndo.style.display = "inline-block";
  } else {
    customToastAction = null;
    toastUndo.style.display = "none";
  }
  toastEl.classList.add("show");
  clearTimeout(window.__customToastTimer);
  window.__customToastTimer = setTimeout(() => {
    toastEl.classList.remove("show");
    customToastAction = null;
    toastUndo.textContent = "Undo";
  }, 3000);
}

toastUndo.addEventListener("click", () => {
  if (typeof customToastAction === "function") {
    const fn = customToastAction;
    customToastAction = null;
    toastUndo.textContent = "Undo";
    toastEl.classList.remove("show");
    fn();
  }
}, true);
