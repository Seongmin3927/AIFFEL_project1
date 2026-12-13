---
description: Create an on-demand temporary tuning simulator in .sim-sandbox/ for a specific gameplay feel or feature
argument-hint: [테스트하거나 조절할 조작감/요소 설명]
---
Read `AGENTS.md`, `src/config.js`, and `src/engine.js`.

Target tuning topic: $ARGUMENTS

Execute the On-Demand Ephemeral Simulator Protocol:
1. Do NOT add any simulator UI to `index.html`.
2. Ensure `.gitignore` contains `.sim-sandbox/`.
3. Create a focused temporary simulator HTML file at `.sim-sandbox/sim-custom.html` (or a descriptive filename) that imports `DEFAULT_CONFIG`, `getDerivedPhysics` from `../src/config.js` and `createRunnerGame` from `../src/engine.js`.
4. Include ONLY the sliders, toggles (e.g., godMode, timeScale, showDebug), and targeted spawn/test buttons relevant to `$ARGUMENTS`, plus a live derived-physics readout and a one-click "Copy Tuned JSON" button.
5. Pass `disableSave: true` so local high scores remain untouched.
6. Provide the local HTTP server command (e.g., `python -m http.server 8080`) and the exact URL to test it immediately.
