/* Day Rhythm Hub v4.6.0 — SNES 16-Bit Dove Tap Endless Runner */
"use strict";

// === v4.4.0 DOVE TAP SNES 16-BIT ENDLESS RUNNER (Matt & Annie + Flying Dove) ===
const SNES_HI_KEY = "day_rhythm_snes_runner_hi_v1";
const SNES_SPRITE_URIS = {
  run1: "assets/sprites/snes-run1.png",
  run2: "assets/sprites/snes-run2.png",
  jump: "assets/sprites/snes-jump.png",
  dove: "assets/sprites/dove.png"
};

const snesSprites = { run1: null, run2: null, jump: null, dove: null };
Object.keys(SNES_SPRITE_URIS).forEach((k) => {
  const img = new Image();
  img.src = SNES_SPRITE_URIS[k];
  snesSprites[k] = img;
});

let snesRafId = null;
let snesAudioCtx = null;
let snesMuted = false;
let snesHiScore = 0;
try {
  snesHiScore = Math.max(0, parseInt(window.localStorage.getItem(SNES_HI_KEY) || "0", 10) || 0);
} catch (e) {}

const snesGame = {
  phase: "ready", // "ready" | "playing" | "gameover"
  score: 0,
  bonus: 0,
  lastMilestone: 0,
  speed: 3.15,
  groundX: 0,
  mesaX: 0,
  duneX: 0,
  tick: 0,
  lastTs: 0,
  player: {
    x: 42,
    y: 0,
    vy: 0,
    w: 44,
    h: 64,
    grounded: true,
    coyoteMs: 0,
    jumpBufMs: 0,
    animFrame: 0,
    animAcc: 0
  },
  obstacles: [],
  nextObsIn: 68,
  dove: { active: false, x: 390, y: 62, frame: 0, frameAcc: 0, nextIn: 240 },
  particles: [],
  stars: Array.from({ length: 24 }, (_, i) => ({
    x: (i * 47 + 19) % 360,
    y: 12 + ((i * 29) % 68),
    tw: (i * 0.7) % 6.28
  }))
};

const SNES_GROUND_Y = 186;

function snesPlayTone(freq, dur, type, vol, slideTo) {
  if (snesMuted) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!snesAudioCtx) snesAudioCtx = new AC();
    if (snesAudioCtx.state === "suspended") snesAudioCtx.resume();
    const now = snesAudioCtx.currentTime;
    const osc = snesAudioCtx.createOscillator();
    const gain = snesAudioCtx.createGain();
    osc.type = type || "square";
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
    gain.gain.setValueAtTime(vol || 0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(snesAudioCtx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.01);
  } catch (e) {}
}

function snesSfxJump() { snesPlayTone(290, 0.11, "square", 0.07, 620); }
function snesSfxBonus() {
  snesPlayTone(587, 0.07, "square", 0.07, 784);
  setTimeout(() => snesPlayTone(880, 0.11, "triangle", 0.09, 1175), 65);
}
function snesSfxMilestone() {
  snesPlayTone(523, 0.07, "square", 0.06);
  setTimeout(() => snesPlayTone(659, 0.07, "square", 0.06), 70);
  setTimeout(() => snesPlayTone(784, 0.12, "square", 0.07), 140);
}
function snesSfxHit() {
  snesPlayTone(220, 0.14, "sawtooth", 0.09, 90);
  setTimeout(() => snesPlayTone(110, 0.22, "sawtooth", 0.08, 52), 110);
}

function formatSnesScore(n) {
  return String(Math.min(99999, Math.max(0, Math.floor(n)))).padStart(5, "0");
}

function syncSnesHud() {
  const hiEl = document.getElementById("snesHiScore");
  const curEl = document.getElementById("snesCurScore");
  if (hiEl) hiEl.textContent = "HI " + formatSnesScore(snesHiScore);
  if (curEl) curEl.textContent = formatSnesScore(snesGame.score + snesGame.bonus);
}

