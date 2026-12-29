# Turn 02: Full Hearing Orchestration, Version 1 & Version 2 Models, Prompts, API Route, UI, and Isolation/Model Tests (23 Dec 2026)

**Intent:** Build the full hearing per SPEC v2 requirements: model discovery script, `config/models.ts` with version 1 (1 model) and version 2 (7 distinct models), prompt builder (`lib/prompts.ts`), single-agent API route (`app/api/agent/route.ts`), UI (`app/page.tsx`) with version selector, sequential running of 7 roles, advocate cards, side-by-side judge rulings, user verdict recorder, protocol and budget JSON downloads, and unit/isolation tests.

**Spec / context used:** SPEC.md v2, AGENTS.md.

**Prompt given to OpenCode:** Turn 2. Re-read AGENTS.md and docs/SPEC.md (now v2). Build the full hearing in one turn. [Steps 1-5]. Approved with corrections (SPEC v2 model assignment, JSON response MIME type, server logging, no commits).

**Result:**
- Model Discovery & Config: `scripts/list-models.ts` executed and verified against Gemini API; `config/models.ts` maps Version 1 (`gemini-3.1-flash-lite`) and Version 2 (7 distinct free-tier models: `gemini-3.5-flash-lite`, `gemini-3.1-flash-lite`, `gemma-4-26b-a4b-it`, `gemma-4-31b-it`, `gemini-3.8-flash`, `gemini-3.6-flash`, `gemini-3-flash-preview`).
- Prompts: `lib/prompts.ts` constructs advocate and judge prompts ensuring complete isolation (judge prompts contain all 4 advocate outputs and no judge outputs) and requesting JSON matching Zod schemas.
- Model Client & API Route: `lib/model.ts` updated with `responseMimeType: 'application/json'` and token usage tracking. `app/api/agent/route.ts` handles single-agent execution, validation against `lib/schemas.ts`, one retry with error context, server logging, and returns token metrics.
- UI: `app/page.tsx` features Version 1 / Version 2 selector, sequential runner for all 7 agents, advocate argument display, side-by-side judge rulings (never merged), user verdict selector, and protocol.json and budget.json downloads.
- Tests: `tests/models.test.ts` and `tests/isolation.test.ts` added alongside existing validator tests.

**Verification:**
- `npm test`: 13/13 tests passed successfully.
- `npm run build`: Production build compiled successfully.
- Success criteria 1-9 verified.
