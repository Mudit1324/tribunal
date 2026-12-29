# AGENTS.md: context file for the Tribunal

Read this file at the start of every session. The engineer maintains it and updates it after each build turn.

## What this project is
The Tribunal is a web app. It runs one hearing of case TRB-JS-001 (*Was Jon Snow justified in killing Daenerys Targaryen?*). 4 advocates argue separately, then 3 judges rule separately, and the user makes the final judgment.
- **Specification:** `docs/SPEC.md`. Build only what it asks for. If it's unclear or seems wrong, stop and ask. Do not guess.
- **Case material:** `docs/case/asset-pack.md`. This is the source of truth for the charge sheet, the profiles and the output formats.
- **Audit log:** `docs/audit/`. Each build turn has an entry.

## Hard rules
1. **Never merge the judges' verdicts.** No combined verdict, count, majority, average or "consensus" anywhere: not in the UI, the API or the logs.
2. **Judges are independent.** Each judge is a separate model call. Its input is the charge sheet, all 4 advocate outputs and the verdict format. It never sees another judge's output.
3. **Advocates are independent.** Each advocate is a separate call with the same charge sheet and its own profile.
4. **All model calls go through `lib/model.ts`.** Do not call the provider API anywhere else.
5. **Secrets stay in environment variables.** Use `GEMINI_API_KEY` and `GEMINI_MODEL`. Never write a key into code, tests, logs or commits. `.env*` is git-ignored.
6. **Model calls run on the server only.**

## Stack and layout
- Next.js (App Router), TypeScript, deployed on Vercel.
- `content/`: charge sheet and the 7 profiles, taken from the asset pack.
- `lib/model.ts`: model client.
- `lib/schemas.ts`: zod schemas and validators for the advocate and judge outputs.
- `lib/hearing.ts`: orchestration (phase 1: advocates, then phase 2: judges).
- `app/`: UI and API routes.
- `tests/`: validator and isolation tests.

## Before creating something new
- Before adding a file, module or data store, look for an existing home for it.
- Do not add a database, auth, or extra cases. These are out of scope in v1.
- Do not add dependencies beyond what the task needs. If you add one, name it in your summary.

## How to work in a turn
1. Read `docs/SPEC.md` and this file.
2. **Propose a short plan and wait for approval** before editing files.
3. Make the change.
4. Run `npm test` and `npm run build`, and report the results honestly, including any failures.
5. End with a summary: files changed, what you did not do, and anything in the spec you think should change.

## Commands
- `npm run dev`: local server
- `npm test`: tests
- `npm run build`: production build

## Current state
- Turn 0 (22 Dec): repo, case assets, spec v1 and this file. No app code yet.
- Turn 1 (23 Dec): Next.js app skeleton, content markdown files, `lib/model.ts` (Gemini SDK with retry/backoff), `lib/schemas.ts` (Zod schemas for advocates and judges), unit tests (`tests/validators.test.ts`), and audit log entry.