function spawnSnesDust(x, y, count, color) {
  for (let i = 0; i < count; i++) {
    snesGame.particles.push({
      x: x + (Math.random() - 0.5) * 10,
      y: y - Math.random() * 4,
      vx: -1.2 - Math.random() * 1.6,
      vy: -0.6 - Math.random() * 1.8,
      life: 16 + Math.random() * 12,
      maxLife: 28,
      size: Math.random() < 0.5 ? 2 : 3,
      color: color || "#e8c884"
    });
  }
}

function resetSnesGame(startImmediately) {
  snesGame.phase = startImmediately ? "playing" : "ready";
  snesGame.score = 0;
  snesGame.bonus = 0;
  snesGame.lastMilestone = 0;
  snesGame.speed = 3.15;
  snesGame.tick = 0;
  snesGame.lastTs = performance.now();
  snesGame.player.y = SNES_GROUND_Y - snesGame.player.h;
  snesGame.player.vy = 0;
  snesGame.player.grounded = true;
  snesGame.player.coyoteMs = 0;
  snesGame.player.jumpBufMs = 0;
  snesGame.player.animFrame = 0;
  snesGame.obstacles = [];
  snesGame.nextObsIn = 65;
  snesGame.dove = { active: false, x: 390, y: 66, frame: 0, frameAcc: 0, nextIn: 210 };
  snesGame.particles = [];

  const stOv = document.getElementById("snesStartOverlay");
  const goOv = document.getElementById("snesGameOverOverlay");
  if (stOv) stOv.classList.toggle("hidden", startImmediately);
  if (goOv) goOv.classList.add("hidden");
  syncSnesHud();
}

function triggerSnesJump() {
  if (snesGame.phase === "ready") {
    resetSnesGame(true);
    doSnesJumpImpulse();
    return;
  }
  if (snesGame.phase === "gameover") {
    resetSnesGame(true);
    return;
  }
  snesGame.player.jumpBufMs = 110;
  if (snesGame.player.grounded || snesGame.player.coyoteMs > 0) {
    doSnesJumpImpulse();
  }
}

function doSnesJumpImpulse() {
  snesGame.player.vy = -8.85;
  snesGame.player.grounded = false;
  snesGame.player.coyoteMs = 0;
  snesGame.player.jumpBufMs = 0;
  spawnSnesDust(snesGame.player.x + 18, SNES_GROUND_Y, 6, "#f4d890");
  snesSfxJump();
}

function showSnesBonusPop() {
  const pop = document.getElementById("snesBonusPop");
  if (!pop) return;
  pop.classList.remove("hidden");
  pop.classList.remove("is-pop");
  void pop.offsetWidth;
  pop.classList.add("is-pop");
  clearTimeout(pop._t);
  pop._t = setTimeout(() => pop.classList.add("hidden"), 900);
}

function spawnSnesObstacle() {
  const types = ["cactus_tall", "cactus_double", "cactus_cluster", "rock_pillar"];
  const kind = types[Math.floor(Math.random() * types.length)];
  let w = 18, h = 34;
  if (kind === "cactus_double") { w = 28; h = 30; }
  else if (kind === "cactus_cluster") { w = 34; h = 24; }
  else if (kind === "rock_pillar") { w = 24; h = 28; }
  snesGame.obstacles.push({
    kind,
    x: 372,
    y: SNES_GROUND_Y - h,
    w,
    h
  });
}

