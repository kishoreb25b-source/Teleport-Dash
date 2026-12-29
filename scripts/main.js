const LEVELS = [
  { id: 1, name: "Outer Deck", difficulty: "Easy" },
  { id: 2, name: "Laser Corridor", difficulty: "Medium" },
  { id: 3, name: "Shattered Bridge", difficulty: "Medium" },
  { id: 4, name: "Drone Foundry", difficulty: "Hard" },
  { id: 5, name: "Chrono Spire", difficulty: "Hard" },
];

const state = {
  playerName: localStorage.getItem("td_playerName") || "",
  unlockedLevel: Number(localStorage.getItem("td_unlockedLevel")) || 1,
  sfxEnabled: localStorage.getItem("td_sfx") !== "false",
  musicEnabled: localStorage.getItem("td_music") !== "false",
  volume: localStorage.getItem("td_volume") !== null ? Number(localStorage.getItem("td_volume")) : 0.7,
  muted: localStorage.getItem("td_muted") === "true",
  currentLevel: 1,
  elapsedTime: 0,
  score: 0,
  shardsCollected: 0,
  levelCleared: false,
  paused: false,
  gameOver: false,
  inGame: false,
  rafId: null,
};

const player = {
  x: 120,
  y: 378,
  width: 28,
  height: 42,
  vx: 0,
  vy: 0,
  speed: 260,
  jumpForce: -460,
  gravity: 1200,
  onGround: true,
  facing: 1,
  animTimer: 0,
  bobOffset: 0,
  thrusterGlow: 0.8,
  standingPlatform: null,
  teleportRange: 180,
  teleportCooldown: 0.35,
  teleportTimer: 0,
  energy: 100,
  maxEnergy: 100,
  teleportCost: 35,
  energyRegenRate: 20,
  hp: 3,
  maxHp: 3,
  lives: 3,
  maxLives: 3,
  invulnTimer: 0,
  spawnX: 120,
  spawnY: 378,
};

const mouse = {
  x: 0,
  y: 0,
  active: false,
};

let teleportTrail = null;

const screens = {
  start: document.getElementById("screen-start"),
  menu: document.getElementById("screen-menu"),
  levels: document.getElementById("screen-levels"),
  settings: document.getElementById("screen-settings"),
  game: document.getElementById("screen-game"),
};

const nameForm = document.getElementById("name-form");
const nameInput = document.getElementById("player-name-input");
const menuPlayerName = document.getElementById("menu-player-name");
const levelsGrid = document.getElementById("levels-grid");
const sfxToggleBtn = document.getElementById("btn-sfx-toggle");
const musicToggleBtn = document.getElementById("btn-music-toggle");
const volumeSlider = document.getElementById("volume-slider");
const volumeValue = document.getElementById("volume-value");
const muteAllBtn = document.getElementById("btn-mute-all");
const hudLevel = document.getElementById("hud-level");
const hudTimer = document.getElementById("hud-timer");
const overlayClear = document.getElementById("overlay-clear");
const overlayPause = document.getElementById("overlay-pause");
const overlayGameOver = document.getElementById("overlay-gameover");
const clearStats = document.getElementById("clear-stats");
const hudPlayer = document.getElementById("hud-player");
const hudBlinkFill = document.getElementById("hud-blink-fill");
const hudEnergyText = document.getElementById("hud-energy-text");
const hudHp = document.getElementById("hud-hp");
const hudShards = document.getElementById("hud-shards");
const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

const input = {
  left: false,
  right: false,
  jump: false,
  jumpConsumed: false,
};

let PLATFORMS = [];
let OBSTACLES = [];
let ENEMIES = [];
let projectiles = [];
let CHECKPOINTS = [];
let SHARDS = [];
let PORTAL = { x: 755, y: 236, w: 40, h: 44 };
let BOSS = null;
let collectEffects = [];
let particles = [];

