# Tribunal: Specification v1

Case: TRB-JS-001, *Was Jon Snow justified in killing Daenerys Targaryen?*
Source material: [`docs/case/asset-pack.md`](case/asset-pack.md). This is the course asset pack, and it is the single source of truth for the charge sheet, the profiles and the output formats.
Status: v1, 22 Dec 2026. This spec is a hypothesis. It is revised after each build turn, and every revision is recorded in [`docs/audit/`](audit/).

---

## Part A: Framing

**Problem statement.** A person facing a hard moral and political judgment wants to see it argued from every side and weighed by careful judges who reason from different principles. They also want to see where those judges disagree, so that they can reach their own verdict instead of being handed one.

**Primary usefulness.** Show the user the strongest case on each side and three independent, reasoned rulings. **The final judgment stays with the user.**

**User model (stated).** One user at a time: a student or curious reader who knows the TV series, reads carefully, and wants reasons rather than a score. They are not a lawyer and not a philosopher. They will read each ruling in full.

**Stakeholders**
- The user, who reads the arguments and forms their own judgment.
- The course teacher, who grades the repository and its audit trail.
- The model provider (Google Gemini API), whose free-tier limits and availability the app depends on.
- The characters written about. The case uses fictional people, but the profiles require fairness to each side.

**Definition of done (v1)**
1. A deployed web page where the user starts one hearing of TRB-JS-001.
2. The page shows 4 advocate arguments and 3 judge rulings, and each one passes the format checks in Part B.
3. The 3 rulings are shown side by side and are never combined.
4. The user can record their own verdict, which is shown next to the judges' rulings.
5. Someone else can check items 1 to 4 by opening the deployed URL and running one hearing.

**Out of scope**
- Combining, averaging or voting on the judges' verdicts, or showing any "overall" result.
- Recommending a verdict to the user.
- Cases other than TRB-JS-001 (no case editor).
- User accounts, logins or a stored history of hearings.
- Evidence from the novels, interviews, fan theories or real criminal law.

---

## Part B: Specification

### 1. Goal (with its reason)
Run one hearing of TRB-JS-001 in two phases.
- **Phase 1:** 4 advocates (Jon Snow, Tyrion Lannister, Daenerys Targaryen, Grey Worm) each argue separately from the same charge sheet.
- **Phase 2:** 3 judges (A: Duty and Right, B: Harm and Liberty, C: Power and Responsibility) each rule separately. Each judge sees only the charge sheet, all 4 arguments and the verdict format.

*Why:* the user should see the strongest case on each side and three independent rulings. If one judge sees another judge's ruling, or if the rulings are merged, the user is handed a single answer to accept, which defeats the product's purpose.

### 2. Success criteria (testable)
1. Every advocate output has all 5 required sections: Position, Argument (exactly 3 points), Strongest point against, Doubt, Closing. The Closing is **120 words or fewer**.
2. Every judge output has all 5 required sections. The Verdict is **exactly** `JUSTIFIED` or `NOT JUSTIFIED`. Reasons contain at least 2 items. Main principle, Strongest objection and Doubt are present.
3. Each of the 7 calls is a separate model request. No judge prompt contains another judge's output, which can be checked in the logged prompts.
4. The UI shows the 3 rulings side by side with no combined verdict, count or majority anywhere.
5. Any output that fails a check is retried once with the validation errors attached. If it still fails, it is shown with a visible "format check failed" label. It is never silently dropped.
6. One full hearing completes in under 3 minutes on the deployed app.
7. No API key appears anywhere in the repository or its history.

### 3. Architectural guidance
- **Stack:** Next.js (App Router, TypeScript), deployed on Vercel.
- **Model access:** a single model client module (`lib/model.ts`) wraps the Google Gemini API. Read `GEMINI_API_KEY` and `GEMINI_MODEL` from environment variables. All calls go through this client, with no direct API calls elsewhere.
- **Prompts as data:** build the charge sheet and the 7 profiles from `docs/case/asset-pack.md` into `content/` (one file per asset). Do not rewrite their content in code.
- **Structured output:** request JSON from the model, matching a schema for each role. Validate it in code (for example with zod) against the criteria in section 2.
- **Server-side only:** model calls run in API routes or server actions, never in the browser.
- **No database in v1.** A hearing lives in the page state.
- **Logging:** each run writes the 7 prompts and raw outputs to the server log, so that isolation (criterion 3) can be checked.

### 4. Validation approach
- Run unit tests on the validators with hand-written good and bad outputs (missing section, closing over 120 words, verdict "Partly justified", only 1 reason).
- Add an isolation test: assert that each judge prompt contains the 4 advocate outputs and no judge output.
- Each build turn ends with one full live hearing, recorded in `docs/audit/` with the pass or fail result for each success criterion.
- After deploying, run one hearing on the live URL and record it in the audit log.

### 5. Known pitfalls
- **Merging by stealth:** a summary line, a "2–1" count or a "consensus" banner counts as merging. None of these are allowed.
- **Leakage between judges:** running the judges in one shared conversation, or passing earlier results forward, breaks independence.
- **Hindsight and outside facts:** advocates and judges must use only the charge sheet and the TV series, and must label any guess as a guess. The profiles say this, and the prompts must keep it.
- **Impersonation:** the judges must not claim to be Kant, Mill or Arendt, or to know what those thinkers would have decided.
- **Free-tier limits:** Gemini free-tier rate limits can fail parallel calls, so add backoff and retry on rate-limit errors.
- **Secrets:** never commit `.env`. If a key is ever committed, treat it as exposed and replace it. Deleting it in a later commit is not enough.
