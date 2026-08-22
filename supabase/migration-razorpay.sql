-- ContentEngine — Razorpay Billing Migration
-- Run this in the Supabase SQL Editor AFTER migration-growth.sql

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS razorpay_customer_id text,
  ADD COLUMN IF NOT EXISTS razorpay_subscription_id text,
  ADD COLUMN IF NOT EXISTS subscription_plan text DEFAULT 'free',
  ADD COLUMN IF NOT EXISTS subscription_status text DEFAULT 'inactive';

CREATE INDEX IF NOT EXISTS idx_profiles_razorpay_customer
  ON public.profiles(razorpay_customer_id);
