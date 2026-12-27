/* Day Rhythm Hub v4.6.0 — Daily Scripture Vertical Wheel & Papyrus Reveal */
"use strict";

// =======================================================================
// DAILY SCRIPTURE — GILDED HEAVENLY VERTICAL WHEEL & PAPYRUS REVEAL
// =======================================================================
const SCRIPTURE_WHEEL_STORAGE_KEY = "day_rhythm_scripture_wheel_v1";
const SCRIPTURE_WHEEL_20 = [
  { book: "Psalms",         ref: "Psalm 23:1–3",           bg: "linear-gradient(135deg,#1b2a4a,#0c1528)", text: "The LORD is my shepherd; I shall not want. He maketh me to lie down in green pastures: he leadeth me beside the still waters. He restoreth my soul." },
  { book: "Proverbs",       ref: "Proverbs 3:5–6",         bg: "linear-gradient(135deg,#421b2c,#1c0b13)", text: "Trust in the LORD with all thine heart; and lean not unto thine own understanding. In all thy ways acknowledge him, and he shall direct thy paths." },
  { book: "Isaiah",         ref: "Isaiah 40:31",           bg: "linear-gradient(135deg,#1a3a35,#091916)", text: "But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint." },
  { book: "John",           ref: "John 14:27",             bg: "linear-gradient(135deg,#33224a,#150e21)", text: "Peace I leave with you, my peace I give unto you: not as the world giveth, give I unto you. Let not your heart be troubled, neither let it be afraid." },
  { book: "Romans",         ref: "Romans 8:28",            bg: "linear-gradient(135deg,#4a2c14,#1f1106)", text: "And we know that all things work together for good to them that love God, to them who are the called according to his purpose." },
  { book: "Philippians",    ref: "Philippians 4:6–7",      bg: "linear-gradient(135deg,#183047,#0a1521)", text: "Be careful for nothing; but in every thing by prayer and supplication with thanksgiving let your requests be made known unto God. And the peace of God, which passeth all understanding, shall keep your hearts and minds through Christ Jesus." },
  { book: "Jeremiah",       ref: "Jeremiah 29:11",         bg: "linear-gradient(135deg,#3d1a26,#1a0a10)", text: "For I know the thoughts that I think toward you, saith the LORD, thoughts of peace, and not of evil, to give you an expected end." },
  { book: "Matthew",        ref: "Matthew 11:28–29",       bg: "linear-gradient(135deg,#1b3b2c,#0a1a13)", text: "Come unto me, all ye that labour and are heavy laden, and I will give you rest. Take my yoke upon you, and learn of me; for I am meek and lowly in heart: and ye shall find rest unto your souls." },
  { book: "Joshua",         ref: "Joshua 1:9",             bg: "linear-gradient(135deg,#473114,#211507)", text: "Have not I commanded thee? Be strong and of a good courage; be not afraid, neither be thou dismayed: for the LORD thy God is with thee whithersoever thou goest." },
  { book: "1 Corinthians",  ref: "1 Corinthians 13:4–7",   bg: "linear-gradient(135deg,#2c1e4a,#120b21)", text: "Charity suffereth long, and is kind; charity envieth not; charity vaunteth not itself, is not puffed up... Beareth all things, believeth all things, hopeth all things, endureth all things." },
  { book: "Ephesians",      ref: "Ephesians 3:20",         bg: "linear-gradient(135deg,#163842,#09191f)", text: "Now unto him that is able to do exceeding abundantly above all that we ask or think, according to the power that worketh in us." },
  { book: "2 Timothy",      ref: "2 Timothy 1:7",          bg: "linear-gradient(135deg,#471f1a,#1f0c0a)", text: "For God hath not given us the spirit of fear; but of power, and of love, and of a sound mind." },
  { book: "Hebrews",        ref: "Hebrews 11:1",           bg: "linear-gradient(135deg,#2a3318,#121709)", text: "Now faith is the substance of things hoped for, the evidence of things not seen." },
  { book: "James",          ref: "James 1:5",              bg: "linear-gradient(135deg,#3b2514,#1a1008)", text: "If any of you lack wisdom, let him ask of God, that giveth to all men liberally, and upbraideth not; and it shall be given him." },
  { book: "1 Peter",        ref: "1 Peter 5:7",            bg: "linear-gradient(135deg,#1d294a,#0c1224)", text: "Casting all your care upon him; for he careth for you." },
  { book: "Lamentations",   ref: "Lamentations 3:22–23",   bg: "linear-gradient(135deg,#401d35,#1c0b17)", text: "It is of the LORD's mercies that we are not consumed, because his compassions fail not. They are new every morning: great is thy faithfulness." },
  { book: "Micah",          ref: "Micah 6:8",              bg: "linear-gradient(135deg,#1c3b38,#0a1a18)", text: "He hath shewed thee, O man, what is good; and what doth the LORD require of thee, but to do justly, and to love mercy, and to walk humbly with thy God?" },
  { book: "Zephaniah",      ref: "Zephaniah 3:17",         bg: "linear-gradient(135deg,#362147,#170d21)", text: "The LORD thy God in the midst of thee is mighty; he will save, he will rejoice over thee with joy; he will rest in his love, he will joy over thee with singing." },
  { book: "Colossians",     ref: "Colossians 3:23",        bg: "linear-gradient(135deg,#452d16,#1f1308)", text: "And whatsoever ye do, do it heartily, as to the Lord, and not unto men." },
  { book: "Revelation",     ref: "Revelation 21:4",        bg: "linear-gradient(135deg,#192f4a,#091421)", text: "And God shall wipe away all tears from their eyes; and there shall be no more death, neither sorrow, nor crying, neither shall there be any more pain: for the former things are passed away." }
];

