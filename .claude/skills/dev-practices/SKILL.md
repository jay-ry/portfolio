---
name: dev-practices
description: Use when committing, fixing a bug, changing the database, or adding config, env vars or secrets in portfolio.
---

# portfolio dev practices

## Daily local commits
- Commit locally at least once a day, one change per commit.
- Subject style from the log: `type(scope): lowercase summary` (`feat:`, `fix:`, `docs:`, `deps:`).
- Never push without Jay's OK.

## Bug fixes
- Every fix should come with a test that fails before the fix and passes after.
- This repo has no test runner or test files yet. If you add one, install it only with Jay's OK; put tests beside the module as `Name.test.ts(x)` (for example `lib/chat/ratelimit.test.ts`) and add a `test` script.

## Pre-commit hook
- `.githooks/pre-commit` runs, when TS/JS files are staged: `npm run lint` and `node_modules/.bin/tsc --noEmit` (no typecheck script exists).
- Enable per clone: `git config core.hooksPath .githooks`.
- Bypass only with Jay's OK: `git commit --no-verify`.

## Database
- No database. If one is ever added, changes go only through migration files, never manual SQL; test on a throwaway Postgres container restored from a dump; one database only.

## Env and secrets
- Every env var the code reads (`GROQ_API_KEY`, `CHAT_*`, `TRUSTED_PROXY_HOPS`, `CONSENT_COUNTRY_HEADER`) is listed in `.env.example` with a placeholder.
- Real values only in `.env` / `.env.local` (gitignored). No secrets in code. Do not rotate anything.
