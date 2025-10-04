-- Set default subscription tier for existing users without one
UPDATE profiles
SET subscription_tier = 'free'
WHERE subscription_tier IS NULL;

-- Add default value for future inserts
ALTER TABLE profiles
ALTER COLUMN subscription_tier SET DEFAULT 'free';
