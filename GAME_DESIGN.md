# Teleport Dash — Game Design Document (Phase 1)

## 1. Game Concept
- **Title:** Teleport Dash
- **Genre:** 2D Action-Platformer / Precision Puzzle-Runner
- **Platform:** Web Browser (Basic HTML, CSS, JavaScript + HTML5 Canvas)
- **Visual Style:** Clean neon-synth / cyber-minimalist 2D geometry with high-contrast silhouettes, glowing teleport trails, and crisp UI.
- **Core Loop:** Run → Jump → Aim & Teleport Dash through gaps/hazards → Collect Energy Shards → Reach the Exit Portal → Advance to the next level.

---

## 2. Story
In the shattered floating city of **Aethelgard**, the central **Chrono Core** has fractured into five unstable sectors. Time and space are glitching—platforms dissolve, laser grids pulse, and rogue **Void Drones** patrol the ruins.

You play as **Vex**, a courier equipped with a prototype **Phase-Blink Gauntlet**. Because the gauntlet's battery drains quickly, Vex must master short-range teleport dashes to cross impossible gaps, bypass deadly barriers, and recover the **Core Shards** needed to restart Aethelgard's stabilizer before the city collapses into the void.

---

## 3. Characters & Entities

### Player: **Vex**
- **Appearance:** Sleek agile runner silhouette with a glowing cyan scarf/visor and a pulsing gauntlet on the leading arm.
- **Abilities:**
  - Move Left / Right
  - Jump (with brief coyote time / responsive feel)
  - **Teleport Dash** (instant short-range blink toward aim/direction)
- **Weakness:** Vulnerable to spikes, laser beams, void pits, and Void Drones (1 hit = instant sector respawn).

### Enemies & Hazards
- **Void Drone (Patroller):** Floating red diamond/sphere that moves along a fixed path. Contact resets the player.
- **Laser Gate (Timed Barrier):** Energy beam that blocks normal walking; can be **teleported through** safely.
- **Spike Strips / Plasma Floors:** Static hazards that punish mistimed landings.
- **Falling / Crumbling Tiles:** Platforms that shake and drop briefly after being stepped on.
- **Phase Turret (Later Levels):** Fires slow, readable energy orbs that must be blinked past.

### Collectibles & Goal
- **Energy Shards (Optional / Score):** Glowing gold crystals placed along risky paths to reward mastery.
- **Exit Portal (Goal):** Spinning violet-white rift at the end of each level that warps Vex to the next sector.

---

## 4. Teleport Mechanism
The **Phase-Blink** is the signature mechanic of the game:

- **Input:**
  - **Mouse Aim + Left Click** *or* **Direction Keys + `Shift` / `E` / `Space`** (to be finalized in coding phase).
- **How It Works:**
  1. Player chooses a target direction (or cursor point within max range).
  2. A faint **ghost preview / range ring** shows where Vex will land.
  3. On trigger, Vex **instantly disappears** from the current spot and **reappears** at the target spot, leaving a glowing cyan streak and brief particle burst.
- **Rules & Limits:**
  - **Max Range:** Fixed blink radius (e.g., ~160–200 px) so levels stay fair and puzzle-driven.
  - **Wall Safety:** Cannot teleport *inside* solid walls; clamps to the nearest valid open spot along the line.
  - **Hazard Pass-Through:** Can teleport *across* lasers, spikes, and thin walls—this is key to solving puzzles.
  - **Cooldown / Charges:**
    - Starts with **1 Teleport Charge** (fast cooldown, ~1.2 s) that refills automatically on landing or after cooldown.
    - Touching a **Reset Crystal** mid-air immediately restores the charge for chained aerial teleports.
- **Juice & Feedback:**
  - Brief 40 ms hitstop/flash on blink.
  - Afterimage trail from start point to end point.
  - Gauntlet/HUD bar visibly refills so cooldown is always readable.

---

## 5. Five-Level Plan

| Level | Sector Name | Theme & Palette | New Mechanic Introduced | Hazards & Layout | Objective |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **1** | **Outer Deck** | Dawn Sky / Teal & Slate | Basic Movement, Jump & **Teleport Dash** | Wide gaps, simple ledges, 1–2 low spike strips | Learn to blink across gaps and reach the portal. |
| **2** | **Laser Corridor** | Industrial / Amber & Charcoal | **Phase-Through Barriers** | Timed & static Laser Gates, thin walls to blink across | Teleport cleanly past laser gates without touching them. |
| **3** | **Shattered Bridge** | Sky Ruins / Indigo & Cyan | **Aerial Reset Crystals** | Long chasm, crumbling platforms, mid-air charge crystals | Chain 2+ teleports in mid-air to cross the bridge. |
| **4** | **Drone Foundry** | Factory Core / Crimson & Steel | **Void Drones & Phase Turrets** | Moving patrolling drones, slow orb turrets, tight safe zones | Time blinks between moving enemies and projectiles. |
| **5** | **Chrono Spire** | Core Zenith / Gold & Violet | **Full Mastery Gauntlet** | Vertical ascent mixing lasers, crumbling tiles, drones, and reset crystals | Reach the summit portal to restore the Chrono Core and win. |

