# Action Runner Web Game - Shared Agent Rules (Single Source of Truth)

## 1. Project Identity & Hard Constraints
- Target Platform: Pure static GitHub Pages (NO backend server, NO external DB).
- Mode: Single-player only (NO PvP, NO AI rival racer).
- Core Design (Alternative 3): Action Endless Runner + Gate Bosses + Simple Speed Pacing + High-Risk RPG Enhancement (downgrade/destroy on fail). No Codex/Milestone UI.
- Controls:
  - PC (MUST use `KeyboardEvent.code`, NEVER `event.key` for Korean IME safety): `KeyZ` (Jump), `KeyX` (Attack - Stage 2), `KeyC` (Ultimate - Stage 2), `ArrowDown` (Duck/Fast-Fall).
  - Mobile: Left 50% tap (Jump) + swipe down (Duck/Fast-Fall); Right 50% (Combat - Stage 2). MUST block pull-to-refresh (`overscroll-behavior: none`, `touch-action: none`).

## 2. Clean Production Rule (STRICT)
- NEVER add tuning sliders, simulator UI, god-mode toggles, or cheat buttons inside `index.html` or any deployed production UI.
- `index.html` MUST remain a clean player-facing game that imports `DEFAULT_CONFIG` from `./src/config.js` and `createRunnerGame` from `./src/engine.js`.
- Every tunable gameplay number MUST live inside `src/config.js` (`DEFAULT_CONFIG`), NEVER hardcoded inside `src/engine.js`.

## 3. On-Demand Ephemeral Simulator Protocol
Whenever the developer asks to test, tune, or simulate game feel, input sensitivity, or a new mechanic:
1. DO NOT edit `index.html` to add debug panels.
2. Create a standalone, temporary HTML simulator inside `.sim-sandbox/` (which is git-ignored via `.gitignore`), e.g. `.sim-sandbox/sim-<topic>.html`.
3. Import the REAL `./../src/config.js` and `./../src/engine.js` via ES Modules so physics and hitboxes match production 100% (preventing Simulation Drift).
4. Pass `disableSave: true` to `createRunnerGame` so testing never overwrites the developer's real `localStorage` high score.
5. Build focused sliders, live derived-physics readouts, obstacle/scenario test buttons, and a "Copy Tuned JSON" button strictly for the requested topic.
6. Serve the project over a local HTTP server (`python -m http.server 8080` or `npx serve .`) so ES Modules avoid `file://` CORS blocks, and give the developer the exact `http://localhost:8080/.sim-sandbox/...` URL.
7. Once the developer returns the finalized JSON (or confirms values), update ONLY `src/config.js` (`DEFAULT_CONFIG`), verify `index.html` has zero console errors, and ask whether to delete or keep the temporary file in `.sim-sandbox/`.
