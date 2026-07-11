-- Migration: Add preferred_method to host_payout_methods table
ALTER TABLE host_payout_methods 
ADD COLUMN IF NOT EXISTS preferred_method TEXT CHECK (preferred_method IN ('bank', 'upi')) DEFAULT 'bank';