function drawPixelCactus(ctx, ob) {
  const x = Math.round(ob.x), y = Math.round(ob.y);
  if (ob.kind === "rock_pillar") {
    // 16-bit desert sandstone rock
    ctx.fillStyle = "#8a5234";
    ctx.fillRect(x + 2, y + 4, ob.w - 4, ob.h - 4);
    ctx.fillStyle = "#b87648";
    ctx.fillRect(x + 4, y + 2, ob.w - 10, ob.h - 6);
    ctx.fillStyle = "#e0a46a";
    ctx.fillRect(x + 6, y, ob.w - 14, 6);
    ctx.fillStyle = "#4d2a1a";
    ctx.fillRect(x + ob.w - 6, y + 6, 4, ob.h - 6);
    return;
  }
  const drawSingle = (cx, cy, h) => {
    // Main trunk
    ctx.fillStyle = "#1e5c36";
    ctx.fillRect(cx + 4, cy, 8, h);
    ctx.fillStyle = "#349454";
    ctx.fillRect(cx + 5, cy + 1, 5, h - 2);
    ctx.fillStyle = "#62cc78";
    ctx.fillRect(cx + 6, cy + 2, 2, h - 4);
    // Left arm
    ctx.fillStyle = "#1e5c36";
    ctx.fillRect(cx, cy + 8, 5, 4);
    ctx.fillRect(cx, cy + 4, 4, 8);
    ctx.fillStyle = "#349454";
    ctx.fillRect(cx + 1, cy + 5, 2, 6);
    // Right arm
    ctx.fillStyle = "#1e5c36";
    ctx.fillRect(cx + 11, cy + 12, 5, 4);
    ctx.fillRect(cx + 12, cy + 7, 4, 9);
    ctx.fillStyle = "#349454";
    ctx.fillRect(cx + 13, cy + 8, 2, 7);
  };
  if (ob.kind === "cactus_tall") {
    drawSingle(x + 1, y, ob.h);
  } else if (ob.kind === "cactus_double") {
    drawSingle(x, y, ob.h);
    drawSingle(x + 12, y + 6, ob.h - 6);
  } else {
    drawSingle(x, y + 4, ob.h - 4);
    drawSingle(x + 10, y, ob.h);
    drawSingle(x + 20, y + 6, ob.h - 6);
  }
}