function loadLevelData(levelId) {
  if (levelId === 1) {
    // Level 1: Pure Beginner Tutorial (no hazards or enemies)
    PLATFORMS = [
      { x: 0, y: 480, w: 900, h: 40, type: "static" },
      { x: 180, y: 400, w: 180, h: 20, type: "static" },
      { x: 430, y: 330, w: 180, h: 20, type: "static" },
      { x: 690, y: 280, w: 160, h: 20, type: "static" },
    ];
    OBSTACLES = [];
    ENEMIES = [];
    CHECKPOINTS = [{ x: 490, y: 290, w: 18, h: 40, activated: false }];
    SHARDS = [
      { x: 260, y: 360, w: 16, h: 16, collected: false },
      { x: 510, y: 290, w: 16, h: 16, collected: false },
      { x: 760, y: 240, w: 16, h: 16, collected: false },
    ];
    PORTAL = { x: 755, y: 236, w: 40, h: 44 };
  } else if (levelId === 2) {
    // Level 2: Moving Challenge + Lasers & Hazards
    PLATFORMS = [
      { x: 0, y: 480, w: 900, h: 40, type: "static" },
      { x: 60, y: 400, w: 220, h: 20, type: "static" },
      { x: 330, y: 340, w: 150, h: 20, type: "moving", startX: 330, endX: 520, speed: 105, dir: 1, dx: 0 },
      { x: 690, y: 280, w: 160, h: 20, type: "static" },
    ];
    OBSTACLES = [
      { x: 250, y: 440, w: 36, h: 40, type: "block" },
      { x: 520, y: 462, w: 54, h: 18, type: "spike" },
      { x: 400, y: 360, w: 10, h: 120, type: "laser", cycle: 2.4, activeDuration: 1.4, timer: 0, active: true },
      { x: 640, y: 472, w: 48, h: 8, type: "trap" },
    ];
    ENEMIES = [
      { x: 140, y: 368, w: 26, h: 26, type: "drone", startX: 80, endX: 250, speed: 110, dir: 1 },
      { x: 790, y: 248, w: 28, h: 32, type: "turret", fireInterval: 2.0, fireTimer: 1.0 },
    ];
    CHECKPOINTS = [{ x: 460, y: 300, w: 18, h: 40, activated: false }];
    SHARDS = [
      { x: 180, y: 360, w: 16, h: 16, collected: false },
      { x: 410, y: 295, w: 16, h: 16, collected: false },
      { x: 750, y: 240, w: 16, h: 16, collected: false },
    ];
    PORTAL = { x: 755, y: 236, w: 40, h: 44 };
  } else if (levelId === 3) {
    // Level 3: Precision Challenge (Timed Lasers, Narrow Platforms & Chasm)
    PLATFORMS = [
      { x: 0, y: 480, w: 240, h: 40, type: "static" },
      { x: 290, y: 410, w: 110, h: 18, type: "static" },
      { x: 450, y: 345, w: 130, h: 18, type: "moving", startX: 430, endX: 590, speed: 120, dir: 1, dx: 0 },
      { x: 670, y: 275, w: 170, h: 20, type: "static" },
    ];
    OBSTACLES = [
      { x: 180, y: 462, w: 54, h: 18, type: "spike" },
      { x: 340, y: 290, w: 10, h: 120, type: "laser", cycle: 2.0, activeDuration: 1.1, timer: 0, active: true },
      { x: 615, y: 235, w: 10, h: 130, type: "laser", cycle: 2.0, activeDuration: 1.1, timer: 1.0, active: false },
      { x: 690, y: 267, w: 48, h: 8, type: "trap" },
    ];
    ENEMIES = [
      { x: 710, y: 249, w: 26, h: 26, type: "drone", startX: 680, endX: 800, speed: 125, dir: 1 },
    ];
    CHECKPOINTS = [{ x: 335, y: 370, w: 18, h: 40, activated: false }];
    SHARDS = [
      { x: 335, y: 370, w: 16, h: 16, collected: false },
      { x: 510, y: 300, w: 16, h: 16, collected: false },
      { x: 760, y: 235, w: 16, h: 16, collected: false },
    ];
    PORTAL = { x: 785, y: 231, w: 40, h: 44 };
  } else if (levelId === 4) {
    // Level 4: Enemy Challenge (Drones + Turrets + Teleportation + Extra Rewards)
    PLATFORMS = [
      { x: 0, y: 480, w: 300, h: 40, type: "static" },
      { x: 350, y: 410, w: 180, h: 20, type: "static" },
      { x: 580, y: 340, w: 140, h: 20, type: "moving", startX: 540, endX: 680, speed: 125, dir: 1, dx: 0 },
      { x: 180, y: 270, w: 200, h: 20, type: "static" },
      { x: 690, y: 230, w: 180, h: 20, type: "static" },
    ];
    OBSTACLES = [
      { x: 230, y: 440, w: 32, h: 40, type: "block" },
      { x: 420, y: 300, w: 10, h: 110, type: "laser", cycle: 2.2, activeDuration: 1.2, timer: 0, active: true },
      { x: 720, y: 222, w: 48, h: 8, type: "trap" },
    ];
    ENEMIES = [
      { x: 100, y: 454, w: 26, h: 26, type: "drone", startX: 60, endX: 200, speed: 135, dir: 1 },
      { x: 380, y: 384, w: 26, h: 26, type: "drone", startX: 355, endX: 500, speed: 140, dir: -1 },
      { x: 200, y: 238, w: 28, h: 32, type: "turret", fireInterval: 1.8, fireTimer: 0.8 },
      { x: 820, y: 198, w: 28, h: 32, type: "turret", fireInterval: 1.8, fireTimer: 1.5 },
    ];
    CHECKPOINTS = [{ x: 430, y: 370, w: 18, h: 40, activated: false }];
    SHARDS = [
      { x: 140, y: 440, w: 16, h: 16, collected: false },
      { x: 280, y: 370, w: 16, h: 16, collected: false },
      { x: 470, y: 370, w: 16, h: 16, collected: false },
      { x: 610, y: 295, w: 16, h: 16, collected: false },
      { x: 775, y: 190, w: 16, h: 16, collected: false },
    ];
    PORTAL = { x: 790, y: 186, w: 40, h: 44 };
    BOSS = null;
  } else {
    // Level 5: Master Teleport + Final Boss (Chrono Core Guardian)
    PLATFORMS = [
      { x: 0, y: 480, w: 260, h: 40, type: "static" },
      { x: 310, y: 410, w: 140, h: 20, type: "moving", startX: 290, endX: 430, speed: 130, dir: 1, dx: 0 },
      { x: 520, y: 340, w: 160, h: 20, type: "static" },
      { x: 200, y: 250, w: 160, h: 20, type: "static" },
      { x: 640, y: 220, w: 210, h: 20, type: "static" },
    ];
    OBSTACLES = [
      { x: 190, y: 462, w: 54, h: 18, type: "spike" },
      { x: 480, y: 250, w: 10, h: 130, type: "laser", cycle: 1.8, activeDuration: 1.0, timer: 0, active: true },
      { x: 560, y: 332, w: 48, h: 8, type: "trap" },
    ];
    ENEMIES = [
      { x: 540, y: 314, w: 26, h: 26, type: "drone", startX: 525, endX: 650, speed: 145, dir: 1 },
    ];
    CHECKPOINTS = [{ x: 530, y: 300, w: 18, h: 40, activated: false }];
    SHARDS = [
      { x: 140, y: 440, w: 16, h: 16, collected: false },
      { x: 370, y: 370, w: 16, h: 16, collected: false },
      { x: 260, y: 210, w: 16, h: 16, collected: false },
      { x: 600, y: 300, w: 16, h: 16, collected: false },
      { x: 740, y: 180, w: 16, h: 16, collected: false },
    ];
    PORTAL = { x: 790, y: 176, w: 40, h: 44 };
    BOSS = {
      x: 700,
      y: 110,
      w: 54,
      h: 54,
      hp: 5,
      maxHp: 5,
      startX: 620,
      endX: 810,
      speed: 135,
      dir: 1,
      fireInterval: 1.5,
      fireTimer: 1.0,
      hitFlash: 0,
    };
  }
}

