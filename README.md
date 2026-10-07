# JS Drill

A Next.js app for deliberate JavaScript practice with spaced repetition, pattern tracking, and progress analytics.

## Tech Stack

- Next.js (App Router), React, TypeScript
- SQLite (`better-sqlite3`) with Drizzle ORM
- CodeMirror for in-browser coding
- FSRS scheduling (`ts-fsrs`)

## Project Layout

- `src/app`: Pages and API routes
- `src/components`: UI and feature components
- `src/lib`: Executor, session builder, FSRS logic, and DB access
- `seed-data`: Categories, patterns, and problem JSON
- `docs` and `training-docs`: Architecture and implementation references
- `astraupskill`: a short course on the `user_cards` unique index added in this snapshot

## About This Snapshot

This repository is a dated sync snapshot (2026-02-23) of the Reps app maintained in the elirc/jsdrill
repository. When checked on 2026-10-06, the only source differences were `src/lib/db/schema.ts` and
`src/lib/db/seed.ts` (the `user_cards (user_id, problem_id)` unique index), plus the `astraupskill/`
course and `tests/user-card-constraint.test.mjs`; the other files matched jsdrill apart from line endings.
The review notes added to `training-docs/` and `docs/` on 2026-10-06 match jsdrill's, adjusted where the
unique index changes the answer.

## Learning Path

Start with `training-docs/00-architecture-overview.md`, then read `training-docs/01` to `15` in order;
each has a shorter `docs/code-explanations/` companion. Then take `astraupskill/README.md`. The only
automated test runs without installing anything: `node --test tests/user-card-constraint.test.mjs`
(6 passing on 2026-10-06 with Node 22).

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Database

Seed local database:

```bash
npm run db:seed
```

Reset and reseed:

```bash
npm run db:reset
```
