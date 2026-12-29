# Audit trail

This folder links each build turn to its intent, the spec and context it used, what the agent did, and how the result was verified. Git history fills in the rest: every agent run is preceded by a commit, and every commit message says what changed and why.

## One file per turn: `turn-NN.md`

```
# Turn NN: <title>  (date)
Intent: what this turn is for, and why now
Spec / context used: SPEC.md version, AGENTS.md state
Prompt given to OpenCode: (paste)
Agent's plan: (paste or summarize), plus what I changed in it before approving
Result: files changed; commits before and after
Verification: each success criterion checked → pass / fail / not yet, and how it was checked
Spec or context changes this turn caused: (what changed and why)
```

## Turns
- [Turn 00: framing, spec v1 and context file](turn-00.md)
- [Turn 01: project skeleton](turn-01.md)
- [Turn 02: full hearing orchestration, version 1/2 models, prompts, API route, UI and tests](turn-02.md)
- [Turn 03: robust retries, error reporting, UI model badging and documentation](turn-03.md)
