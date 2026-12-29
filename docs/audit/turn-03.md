# Turn 03: Robust Model Retries, Error Reporting, UI Model Badging, Format Check Failure Badges, and Documentation (29 Dec 2026)

**Intent:** Fix Version 2 live hearing failures (HTTP 503 / 500 / high demand errors), add retries for 503 / UNAVAILABLE / 500 errors up to 4 attempts in `lib/model.ts`, return validation and model errors in API responses, update UI cards with model ID tags and format check failure badges, report specific role/model failure details on error, update `README.md` with comprehensive documentation and model map table, update `AGENTS.md` turn dates to 29 Dec.

**Spec / context used:** SPEC.md v2, AGENTS.md.

**Prompt given to OpenCode:** Turn 3. First read AGENTS.md, docs/SPEC.md, config/models.ts, lib/model.ts, app/api/agent/route.ts and app/page.tsx. [Steps 1-5].

**Result:**
- `lib/model.ts`: Extended retry condition to include HTTP 503, 500, UNAVAILABLE, "high demand", "overloaded", etc., up to 4 attempts with exponential backoff + jitter capped under 8s per retry (staying well within the 60s maxDuration).
- `app/api/agent/route.ts`: Added `errors` field in responses; returning structured error objects with `role`, `model`, and detailed message on model call failure.
- `app/page.tsx`: Displays model ID badges on every advocate and judge card; shows "Format Check Failed" badge and error message if `valid` is false; shows clear error callout with role, model, and reason if an agent fails; rendered judge rulings in 3 columns.
- `README.md`: Documented project overview, Version 1 vs Version 2 model table, local setup instructions, and links to spec and audit docs.
- `AGENTS.md`: Fixed Turn 2 date to 29 Dec and added Turn 3 entry.

**Verification:**
- `npm test`: 13/13 tests passed.
- `npm run build`: Production build succeeded with zero errors.
