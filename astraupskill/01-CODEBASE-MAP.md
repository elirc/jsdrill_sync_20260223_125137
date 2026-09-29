# Codebase map: a card's lifecycle

Start at [schema.ts](../src/lib/db/schema.ts). `userCards` maps the TypeScript model to `user_cards`; `id` remains the row identity, while `userId` and `problemId` form the business identity. The named Drizzle index expresses "one card per user and problem." A primary key on `id` alone cannot prevent two different row ids from representing the same study pair.

Follow the creation boundary into [seed.ts](../src/lib/db/seed.ts). Its static `CREATE TABLE IF NOT EXISTS user_cards` creates columns and foreign keys. Immediately after the table, `CREATE UNIQUE INDEX IF NOT EXISTS user_cards_user_problem_unique ON user_cards(user_id, problem_id)` adds the composite invariant for SQLite databases initialized through this path. `IF NOT EXISTS` makes repeating the seed DDL safe when the existing schema already satisfies the invariant, but it cannot reconcile duplicate historical rows.

The focused test reads that exact production seed file, extracts the first `sqlite.exec` template, and executes it with `node:sqlite`. Its fixture creates users and problems, then inserts cards through SQL. Trace: card create -> column constraints -> composite index lookup -> insert succeeds or raises -> row count remains observable. Update follows the same index: changing a card into an occupied pair fails before the row's prior pair is changed.

The route and service layers are outside this patch. An insert endpoint may still need a friendly conflict response, and a multi-step "create attempt then card" workflow may still partially complete. Map those as separate boundaries rather than claiming the index solves them. The exact pre-change sources are in `snapshots/src/lib/db/schema.ts` and `snapshots/src/lib/db/seed.ts`.


Follow both schema declarations when changing this invariant: a TypeScript-only edit does not update the static SQL used by seed initialization.
