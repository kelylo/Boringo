-- Boringo v2.0 (0007_upgrade.sql)
-- Non-destructive migration preserving all existing users, tasks, workouts, sessions, push_subs, and BOBO history.
-- Applied automatically and idempotently on first Worker request by Mt().
-- Run manually on D1 only if you want to inspect or pre-apply:
--   npx wrangler d1 execute <DB_NAME> --file=source/migration-0007_upgrade.sql

-- 1. Extend users with canonical Telegram identity & account fields (keeping owner as internal FK PK)
ALTER TABLE users ADD COLUMN telegram_id TEXT;
ALTER TABLE users ADD COLUMN telegram_username TEXT NOT NULL DEFAULT '';
ALTER TABLE users ADD COLUMN telegram_first_name TEXT NOT NULL DEFAULT '';
ALTER TABLE users ADD COLUMN telegram_last_name TEXT NOT NULL DEFAULT '';
ALTER TABLE users ADD COLUMN phone TEXT NOT NULL DEFAULT '';
ALTER TABLE users ADD COLUMN connection_status TEXT NOT NULL DEFAULT 'device_only';
ALTER TABLE users ADD COLUMN last_active_at INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN timezone TEXT NOT NULL DEFAULT '';
ALTER TABLE users ADD COLUMN preferences_json TEXT NOT NULL DEFAULT '{}';
ALTER TABLE users ADD COLUMN notification_prefs_json TEXT NOT NULL DEFAULT '{}';
ALTER TABLE users ADD COLUMN ad_eligibility TEXT NOT NULL DEFAULT 'standard';
ALTER TABLE users ADD COLUMN recovery_code_hash TEXT NOT NULL DEFAULT '';

CREATE UNIQUE INDEX IF NOT EXISTS users_telegram_id_uq
  ON users(telegram_id)
  WHERE telegram_id IS NOT NULL;

-- Backfill existing legacy Telegram users (numeric owner IDs) without losing any linked records
UPDATE users
   SET telegram_id = owner,
       telegram_first_name = CASE WHEN telegram_first_name = '' THEN name ELSE telegram_first_name END,
       connection_status = 'connected',
       last_active_at = CASE WHEN last_active_at = 0 THEN created_at ELSE last_active_at END
 WHERE telegram_id IS NULL AND owner GLOB '[0-9]*';

UPDATE users
   SET connection_status = CASE WHEN connection_status = '' THEN 'device_only' ELSE connection_status END,
       last_active_at = CASE WHEN last_active_at = 0 THEN created_at ELSE last_active_at END
 WHERE telegram_id IS NULL AND NOT (owner GLOB '[0-9]*');

-- 2. Extend link_requests for safe lossless account promotion & single-use tracking
ALTER TABLE link_requests ADD COLUMN device_owner TEXT;
ALTER TABLE link_requests ADD COLUMN created_at INTEGER NOT NULL DEFAULT 0;
ALTER TABLE link_requests ADD COLUMN used_at INTEGER;

-- 3. Extend sessions for device visibility
ALTER TABLE sessions ADD COLUMN device_label TEXT NOT NULL DEFAULT '';
ALTER TABLE sessions ADD COLUMN ua TEXT NOT NULL DEFAULT '';

-- 4. Ensure push_subs exists with multi-device health tracking
CREATE TABLE IF NOT EXISTS push_subs (
  endpoint TEXT PRIMARY KEY,
  owner TEXT NOT NULL,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  at INTEGER NOT NULL
);
ALTER TABLE push_subs ADD COLUMN device_label TEXT NOT NULL DEFAULT '';
ALTER TABLE push_subs ADD COLUMN ua TEXT NOT NULL DEFAULT '';
ALTER TABLE push_subs ADD COLUMN last_ok INTEGER NOT NULL DEFAULT 0;
ALTER TABLE push_subs ADD COLUMN fail_count INTEGER NOT NULL DEFAULT 0;
CREATE INDEX IF NOT EXISTS push_subs_owner ON push_subs(owner);

-- 5. Rolling conversation summary column on bobo_convs
ALTER TABLE bobo_convs ADD COLUMN summary TEXT NOT NULL DEFAULT '';

-- 6. Central notification delivery log (for retries & diagnostics)
CREATE TABLE IF NOT EXISTS notification_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  owner TEXT NOT NULL,
  notice_key TEXT NOT NULL,
  channel TEXT NOT NULL,
  status TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 1,
  detail TEXT NOT NULL DEFAULT '',
  at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS notification_logs_owner ON notification_logs(owner, at);
CREATE INDEX IF NOT EXISTS notification_logs_lookup ON notification_logs(owner, notice_key, channel);

-- 7. Backend-managed advertising campaigns (zero personal data)
CREATE TABLE IF NOT EXISTS ad_campaigns (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'adsense',
  status TEXT NOT NULL DEFAULT 'active',
  placements TEXT NOT NULL DEFAULT '["today","progress","library","gym_stats"]',
  format TEXT NOT NULL DEFAULT 'inarticle',
  client_id TEXT NOT NULL DEFAULT 'ca-pub-2018487631294775',
  slot_id TEXT NOT NULL DEFAULT '8512434196',
  headline TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  cta_text TEXT NOT NULL DEFAULT '',
  cta_url TEXT NOT NULL DEFAULT '',
  sponsor TEXT NOT NULL DEFAULT '',
  priority INTEGER NOT NULL DEFAULT 0,
  max_per_day INTEGER NOT NULL DEFAULT 6,
  min_interval_sec INTEGER NOT NULL DEFAULT 180,
  start_at INTEGER NOT NULL DEFAULT 0,
  end_at INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL
);

-- 8. Privacy-isolated aggregate advertising analytics (NO user IDs, NO task/workout/AI data)
CREATE TABLE IF NOT EXISTS ad_metrics (
  day TEXT NOT NULL,
  campaign_id TEXT NOT NULL,
  placement TEXT NOT NULL,
  screen_class TEXT NOT NULL,
  impressions INTEGER NOT NULL DEFAULT 0,
  clicks INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, campaign_id, placement, screen_class)
);

-- Seed default Google AdSense campaign preserving existing monetization setup
INSERT OR IGNORE INTO ad_campaigns (
  id, name, kind, status, placements, format, client_id, slot_id, priority, max_per_day, min_interval_sec, updated_at
) VALUES (
  'adsense-default', 'Google AdSense Default', 'adsense', 'active',
  '["today","progress","library","gym_stats"]', 'inarticle',
  'ca-pub-2018487631294775', '8512434196', 0, 6, 180,
  CAST(strftime('%s','now') AS INTEGER) * 1000
);
