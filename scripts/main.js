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
  currentLevel: 1,
  inGame: false,
  rafId: null,
};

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
const hudLevel = document.getElementById("hud-level");
const hudTimer = document.getElementById("hud-timer");
const hudPlayer = document.getElementById("hud-player");
const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

let audioCtx = null;

function playClickSfx() {
  if (!state.sfxEnabled) return;
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(520, audioCtx.currentTime);
  gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.08);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + 0.08);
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

function updateSfxButton() {
  sfxToggleBtn.textContent = state.sfxEnabled ? "ON" : "OFF";
  sfxToggleBtn.setAttribute("aria-pressed", String(state.sfxEnabled));
  sfxToggleBtn.classList.toggle("off", !state.sfxEnabled);
}

function startLevel(levelId) {
  state.currentLevel = levelId;
  state.elapsedTime = 0;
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

function drawPlatforms() {
  const platforms = [
    { x: 60, y: 420, w: 320, h: 22 },
    { x: 460, y: 360, w: 200, h: 20 },
    { x: 700, y: 300, w: 150, h: 20 },
  ];

  platforms.forEach((p) => {
    ctx.fillStyle = "#162447";
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = "#00e5ff";
    ctx.fillRect(p.x, p.y, p.w, 3);
  });
}

function drawPlayer(time) {
  const bob = Math.sin(time * 0.005) * 3;
  const px = 140;
  const py = 384 + bob;

  // Body
  ctx.fillStyle = "#00e5ff";
  ctx.fillRect(px, py, 26, 36);

  // Visor
  ctx.fillStyle = "#ff2e93";
  ctx.fillRect(px + 14, py + 8, 10, 6);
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
}

function render(lvl, time) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawBackground();
  drawPlatforms();
  drawPlayer(time);
  drawPortal(time);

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

    update(dt);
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
  updateSfxButton();
  showScreen("settings");
});

document.getElementById("btn-levels-back").addEventListener("click", () => {
  playClickSfx();
  showScreen("menu");
});

document.getElementById("btn-settings-back").addEventListener("click", () => {
  playClickSfx();
  showScreen("menu");
});

document.getElementById("btn-game-menu").addEventListener("click", () => {
  playClickSfx();
  showScreen("menu");
});

document.getElementById("btn-clear-menu").addEventListener("click", () => {
  playClickSfx();
  showScreen("menu");
});

sfxToggleBtn.addEventListener("click", () => {
  state.sfxEnabled = !state.sfxEnabled;
  localStorage.setItem("td_sfx", String(state.sfxEnabled));
  updateSfxButton();
  playClickSfx();
});

// Initialize
updateSfxButton();
showScreen("start");
