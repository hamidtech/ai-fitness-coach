CREATE TABLE IF NOT EXISTS review_queue(
 owner TEXT NOT NULL, id TEXT NOT NULL, revision INTEGER NOT NULL CHECK(revision>0),
 payload TEXT NOT NULL CHECK(json_valid(payload)), receipt TEXT UNIQUE,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, approved_at TEXT,
 PRIMARY KEY(owner,id), CHECK((receipt IS NULL)=(approved_at IS NULL))
);
