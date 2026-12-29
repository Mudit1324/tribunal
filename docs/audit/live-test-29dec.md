# Live test after turn 2  (29 Dec 2026, ~15:35, local dev server)

**Version 1** (all 7 roles on gemini-3.1-flash-lite)
- All 7 `/api/agent` calls returned 200, and the full hearing finished in about 40 s.
- The 4 advocate cards rendered, then the 3 judge rulings, shown separately:
  - Judge A (Kant): NOT JUSTIFIED
  - Judge B (Mill): JUSTIFIED
  - Judge C (Arendt): NOT JUSTIFIED
- No combined or majority verdict appears anywhere on the page.
- The "Your Final Judgment" buttons (JUSTIFIED / NOT JUSTIFIED) and the protocol.json and budget.json download buttons are present.
- Note: on the very first click the page sat on the first advocate for over 50 s. A reload and second run completed normally.

**Version 2** (7 distinct models): FAILED on the first call
- Jon Snow on gemini-3.5-flash-lite: HTTP 500, wrapping a Gemini 503 ("model is currently experiencing high demand").
- Grey Worm on gemma-4-31b-it: the same 503.
- Tyrion on gemini-3.1-flash-lite: 200, valid, 2 s.
- Daenerys on gemma-4-26b-a4b-it: the first try came back valid:false after 39 s. A second try returned 200, valid.
- The judges were not reached.

**Findings for turn 3**
1. `lib/model.ts` retries only on rate limits (429). It must also retry on 503 / UNAVAILABLE / 500, with backoff.
2. The API response has no validation errors field, so an invalid output can't be explained in the protocol.
3. The UI shows only "Error:" and stops. It should show which agent and model failed, and why.

## Re-tests of Version 2 after turns 3–7 (29 Dec, 19:20–20:45, local dev server)

| Time | Version 2 model change being tested | What I observed |
|---|---|---|
| ~19:20 | after turn 3 (retry on 503, errors shown in UI) | Jon and Tyrion: 200. Daenerys on gemma-4-26b-a4b-it: 503 after retries. The UI now names the failed role, the model and the reason. |
| ~19:45 | turn 4 swap (Daenerys → gemini-2.5-flash-lite) | Daenerys: 404, "model … is no longer available to new users". Grey Worm on gemini-4-hydrogen gave no answer within 45 s. |
| ~19:55 | turn 5 probe-based assignment | 6 of 7 calls OK: 4 advocates and Judge A on gemini-3.6-flash. Judge B on gemma-4-31b-it: 429 quota, because a judge prompt exceeds Gemma's 16K tokens per minute. |
| ~20:07 | turn 6 swap (Gemma to Daenerys, Helium to Judge B) | Daenerys on gemma-4-31b-it: 503 "high demand" after about 2 min of retries. |
| ~20:37 | turn 7 swap (Daenerys → gemini-3.8-flash) | Jon and Tyrion: 200. Daenerys on gemini-3.8-flash still pending after more than 2 min, so the test was stopped. |

**Conclusion:** Version 1 (one model) runs reliably. Version 2's design works: every call reached a model, and the failures are shown per role and model. But on the free tier, several Gemini and Gemma models were overloaded (503), retired (404) or quota-limited (429) during the test window. Which 7 models can be used changes from hour to hour. This is recorded as a known limitation.

## Deployed app (29 Dec, ~21:00): https://tribunal-chi-beryl.vercel.app

**Version 1:** all 7 `/api/agent` calls returned 200 on Vercel. The full hearing took about 2.5 min, slower than locally because Google was under load. The rulings were shown separately:
- Judge A (Kant): NOT JUSTIFIED
- Judge B (Mill): JUSTIFIED
- Judge C (Arendt): NOT JUSTIFIED

No combined verdict appears. GEMINI_API_KEY is set as a Vercel environment variable and is not in the repo.

**Version 2 on the deployed app (~21:42):** Jon (gemini-3.5-flash-lite) and Tyrion (gemini-3.1-flash-lite) returned 200. Daenerys (gemini-3.8-flash) hit Vercel's 60 s function limit (HTTP 504), the same overload seen locally.