function stepSnesRunner(ts) {
  if (activeScreen !== "runner") {
    snesRafId = null;
    return;
  }
  const canvas = document.getElementById("snesRunnerCanvas");
  if (!canvas) {
    snesRafId = null;
    return;
  }
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  const dtMs = Math.min(34, Math.max(8, ts - (snesGame.lastTs || ts)));
  snesGame.lastTs = ts;
  const dt = dtMs / 16.667;
  snesGame.tick += dt;

  // Update physics if playing
  if (snesGame.phase === "playing") {
    snesGame.speed = Math.min(6.9, 3.15 + (snesGame.score + snesGame.bonus) * 0.0022);
    snesGame.groundX = (snesGame.groundX + snesGame.speed * dt) % 24;
    snesGame.duneX = (snesGame.duneX + snesGame.speed * 0.35 * dt) % 120;
    snesGame.mesaX = (snesGame.mesaX + snesGame.speed * 0.14 * dt) % 180;

    snesGame.score += 0.18 * snesGame.speed * dt;
    const totalScore = Math.floor(snesGame.score + snesGame.bonus);
    if (totalScore > 0 && Math.floor(totalScore / 100) > snesGame.lastMilestone) {
      snesGame.lastMilestone = Math.floor(totalScore / 100);
      snesSfxMilestone();
    }

    // Player physics
    const p = snesGame.player;
    if (p.coyoteMs > 0) p.coyoteMs = Math.max(0, p.coyoteMs - dtMs);
    if (p.jumpBufMs > 0) p.jumpBufMs = Math.max(0, p.jumpBufMs - dtMs);

    const wasGrounded = p.grounded;
    p.vy += 0.48 * dt;
    p.y += p.vy * dt;
    if (p.y >= SNES_GROUND_Y - p.h) {
      p.y = SNES_GROUND_Y - p.h;
      p.vy = 0;
      p.grounded = true;
      if (!wasGrounded) {
        spawnSnesDust(p.x + 18, SNES_GROUND_Y, 5, "#d8b468");
      }
      if (p.jumpBufMs > 0) doSnesJumpImpulse();
    } else {
      if (wasGrounded) p.coyoteMs = 75;
      p.grounded = false;
    }

    p.animAcc += dtMs;
    if (p.animAcc >= Math.max(85, 165 - snesGame.speed * 11)) {
      p.animAcc = 0;
      p.animFrame = 1 - p.animFrame;
      if (p.grounded && Math.random() < 0.55) {
        spawnSnesDust(p.x + 10, SNES_GROUND_Y, 2, "rgba(232, 200, 132, 0.85)");
      }
    }

    // Obstacles
    snesGame.nextObsIn -= snesGame.speed * dt;
    if (snesGame.nextObsIn <= 0) {
      spawnSnesObstacle();
      const minGap = Math.max(118, 178 - snesGame.speed * 7);
      snesGame.nextObsIn = minGap + Math.random() * 96;
    }
    for (let i = snesGame.obstacles.length - 1; i >= 0; i--) {
      const ob = snesGame.obstacles[i];
      ob.x -= snesGame.speed * dt;
      if (ob.x + ob.w < -10) {
        snesGame.obstacles.splice(i, 1);
        continue;
      }
      // Fair inset arcade hitbox
      const px1 = p.x + 11, px2 = p.x + p.w - 11;
      const py1 = p.y + 10, py2 = p.y + p.h - 4;
      const ox1 = ob.x + 4, ox2 = ob.x + ob.w - 4;
      const oy1 = ob.y + 4, oy2 = ob.y + ob.h;
      if (px1 < ox2 && px2 > ox1 && py1 < oy2 && py2 > oy1) {
        // Hit! Game Over
        snesGame.phase = "gameover";
        snesSfxHit();
        spawnSnesDust(p.x + 22, p.y + 34, 14, "#ff9aa2");
        const finalScore = Math.floor(snesGame.score + snesGame.bonus);
        const isNewBest = finalScore > snesHiScore;
        if (isNewBest) {
          snesHiScore = finalScore;
          try { window.localStorage.setItem(SNES_HI_KEY, String(snesHiScore)); } catch (e) {}
        }
        const goOv = document.getElementById("snesGameOverOverlay");
        const goSc = document.getElementById("snesGoScore");
        const goBest = document.getElementById("snesGoBest");
        const nbEl = document.getElementById("snesNewBestBadge");
        if (goSc) goSc.textContent = formatSnesScore(finalScore);
        if (goBest) goBest.textContent = formatSnesScore(snesHiScore);
        if (nbEl) nbEl.classList.toggle("hidden", !isNewBest);
        if (goOv) goOv.classList.remove("hidden");
      }
    }

    // Flying 4-frame SNES Dove (bonus tag!)
    const dv = snesGame.dove;
    if (!dv.active) {
      dv.nextIn -= dt;
      if (dv.nextIn <= 0) {
        dv.active = true;
        dv.x = 380;
        dv.y = 58 + Math.random() * 44;
        dv.frame = 0;
      }
    } else {
      dv.x -= (snesGame.speed * 0.78 + 0.9) * dt;
      dv.y += Math.sin(snesGame.tick * 0.14) * 0.45;
      dv.frameAcc += dtMs;
      if (dv.frameAcc >= 105) {
        dv.frameAcc = 0;
        dv.frame = (dv.frame + 1) % 4;
      }
      // Check bonus tag by jumping Matt
      if (p.x < dv.x + 34 && p.x + p.w > dv.x && p.y < dv.y + 24 && p.y + p.h > dv.y) {
        snesGame.bonus += 25;
        dv.active = false;
        dv.nextIn = 260 + Math.random() * 180;
        spawnSnesDust(dv.x + 16, dv.y + 12, 12, "#fff2a8");
        snesSfxBonus();
        showSnesBonusPop();
      } else if (dv.x < -44) {
        dv.active = false;
        dv.nextIn = 220 + Math.random() * 180;
      }
    }

    syncSnesHud();
  }

  // Update particles
  for (let i = snesGame.particles.length - 1; i >= 0; i--) {
    const pt = snesGame.particles[i];
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy += 0.08 * dt;
    pt.life -= dt;
    if (pt.life <= 0) snesGame.particles.splice(i, 1);
  }

  // === RENDER 16-BIT SNES SCENE ===
  // 1. Banded twilight-gold SNES sky
  const skyBands = [
    [0, 34, "#10142c"],
    [34, 34, "#1b1f44"],
    [68, 32, "#2f2754"],
    [100, 30, "#54345c"],
    [130, 26, "#8a484c"],
    [156, 30, "#c87846"]
  ];
  skyBands.forEach(([by, bh, col]) => {
    ctx.fillStyle = col;
    ctx.fillRect(0, by, 360, bh);
  });

  // Pixel stars
  snesGame.stars.forEach((st) => {
    const alpha = 0.45 + 0.55 * Math.sin(snesGame.tick * 0.06 + st.tw);
    ctx.fillStyle = "rgba(255, 244, 206, " + alpha.toFixed(2) + ")";
    ctx.fillRect(st.x, st.y, 2, 2);
  });

  // 16-bit golden horizon sun
  ctx.fillStyle = "#fce08b";
  ctx.beginPath();
  ctx.arc(286, 146, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#c87846";
  ctx.fillRect(262, 148, 48, 3);
  ctx.fillRect(262, 154, 48, 3);

  // Distant scrolling purple mesas
  ctx.fillStyle = "#2d2240";
  for (let mx = -snesGame.mesaX; mx < 390; mx += 180) {
    const x0 = Math.round(mx);
    ctx.fillRect(x0 + 14, 146, 54, 40);
    ctx.fillRect(x0 + 24, 134, 34, 14);
    ctx.fillRect(x0 + 104, 152, 62, 34);
    ctx.fillRect(x0 + 116, 142, 38, 12);
  }

  // Mid-ground dark desert ridge
  ctx.fillStyle = "#40262c";
  for (let dx = -snesGame.duneX; dx < 400; dx += 120) {
    const x0 = Math.round(dx);
    ctx.fillRect(x0, 168, 120, 18);
    ctx.fillRect(x0 + 18, 162, 46, 8);
    ctx.fillRect(x0 + 78, 164, 34, 6);
  }

  // Ground & 16-bit desert floor
  ctx.fillStyle = "#d99d56";
  ctx.fillRect(0, SNES_GROUND_Y, 360, 3);
  ctx.fillStyle = "#7a4726";
  ctx.fillRect(0, SNES_GROUND_Y + 3, 360, 31);
  ctx.fillStyle = "#522d18";
  for (let gx = -snesGame.groundX; gx < 372; gx += 24) {
    const rx = Math.round(gx);
    ctx.fillRect(rx + 2, SNES_GROUND_Y + 8, 8, 2);
    ctx.fillRect(rx + 14, SNES_GROUND_Y + 16, 6, 2);
    ctx.fillRect(rx + 6, SNES_GROUND_Y + 24, 10, 2);
  }

  // Enforce 100% opaque, crisp pixel rendering for all sprites & obstacles
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";

  // Flying 4-frame SNES Dove in sky (integer source & destination coords)
  if (snesGame.dove.active && snesSprites.dove && snesSprites.dove.complete) {
    const dv = snesGame.dove;
    const sx = Math.floor(dv.frame) * 36;
    ctx.drawImage(snesSprites.dove, sx, 0, 36, 26, Math.floor(dv.x), Math.floor(dv.y), 36, 26);
  }

  // Obstacles
  snesGame.obstacles.forEach((ob) => drawPixelCactus(ctx, ob));

  // Player shadow on ground
  const p = snesGame.player;
  const airFrac = Math.max(0.35, 1 - (SNES_GROUND_Y - p.h - p.y) / 110);
  ctx.fillStyle = "rgba(18, 10, 8, 0.48)";
  ctx.beginPath();
  ctx.ellipse(Math.round(p.x + p.w * 0.5), SNES_GROUND_Y + 2, 16 * airFrac, 3.5 * airFrac, 0, 0, Math.PI * 2);
  ctx.fill();

  // Draw playable Matt & Annie sprite (100% solid opaque, integer coords)
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  const spr = !p.grounded ? snesSprites.jump : (p.animFrame === 0 ? snesSprites.run1 : snesSprites.run2);
  const bobY = (p.grounded && snesGame.phase === "playing" && p.animFrame === 1) ? -2 : 0;
  if (spr && spr.complete && spr.naturalWidth > 0) {
    const drawH = Math.round(p.h);
    const drawW = Math.round((spr.naturalWidth / spr.naturalHeight) * drawH);
    const dx = Math.floor(p.x + (p.w - drawW) * 0.5);
    const dy = Math.floor(p.y + bobY);
    ctx.drawImage(spr, 0, 0, spr.naturalWidth, spr.naturalHeight, dx, dy, drawW, drawH);
  } else {
    ctx.fillStyle = "#f4d684";
    ctx.fillRect(Math.floor(p.x), Math.floor(p.y), Math.round(p.w), Math.round(p.h));
  }

  // Particles
  snesGame.particles.forEach((pt) => {
    ctx.fillStyle = pt.color;
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
  });
  ctx.globalAlpha = 1;

  snesRafId = requestAnimationFrame(stepSnesRunner);
}

function stopSnesRunnerLoop() {
  if (snesRafId) {
    cancelAnimationFrame(snesRafId);
    snesRafId = null;
  }
}

function initSnesRunnerView() {
  stopSnesRunnerLoop();
  resetSnesGame(false);
  snesGame.lastTs = performance.now();
  snesRafId = requestAnimationFrame(stepSnesRunner);
}

function openSnesRunnerScreen() {
  if (typeof showScreen === "function") {
    showScreen("runner");
  }
}

(function bindSnesRunnerOnce() {
  const canvas = document.getElementById("snesRunnerCanvas");
  const startBtn = document.getElementById("snesStartBtn");
  const restartBtn = document.getElementById("snesRestartBtn");
  const jumpBtn = document.getElementById("snesJumpBtn");
  const muteBtn = document.getElementById("snesMuteBtn");
  const exitBtn = document.getElementById("snesExitBtn");

  if (canvas) {
    canvas.addEventListener("pointerdown", (ev) => {
      ev.preventDefault();
      triggerSnesJump();
    });
  }
  if (startBtn) {
    startBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      resetSnesGame(true);
      doSnesJumpImpulse();
    });
  }
  if (restartBtn) {
    restartBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      resetSnesGame(true);
    });
  }
  if (jumpBtn) {
    jumpBtn.addEventListener("pointerdown", (ev) => {
      ev.preventDefault();
      triggerSnesJump();
    });
  }
  if (muteBtn) {
    muteBtn.addEventListener("click", () => {
      snesMuted = !snesMuted;
      muteBtn.setAttribute("aria-pressed", String(snesMuted));
      muteBtn.textContent = snesMuted ? "🔇" : "🔊";
    });
  }
  if (exitBtn) {
    exitBtn.addEventListener("click", () => {
      const backBtn = document.getElementById("globalBackBtn");
      if (backBtn) backBtn.click();
      else if (typeof showScreen === "function") showScreen("hub");
    });
  }
  window.addEventListener("keydown", (ev) => {
    if (activeScreen !== "runner") return;
    if (ev.code === "Space" || ev.code === "ArrowUp" || ev.code === "KeyW") {
      ev.preventDefault();
      triggerSnesJump();
    }
  });
})();

