# Turn 01: project skeleton  (22–28 Dec 2026)

**Intent:** create the skeleton that later turns build the hearing on: the Next.js app, the case content as data, a single model client, output validators and their tests. The hearing and the UI were deliberately left out.

**Spec / context used:** SPEC.md v1, AGENTS.md (turn 0 state).

**Prompt given to OpenCode:** the turn 1 prompt asked for 6 items: scaffold, content/, lib/model.ts, lib/schemas.ts, tests, and .env.example. It required the agent to propose a plan and wait, then run npm test and npm run build.

**Agent's plan, and what I changed before approving** (Plan mode, Gemini 3.6 Flash)
- The plan matched the 6 items: verbatim content files, a Gemini client with backoff, zod schemas, vitest tests and env handling.
- I added two changes:
  1. `strongestPointAgainst` and `strongestObjection` must each be {statement, answer}, because the asset pack says "state it, then answer it". Each gets a test for a missing answer.
  2. Scaffolding must not overwrite README.md, .gitignore, AGENTS.md or docs/.

**What went wrong, and how it was corrected**
1. `@google/genai@^0.1.1` did not exist, and the agent "fixed" this by switching to the deprecated `@google/generative-ai`. I rejected that and told it to use the current `@google/genai` SDK.
2. The agent then pinned `"latest"`. I asked for the exact installed version instead, so that builds are repeatable.
3. npm audit reported 9 vulnerabilities (3 critical) from an old Next.js 15 release. I asked for an upgrade to the latest patched 15.x.
4. The Gemini 3.6 Flash free tier allows only 20 requests a day, and the agent ran out of quota mid-turn. I checked the free-tier limits in AI Studio and moved the coding agent to Gemini 3.5 Flash Lite (500 requests a day).
5. The npm cache had root-owned files, a side effect of installing OpenCode with sudo. The agent worked around this with a temporary cache folder.

**Result:** Next.js skeleton, 10 content files, lib/model.ts (@google/genai ^3.12.0, Next ^15.5.31), lib/schemas.ts, 10 validator tests, .env.example. The commit before is the turn 0 commit, and the commit after is the Turn 1 (OpenCode) commit on 29 Dec.

**Verification**
- `npm test`: 1 file, 10/10 tests passed.
- `npm run build`: production build completed successfully.
- Content files match the asset pack word for word: yes. A script check on 29 Dec found every line of all 10 content/ files in docs/case/asset-pack.md (e.g. charge-sheet 38/38, each judge 21/21).
- `.env*` is ignored and `.env.example` is committed: yes. `git ls-files` lists only .env.example (plus next-env.d.ts, a Next.js type file); .env.local is not tracked.

**Spec or context changes this turn caused:** none to the spec. AGENTS.md "Current state" was updated.
