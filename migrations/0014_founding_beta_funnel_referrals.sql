-- Founding Beta, internal profile isolation, first-party funnel telemetry,
-- founding price reservations, and affiliate referral/commission ledger.

ALTER TABLE profiles ADD COLUMN is_internal INTEGER NOT NULL DEFAULT 0;
ALTER TABLE profiles ADD COLUMN pro_source TEXT;
ALTER TABLE profiles ADD COLUMN referral_code TEXT;
ALTER TABLE profiles ADD COLUMN referred_by_profile_id TEXT;
ALTER TABLE profiles ADD COLUMN founding_member_number INTEGER;
ALTER TABLE profiles ADD COLUMN referral_pro_months_earned INTEGER NOT NULL DEFAULT 0;
ALTER TABLE profiles ADD COLUMN utm_source TEXT;
ALTER TABLE profiles ADD COLUMN utm_campaign TEXT;
ALTER TABLE profiles ADD COLUMN signup_ip_hash TEXT;
ALTER TABLE profiles ADD COLUMN signup_device_hash TEXT;

-- Mark all pre-beta founder/test/E2E profiles created prior to Founding Beta launch as internal.
UPDATE profiles
SET is_internal = 1
WHERE created_at < '2026-11-29T16:00:00.000Z';

CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_referral_code
  ON profiles(referral_code) WHERE referral_code IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_profiles_internal
  ON profiles(is_internal, created_at);
CREATE INDEX IF NOT EXISTS idx_profiles_founding_num
  ON profiles(founding_member_number) WHERE founding_member_number IS NOT NULL;

ALTER TABLE sessions ADD COLUMN completed_at_playback TEXT;
ALTER TABLE sessions ADD COLUMN is_completed INTEGER NOT NULL DEFAULT 0;
ALTER TABLE sessions ADD COLUMN utm_source TEXT;
ALTER TABLE sessions ADD COLUMN utm_campaign TEXT;
ALTER TABLE sessions ADD COLUMN ref_code TEXT;
ALTER TABLE sessions ADD COLUMN client_device_hash TEXT;

CREATE INDEX IF NOT EXISTS idx_sessions_completed
  ON sessions(is_completed, status, created_at);

CREATE TABLE IF NOT EXISTS funnel_events (
  id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL,
  day TEXT NOT NULL,
  profile_id TEXT,
  session_id TEXT,
  anon_visitor_hash TEXT,
  utm_source TEXT,
  utm_campaign TEXT,
  ref_code TEXT,
  price_tier TEXT,
  meta_json TEXT NOT NULL DEFAULT '{}',
  is_internal INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_funnel_events_day_type
  ON funnel_events(day, event_type, is_internal);
CREATE INDEX IF NOT EXISTS idx_funnel_events_session_type
  ON funnel_events(session_id, event_type);
CREATE INDEX IF NOT EXISTS idx_funnel_events_profile_type
  ON funnel_events(profile_id, event_type);

CREATE TABLE IF NOT EXISTS founding_reservations (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  profile_id TEXT,
  price_tier TEXT NOT NULL,
  utm_source TEXT,
  utm_campaign TEXT,
  ref_code TEXT,
  consent_accepted INTEGER NOT NULL DEFAULT 1,
  day TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_founding_res_day
  ON founding_reservations(day);

CREATE TABLE IF NOT EXISTS referral_attributions (
  id TEXT PRIMARY KEY,
  referrer_profile_id TEXT NOT NULL,
  referred_profile_id TEXT NOT NULL UNIQUE,
  ref_code TEXT NOT NULL,
  ip_hash TEXT NOT NULL,
  device_hash TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  rewarded_session_id TEXT,
  rewarded_at TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_ref_attr_referrer
  ON referral_attributions(referrer_profile_id, status);
CREATE INDEX IF NOT EXISTS idx_ref_attr_ip
  ON referral_attributions(ip_hash, created_at);

CREATE TABLE IF NOT EXISTS referral_commissions (
  id TEXT PRIMARY KEY,
  referrer_profile_id TEXT NOT NULL,
  referred_profile_id TEXT NOT NULL,
  stripe_event_id TEXT NOT NULL UNIQUE,
  gross_amount_cents INTEGER NOT NULL,
  commission_cents INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'usd',
  status TEXT NOT NULL DEFAULT 'accrued_manual',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_ref_comm_referrer
  ON referral_commissions(referrer_profile_id, status);
