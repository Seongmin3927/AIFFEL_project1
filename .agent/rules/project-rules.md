---
activation: always_on
---
# Antigravity Workspace Rules

Always read and strictly follow `/AGENTS.md` before planning or editing any file.

## Antigravity Specific Role
- Never pollute `index.html` with developer tuning panels.
- Whenever creating a temporary simulator in `.sim-sandbox/`, automatically start a local static HTTP server (`python -m http.server 8080` or `npx serve .`), open the simulator URL in the Browser Subagent to verify zero console errors and live slider responsiveness, and hand the live `localhost` link to the developer for hands-on tuning.
