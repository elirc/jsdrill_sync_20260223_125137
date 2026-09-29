# Concepts: cardinality, identity, and idempotency

A primary key answers "is this row id unique?" The new composite unique index answers "is this user already associated with this problem?" Those are different identities. Rows `(a,u1,p1)` and `(b,u1,p1)` have different primary keys but the same business pair, so the latter must fail. Rows for `(u1,p2)` or `(u2,p1)` are distinct and remain valid. This is cardinality enforcement at the storage boundary.

The index is also different from idempotency. If a client repeats a successful create request with a new random row id, the index rejects the second pair; it does not return the already-created row, replay a response, or coordinate a whole request. A service can translate the unique violation into a conflict or perform an explicit lookup, but that behavior needs its own tests. If a workflow writes an attempt and then a card, a later card conflict may leave the attempt committed unless a transaction covers both operations. The six cases do not prove rollback or route behavior.

The seed uses a named index with `IF NOT EXISTS`. Reapplying it against valid data is safe and preserves rows. Reapplying it against legacy duplicates fails while retaining both rows, which is the right default for learning history. A migration must first inventory duplicate pairs, choose a product-approved survivor or merge rule, preserve audit information, and only then create the index. Silent deletion would turn a correctness fix into irreversible data loss.

Authorization is another boundary. The index prevents duplicates across all users, but it does not decide who may read or update a card. Foreign keys ensure referenced users and problems exist when enabled, yet they do not establish session ownership. Keep these concerns visible in a review rubric.

