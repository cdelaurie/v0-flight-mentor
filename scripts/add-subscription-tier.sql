-- Add subscription_tier column to profiles table
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS subscription_tier TEXT DEFAULT 'free';

-- Update existing profiles to have 'free' tier
UPDATE profiles 
SET subscription_tier = 'free' 
WHERE subscription_tier IS NULL;
