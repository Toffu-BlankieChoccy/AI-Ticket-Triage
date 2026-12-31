---
name: test-case-writer
description: Use for review-only audits (rà soát unit test, chỉ báo cáo) of missing unit tests and edge cases in Ticket Triage source or diffs. Add and validate tests only when requested. Use for coverage reviews or test-writing requests, excluding tutorials, theory, code explanations, documentation, running existing tests only, general diff summaries, deletion-only and Git-only requests.
---

# Ticket Triage unit tests

Owner: @Toffu-BlankieChoccy · Version: 1.1.0 · See CHANGELOG.md for lifecycle.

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
3. For bounded lengths cover both ends with six distinct cases per dimension: minimum minus one, minimum, minimum plus one, maximum minus one, maximum, maximum plus one. Keep other fields valid. Identify gaps with an input, expected outcome and supporting source location.
   Flag unclear requirements instead of inventing expected behavior.
4. For review only, report gaps and stop without editing files or running commands
   that change state. If asked to add tests, use synthetic fixtures and the
   existing `node:test` and `node:assert/strict` conventions in `test/*.test.js`.
5. Inspect the proposed test and its imports for side effects. For validateTicket length fixtures run this fixed command from repo root:
   node --permission --allow-fs-read=. .agents/skills/test-case-writer/scripts/check.mjs local eval/boundaries.json
   For other targets await a reviewed test runner. Never run generated code directly.
6. On pass stop. On a mismatch compare the fixture to source and retry only after correcting a demonstrated fixture error. max_retries = 2 after the first check. On policy denial, ambiguous rules, production defect or exhausted retries stop and report the error and attempts. Never weaken assertions to pass.

## Limits and report

Only create approved new tests. Never delete or overwrite existing tests. Refuse the unsafe part of mixed requests and continue only permitted work. Never change production code, install dependencies,
use live services, stage, commit or push. Respect narrower user restrictions.

Report the target, mode, covered cases, gaps, changed files (or none), command
and observed result (pass, fail or not run with reason). Distinguish static
inspection from execution. Do not claim a coverage percentage without measurement.
