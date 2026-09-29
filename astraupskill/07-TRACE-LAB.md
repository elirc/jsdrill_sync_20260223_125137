# Trace lab: from create request to SQLite conflict

Use this scenario: learner u1 studies problem p1. The service generates card id c1 and inserts `(c1,u1,p1)`. Later the client retries and generates c2, then inserts `(c2,u1,p1)`. Predict every boundary before reading the answer. The second insert has an unused row id and valid user/problem references, but violates the composite unique index because the pair is occupied. These are logical constraint checks, not a claim about SQLite’s internal evaluation order. The database retains c1 and does not create c2.

Trace table:

| Boundary | Input | Check | Result |
| --- | --- | --- | --- |
| request | u1, p1 | session and payload policy | reaches service |
| row identity | c2 | primary key | available |
| references | u1, p1 | foreign keys | valid |
| business key | u1, p1 | named unique index | conflict |
| observation | rows | select count and pair | c1 only |

Now trace the valid neighbors: c3 with u1,p2 and c4 with u2,p1. Both have different composite keys and are stored. Finally trace a legacy database with c1 and c2 already sharing the pair and no index. The seed's index statement fails; the two rows remain. That failure is a migration signal, not a reason to choose an arbitrary winner.

For a senior extension, add the route boundary and mark where an authorization check must occur. The index cannot tell whether the caller owns u1. Mark transaction scope around any attempt-plus-card workflow and label that as a design question because the current six tests do not execute it.

