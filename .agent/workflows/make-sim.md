---
description: Generate a temporary tuning simulator in .sim-sandbox/ on demand and launch it on localhost for live feel testing
---
1. Read `AGENTS.md`, `src/config.js`, and `src/engine.js`.
2. Identify the exact gameplay feel, input sensitivity, or mechanic the developer asked to test.
3. Verify `.sim-sandbox/` is listed in `.gitignore`.
4. Create a clean, single-purpose temporary simulator file inside `.sim-sandbox/` (e.g., `.sim-sandbox/sim-feel.html`) that imports the real `../src/config.js` and `../src/engine.js` with `disableSave: true`.
5. Add focused sliders, live physics readouts, scenario test triggers (godMode, timeScale, forced obstacle spawn), and a "Copy Tuned JSON" button.
6. Start a local static server on port 8080 and verify the temporary simulator in the Browser Subagent (zero console errors, sliders immediately alter gameplay).
7. Output the exact `http://localhost:8080/.sim-sandbox/<filename>` URL so the developer can immediately test and tune by hand.