function loadScriptureWheelState() {
  try {
    const raw = localStorage.getItem(SCRIPTURE_WHEEL_STORAGE_KEY);
    if (!raw) return { lockedIndex: null };
    const parsed = JSON.parse(raw);
    if (typeof parsed.lockedIndex === "number" && parsed.lockedIndex >= 0 && parsed.lockedIndex < SCRIPTURE_WHEEL_20.length) {
      return { lockedIndex: parsed.lockedIndex };
    }
    return { lockedIndex: null };
  } catch (e) {
    return { lockedIndex: null };
  }
}

const swState = loadScriptureWheelState();
function saveScriptureWheelState() {
  try { localStorage.setItem(SCRIPTURE_WHEEL_STORAGE_KEY, JSON.stringify(swState)); } catch (e) {}
}

function isSwMotionOff() {
  return Boolean(
    state.motionPaused ||
    document.body.classList.contains("motion-paused") ||
    document.body.classList.contains("reduce-motion")
  );
}

const swDrumTrack = document.getElementById("swDrumTrack");
const swLockedHit = document.getElementById("swLockedHit");
const swLeverMount = document.getElementById("swLeverMount");
const swLeverShaft = document.getElementById("swLeverShaft");
const swLeverKnob = document.getElementById("swLeverKnob");
const swLeverHint = document.getElementById("swLeverHint");
const swStatusPill = document.getElementById("swStatusPill");
const swFooterHint = document.getElementById("swFooterHint");
const swResetBtn = document.getElementById("swResetBtn");
const swRevealOverlay = document.getElementById("swRevealOverlay");
const swRevealClose = document.getElementById("swRevealClose");
const swMoteCanvas = document.getElementById("swMoteCanvas");
const swScrollBook = document.getElementById("swScrollBook");
const swScrollRef = document.getElementById("swScrollRef");
const swScrollVerse = document.getElementById("swScrollVerse");

let swWheelPos = swState.lockedIndex !== null ? swState.lockedIndex : 0;
let swSpinning = false;
let swSpinRaf = null;
let swLeverPos = 0; // 0 = top resting, 1 = fully pulled down
let swLeverVel = 0;
let swLeverDragging = false;
let swLeverDragStartY = 0;
let swLeverRaf = null;
let swAudioCtx = null;
let swMoteRaf = null;
let swMotes = [];

function getSwAudio() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!swAudioCtx) swAudioCtx = new Ctx();
    if (swAudioCtx.state === "suspended") swAudioCtx.resume();
    return swAudioCtx;
  } catch (e) { return null; }
}

