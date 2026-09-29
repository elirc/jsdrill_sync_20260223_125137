# Worked change: express one card per study pair

Before, the `userCards` declaration ended after the `lastReview` column. The row id was unique, but the model permitted two rows for one learner and one problem:

```ts
export const userCards = sqliteTable("user_cards", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  problemId: text("problem_id").notNull().references(() => problems.id),
  // review fields...
});
```

After, the staged source adds a named composite index:

```ts
}, (table) => [
  uniqueIndex("user_cards_user_problem_unique")
    .on(table.userId, table.problemId),
]);
```

The seed mirrors that rule with `CREATE UNIQUE INDEX IF NOT EXISTS ... ON user_cards(user_id, problem_id);`. The duplication is intentional because Drizzle schema metadata and raw initialization must agree. Trace table: insert `(u1,p1)` -> index has no pair -> row stored; insert `(u1,p1)` with another id -> index conflict -> second row absent; insert `(u1,p2)` -> different key -> stored; update `(u1,p2)` to `(u1,p1)` -> conflict -> original `(u1,p2)` remains.

The test's legacy fixture omits the index from its initial DDL, inserts duplicate rows, and then executes the complete DDL. SQLite raises the conflict and both ids remain. That is not a migration success; it is evidence that the application refuses to erase data silently. The source snapshot links let reviewers compare the exact baseline. No route handler or transaction was invented for this bounded change.

A migration exercise should also capture the duplicate rows’ review fields, timestamps, and card progress before proposing any merge. A learner who only counts ids has not yet protected the user’s study history. Keep the audit artifact separate from the cleanup transaction and make the approval boundary explicit.

