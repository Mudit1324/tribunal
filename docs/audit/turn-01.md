# Turn 01: Project Skeleton and Core Modules (23 Dec 2026)

**Intent:** Set up the project skeleton, markdown content assets, Gemini client wrapper (`lib/model.ts`), validation schemas (`lib/schemas.ts`), and unit tests (`tests/validators.test.ts`) without building hearing orchestration or UI yet.

**Spec / context used:** SPEC.md v1, AGENTS.md.

**Prompt given to OpenCode:** Turn 1. Read AGENTS.md and docs/SPEC.md first. Goal: set up the project skeleton so later turns can build the hearing. Do NOT build the hearing orchestration or the UI yet. [Steps 1-6].

**Agent's plan & user approvals:** Approved with modifications (strongestPointAgainst / strongestObjection shape as object with statement and answer fields; preserving README.md, .gitignore, AGENTS.md, docs/; using latest `@google/genai` SDK).

**Result:**
- Scaffolding: Next.js (App Router, TypeScript), `package.json`, `tsconfig.json`, `next.config.ts`, `app/layout.tsx`, `app/page.tsx`.
- Content: `content/` with 10 markdown files copied verbatim from `docs/case/asset-pack.md`.
- Model: `lib/model.ts` wrapping `@google/genai` with rate-limit exponential backoff and retry.
- Schemas & Validators: `lib/schemas.ts` enforcing argument count (3), closing word count (<=120), verdict (`JUSTIFIED` or `NOT JUSTIFIED`), reasons (>=2), and strongestPointAgainst/strongestObjection object shape `{ statement, answer }`.
- Tests: `tests/validators.test.ts` with 10 unit tests covering valid and invalid cases (including missing answers).
- Config: `.env.example` created and `.gitignore` verified.

**Verification:**
- `npm test`: 10/10 unit tests passed.
- `npm run build`: Compiled and built successfully.
- Success criteria 1 & 2 validators verified via tests. Criterion 7 (no API key in repo) verified (`.env*` git-ignored, `.env.example` has no values). Hearing orchestration (criteria 3-6) scheduled for later turns.