function isSwAudioMuted() {
  if (isSwMotionOff()) return true;
  if (typeof garageState !== "undefined" && garageState && garageState.sfxOn === false) return true;
  return false;
}

function createSwCathedralBus(ctx) {
  const master = ctx.createGain();
  master.gain.value = 0.72;
  const delay = ctx.createDelay(0.6);
  delay.delayTime.value = 0.24;
  const fb = ctx.createGain();
  fb.gain.value = 0.34;
  const damp = ctx.createBiquadFilter();
  damp.type = "lowpass";
  damp.frequency.value = 2100;

  master.connect(ctx.destination);
  master.connect(delay);
  delay.connect(damp);
  damp.connect(fb);
  fb.connect(delay);
  damp.connect(ctx.destination);
  return master;
}

function scheduleSwHarpNote(ctx, dest, freq, startTime, peakGain, dur) {
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const lp = ctx.createBiquadFilter();
  const g = ctx.createGain();

  osc1.type = "triangle";
  osc1.frequency.setValueAtTime(freq, startTime);
  osc2.type = "sine";
  osc2.frequency.setValueAtTime(freq * 2, startTime);

  const g2 = ctx.createGain();
  g2.gain.value = 0.24;

  lp.type = "lowpass";
  lp.frequency.setValueAtTime(Math.min(4800, freq * 5.2), startTime);
  lp.frequency.exponentialRampToValueAtTime(Math.max(520, freq * 1.6), startTime + dur);

  g.gain.setValueAtTime(0.0002, startTime);
  g.gain.linearRampToValueAtTime(peakGain, startTime + 0.014);
  g.gain.exponentialRampToValueAtTime(0.0002, startTime + dur);

  osc1.connect(lp);
  osc2.connect(g2);
  g2.connect(lp);
  lp.connect(g);
  g.connect(dest);

  osc1.start(startTime);
  osc2.start(startTime);
  osc1.stop(startTime + dur + 0.04);
  osc2.stop(startTime + dur + 0.04);
}

function scheduleSwFeltPianoNote(ctx, dest, freq, startTime, peakGain, dur) {
  const osc = ctx.createOscillator();
  const over = ctx.createOscillator();
  const overG = ctx.createGain();
  const lp = ctx.createBiquadFilter();
  const g = ctx.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, startTime);
  over.type = "triangle";
  over.frequency.setValueAtTime(freq * 2, startTime);
  overG.gain.value = 0.14;

  lp.type = "lowpass";
  lp.frequency.setValueAtTime(1450, startTime);

  g.gain.setValueAtTime(0.0002, startTime);
  g.gain.linearRampToValueAtTime(peakGain, startTime + 0.022);
  g.gain.exponentialRampToValueAtTime(peakGain * 0.45, startTime + 0.35);
  g.gain.exponentialRampToValueAtTime(0.0002, startTime + dur);

  osc.connect(lp);
  over.connect(overG);
  overG.connect(lp);
  lp.connect(g);
  g.connect(dest);

  osc.start(startTime);
  over.start(startTime);
  osc.stop(startTime + dur + 0.05);
  over.stop(startTime + dur + 0.05);
}

// King's Quest III-inspired Heavenly Harp Glissando on lever release
function playSwHarpGlissando() {
  if (isSwAudioMuted()) return;
  const ctx = getSwAudio();
  if (!ctx) return;
  const bus = createSwCathedralBus(ctx);
  const now = ctx.currentTime + 0.02;
  // C Major 9th ascending harp sweep across 2 octaves
  const notes = [261.63, 293.66, 329.63, 392.00, 493.88, 523.25, 587.33, 659.25, 783.99, 987.77, 1046.50];
  notes.forEach((f, idx) => {
    scheduleSwHarpNote(ctx, bus, f, now + idx * 0.056, 0.052, 1.55);
  });
}