let audioCtx = null;
let masterGain = null;
let bgmTimer = null;
let bgmStep = 0;

function ensureAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = audioCtx.createGain();
    masterGain.connect(audioCtx.destination);
    applyMasterVolume();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
}

function applyMasterVolume() {
  if (!masterGain) return;
  masterGain.gain.value = state.muted ? 0 : state.volume;
}

function playSfx(type = "click") {
  if (!state.sfxEnabled || state.muted) return;
  ensureAudio();
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(masterGain);

  if (type === "jump") {
    osc.type = "triangle";
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.12);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.start(now);
    osc.stop(now + 0.13);
  } else if (type === "teleport") {
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(720, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.14);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.start(now);
    osc.stop(now + 0.15);
  } else if (type === "shard") {
    osc.type = "sine";
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.setValueAtTime(880, now + 0.06);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.start(now);
    osc.stop(now + 0.16);
  } else if (type === "hit") {
    osc.type = "square";
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(65, now + 0.18);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    osc.start(now);
    osc.stop(now + 0.19);
  } else {
    osc.type = "sine";
    osc.frequency.setValueAtTime(520, now);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.start(now);
    osc.stop(now + 0.08);
  }
}

function playClickSfx() {
  playSfx("click");
}

function startBgm() {
  if (bgmTimer || !state.musicEnabled) return;
  ensureAudio();
  const notes = [110, 110, 130.81, 146.83, 110, 110, 164.81, 146.83];
  bgmTimer = setInterval(() => {
    if (!state.musicEnabled || state.muted || !audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(notes[bgmStep % notes.length], now);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.22);
    bgmStep++;
  }, 260);
}

function stopBgm() {
  if (bgmTimer) {
    clearInterval(bgmTimer);
    bgmTimer = null;
  }
}

function showScreen(key) {
  Object.values(screens).forEach((el) => el.classList.remove("active"));
  screens[key].classList.add("active");
  state.inGame = key === "game";
  if (!state.inGame && state.rafId) {
    cancelAnimationFrame(state.rafId);
    state.rafId = null;
  }
}

function updateMenuUI() {
  menuPlayerName.textContent = state.playerName || "Runner";
}

function renderLevels() {
  levelsGrid.innerHTML = "";
  LEVELS.forEach((lvl) => {
    const isUnlocked = lvl.id <= state.unlockedLevel;
    const btn = document.createElement("button");
    btn.className = "level-card";
    btn.disabled = !isUnlocked;
    btn.innerHTML = `
      <span class="level-num">Level ${lvl.id}</span>
      <span class="level-diff">${isUnlocked ? lvl.difficulty : "Locked"}</span>
    `;
    if (isUnlocked) {
      btn.addEventListener("click", () => {
        playClickSfx();
        startLevel(lvl.id);
      });
    }
    levelsGrid.appendChild(btn);
  });
}

function updateAudioUI() {
  sfxToggleBtn.textContent = state.sfxEnabled ? "ON" : "OFF";
  sfxToggleBtn.setAttribute("aria-pressed", String(state.sfxEnabled));
  sfxToggleBtn.classList.toggle("off", !state.sfxEnabled);

  if (musicToggleBtn) {
    musicToggleBtn.textContent = state.musicEnabled ? "ON" : "OFF";
    musicToggleBtn.setAttribute("aria-pressed", String(state.musicEnabled));
    musicToggleBtn.classList.toggle("off", !state.musicEnabled);
  }
  if (volumeSlider) {
    volumeSlider.value = String(Math.round(state.volume * 100));
  }
  if (volumeValue) {
    volumeValue.textContent = `${Math.round(state.volume * 100)}%`;
  }
  if (muteAllBtn) {
    muteAllBtn.textContent = state.muted ? "MUTED" : "UNMUTED";
    muteAllBtn.setAttribute("aria-pressed", String(state.muted));
    muteAllBtn.classList.toggle("off", state.muted);
  }
}

function updateHealthHud() {
  if (hudHp) {
    hudHp.textContent = `HP: ${player.hp}/${player.maxHp} | Lives: ${player.lives}`;
  }
}

function updateShardsHud() {
  if (hudShards) {
    hudShards.textContent = `Shards: ${state.shardsCollected}/${SHARDS.length} | Score: ${state.score}`;
  }
}

function resetPlayer(fullReset = false) {
  if (fullReset) {
    player.spawnX = 120;
    player.spawnY = 378;
    player.lives = player.maxLives;
    state.shardsCollected = 0;
    state.score = 0;
    CHECKPOINTS.forEach((cp) => (cp.activated = false));
    SHARDS.forEach((s) => (s.collected = false));
  }
  collectEffects = [];
  particles = [];
  updateShardsHud();
  player.x = player.spawnX;
  player.y = player.spawnY;
  player.vx = 0;
  player.vy = 0;
  player.onGround = true;
  player.facing = 1;
  player.animTimer = 0;
  player.bobOffset = 0;
  player.teleportTimer = 0;
  player.energy = player.maxEnergy;
  player.hp = player.maxHp;
  player.invulnTimer = 0;
  teleportTrail = null;
  projectiles = [];
  if (hudBlinkFill) hudBlinkFill.style.width = "100%";
  if (hudEnergyText) hudEnergyText.textContent = "100%";
  updateHealthHud();
}

