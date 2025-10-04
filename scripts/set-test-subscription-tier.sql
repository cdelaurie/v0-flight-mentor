-- Set your subscription tier to 'basic' for testing
-- This will give you 10 hints and 10 explanations per day
-- Change 'basic' to 'pro' (15/day), 'elite' (unlimited), or 'free' (5/day) as needed

UPDATE profiles
SET subscription_tier = 'basic',
    updated_at = NOW()
WHERE id = auth.uid();

-- Verify the update
SELECT 
  id,
  email,
  subscription_tier,
  updated_at
FROM profiles
WHERE id = auth.uid();
