# Concrete solutions and review rubric

Level one solution: a succeeds; b fails because `(u1,p1)` is already present; c succeeds because p2 differs; d succeeds because u2 differs. The count is three after the failed b insert if c and d are then accepted. The row id does not determine the business uniqueness rule. Level two solution: the update reaches the unique index, rejects the statement, and a subsequent select returns p2 for card b; total count is unchanged.

Level three solution: the audit query identifies each duplicate pair and its count. A safe migration exports ids and review fields, records a chosen survivor or explicit merge, and only then removes or consolidates duplicates before creating the named index. The test's preservation of both rows demonstrates why deletion must be a separately authorized operation. Level four solution: a service may map a provider-specific unique conflict to a conflict response, but it must not claim a repeated request is idempotent unless it returns or reuses a durable prior result. Attempt and card writes need a transaction if all-or-nothing behavior is required.

Review rubric: 2 points for correct pair cardinality; 2 for named schema and seed alignment; 2 for legacy preservation and migration planning; 2 for actual production DDL extraction; 1 for authorization separation; 1 for limits. Reject a review that says "unique means idempotent," deletes duplicates automatically, or calls the in-memory test a live database certification. Check that source links point to the staged files and that the six passing cases have captured evidence.

A senior reviewer should ask whether future routes use the same pair key, whether nullability could create SQLite multiple-null behavior, and whether the migration has a backup and observability plan.


The application declares user_id and problem_id NOT NULL, so SQLite’s allowance for multiple NULL values in unique indexes does not bypass this pair constraint. Also distinguish statement failure from an atomic migration: the seed executes several DDL statements without a surrounding transaction. Earlier table creation can remain even when later index creation fails. The preservation test checks card rows, not rollback of the entire schema initialization.
