-- ============================================================
-- PropFirmPassing — Full Database Schema
-- Run this entirely in Supabase SQL Editor
-- Dashboard → SQL Editor → New Query → Paste → Run
-- ============================================================

-- ============================================================
-- TABLES
-- ============================================================

-- profiles: extends auth.users, auto-created on signup via trigger
CREATE TABLE IF NOT EXISTS profiles (
  id         UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email      TEXT,
  full_name  TEXT,
  role       TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- prop_firms: list of supported prop firms (admin-managed)
CREATE TABLE IF NOT EXISTS prop_firms (
  id   SERIAL PRIMARY KEY,
  name TEXT UNIQUE NOT NULL
);

-- phase_pricing: pricing tiers by account size (admin-configurable)
CREATE TABLE IF NOT EXISTS phase_pricing (
  id            SERIAL PRIMARY KEY,
  account_size  TEXT NOT NULL UNIQUE,   -- display label e.g. "$50,000"
  account_value INT  NOT NULL,          -- numeric value for sorting
  phase1_price  DECIMAL(10,2) NOT NULL,
  phase2_price  DECIMAL(10,2) NOT NULL,
  is_popular    BOOLEAN DEFAULT false,
  active        BOOLEAN DEFAULT true,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- submissions: a user's prop firm account submitted for challenge passing
CREATE TABLE IF NOT EXISTS submissions (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  firm_id        INT  REFERENCES prop_firms(id),
  account_number TEXT NOT NULL,
  account_size   TEXT,                  -- e.g. "$50,000" — references phase_pricing.account_size
  notes          TEXT,
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

-- phases: each submission goes through 1 or more phases
CREATE TABLE IF NOT EXISTS phases (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID REFERENCES submissions(id) ON DELETE CASCADE NOT NULL,
  phase_number  INT  NOT NULL DEFAULT 1,
  status        TEXT DEFAULT 'pending_payment'
                  CHECK (status IN ('pending_payment', 'active', 'passed', 'failed', 'expired')),
  start_date    TIMESTAMPTZ,
  end_date      TIMESTAMPTZ,
  payment_id    TEXT,
  amount        DECIMAL(10,2),
  paid_at       TIMESTAMPTZ,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (submission_id, phase_number)
);

-- ============================================================
-- INDEXES — for query performance
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_submissions_user_id    ON submissions(user_id);
CREATE INDEX IF NOT EXISTS idx_submissions_firm_id    ON submissions(firm_id);
CREATE INDEX IF NOT EXISTS idx_phases_submission_id   ON phases(submission_id);
CREATE INDEX IF NOT EXISTS idx_phases_status          ON phases(status);
CREATE INDEX IF NOT EXISTS idx_phases_payment_id      ON phases(payment_id);
CREATE INDEX IF NOT EXISTS idx_profiles_email         ON profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_role          ON profiles(role);

-- ============================================================
-- TRIGGER: auto-create profile row on new user signup
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    'user'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- SEED: prop firms (no MyFundedFX)
-- ============================================================
INSERT INTO prop_firms (name) VALUES
  ('FTMO'),
  ('The 5%ers'),
  ('TopStep'),
  ('Apex Trader Funding'),
  ('E8 Funding'),
  ('The Funded Trader'),
  ('Blue Guardian'),
  ('Funding Pips'),
  ('True Forex Funds'),
  ('FundedNext'),
  ('Lux Trading Firm'),
  ('Maven Trading')
ON CONFLICT (name) DO NOTHING;

-- ============================================================
-- SEED: phase pricing tiers
-- ============================================================
INSERT INTO phase_pricing (account_size, account_value, phase1_price, phase2_price, is_popular) VALUES
  ('$5,000',   5000,   29,  22,  false),
  ('$10,000',  10000,  49,  38,  false),
  ('$25,000',  25000,  79,  59,  false),
  ('$50,000',  50000,  119, 89,  true),
  ('$100,000', 100000, 159, 119, false),
  ('$200,000', 200000, 219, 169, false)
ON CONFLICT (account_size) DO NOTHING;

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================
ALTER TABLE profiles     ENABLE ROW LEVEL SECURITY;
ALTER TABLE prop_firms   ENABLE ROW LEVEL SECURITY;
ALTER TABLE submissions  ENABLE ROW LEVEL SECURITY;
ALTER TABLE phases       ENABLE ROW LEVEL SECURITY;
ALTER TABLE phase_pricing ENABLE ROW LEVEL SECURITY;

-- ── profiles ────────────────────────────────────────────────
CREATE POLICY "Users: view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users: update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Service role: full access to profiles"
  ON profiles FOR ALL
  USING (auth.role() = 'service_role');

-- ── prop_firms ───────────────────────────────────────────────
CREATE POLICY "Authenticated: view prop firms"
  ON prop_firms FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Service role: manage prop firms"
  ON prop_firms FOR ALL
  USING (auth.role() = 'service_role');

-- ── phase_pricing ────────────────────────────────────────────
CREATE POLICY "Authenticated: view pricing"
  ON phase_pricing FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Service role: manage pricing"
  ON phase_pricing FOR ALL
  USING (auth.role() = 'service_role');

-- ── submissions ──────────────────────────────────────────────
CREATE POLICY "Users: view own submissions"
  ON submissions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users: create own submissions"
  ON submissions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Service role: manage submissions"
  ON submissions FOR ALL
  USING (auth.role() = 'service_role');

-- ── phases ───────────────────────────────────────────────────
CREATE POLICY "Users: view own phases"
  ON phases FOR SELECT
  USING (
    submission_id IN (
      SELECT id FROM submissions WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Service role: manage phases"
  ON phases FOR ALL
  USING (auth.role() = 'service_role');

-- ============================================================
-- ADMIN HELPER QUERIES (run manually as needed)
-- ============================================================

-- Make a user an admin:
-- UPDATE profiles SET role = 'admin' WHERE email = 'your@email.com';

-- View all active phases with user info:
-- SELECT p.id, p.phase_number, p.status, p.start_date, p.end_date,
--        s.account_number, s.account_size, pf.name AS firm,
--        pr.email, pr.full_name
-- FROM phases p
-- JOIN submissions s ON p.submission_id = s.id
-- JOIN profiles pr ON s.user_id = pr.id
-- LEFT JOIN prop_firms pf ON s.firm_id = pf.id
-- WHERE p.status = 'active'
-- ORDER BY p.start_date DESC;

-- Revenue summary by phase:
-- SELECT phase_number, COUNT(*) AS count, SUM(amount) AS total_revenue
-- FROM phases WHERE status IN ('active','passed')
-- GROUP BY phase_number ORDER BY phase_number;

-- ============================================================
-- SUPABASE AUTH — Email Confirmation Template
-- ============================================================
-- Go to: Supabase Dashboard → Authentication → Email Templates
--
-- ── CONFIRM SIGNUP template ─────────────────────────────────
-- Subject: Confirm your PropFirmPassing account
--
-- Body (HTML):
-- <!DOCTYPE html>
-- <html>
-- <head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
-- <body style="margin:0;padding:0;background:#040C1E;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
--   <table width="100%" cellpadding="0" cellspacing="0" style="background:#040C1E;padding:40px 20px;">
--     <tr><td align="center">
--       <table width="600" cellpadding="0" cellspacing="0" style="background:#06122E;border:1px solid rgba(59,130,246,0.2);border-radius:16px;overflow:hidden;max-width:600px;width:100%;">
--         <tr><td style="background:linear-gradient(135deg,#1D4ED8,#2563EB);padding:32px 40px;text-align:center;">
--           <h1 style="margin:0;color:#FFFFFF;font-size:22px;font-weight:700;letter-spacing:-0.5px;">PropFirmPassing</h1>
--           <p style="margin:6px 0 0;color:rgba(255,255,255,0.75);font-size:13px;">Professional Prop Firm Challenge Service</p>
--         </td></tr>
--         <tr><td style="padding:40px;">
--           <h2 style="color:#BFDBFE;font-size:20px;margin:0 0 12px;font-weight:600;">Confirm your email address</h2>
--           <p style="color:#7BA3C8;font-size:15px;line-height:1.6;margin:0 0 28px;">
--             Welcome to PropFirmPassing! Click the button below to verify your email and activate your account.
--           </p>
--           <table cellpadding="0" cellspacing="0" style="margin:0 0 28px;">
--             <tr><td style="background:#2563EB;border-radius:10px;">
--               <a href="{{ .ConfirmationURL }}"
--                  style="display:inline-block;padding:14px 32px;color:#FFFFFF;font-weight:700;font-size:15px;text-decoration:none;border-radius:10px;">
--                 Confirm Email Address →
--               </a>
--             </td></tr>
--           </table>
--           <p style="color:#4B7099;font-size:13px;line-height:1.5;margin:0 0 8px;">
--             If you did not create an account, you can safely ignore this email.
--           </p>
--           <p style="color:#4B7099;font-size:12px;margin:0;">
--             This link expires in 24 hours.
--           </p>
--         </td></tr>
--         <tr><td style="padding:20px 40px;border-top:1px solid rgba(59,130,246,0.12);text-align:center;">
--           <p style="color:#3D5A7A;font-size:12px;margin:0;">
--             © 2025 PropFirmPassing · propfirmpassing.online
--           </p>
--         </td></tr>
--       </table>
--     </td></tr>
--   </table>
-- </body>
-- </html>
--
-- ── RESET PASSWORD template ──────────────────────────────────
-- Subject: Reset your PropFirmPassing password
--
-- Body (HTML): Same structure as above, replace button with:
--   <a href="{{ .ConfirmationURL }}" ...>Reset My Password →</a>
-- And change heading to "Reset your password" and body text to
--   "Click below to choose a new password for your account."
-- ============================================================