// Warm Felt Piano + Harp Major 9th Resolution as papyrus unfurls & verse fades in
function playSwHeavenlyChime() {
  if (isSwAudioMuted()) return;
  const ctx = getSwAudio();
  if (!ctx) return;
  const bus = createSwCathedralBus(ctx);
  const now = ctx.currentTime + 0.02;
  // Soft felt piano root + warm major 9th chord arpeggio
  const pianoNotes = [130.81, 196.00, 261.63, 329.63, 392.00, 493.88, 587.33];
  pianoNotes.forEach((f, idx) => {
    scheduleSwFeltPianoNote(ctx, bus, f, now + idx * 0.095, 0.058, 2.5);
  });
  // Shimmering upper harp sparkle
  const harpTop = [523.25, 659.25, 783.99, 987.77, 1174.66, 1046.50];
  harpTop.forEach((f, idx) => {
    scheduleSwHarpNote(ctx, bus, f, now + 0.22 + idx * 0.072, 0.044, 2.1);
  });
}

function renderSwLeverVisual(pos) {
  const leverImg = document.getElementById("swLeverImg");
  if (!leverImg) return;
  const clamped = Math.max(-0.22, Math.min(1.12, pos));
  // Rotate around bottom circular gear pivot socket (50% 85%): slight upward tilt (-9 deg) to pulled down (+62 deg)
  const angleDeg = clamped * 62;
  leverImg.style.transform = "rotate(" + angleDeg.toFixed(2) + "deg)";
}

function renderSwDrum(pos, blurPx) {
  if (!swDrumTrack) return;
  const N = SCRIPTURE_WHEEL_20.length;
  const baseIdx = Math.round(pos);
  const frac = pos - baseIdx;
  swDrumTrack.style.filter = blurPx > 0.15 ? ("blur(" + blurPx.toFixed(2) + "px)") : "none";

  const frag = document.createDocumentFragment();
  const radius = 112;
  for (let offset = -3; offset <= 3; offset++) {
    const d = offset - frac;
    const angle = d * 0.44; // radians on virtual cylinder
    if (Math.abs(angle) > Math.PI / 2 - 0.05) continue;
    const idx = ((baseIdx + offset) % N + N) % N;
    const item = SCRIPTURE_WHEEL_20[idx];
    const yPx = Math.sin(angle) * radius;
    const cosA = Math.cos(angle);
    const scaleY = Math.max(0.28, cosA);
    const scaleX = 0.92 + 0.08 * cosA;
    const bright = 0.36 + 0.64 * cosA;

    const slat = document.createElement("div");
    slat.className = "sw-slat";
    slat.style.background = item.bg;
    slat.style.transform = "translate3d(0," + yPx.toFixed(2) + "px,0) scale(" + scaleX.toFixed(3) + "," + scaleY.toFixed(3) + ")";
    slat.style.opacity = Math.max(0.18, cosA).toFixed(3);
    slat.style.filter = "brightness(" + bright.toFixed(2) + ")";

    const bookEl = document.createElement("span");
    bookEl.className = "sw-slat-book";
    bookEl.textContent = item.book;

    const refEl = document.createElement("span");
    refEl.className = "sw-slat-ref";
    refEl.textContent = item.ref;

    slat.append(bookEl, refEl);
    frag.appendChild(slat);
  }
  swDrumTrack.innerHTML = "";
  swDrumTrack.appendChild(frag);
}

function syncSwLockUI() {
  const isLocked = swState.lockedIndex !== null && !swSpinning;
  if (swLockedHit) swLockedHit.classList.toggle("is-visible", isLocked);
  if (swLeverMount) {
    swLeverMount.classList.toggle("is-locked", isLocked || swSpinning);
    swLeverMount.setAttribute("aria-disabled", String(isLocked || swSpinning));
  }
  if (swLeverHint) {
    swLeverHint.textContent = isLocked ? "LOCKED" : (swSpinning ? "SPIN..." : "PULL");
  }
  if (swStatusPill) {
    if (isLocked) {
      swStatusPill.textContent = SCRIPTURE_WHEEL_20[swState.lockedIndex].ref;
    } else if (swSpinning) {
      swStatusPill.textContent = "SPINNING...";
    } else {
      swStatusPill.textContent = "PULL LEVER TO SPIN";
    }
  }
  if (swFooterHint) {
    swFooterHint.textContent = isLocked
      ? "Tap the glowing scripture to re-open the papyrus scroll."
      : "Drag or tap the golden lever to reveal today's scripture.";
  }
}