// Strict previous-screen Back behavior (v4.2.16 navHistory stack)
if (globalBackBtn) {
  globalBackBtn.addEventListener("click", () => {
    navigateBackOneStep();
  });
}

// Unified Global Schedule Override (Syncs Daily Rhythm <-> To-Do List)
const GLOBAL_SCHEDULE_KEY = "day_rhythm_global_schedule_v1";
function loadGlobalScheduleMode() {
  try {
    const raw = window.localStorage.getItem(GLOBAL_SCHEDULE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}
function saveGlobalScheduleMode(rhythmKey) {
  try {
    window.localStorage.setItem(GLOBAL_SCHEDULE_KEY, JSON.stringify({ rhythmKey: rhythmKey || "auto" }));
  } catch (e) {}
}
function syncGlobalScheduleFromTodo(todoOptKey) {
  if (todoOptKey === "saturday") {
    state.scheduleOverride = "sat_work";
  } else if (todoOptKey === "monday") {
    state.scheduleOverride = "mon";
  } else if (todoOptKey === "auto") {
    state.scheduleOverride = "auto";
  } else {
    return;
  }
  saveGlobalScheduleMode(state.scheduleOverride);
  saveState();
  if (typeof renderOverrideUI === "function") renderOverrideUI();
  updateTabBadges();
  renderExtrasProgress();
  renderChecklist(false);
  renderInlineSpecials();
}
const rhythmOvPillsEl = document.getElementById("rhythmOverridePills");
if (rhythmOvPillsEl) {
  rhythmOvPillsEl.addEventListener("click", () => {
    setTimeout(() => {
      saveGlobalScheduleMode(state.scheduleOverride);
      if (state.scheduleOverride === "sat_work" || state.scheduleOverride === "sat_off") {
        todoState.scheduleOverride = "saturday";
      } else if (state.scheduleOverride === "mon") {
        todoState.scheduleOverride = "monday";
      } else if (state.scheduleOverride === "auto") {
        todoState.scheduleOverride = "auto";
      }
      saveTodoState();
      syncTodoOverrideUI();
      renderTodoList();
    }, 0);
  });
}
const rhythmOvResetEl = document.getElementById("rhythmOverrideReset");
if (rhythmOvResetEl) {
  rhythmOvResetEl.addEventListener("click", () => {
    saveGlobalScheduleMode("auto");
    todoState.scheduleOverride = "auto";
    saveTodoState();
    syncTodoOverrideUI();
    renderTodoList();
  });
}
(function hydrateGlobalSchedule() {
  const saved = loadGlobalScheduleMode();
  if (saved && saved.rhythmKey && state.scheduleOverride !== saved.rhythmKey) {
    state.scheduleOverride = saved.rhythmKey;
  }
})();

// Single Source of Truth: Future Car Parts (Reference <-> Budget Shopping/Wishlist)
function openBudgetShoppingFutureParts() {
  showScreen("budget", true);
  const wlBtn = document.getElementById("budgetModeWishlist");
  if (wlBtn) wlBtn.click();
  setTimeout(() => {
    const headers = Array.from(document.querySelectorAll("#wishlistList .group-header, #budgetWishlistView .group-header"));
    const target = headers.find((el) => /future parts/i.test(el.textContent || ""));
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  }, 80);
}

const refOpenShoppingPartsBtn = document.getElementById("refOpenShoppingPartsBtn");
if (refOpenShoppingPartsBtn) {
  refOpenShoppingPartsBtn.addEventListener("click", openBudgetShoppingFutureParts);
}

function renderRefFutureParts() {
  const tbody = document.getElementById("refFuturePartsBody");
  const countEl = document.getElementById("refFuturePartsCount");
  if (!tbody) return;
  const parts = (wishlistItems || []).filter((w) => w.cat === "car_future");
  if (countEl) {
    const openCnt = parts.filter((p) => !p.checked).length;
    countEl.textContent = openCnt + "/" + parts.length + " open";
  }
  tbody.innerHTML = "";
  parts.forEach((p) => {
    const tr = document.createElement("tr");
    tr.className = "ref-part-row" + (p.checked ? " is-checked" : "");
    const th = document.createElement("th");
    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.className = "ref-part-check";
    cb.checked = !!p.checked;
    cb.setAttribute("aria-label", "Toggle " + p.name);
    cb.addEventListener("change", () => {
      p.checked = cb.checked;
      saveWishlist();
      renderWishlist();
    });
    th.appendChild(cb);
    th.appendChild(document.createTextNode((p.emoji || "🔧") + " " + p.name));

    const td = document.createElement("td");
    const priceTxt = p.price > 0 ? ("~$" + p.price) : "TBD";
    td.innerHTML = (p.note ? ("<strong>" + p.note + "</strong> • ") : "") + priceTxt;
    tr.append(th, td);
    tbody.appendChild(tr);
  });
}

// One-Tap To-Do -> Shop Cross-Link
function sendTodoToWishlist(todoItem) {
  if (!todoItem) return;
  const cleanName = String(todoItem.text || "").trim();
  if (!cleanName) return;
  const exists = wishlistItems.some((w) => (w.name || "").toLowerCase() === cleanName.toLowerCase());
  if (!exists) {
    let targetCat = "home_personal";
    if (todoItem.cat === "car_body") targetCat = "car_interior";
    else if (todoItem.cat === "car_maint") targetCat = "car_future";
    wishlistItems.unshift({
      id: "w_todo_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      emoji: todoItem.emoji || "🛍️",
      name: cleanName,
      price: 0,
      note: "From To-Do",
      cat: targetCat,
      prio: "med",
      checked: false
    });
    saveWishlist();
    renderWishlist();
  }
  showActionToast((exists ? "Already in Shopping: " : "Added to Shopping: ") + cleanName, "Open Shopping →", () => {
    showScreen("budget", true);
    const wlBtn = document.getElementById("budgetModeWishlist");
    if (wlBtn) wlBtn.click();
  });
}

// Upcoming Important Dates Chip inside Daily Rhythm
const UPCOMING_IMP_DATES = [
  { emoji: "⚖️", label: "Lawsuit", dateIso: "2027-01-12", display: "Jan 12" },
  { emoji: "🏛️", label: "Assault Victim (ADA Luis Echeveria)", dateIso: "2027-01-15", display: "Jan 15" },
  { emoji: "🚦", label: "Traffic Court", dateIso: "2027-03-15", display: "Mar 15" }
];
function renderRhythmImportantDateChip() {
  const chip = document.getElementById("rhythmNextImpDateChip");
  if (!chip) return;
  const todayDt = parseDateKeyLocal(TODAY.dateKey);
  const upcoming = UPCOMING_IMP_DATES
    .map((d) => {
      const targetDt = parseDateKeyLocal(d.dateIso);
      const diffDays = Math.round((targetDt.getTime() - todayDt.getTime()) / 86400000);
      return Object.assign({}, d, { diffDays });
    })
    .filter((d) => d.diffDays >= 0)
    .sort((a, b) => a.diffDays - b.diffDays);

  if (!upcoming.length) {
    chip.classList.add("hidden");
    return;
  }
  const next = upcoming[0];
  const cd = next.diffDays === 0 ? "Today!" : (next.diffDays === 1 ? "Tomorrow" : ("in " + next.diffDays + "d"));
  chip.innerHTML = '<span>' + next.emoji + ' Next Important Date: <strong>' + next.label + '</strong> • ' + next.display + ' (' + cd + ')</span><span class="rhythm-imp-chip-arrow">To-Do →</span>';
  chip.classList.remove("hidden");
}
const rhythmImpChipBtn = document.getElementById("rhythmNextImpDateChip");
if (rhythmImpChipBtn) {
  rhythmImpChipBtn.addEventListener("click", () => {
    showScreen("todo", true);
  });
}

// Initialize V5 shared shell & synced views
renderRefFutureParts();
renderRhythmImportantDateChip();
syncGlobalShell(activeScreen || "hub");


// Initialize on Parent Hub landing view
document.body.dataset.screen = "hub";
updateSpencerianClock();
syncMotionButton();
refreshHubStats();
renderProcurementView();
renderTodoList();
renderBudgetScreen();
