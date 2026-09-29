# Testing and debugging the constraint

The runtime test begins by reading `src/lib/db/seed.ts` as text and extracting the static `sqlite.exec` template. It asserts that the named production index appears with the expected columns, then executes that exact DDL in a fresh `node:sqlite` in-memory database. This matters because a test-only SQL string could pass while production seed code drifted. The fixture enables foreign keys, creates the minimum users and problems, and inserts cards with prepared statements.

The six cases form a diagnostic ladder. First, duplicate business identity with different row ids must raise and leave count one. Second and third vary one component of the pair and prove permitted cardinality. Fourth reruns the seed against valid data and checks the named index through `PRAGMA index_list`, which tests repeatability. Fifth omits the index from its initial DDL, creates legacy duplicates, reruns DDL, and checks both rows remain after failure. Sixth updates a non-conflicting card into an occupied pair and verifies its previous `problem_id` survives.

When the test initially failed, the likely debugging question was whether extraction matched Windows line endings and indentation. The repair made the production DDL search whitespace-aware; it did not weaken the SQL assertion. The captured final run passed all six cases. Native Drizzle, better-sqlite3, Next, and route tests were not executed, so errors at those layers remain unknown. Do not turn an in-memory SQLite result into a deployment guarantee.

For a failure, print the DDL substring, inspect `PRAGMA index_list('user_cards')`, query duplicate pairs, and compare row counts before and after the statement. Preserve the failing database fixture so a migration reviewer can inspect it.