// Magical Golden/Prismatic Mote Particle Explosion Canvas
function stopSwMotes() {
  if (swMoteRaf) {
    cancelAnimationFrame(swMoteRaf);
    swMoteRaf = null;
  }
  swMotes = [];
  if (swMoteCanvas) {
    const ctx = swMoteCanvas.getContext("2d");
    if (ctx) ctx.clearRect(0, 0, swMoteCanvas.width, swMoteCanvas.height);
  }
}

function startSwMoteExplosion() {
  stopSwMotes();
  if (!swMoteCanvas || isSwMotionOff()) return;
  const rect = swRevealOverlay.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  swMoteCanvas.width = Math.max(1, Math.floor(rect.width * dpr));
  swMoteCanvas.height = Math.max(1, Math.floor(rect.height * dpr));
  const ctx = swMoteCanvas.getContext("2d");
  if (!ctx) return;
  ctx.scale(dpr, dpr);

  const cx = rect.width * 0.5;
  const cy = rect.height * 0.44;
  const colors = ["#fff6cc", "#ffd66b", "#ffbe4f", "#ffe39e", "#c9f4ff", "#ffd1f0"];
  swMotes = [];
  for (let i = 0; i < 92; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = 1.2 + Math.random() * 5.8;
    swMotes.push({
      x: cx + (Math.random() - 0.5) * 24,
      y: cy + (Math.random() - 0.5) * 24,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 0.6,
      r: 1.2 + Math.random() * 2.8,
      color: colors[i % colors.length],
      alpha: 0.95,
      phase: Math.random() * Math.PI * 2,
      life: 0,
      maxLife: 110 + Math.random() * 140
    });
  }

  function tickMotes() {
    if (!swRevealOverlay || !swRevealOverlay.classList.contains("is-open") || isSwMotionOff()) {
      stopSwMotes();
      return;
    }
    ctx.clearRect(0, 0, rect.width, rect.height);
    for (let i = 0; i < swMotes.length; i++) {
      const p = swMotes[i];
      p.life += 1;
      p.vx *= 0.976;
      p.vy = p.vy * 0.976 - 0.014;
      p.x += p.vx;
      p.y += p.vy;
      const twinkle = 0.55 + 0.45 * Math.sin(p.life * 0.16 + p.phase);
      const fade = p.life < p.maxLife ? Math.max(0, 1 - p.life / p.maxLife) : 0;
      if (fade <= 0.01) {
        // Respawn gentle ambient golden drift mote behind scroll
        p.x = cx + (Math.random() - 0.5) * rect.width * 0.65;
        p.y = cy + (Math.random() - 0.5) * rect.height * 0.45;
        p.vx = (Math.random() - 0.5) * 0.35;
        p.vy = -0.25 - Math.random() * 0.45;
        p.life = 0;
        p.maxLife = 120 + Math.random() * 110;
      }
      ctx.globalAlpha = Math.min(1, fade * twinkle);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    swMoteRaf = requestAnimationFrame(tickMotes);
  }
  swMoteRaf = requestAnimationFrame(tickMotes);
}

function openScripturePapyrusReveal(idx) {
  const entry = SCRIPTURE_WHEEL_20[idx];
  if (!entry || !swRevealOverlay) return;
  if (swScrollBook) swScrollBook.textContent = entry.book;
  if (swScrollRef) swScrollRef.textContent = entry.ref;
  if (swScrollVerse) swScrollVerse.textContent = "“" + entry.text + "”";

  swRevealOverlay.classList.remove("is-floating");
  swRevealOverlay.classList.add("is-open");
  swRevealOverlay.setAttribute("aria-hidden", "false");
  playSwHeavenlyChime();
  startSwMoteExplosion();
  if (!isSwMotionOff()) {
    setTimeout(() => {
      if (swRevealOverlay.classList.contains("is-open")) {
        swRevealOverlay.classList.add("is-floating");
      }
    }, 820);
  }
}

function closeScripturePapyrusReveal() {
  if (!swRevealOverlay) return;
  swRevealOverlay.classList.remove("is-open", "is-floating");
  swRevealOverlay.setAttribute("aria-hidden", "true");
  stopSwMotes();
}

// True Spring-Damper Lever Snap-Back Physics
function releaseSwLeverSpring(triggerSpinAfter) {
  if (swLeverRaf) cancelAnimationFrame(swLeverRaf);
  if (triggerSpinAfter) launchSwSpin();

  if (isSwMotionOff()) {
    swLeverPos = 0;
    swLeverVel = 0;
    renderSwLeverVisual(0);
    return;
  }
  swLeverVel = -0.6;
  let lastT = performance.now();
  function stepSpring(now) {
    const dt = Math.min(0.032, (now - lastT) / 1000);
    lastT = now;
    const k = 210; // spring stiffness
    const c = 14.5; // viscous damping -> crisp overshoot + bounce
    const acc = -k * swLeverPos - c * swLeverVel;
    swLeverVel += acc * dt;
    swLeverPos += swLeverVel * dt;
    renderSwLeverVisual(swLeverPos);
    if (Math.abs(swLeverPos) < 0.004 && Math.abs(swLeverVel) < 0.02) {
      swLeverPos = 0;
      swLeverVel = 0;
      renderSwLeverVisual(0);
      swLeverRaf = null;
      return;
    }
    swLeverRaf = requestAnimationFrame(stepSpring);
  }
  swLeverRaf = requestAnimationFrame(stepSpring);
}

function triggerSwLeverTapPull() {
  if (swSpinning || swState.lockedIndex !== null) return;
  if (isSwMotionOff()) {
    launchSwSpin();
    return;
  }
  if (swLeverRaf) cancelAnimationFrame(swLeverRaf);
  const startT = performance.now();
  function stepAutoPull(now) {
    const t = (now - startT) / 1000;
    if (t < 0.11) {
      // Anticipation lift slightly upward
      swLeverPos = -0.14 * Math.sin((t / 0.11) * Math.PI);
      renderSwLeverVisual(swLeverPos);
      swLeverRaf = requestAnimationFrame(stepAutoPull);
    } else if (t < 0.36) {
      // Glide downward under resistance
      const p = (t - 0.11) / 0.25;
      const eased = 1 - Math.pow(1 - p, 2.2);
      swLeverPos = eased;
      renderSwLeverVisual(swLeverPos);
      swLeverRaf = requestAnimationFrame(stepAutoPull);
    } else {
      swLeverPos = 1;
      renderSwLeverVisual(1);
      releaseSwLeverSpring(true);
    }
  }
  swLeverRaf = requestAnimationFrame(stepAutoPull);
}

// Spin Physics: 20 unique slats, velocity-proportional motion blur, overshoot & settle bounce
function launchSwSpin() {
  if (swSpinning || swState.lockedIndex !== null) return;
  const N = SCRIPTURE_WHEEL_20.length;
  const chosenIdx = Math.floor(Math.random() * N);
  swState.lockedIndex = chosenIdx;
  saveScriptureWheelState();

  if (isSwMotionOff()) {
    swWheelPos = chosenIdx;
    renderSwDrum(swWheelPos, 0);
    syncSwLockUI();
    openScripturePapyrusReveal(chosenIdx);
    return;
  }

  swSpinning = true;
  syncSwLockUI();
  playSwHarpGlissando();

  const startPos = swWheelPos;
  const currentMod = ((startPos % N) + N) % N;
  let deltaToTarget = chosenIdx - currentMod;
  if (deltaToTarget < 0) deltaToTarget += N;
  const extraRevs = 3 + Math.floor(Math.random() * 2); // 3-4 full revolutions (60-80 slats)
  const totalDist = extraRevs * N + deltaToTarget;
  const targetPos = startPos + totalDist;

  const spinDur = 3.25; // seconds for main deceleration
  const settleDur = 0.65; // seconds for overshoot + damped bounce settle
  const overshootSlats = 0.28;
  const t0 = performance.now();
  let prevTickInt = Math.floor(startPos);
  let prevPos = startPos;

  function stepSpin(now) {
    const elapsed = (now - t0) / 1000;
    let nextPos = targetPos;
    if (elapsed < spinDur) {
      const u = elapsed / spinDur;
      // Quartic ease-out overshooting slightly to targetPos + overshootSlats
      const eased = 1 - Math.pow(1 - u, 3.6);
      nextPos = startPos + (totalDist + overshootSlats) * eased;
    } else if (elapsed < spinDur + settleDur) {
      const v = (elapsed - spinDur) / settleDur;
      // Damped cosine settle from +overshootSlats to 0
      const damp = Math.exp(-5.2 * v) * Math.cos(v * Math.PI * 1.5);
      nextPos = targetPos + overshootSlats * damp;
    } else {
      swWheelPos = chosenIdx;
      swSpinning = false;
      renderSwDrum(swWheelPos, 0);
      syncSwLockUI();
      setTimeout(() => openScripturePapyrusReveal(chosenIdx), 240);
      swSpinRaf = null;
      return;
    }

    const vel = Math.abs(nextPos - prevPos) * 60; // slats per second
    const blurPx = Math.min(4.2, Math.max(0, (vel - 6) * 0.14));
    // Silent smooth spin (King's Quest III harp glissando + piano chord resolution)
    prevPos = nextPos;
    swWheelPos = nextPos;
    renderSwDrum(nextPos, blurPx);
    swSpinRaf = requestAnimationFrame(stepSpin);
  }
  swSpinRaf = requestAnimationFrame(stepSpin);
}

if (swLeverMount) {
  let dragMoved = false;
  swLeverMount.addEventListener("pointerdown", (e) => {
    if (swSpinning || swState.lockedIndex !== null) return;
    e.preventDefault();
    swLeverDragging = true;
    dragMoved = false;
    swLeverDragStartY = e.clientY;
    if (swLeverMount.setPointerCapture) swLeverMount.setPointerCapture(e.pointerId);
  });
  swLeverMount.addEventListener("pointermove", (e) => {
    if (!swLeverDragging) return;
    const dy = e.clientY - swLeverDragStartY;
    if (Math.abs(dy) > 8) dragMoved = true;
    const slotH = swLeverMount.clientHeight || 160;
    swLeverPos = Math.max(-0.1, Math.min(1, dy / (slotH * 0.72)));
    renderSwLeverVisual(swLeverPos);
  });
  const finishDrag = () => {
    if (!swLeverDragging) return;
    swLeverDragging = false;
    if (!dragMoved) {
      triggerSwLeverTapPull();
    } else if (swLeverPos >= 0.48) {
      releaseSwLeverSpring(true);
    } else {
      releaseSwLeverSpring(false);
    }
  };
  swLeverMount.addEventListener("pointerup", finishDrag);
  swLeverMount.addEventListener("pointercancel", finishDrag);
  swLeverMount.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      triggerSwLeverTapPull();
    }
  });
}

