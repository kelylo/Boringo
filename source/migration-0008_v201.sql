-- Boringo V2.01 — Backward-compatible migration for reliable background push notifications.
-- Safe to run multiple times (idempotent). Applied automatically by _worker.js Mt() on first request.

CREATE TABLE IF NOT EXISTS scheduled_pushes (
  id         TEXT PRIMARY KEY,
  owner      TEXT NOT NULL,
  title      TEXT NOT NULL,
  body       TEXT NOT NULL,
  url        TEXT NOT NULL DEFAULT '/',
  channel    TEXT NOT NULL DEFAULT 'push',
  due_at     INTEGER NOT NULL,
  sent_at    INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS scheduled_pushes_due ON scheduled_pushes(sent_at, due_at);
CREATE INDEX IF NOT EXISTS scheduled_pushes_owner ON scheduled_pushes(owner, due_at);
