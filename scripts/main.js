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
  drawPlaceholderCanvas(lvl);
}

function drawPlaceholderCanvas(lvl) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#070b14";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#00e5ff";
  ctx.font = "bold 28px Segoe UI, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`Level ${lvl.id}: ${lvl.name}`, canvas.width / 2, canvas.height / 2 - 12);

  ctx.fillStyle = "#8fa3c7";
  ctx.font = "16px Segoe UI, sans-serif";
  ctx.fillText(
    "Gameplay & Teleport Mechanics coming in Phase 3",
    canvas.width / 2,
    canvas.height / 2 + 22
  );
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