function damagePlayer(amount = 1) {
  if (player.invulnTimer > 0) return;
  player.hp = Math.max(0, player.hp - amount);
  player.invulnTimer = 1.0;
  spawnParticles(player.x + player.width / 2, player.y + player.height / 2, "#ff3b5c", 12);
  playSfx("hit");
  if (player.hp <= 0) {
    player.lives -= 1;
    if (player.lives > 0) {
      resetPlayer(false); // Respawn at checkpoint
    } else {
      state.gameOver = true;
      if (overlayGameOver) overlayGameOver.classList.remove("hidden");
    }
  }
}

function startLevel(levelId) {
  state.currentLevel = levelId;
  state.elapsedTime = 0;
  state.levelCleared = false;
  state.paused = false;
  state.gameOver = false;
  if (overlayClear) overlayClear.classList.add("hidden");
  if (overlayPause) overlayPause.classList.add("hidden");
  if (overlayGameOver) overlayGameOver.classList.add("hidden");
  const nextBtn = document.getElementById("btn-next-level");
  if (nextBtn) nextBtn.style.display = levelId < LEVELS.length ? "inline-block" : "none";
  loadLevelData(levelId);
  resetPlayer(true);
  const lvl = LEVELS.find((l) => l.id === levelId);
  hudLevel.textContent = `Level ${lvl.id}: ${lvl.name} (${lvl.difficulty})`;
  hudPlayer.textContent = `Runner: ${state.playerName}`;
  hudTimer.textContent = "0.0s";
  showScreen("game");
  startGameLoop(lvl);
}

function initCanvas() {
  canvas.width = 900;
  canvas.height = 520;
}

function drawBackground() {
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, "#050814");
  grad.addColorStop(1, "#0e1736");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "rgba(0, 229, 255, 0.08)";
  ctx.lineWidth = 1;
  for (let x = 0; x < canvas.width; x += 45) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y < canvas.height; y += 45) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }
}

function getTeleportTarget() {
  const cx = player.x + player.width / 2;
  const cy = player.y + player.height / 2;

  let dx = mouse.active ? mouse.x - cx : player.facing * player.teleportRange;
  let dy = mouse.active ? mouse.y - cy : 0;
  const dist = Math.hypot(dx, dy);

  if (dist > player.teleportRange && dist > 0) {
    dx = (dx / dist) * player.teleportRange;
    dy = (dy / dist) * player.teleportRange;
  }

  const targetX = cx + dx - player.width / 2;
  const targetY = cy + dy - player.height / 2;

  // Validate destination: must be inside canvas and not overlapping any solid
  const inBounds =
    targetX >= 0 &&
    targetX + player.width <= canvas.width &&
    targetY >= 0 &&
    targetY + player.height <= canvas.height;

  const targetBox = { x: targetX, y: targetY, width: player.width, height: player.height };
  const solids = [...PLATFORMS, ...OBSTACLES.filter((o) => o.type === "block")];
  const blocked = solids.some((s) => rectsOverlap(targetBox, s));

  return { x: targetX, y: targetY, valid: inBounds && !blocked };
}

function tryTeleport() {
  if (!state.inGame || player.teleportTimer > 0 || player.energy < player.teleportCost) return;
  const target = getTeleportTarget();
  if (!target.valid) return;

  teleportTrail = {
    x1: player.x + player.width / 2,
    y1: player.y + player.height / 2,
    x2: target.x + player.width / 2,
    y2: target.y + player.height / 2,
    alpha: 1,
  };

  spawnParticles(player.x + player.width / 2, player.y + player.height / 2, "#00e5ff", 10);
  player.x = target.x;
  player.y = target.y;
  spawnParticles(player.x + player.width / 2, player.y + player.height / 2, "#ff2e93", 12);
  player.vy = 0;
  player.energy = Math.max(0, player.energy - player.teleportCost);
  player.teleportTimer = player.teleportCooldown;

  // Damage Final Boss if teleporting close to it
  if (BOSS && BOSS.hp > 0) {
    const bx = BOSS.x + BOSS.w / 2;
    const by = BOSS.y + BOSS.h / 2;
    const px = player.x + player.width / 2;
    const py = player.y + player.height / 2;
    if (Math.hypot(px - bx, py - by) < 95) {
      BOSS.hp -= 1;
      BOSS.hitFlash = 0.25;
      state.score += 200;
      collectEffects.push({ x: bx, y: BOSS.y, text: "BOSS HIT!", alpha: 1, vy: -35 });
      updateShardsHud();
    }
  }

  playSfx("teleport");
}

function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.width > b.x &&
    a.y < b.y + b.h &&
    a.y + a.height > b.y
  );
}

function spawnParticles(x, y, color = "#00e5ff", count = 10) {
  if (particles.length > 60) particles.splice(0, particles.length - 60);
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 40 + Math.random() * 140;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 2 + Math.random() * 3,
      color,
      alpha: 1,
      life: 0.35 + Math.random() * 0.25,
      maxLife: 0.6,
    });
  }
}

function drawParticles() {
  if (particles.length === 0) return;
  ctx.save();
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    ctx.globalAlpha = Math.max(0, p.alpha);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  ctx.restore();
}
function drawPlatforms() {
  PLATFORMS.forEach((p) => {
    ctx.fillStyle = "#162447";
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = p.type === "moving" ? "#ff2e93" : "#00e5ff";
    ctx.fillRect(p.x, p.y, p.w, 3);
  });
}

