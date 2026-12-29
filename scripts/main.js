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
  const lvl = LEVELS.find((l) => l.id === levelId);
  hudLevel.textContent = `Level ${lvl.id}: ${lvl.name} (${lvl.difficulty})`;
  hudPlayer.textContent = `Runner: ${state.playerName}`;
  showScreen("game");
  startCanvasLoop(lvl);
}

function startCanvasLoop(lvl) {
  if (state.rafId) cancelAnimationFrame(state.rafId);

  function frame(time) {
    if (!state.inGame) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Cybernetic sky & grid backdrop
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, "#050814");
    grad.addColorStop(1, "#0e1736");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle grid lines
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

    // Starter platform
    ctx.fillStyle = "#162447";
    ctx.fillRect(60, 400, 780, 24);
    ctx.fillStyle = "#00e5ff";
    ctx.fillRect(60, 400, 780, 3);

    // Vex (Player) idle preview
    const bob = Math.sin(time * 0.005) * 3;
    ctx.fillStyle = "#00e5ff";
    ctx.fillRect(140, 364 + bob, 26, 36);

    // Level label
    ctx.fillStyle = "#e6edf7";
    ctx.font = "bold 22px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`Sector ${lvl.id}: ${lvl.name} — Canvas Connected`, canvas.width / 2, 180);

    state.rafId = requestAnimationFrame(frame);
  }

  state.rafId = requestAnimationFrame(frame);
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
if (state.playerName) {
  nameInput.value = state.playerName;
}
updateSfxButton();
showScreen("start");
