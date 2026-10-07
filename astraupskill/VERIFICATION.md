# Verification and limits

Root executed the staged `tests/user-card-constraint.test.mjs` check against the actual static production seed DDL with six in-memory SQLite cases. The cases cover duplicate pair rejection, valid different user/problem pairs, safe DDL reapplication, legacy duplicate preservation on index failure, conflicting update preservation, and index visibility. The final result is six passing tests in root's `checks/612cdbaa5aa0` evidence; the command below reproduces the bounded check from this project root.

The schema and seed source were read directly from the staged project. The exact pre-change files remain in `astraupskill/snapshots/src/lib/db/schema.ts` and `astraupskill/snapshots/src/lib/db/seed.ts`. The test uses Node's built-in SQLite API and extracts the production SQL, so it verifies the DDL text and SQLite behavior together. It does not execute Drizzle's generated SQL, better-sqlite3, the Next application, an HTTP route, a real persisted database, or a migration against an existing user database.

Limits are material. Legacy duplicates cause index creation to fail with rows preserved; no cleanup policy was invented. The unique index prevents duplicate business pairs but does not return an existing record, make retries idempotent, authorize users, or provide transaction rollback for unrelated writes. A future delivery should add reviewed migration steps, service conflict mapping, and transaction tests if those behaviors are required. The accepted evidence is the six SQLite cases only.

The evidence should be read alongside the source snapshot and the staged test. Static source inspection establishes where the rule is declared; the six SQLite cases establish the observed cardinality behavior. Neither establishes deployment, authorization, request replay handling, or all-or-nothing workflow semantics. Those are explicit next checks.


Run the captured suite from this project root:

```text
node --test tests/user-card-constraint.test.mjs
```

The initial harness failure came from matching LF text against Windows CRLF bytes. The revised extractor accepts SQL whitespace while still requiring the exact index name and column pair. The successful second run uses the same production DDL; no user database was touched during either run.

## Astra execution evidence

The captured focused production-source suite executed 6 tests: all passed, zero failed and zero skipped. Read the [exact command and limits](evidence/results.json); the `crud-b03-astra-sqlite2.log` file it names was not committed to this repository, so `results.json` is the only stored record.

Re-run on 2026-10-06 with Node 22.16 and no install: `node --test tests/user-card-constraint.test.mjs` printed `# tests 6`, `# pass 6`, `# fail 0` (Node prints an experimental-feature warning for `node:sqlite`).
