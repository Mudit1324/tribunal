# Turn 00: framing, spec v1 and context file  (22 Dec 2026)

**Intent:** set up the repository so that every later agent turn has a written specification, a context file and case material to build from, before any code is written.

**Spec / context used:** none yet. This turn creates them.

**Prompt given to OpenCode:** none. This turn was written by the engineer.

**Result**
- Added `docs/case/asset-pack.md`, the course asset pack converted to markdown, as the single source of case material.
- Added `docs/SPEC.md` v1, with framing (problem, user model, stakeholders, definition of done, out of scope) and the 5-part specification.
- Added `AGENTS.md`, the context file with hard rules, layout and the working procedure for each turn.
- Added this audit trail folder.

**Verification**
- The spec's success criteria trace back to the asset pack's required outputs: advocate sections 1–5, judge sections 6–10, and the 120-word limit on closings.
- The rules on no merging and judge independence come from the pack's "How to use" section and appear in both SPEC.md and AGENTS.md.
- No secrets are in the repo: `.env` is covered by the Node `.gitignore`.

**Decisions made in this turn**
- **Model provider: Google Gemini (free tier).** This replaces OpenRouter, which refused sign-up from our network. All calls go through one client module, so the provider can be swapped in one place.
- **Next.js on Vercel,** chosen as the shortest path to a deployed URL by 24 Dec.