---

## 6. Gameplan & Objectives

### Primary Objective
Complete all **5 sectors** by reaching each level's **Exit Portal** and restoring the Chrono Core.

### Win & Loss Conditions
- **Level Clear:** Touch the Exit Portal.
- **Hazard Hit / Fall:** Instant respawn at the current level's start point (no tedious menus; fast retry).
- **Game Complete:** Finish Level 5 to trigger the Victory screen with final stats (Total Time, Deaths, Shards Collected).

### Scoring & Replayability
- **Energy Shards:** 3 per level (15 total).
- **Timer:** Tracks run time for speedrunning.
- **Death Counter:** Tracks attempts for challenge runs.

### Technical Plan (Basic HTML / CSS / JS)
- `index.html` — Page structure, `<canvas>`, and simple HUD/overlay containers.
- `style.css` — Centered game viewport, dark theme styling, clean UI buttons and HUD bar.
- `game.js` — Game loop (`requestAnimationFrame`), player physics, teleport logic, collision detection, level definitions, and Canvas rendering.
- **No external frameworks or heavy engines**—pure, readable fundamentals.

---

## 7. Next Phase Roadmap
- **Phase 2:** Build basic HTML/CSS layout + Canvas setup + Start/Menu/Levels/Settings UI. ✅
- **Phase 3:** Complete HTML game structure, Cybernetic City background, HUD, and connected Canvas loop. ✅
- **Phase 4:** Dedicated `styles/layout.css` + futuristic neon interface, buttons, and moving Cybernetic City background. ✅
- **Phase 5:** Initialize HTML `<canvas>`, create modular draw & render functions (`initCanvas`, `drawBackground`, `drawPlatforms`, `drawPlayer`, `drawPortal`, `render`), and test canvas display. ✅
- **Phase 6:** Create main game loop with separate `update(dt)` and `render(lvl, time)` functions using `requestAnimationFrame` and live HUD timer. ✅
- **Phase 7:** Create Astronaut player character (`player` object with physics & animation properties) and render animated astronaut on canvas. ✅
- **Phase 8:** Implement player movement, keyboard (`WASD`/Arrows/`Space`) and mobile touch controls, platform landing, and canvas border clamping. ✅
- **Phase 9:** Implement jump & gravity, ground + platform landing detection, and prevent unlimited/held jumps. ✅
- **Phase 10:** Create static (cyan) and moving (magenta) platforms with collision detection and player carry-along. ✅
- **Phase 11:** Implement full AABB collision resolution (X/Y axis) for platforms and solid obstacles, plus spike hazards, preventing unwanted overlap. ✅
- **Phase 12:** Build Teleport Dash (Phase-Blink) mechanic with range ring, ghost preview, obstacle/border validation, cooldown bar, and glowing trail. ✅
- **Phase 13:** Add Teleport Energy management (consumption, regeneration, and live HUD energy bar + percentage). ✅
- **Phase 14:** Create Spikes, timed Lasers, and Shock Traps with hazard collision, Shield damage (`3/3`), and invulnerability frames. ✅
- **Phase 15:** Create Void Drone (patrol) and Phase Turret (ranged orb attack) enemies with collision and Shield damage. ✅
- **Phase 16:** Add Player Health (`3/3`), Lives (`3`), Checkpoints, damage respawn, and HUD health indicator. ✅
- **Phase 17:** Add Energy Shard collectibles, Score tracking, `+100` floating collection animation, and energy reward. ✅
- **Phase 18:** Build Level 1 beginner tutorial (movement, jump, teleport hints, no hazards) and Exit Portal win/unlock objective. ✅
- **Phase 19:** Build Level 2 (Moving Challenge + Timed Lasers, Spikes, Traps, Drone & Turret) via dynamic `loadLevelData(levelId)`. ✅
- **Phase 20:** Build Level 3 (Precision Challenge: narrow platforms, staggered timed lasers, chasm moving platform, and drone). ✅
- **Phase 21:** Build Level 4 (Enemy Challenge: multiple Void Drones, 2 Phase Turrets, checkpoint, and 5 extra-reward Energy Shards). ✅
- **Phase 22:** Build Level 5 (Master Teleport: all mechanics combined + Final Boss *Chrono Core Guardian* + Victory Sequence). ✅
- **Phase 24:** Add Web Audio API background music, distinct SFX (jump, teleport, shard, hit, click), volume slider, and master mute control. ✅
- **Phase 25:** Polish in-game HUD (color-coded Health, Score, low-energy warning bar, and quick Restart button). ✅
- **Phase 26:** Implement Pause/Resume (`Pause` button + `Esc`/`P`), Game Over overlay, and clean game state transitions. ✅
- **Phase 27:** Add particle burst system (teleport, shard pickup, hit), neon glow, and smooth screen fade transitions. ✅
- **Phase 28:** Optimize Canvas 2D rendering (batch particle draw, remove per-particle shadowBlur, cap particles) and GPU-accelerate CSS animations. ✅