function drawObstacles() {
  OBSTACLES.forEach((obs) => {
    if (obs.type === "block") {
      ctx.fillStyle = "#1e2f59";
      ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
      ctx.strokeStyle = "#00e5ff";
      ctx.lineWidth = 2;
      ctx.strokeRect(obs.x, obs.y, obs.w, obs.h);
    } else if (obs.type === "spike") {
      ctx.fillStyle = "#ff3b5c";
      const spikes = 3;
      const sw = obs.w / spikes;
      for (let i = 0; i < spikes; i++) {
        const sx = obs.x + i * sw;
        ctx.beginPath();
        ctx.moveTo(sx, obs.y + obs.h);
        ctx.lineTo(sx + sw / 2, obs.y);
        ctx.lineTo(sx + sw, obs.y + obs.h);
        ctx.closePath();
        ctx.fill();
      }
    } else if (obs.type === "laser") {
      // Emitter caps
      ctx.fillStyle = "#3a4c7a";
      ctx.fillRect(obs.x - 3, obs.y - 6, obs.w + 6, 6);
      ctx.fillRect(obs.x - 3, obs.y + obs.h, obs.w + 6, 6);
      if (obs.active) {
        ctx.fillStyle = "rgba(255, 46, 147, 0.85)";
        ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(obs.x + 3, obs.y, obs.w - 6, obs.h);
      } else {
        ctx.strokeStyle = "rgba(255, 46, 147, 0.25)";
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.moveTo(obs.x + obs.w / 2, obs.y);
        ctx.lineTo(obs.x + obs.w / 2, obs.y + obs.h);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    } else if (obs.type === "trap") {
      ctx.fillStyle = "#ffb800";
      ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
      ctx.fillStyle = "#ff3b5c";
      ctx.fillRect(obs.x + 6, obs.y + 2, obs.w - 12, 3);
    }
  });
}

function drawShards(time) {
  SHARDS.forEach((s, idx) => {
    if (s.collected) return;
    const bob = Math.sin(time * 0.006 + idx) * 4;
    const cx = s.x + s.w / 2;
    const cy = s.y + s.h / 2 + bob;

    ctx.save();
    ctx.fillStyle = "#ffd700";
    ctx.beginPath();
    ctx.moveTo(cx, cy - 9);
    ctx.lineTo(cx + 8, cy);
    ctx.lineTo(cx, cy + 9);
    ctx.lineTo(cx - 8, cy);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  });

  // Collection floating text animation
  collectEffects.forEach((fx) => {
    ctx.save();
    ctx.fillStyle = `rgba(255, 215, 0, ${fx.alpha})`;
    ctx.font = "bold 14px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(fx.text, fx.x, fx.y);
    ctx.restore();
  });
}

function drawCheckpoints() {
  CHECKPOINTS.forEach((cp) => {
    ctx.fillStyle = cp.activated ? "#00ffaa" : "#8fa3c7";
    ctx.fillRect(cp.x + 7, cp.y + 12, 4, cp.h - 12);
    ctx.beginPath();
    ctx.arc(cp.x + 9, cp.y + 10, 8, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawPlayer() {
  if (player.invulnTimer > 0 && Math.floor(player.invulnTimer * 12) % 2 === 0) {
    return; // Flash during invulnerability
  }
  const px = player.x;
  const py = player.y + player.bobOffset;
  const w = player.width;
  const h = player.height;

  ctx.save();

  // Jetpack & thruster flame
  ctx.fillStyle = "#2b3e6b";
  ctx.fillRect(px - 6, py + 14, 7, 16);
  ctx.fillStyle = `rgba(0, 229, 255, ${player.thrusterGlow})`;
  ctx.beginPath();
  ctx.moveTo(px - 5, py + 30);
  ctx.lineTo(px + 1, py + 30);
  ctx.lineTo(px - 2, py + 37 + player.thrusterGlow * 4);
  ctx.closePath();
  ctx.fill();

  // Space-suit torso
  ctx.fillStyle = "#e6edf7";
  ctx.fillRect(px + 2, py + 14, w - 4, 18);

  // Chest core light
  ctx.fillStyle = "#00e5ff";
  ctx.fillRect(px + 10, py + 19, 8, 6);

  // Boots / legs
  ctx.fillStyle = "#8fa3c7";
  ctx.fillRect(px + 4, py + 32, 8, 10);
  ctx.fillRect(px + 16, py + 32, 8, 10);

  // Astronaut helmet
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(px + w / 2, py + 9, 11, 0, Math.PI * 2);
  ctx.fill();

  // Helmet visor
  ctx.fillStyle = "#091833";
  ctx.fillRect(px + 10, py + 4, 14, 9);
  ctx.fillStyle = "#00e5ff";
  ctx.fillRect(px + 12, py + 5, 10, 3);

  ctx.restore();
}

function drawPortal(time) {
  const cx = 775;
  const cy = 260;
  const pulse = 18 + Math.sin(time * 0.006) * 3;

  ctx.save();
  ctx.strokeStyle = "#b366ff";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, pulse, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "rgba(0, 229, 255, 0.25)";
  ctx.beginPath();
  ctx.arc(cx, cy, pulse - 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function update(dt) {
  state.elapsedTime += dt;
  hudTimer.textContent = `${state.elapsedTime.toFixed(1)}s`;

  // Update moving platforms
  for (const p of PLATFORMS) {
    if (p.type === "moving") {
      const prevX = p.x;
      p.x += p.speed * p.dir * dt;
      if (p.x >= p.endX) {
        p.x = p.endX;
        p.dir = -1;
      } else if (p.x <= p.startX) {
        p.x = p.startX;
        p.dir = 1;
      }
      p.dx = p.x - prevX;
    }
  }

  // Carry player if standing on a moving platform
  if (player.onGround && player.standingPlatform && player.standingPlatform.type === "moving") {
    player.x += player.standingPlatform.dx;
  }

  // Horizontal movement
  player.vx = 0;
  if (input.left) {
    player.vx = -player.speed;
    player.facing = -1;
  }
  if (input.right) {
    player.vx = player.speed;
    player.facing = 1;
  }

  // Jump (prevent unlimited/held jumps)
  if (input.jump && !input.jumpConsumed && player.onGround) {
    player.vy = player.jumpForce;
    player.onGround = false;
  playSfx("jump");
  }
  if (!input.jump) {
    input.jumpConsumed = false;
  }

  // Move X & resolve horizontal collisions (prevent unwanted overlap)
  player.x += player.vx * dt;
  const solids = [...PLATFORMS, ...OBSTACLES.filter((o) => o.type === "block")];
  for (const s of solids) {
    if (rectsOverlap(player, s)) {
      if (player.vx > 0) {
        player.x = s.x - player.width;
      } else if (player.vx < 0) {
        player.x = s.x + s.w;
      }
    }
  }

  // Gravity & move Y, then resolve vertical collisions
  player.vy += player.gravity * dt;
  player.y += player.vy * dt;
  player.onGround = false;
  player.standingPlatform = null;

  for (const s of solids) {
    if (rectsOverlap(player, s)) {
      if (player.vy >= 0) {
        player.y = s.y - player.height;
        player.vy = 0;
        player.onGround = true;
        player.standingPlatform = s;
      } else if (player.vy < 0) {
        player.y = s.y + s.h;
        player.vy = 0;
      }
    }
  }

  // Update timed lasers & invulnerability
  if (player.invulnTimer > 0) {
    player.invulnTimer = Math.max(0, player.invulnTimer - dt);
  }
  for (const obs of OBSTACLES) {
    if (obs.type === "laser") {
      obs.timer = (obs.timer + dt) % obs.cycle;
      obs.active = obs.timer < obs.activeDuration;
    }
  }

  // Hazard collision (spikes, active lasers, shock traps)
  for (const obs of OBSTACLES) {
    const isHazard =
      obs.type === "spike" ||
      obs.type === "trap" ||
      (obs.type === "laser" && obs.active);
    if (isHazard && rectsOverlap(player, obs)) {
      damagePlayer(1);
      break;
    }
  }

  // Prevent moving outside canvas borders
  if (player.x < 0) player.x = 0;
  if (player.x + player.width > canvas.width) {
    player.x = canvas.width - player.width;
  }
  if (player.y < 0) {
    player.y = 0;
    player.vy = 0;
  }
  if (player.y > canvas.height) {
    resetPlayer();
  }

  // Collectibles (Energy Shards) & collection animation
  for (const s of SHARDS) {
    if (!s.collected && rectsOverlap(player, s)) {
      s.collected = true;
      state.shardsCollected += 1;
      state.score += 100;
      player.energy = Math.min(player.maxEnergy, player.energy + 20);
      collectEffects.push({ x: s.x + 8, y: s.y, text: "+100", alpha: 1, vy: -35 });
  playSfx("shard");
    }
  }
  for (let i = collectEffects.length - 1; i >= 0; i--) {
    const fx = collectEffects[i];
    fx.y += fx.vy * dt;
    fx.alpha -= dt * 1.6;
    if (fx.alpha <= 0) collectEffects.splice(i, 1);
  }

  // Checkpoint activation
  for (const cp of CHECKPOINTS) {
    if (!cp.activated && rectsOverlap(player, cp)) {
      cp.activated = true;
      player.spawnX = cp.x;
      player.spawnY = cp.y - 4;
      playClickSfx();
    }
  }

  // Update enemies (patrol & turret attack) & projectiles
  for (const e of ENEMIES) {
    if (e.type === "drone") {
      e.x += e.speed * e.dir * dt;
      if (e.x >= e.endX) {
        e.x = e.endX;
        e.dir = -1;
      } else if (e.x <= e.startX) {
        e.x = e.startX;
        e.dir = 1;
      }
    } else if (e.type === "turret") {
      e.fireTimer -= dt;
      if (e.fireTimer <= 0) {
        e.fireTimer = e.fireInterval;
        const dir = player.x < e.x ? -1 : 1;
        projectiles.push({
          x: e.x + (dir < 0 ? -10 : e.w),
          y: e.y + 14,
          w: 10,
          h: 10,
          vx: dir * 240,
        });
      }
    }

    if (rectsOverlap(player, e)) {
      damagePlayer(1);
    }
  }

  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i];
    p.x += p.vx * dt;
    const outOfBounds = p.x < -20 || p.x > canvas.width + 20;
    const hitBlock = OBSTACLES.some((o) => o.type === "block" && rectsOverlap(p, o));
    if (outOfBounds || hitBlock) {
      projectiles.splice(i, 1);
      continue;
    }
    if (rectsOverlap(player, p)) {
      projectiles.splice(i, 1);
      damagePlayer(1);
    }
  }

  // Teleport cooldown, energy regeneration & HUD update
  if (player.teleportTimer > 0) {
    player.teleportTimer = Math.max(0, player.teleportTimer - dt);
  }
  if (player.energy < player.maxEnergy) {
    player.energy = Math.min(player.maxEnergy, player.energy + player.energyRegenRate * dt);
  }
  const energyPct = Math.round((player.energy / player.maxEnergy) * 100);
  if (hudBlinkFill) {
    hudBlinkFill.style.width = `${energyPct}%`;
    hudBlinkFill.classList.toggle("low-energy", player.energy < player.teleportCost);
  }
  if (hudEnergyText) hudEnergyText.textContent = `${energyPct}%`;

  if (teleportTrail) {
    teleportTrail.alpha -= dt * 3;
    if (teleportTrail.alpha <= 0) teleportTrail = null;
  }

  // Update Final Boss
  if (BOSS && BOSS.hp > 0) {
    if (BOSS.hitFlash > 0) BOSS.hitFlash = Math.max(0, BOSS.hitFlash - dt);
    BOSS.x += BOSS.speed * BOSS.dir * dt;
    if (BOSS.x >= BOSS.endX) {
      BOSS.x = BOSS.endX;
      BOSS.dir = -1;
    } else if (BOSS.x <= BOSS.startX) {
      BOSS.x = BOSS.startX;
      BOSS.dir = 1;
    }
    BOSS.fireTimer -= dt;
    if (BOSS.fireTimer <= 0) {
      BOSS.fireTimer = BOSS.fireInterval;
      const dir = player.x < BOSS.x ? -1 : 1;
      projectiles.push({
        x: BOSS.x + BOSS.w / 2,
        y: BOSS.y + BOSS.h / 2,
        w: 12,
        h: 12,
        vx: dir * 270,
      });
    }
  }

  // Exit Portal objective (if Boss exists, must defeat Boss first)
  const portalOpen = !BOSS || BOSS.hp <= 0;
  if (portalOpen && !state.levelCleared && rectsOverlap(player, PORTAL)) {
    state.levelCleared = true;
    if (state.currentLevel >= state.unlockedLevel && state.currentLevel < LEVELS.length) {
      state.unlockedLevel = state.currentLevel + 1;
      localStorage.setItem("td_unlockedLevel", String(state.unlockedLevel));
    }
    const titleEl = overlayClear ? overlayClear.querySelector("h2") : null;
    if (titleEl) {
      titleEl.textContent =
        state.currentLevel === LEVELS.length ? "VICTORY! Chrono Core Restored!" : "Sector Cleared!";
    }
    if (clearStats) {
      clearStats.textContent = `Time: ${state.elapsedTime.toFixed(1)}s | Shards: ${state.shardsCollected}/${SHARDS.length} | Score: ${state.score}`;
    }
    if (overlayClear) overlayClear.classList.remove("hidden");
    playClickSfx();
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    p.alpha = p.life / p.maxLife;
    if (p.life <= 0) particles.splice(i, 1);
  }

  // Animation
  player.animTimer += dt;
  player.bobOffset = player.onGround && player.vx === 0 ? Math.sin(player.animTimer * 4) * 2.5 : 0;
  player.thrusterGlow = 0.6 + Math.sin(player.animTimer * 16) * 0.35;
}

function drawBoss() {
  if (!BOSS || BOSS.hp <= 0) return;
  ctx.save();
  ctx.fillStyle = BOSS.hitFlash > 0 ? "#ffffff" : "#ff2e93";
  ctx.fillRect(BOSS.x, BOSS.y, BOSS.w, BOSS.h);
  ctx.strokeStyle = "#00e5ff";
  ctx.lineWidth = 3;
  ctx.strokeRect(BOSS.x, BOSS.y, BOSS.w, BOSS.h);

  // Boss HP bar
  const barW = 70;
  const bx = BOSS.x + BOSS.w / 2 - barW / 2;
  const by = BOSS.y - 14;
  ctx.fillStyle = "#0b1122";
  ctx.fillRect(bx, by, barW, 7);
  ctx.fillStyle = "#ff3b5c";
  ctx.fillRect(bx, by, (BOSS.hp / BOSS.maxHp) * barW, 7);
  ctx.restore();
}

function drawEnemies() {
  ENEMIES.forEach((e) => {
    if (e.type === "drone") {
      const cx = e.x + e.w / 2;
      const cy = e.y + e.h / 2;
      ctx.save();
      ctx.fillStyle = "#ff2e93";
      ctx.beginPath();
      ctx.moveTo(cx, e.y);
      ctx.lineTo(e.x + e.w, cy);
      ctx.lineTo(cx, e.y + e.h);
      ctx.lineTo(e.x, cy);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (e.type === "turret") {
      ctx.fillStyle = "#2b3e6b";
      ctx.fillRect(e.x, e.y + 10, e.w, e.h - 10);
      ctx.fillStyle = "#ff3b5c";
      ctx.fillRect(e.x - 6, e.y + 14, 12, 8);
      ctx.fillStyle = "#ffb800";
      ctx.fillRect(e.x + 8, e.y + 2, 12, 8);
    }
  });

  // Draw enemy projectiles
  projectiles.forEach((p) => {
    ctx.fillStyle = "#ff3b5c";
    ctx.beginPath();
    ctx.arc(p.x + p.w / 2, p.y + p.h / 2, p.w / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(p.x + p.w / 2, p.y + p.h / 2, 2.5, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawTeleportPreview() {
  const cx = player.x + player.width / 2;
  const cy = player.y + player.height / 2;

  // Range ring
  ctx.save();
  ctx.strokeStyle = "rgba(0, 229, 255, 0.22)";
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.arc(cx, cy, player.teleportRange, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Ghost destination box
  if (mouse.active) {
    const target = getTeleportTarget();
    ctx.strokeStyle = target.valid ? "#00e5ff" : "#ff3b5c";
    ctx.fillStyle = target.valid ? "rgba(0, 229, 255, 0.18)" : "rgba(255, 59, 92, 0.18)";
    ctx.lineWidth = 2;
    ctx.fillRect(target.x, target.y, player.width, player.height);
    ctx.strokeRect(target.x, target.y, player.width, player.height);
  }

  // Teleport trail
  if (teleportTrail) {
    ctx.strokeStyle = `rgba(0, 229, 255, ${teleportTrail.alpha})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(teleportTrail.x1, teleportTrail.y1);
    ctx.lineTo(teleportTrail.x2, teleportTrail.y2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawTutorialHints(lvl) {
  if (lvl.id !== 1) return;
  ctx.save();
  ctx.fillStyle = "rgba(0, 229, 255, 0.85)";
  ctx.font = "bold 13px Segoe UI, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("1. Move: A / D or ◀ ▶", 130, 345);
  ctx.fillText("2. Jump: Space / W / ▲", 290, 295);
  ctx.fillText("3. Teleport: Click or Shift / E", 480, 245);
  ctx.fillText("4. Reach Exit Portal!", 775, 220);
  ctx.restore();
}

function render(lvl, time) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawBackground();
  drawPlatforms();
  drawObstacles();
  drawCheckpoints();
  drawShards(time);
  drawEnemies();
  drawBoss();
  drawTeleportPreview();
  drawPlayer();
  drawParticles();
  if (!BOSS || BOSS.hp <= 0) {
    drawPortal(time);
  }
  drawTutorialHints(lvl);

  ctx.fillStyle = "#e6edf7";
  ctx.font = "bold 20px Segoe UI, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`Sector ${lvl.id}: ${lvl.name} — Game Loop Active`, canvas.width / 2, 60);
}

function startGameLoop(lvl) {
  if (state.rafId) cancelAnimationFrame(state.rafId);
  initCanvas();
  let lastTime = performance.now();

  function gameLoop(time) {
    if (!state.inGame) return;
    const dt = Math.min((time - lastTime) / 1000, 0.05);
    lastTime = time;

    if (!state.levelCleared && !state.paused && !state.gameOver) {
      update(dt);
    }
    render(lvl, time);
    state.rafId = requestAnimationFrame(gameLoop);
  }

  state.rafId = requestAnimationFrame(gameLoop);
}

nameForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const trimmed = nameInput.value.trim();
  if (!trimmed) return;
  state.playerName = trimmed;
  localStorage.setItem("td_playerName", state.playerName);
  playClickSfx();
  startBgm();
  updateMenuUI();
  showScreen("menu");
});

document.getElementById("btn-play").addEventListener("click", () => {
  playClickSfx();
  startLevel(1);
});

document.getElementById("btn-levels").addEventListener("click", () => {
  playClickSfx();
  renderLevels();
  showScreen("levels");
});

document.getElementById("btn-settings").addEventListener("click", () => {
  playClickSfx();
  updateAudioUI();
  showScreen("settings");
});

document.getElementById("btn-change-name").addEventListener("click", () => {
  playClickSfx();
  showScreen("start");
});

document.getElementById("btn-levels-back").addEventListener("click", () => {
  playClickSfx();
  showScreen("menu");
});

document.getElementById("btn-settings-back").addEventListener("click", () => {
  playClickSfx();
  showScreen("menu");
});

function togglePause() {
  if (!state.inGame || state.levelCleared || state.gameOver) return;
  state.paused = !state.paused;
  if (overlayPause) {
    overlayPause.classList.toggle("hidden", !state.paused);
  }
  playClickSfx();
}

document.getElementById("btn-pause").addEventListener("click", togglePause);
document.getElementById("btn-resume").addEventListener("click", togglePause);
document.getElementById("btn-pause-restart").addEventListener("click", () => {
  playClickSfx();
  startLevel(state.currentLevel);
});
document.getElementById("btn-pause-menu").addEventListener("click", () => {
  playClickSfx();
  showScreen("menu");
});
document.getElementById("btn-gameover-retry").addEventListener("click", () => {
  playClickSfx();
  startLevel(state.currentLevel);
});
document.getElementById("btn-gameover-menu").addEventListener("click", () => {
  playClickSfx();
  showScreen("menu");
});

document.getElementById("btn-restart").addEventListener("click", () => {
  playClickSfx();
  startLevel(state.currentLevel);
});

document.getElementById("btn-game-menu").addEventListener("click", () => {
  playClickSfx();
  showScreen("menu");
});

document.getElementById("btn-clear-menu").addEventListener("click", () => {
  playClickSfx();
  showScreen("menu");
});

document.getElementById("btn-next-level").addEventListener("click", () => {
  playClickSfx();
  const nextId = Math.min(LEVELS.length, state.currentLevel + 1);
  startLevel(nextId);
});

sfxToggleBtn.addEventListener("click", () => {
  state.sfxEnabled = !state.sfxEnabled;
  localStorage.setItem("td_sfx", String(state.sfxEnabled));
  updateSfxButton();
  playSfx("click");
});

// Keyboard controls
window.addEventListener("keydown", (e) => {
  if (e.code === "ArrowLeft" || e.code === "KeyA") input.left = true;
  if (e.code === "ArrowRight" || e.code === "KeyD") input.right = true;
  if (e.code === "ArrowUp" || e.code === "KeyW" || e.code === "Space") {
    if (state.inGame) e.preventDefault();
    input.jump = true;
  }
  if (e.code === "ShiftLeft" || e.code === "ShiftRight" || e.code === "KeyE") {
    tryTeleport();
  }
  if (e.code === "Escape" || e.code === "KeyP") {
    togglePause();
  }
});

window.addEventListener("keyup", (e) => {
  if (e.code === "ArrowLeft" || e.code === "KeyA") input.left = false;
  if (e.code === "ArrowRight" || e.code === "KeyD") input.right = false;
  if (e.code === "ArrowUp" || e.code === "KeyW" || e.code === "Space") input.jump = false;
});

// Mobile / Touch controls
function bindTouchControl(btnId, key) {
  const btn = document.getElementById(btnId);
  btn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    input[key] = true;
  });
  ["pointerup", "pointerleave", "pointercancel"].forEach((evt) => {
    btn.addEventListener(evt, () => {
      input[key] = false;
    });
  });
}

bindTouchControl("btn-touch-left", "left");
bindTouchControl("btn-touch-right", "right");
bindTouchControl("btn-touch-jump", "jump");

// Mouse aim & click to teleport
canvas.addEventListener("mousemove", (e) => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = ((e.clientX - rect.left) / rect.width) * canvas.width;
  mouse.y = ((e.clientY - rect.top) / rect.height) * canvas.height;
  mouse.active = true;
});

canvas.addEventListener("mouseleave", () => {
  mouse.active = false;
});

canvas.addEventListener("mousedown", (e) => {
  if (e.button === 0) {
    tryTeleport();
  }
});

// Unlock Web Audio on first user interaction
["pointerdown", "keydown"].forEach((evt) => {
  window.addEventListener(
    evt,
    () => {
      ensureAudio();
      if (state.musicEnabled && !bgmTimer) startBgm();
    },
    { once: true }
  );
});

// Initialize
updateAudioUI();
showScreen("start");
