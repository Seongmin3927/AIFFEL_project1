---
description: Apply developer-approved JSON values from the temporary simulator into src/config.js and verify clean production index.html
---
1. Read `src/config.js` and compare it with the finalized JSON values provided by the developer.
2. Apply the updated defaults to `DEFAULT_CONFIG` in `src/config.js`.
3. Open the clean production `http://localhost:8080/index.html` in the Browser Subagent to verify the updated feel runs with zero console errors and zero developer UI visible.
4. Check `git status` to ensure `.sim-sandbox/` is not staged or tracked, and summarize the Before/After diff table.
