---
name: push-gate
description: Use before any push Jay asks for in portfolio. Runs the repo checks and reviews, reports one line per step, then asks where to push.
---

# portfolio push gate

Run the steps one at a time and report one line per step.

1. What would be pushed: `git log @{u}..` (or `git log origin/main..`) and `git diff --stat` for that range.
2. Tests: not available (no test script).
3. Typecheck: `node_modules/.bin/tsc --noEmit` (no script; `npx tsc` also works since typescript is a dependency).
4. Lint: `npm run lint`.
5. Build: `npm run build`.
6. Run `/code-review` and `/security-review` on the range.
7. No pre-push hook exists. Local pre-commit hook is `.githooks/pre-commit`.
8. Report pass/fail per step, then ask Jay whether to push and to which branch. Do not push before the answer.
