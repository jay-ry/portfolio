---
name: project-layout
description: Use before adding or moving files or naming things in portfolio. Folder map, where each kind of file goes, and naming conventions as observed.
---

# portfolio layout

Single Next.js app (App Router, TypeScript, Tailwind 4, npm). No `src/` dir; `@/*` maps to the repo root. No database, no backend beyond Next route handlers.

## Top level
- `app/` routes and layout. `components/` UI. `lib/` non-UI logic and data. `public/` static files (`ads.txt`).
- `Dockerfile`, `docker-compose.yml` deploy. `next.config.ts`, `eslint.config.mjs`, `postcss.config.mjs`, `tsconfig.json`.
- `docs/` is gitignored (specs and plans, local only). `.claude/` holds skills and agent memory.

## app/
- `page.tsx` is the home page; static pages are `app/<slug>/page.tsx` (about, contact, projects, privacy, terms).
- `layout.tsx`, `providers.tsx`, `globals.css`, `robots.ts`, `sitemap.ts` at the root of `app/`.
- API routes: `app/api/<name>/route.ts` (`chat`, `chat/status`).

## components/
- Top-level section and page components, PascalCase `.tsx` (`Hero.tsx`, `Projects.tsx`, `Nav.tsx`, `ContentPage.tsx`).
- Feature folders, lowercase name: `chat/` (overlay, input, launcher, provider), `consent/` (banner, `useConsent.ts`, AdSense script).
- Hooks inside a feature folder are `useXxx.ts`.

## lib/
- `portfolio-data.ts` site content data (kebab-case file).
- `consent.ts`, `consentRegion.ts` ad-consent logic (camelCase).
- `lib/chat/` server-side chat logic: `env.ts`, `ratelimit.ts`, `prompt.ts`, `commands.ts`, `actions.ts`, `conversations.ts`, `types.ts`, `scroll.ts`. Lowercase single-word names.

## Naming
- React components: PascalCase file, default or named export matching the file name.
- Non-component modules: lowercase or camelCase `.ts`; `portfolio-data.ts` is the one kebab-case file.
- Route files follow Next conventions (`page.tsx`, `route.ts`).

## Tests
- `npm test` (Node test runner). Tests sit beside the module as `Name.test.ts`; `test/alias.mjs` resolves `@/` imports.

## Rules
- New env var: read it in `lib/chat/env.ts` (or the consuming lib file) and add it to `.env.example`.
- Server-only code in `lib/chat/` must not be imported from client components.
