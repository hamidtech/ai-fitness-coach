CREATE TABLE IF NOT EXISTS review_events (
  doc_id TEXT NOT NULL,
  revision INTEGER NOT NULL CHECK(revision > 0),
  doc_version TEXT NOT NULL CHECK(length(doc_version)=64),
  status TEXT NOT NULL CHECK(status IN ('unreviewed','in_progress','approved','needs_changes','needs_research','rejected')),
  feedback TEXT NOT NULL CHECK(length(feedback)<=20000),
  saved_at TEXT NOT NULL,
  mutation_id TEXT NOT NULL,
  PRIMARY KEY(doc_id, revision),
  UNIQUE(doc_id, mutation_id)
);
CREATE INDEX IF NOT EXISTS review_saved_at ON review_events(saved_at DESC);
