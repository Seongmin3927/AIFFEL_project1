---
description: Apply finalized tuning JSON from a temporary simulator to src/config.js and verify clean production state
argument-hint: [확정된 JSON 수치]
---
Read `AGENTS.md` and `src/config.js`.

Finalized values: $ARGUMENTS

1. Update ONLY `DEFAULT_CONFIG` in `src/config.js` with the provided valid numeric values (ignore unknown keys).
2. Show a concise Before vs After table comparing old values, new values, and recalculated derived physics (`maxJumpHeight`, `airTime`, `minSafeGapAtBase`).
3. Confirm `index.html` contains zero simulator UI and run `git status` to verify `.sim-sandbox/` is ignored.
4. Ask the developer if they want `.sim-sandbox/` cleaned up now.
