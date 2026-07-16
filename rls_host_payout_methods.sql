-- =============================================================
-- RLS Policies for host_payout_methods
-- Run this in your Supabase SQL editor
-- =============================================================

-- Step 1: Ensure RLS is enabled (idempotent)
ALTER TABLE host_payout_methods ENABLE ROW LEVEL SECURITY;

-- Step 2: Drop any existing policies to start clean
DO $$
BEGIN
  -- Drop if exists (safe even if they don't exist)
  DROP POLICY IF EXISTS "Hosts can view their own payout methods" ON host_payout_methods;
  DROP POLICY IF EXISTS "Hosts can insert their own payout methods" ON host_payout_methods;
  DROP POLICY IF EXISTS "Hosts can update their own payout methods" ON host_payout_methods;
  DROP POLICY IF EXISTS "Hosts can delete their own payout methods" ON host_payout_methods;
  DROP POLICY IF EXISTS "Service role has full access to payout methods" ON host_payout_methods;
END $$;

-- Step 3: Create secure, scoped RLS policies
-- These policies use host_id = auth.uid()::text to match Clerk user IDs stored as text.
-- NOTE: These only apply when using the ANON key. The SERVICE ROLE key bypasses RLS entirely.

-- SELECT: Hosts can only read their own payout methods
CREATE POLICY "Hosts can view their own payout methods"
  ON host_payout_methods
  FOR SELECT
  USING (host_id = auth.uid()::text);

-- INSERT: Hosts can only insert rows where host_id matches their auth user id
CREATE POLICY "Hosts can insert their own payout methods"
  ON host_payout_methods
  FOR INSERT
  WITH CHECK (host_id = auth.uid()::text);

-- UPDATE: Hosts can only update their own payout methods
CREATE POLICY "Hosts can update their own payout methods"
  ON host_payout_methods
  FOR UPDATE
  USING (host_id = auth.uid()::text)
  WITH CHECK (host_id = auth.uid()::text);

-- DELETE: Hosts can only delete their own payout methods
CREATE POLICY "Hosts can delete their own payout methods"
  ON host_payout_methods
  FOR DELETE
  USING (host_id = auth.uid()::text);

-- =============================================================
-- IMPORTANT NOTES:
-- =============================================================
-- 1. The primary fix is using SUPABASE_SERVICE_ROLE_KEY in server-side
--    API routes, which bypasses RLS entirely.
--
-- 2. These RLS policies are DEFENSE-IN-DEPTH. They ensure that even if
--    the anon key is used accidentally, hosts can only access their own data.
--
-- 3. No policy grants cross-host access. A host CANNOT see, modify, or
--    delete another host's payout methods.
--
-- 4. The service role key is NOT subject to RLS — it has full access.
--    This is by Supabase design and is safe because the service role key
--    is only used server-side in Next.js API routes.
-- =============================================================
