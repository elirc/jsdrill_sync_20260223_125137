# Graduated practice

Level one: predict whether each insert is accepted: `(u1,p1)` with id a; `(u1,p1)` with id b; `(u1,p2)` with id c; `(u2,p1)` with id d. Explain which identity is duplicated. Then predict the row count after the second insert fails. The answer should distinguish primary key identity from the composite business key.

Level two: write the SQL trace for the update from `(u1,p2)` to `(u1,p1)` while a `(u1,p1)` row already exists. Include statement preparation, index lookup, conflict, exception, and post-failure select. Add a check that the card still references p2. This is a data-preservation exercise, not only an error assertion.

Level three: design a legacy audit query: `SELECT user_id, problem_id, COUNT(*) ... GROUP BY user_id, problem_id HAVING COUNT(*) > 1`. Describe what evidence you would capture before migration and how product owners might choose a survivor. State why an automatic `DELETE` is outside this patch. Include a rollback or backup plan in your proposal.

Level four: design a service test around the unique violation. Decide whether the API returns conflict, loads the existing card, or reports a generic failure. Then trace a workflow that creates an attempt before the card and explain whether a transaction is required. Do not claim the index supplies request idempotency. Self-grade one point each for cardinality, SQL trace, duplicate preservation, authorization boundary, and a truthful unexecuted-stack limitation.

A strong service design treats the database conflict as a typed outcome at its own boundary. It may look up the existing pair after a conflict, but that lookup must be tested and must not silently claim ownership for a different authenticated user. Keep the constraint test focused on storage facts.

