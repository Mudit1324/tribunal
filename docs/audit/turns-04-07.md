# Turns 04–07: getting Version 2 onto models that answer  (29 Dec 2026)

All four turns were short OpenCode turns run on Gemini 3.1 Flash Lite. The coding agent was kept off the judges' models so that it would not use up their free-tier quota. Each turn followed a live test of Version 2 on the local dev server; see `live-test-29dec.md`.

| Turn | Why (from the live test) | What I told the agent | Result |
|---|---|---|---|
| 04 | gemma-4-26b and gemma-4-31b returned 503 "high demand" even after retries. gemini-3.6-flash's 20-a-day quota had been used by the coding agent. | Swap version2 to gemini-2.5-flash-lite (Daenerys), Gemini 4 Hydrogen (Grey Worm), Gemini Helium (Judge B), using IDs from `scripts/list-models.ts`. | Done. npm test passed 13/13. The next live test showed gemini-2.5-flash-lite returns **404** ("no longer available to new users"). |
| 05 | Swapping one model at a time by guesswork was too slow. | Write `scripts/probe-models.ts`: send one tiny prompt to every text model with a 20 s timeout, save the table to `model-probe-29dec.md`, and pick 7 distinct models that answered. | Done. The next live test got **6 of 7** calls through. Judge B on gemma-4-31b-it hit **429**: Gemma's free tier allows 16K tokens a minute, and a judge prompt is larger than that. |
| 06 | A judge prompt is too large for Gemma's per-minute token limit. | Move Gemma to an advocate role (Daenerys, smaller prompt) and put gemini-helium on Judge B. | Done. The next live test showed Gemma failing on Daenerys with **503** after about 2 min of retries. |
| 07 | Gemma kept failing and would always exceed the 60 s limit on the deployed app. | Drop Gemma. Daenerys goes to gemini-3.8-flash. Tests only, no build, because the dev server was running. | Done. The next live test showed Daenerys on gemini-3.8-flash still pending after more than 2 min, so I stopped it. |

**Mistake caught along the way:** in one turn the agent ran `npm run build` while `npm run dev` was running. That corrupted the `.next` folder ("Cannot find module './897.js'"). I fixed it by stopping the server and running `rm -rf .next && npm run dev`. After that, turn prompts said not to build while the dev server runs.

**What this shows:** the system design holds up. Model assignment lives only in `config/models.ts`, so every swap was a one-line data change with no code change. Failures show the role, the model and the reason. The limit is the free tier itself: during the test window, which 7 distinct models are both available and responsive changed from hour to hour. Version 1 (one model) ran reliably throughout.
