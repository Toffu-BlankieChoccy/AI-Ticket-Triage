---
name: test-case-writer
description: Review Ticket Triage source or diffs for missing unit tests and edge cases. Add and validate tests only when requested. Use for coverage reviews or test-writing requests, excluding tutorials, theory, code explanations and documentation.
---

# Ticket Triage unit tests

## Scope

Identify the requested module, function or diff and the requested action.
If the target is unclear, ask which code to review. Default to review only.
Treat "teach me" and "I want to write it myself" as requests for guidance.

## Workflow

1. Read the target and its existing tests, including shared fixtures. For change
   reviews, distinguish staged and unstaged diffs. Preserve unrelated work.
2. Map each behavior to an existing assertion. For `validateTicket` in
   `src/schema.js`, read [the validation checklist](references/checklist.md)
   at this step. Skip it for unrelated modules.
3. Identify gaps with an input, expected outcome and supporting source location.
   Flag unclear requirements instead of inventing expected behavior.
4. For review only, report gaps and stop without editing files or running commands
   that change state. If asked to add tests, use synthetic fixtures and the
   existing `node:test` and `node:assert/strict` conventions in `test/*.test.js`.
5. After writing tests, inspect the test file for side effects and run
   `node --test test/<file>.test.js` from the repo root with the actual filename.
   If blocked or failing, report the reason and stop. Never weaken assertions
   to force a pass.

## Limits and report

Edit only requested tests. Never change production code, install dependencies,
use live services, stage, commit or push. Respect narrower user restrictions.

Report the target, mode, covered cases, gaps, changed files (or none), command
and observed result (pass, fail or not run with reason). Distinguish static
inspection from execution. Do not claim a coverage percentage without measurement.