if (swLockedHit) {
  swLockedHit.addEventListener("click", () => {
    if (swState.lockedIndex !== null && !swSpinning) {
      openScripturePapyrusReveal(swState.lockedIndex);
    }
  });
}

if (swResetBtn) {
  swResetBtn.addEventListener("click", () => {
    if (swSpinRaf) { cancelAnimationFrame(swSpinRaf); swSpinRaf = null; }
    swSpinning = false;
    swState.lockedIndex = null;
    saveScriptureWheelState();
    closeScripturePapyrusReveal();
    swLeverPos = 0;
    renderSwLeverVisual(0);
    renderSwDrum(swWheelPos, 0);
    syncSwLockUI();
  });
}

if (swRevealClose) {
  swRevealClose.addEventListener("click", closeScripturePapyrusReveal);
}
if (swRevealOverlay) {
  swRevealOverlay.addEventListener("click", (e) => {
    if (e.target === swRevealOverlay) closeScripturePapyrusReveal();
  });
}

function renderDailyScripture() {
  if (swState.lockedIndex !== null && !swSpinning) {
    swWheelPos = swState.lockedIndex;
  }
  renderSwLeverVisual(swLeverPos);
  renderSwDrum(swWheelPos, 0);
  syncSwLockUI();
}
renderDailyScripture();
