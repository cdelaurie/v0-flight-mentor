-- Set your subscription tier to 'basic' for testing
-- This script will work whether or not a profile exists

-- First, get your user ID
DO $$
DECLARE
  current_user_id uuid;
BEGIN
  -- Get the authenticated user's ID
  SELECT auth.uid() INTO current_user_id;
  
  -- If running in SQL editor without auth, use the specific user ID
  IF current_user_id IS NULL THEN
    current_user_id := '279fa466-5818-4d03-b4bb-b10f615f8f93';
  END IF;
  
  -- Insert or update the profile
  INSERT INTO profiles (user_id, subscription_tier, updated_at)
  VALUES (current_user_id, 'basic', NOW())
  ON CONFLICT (user_id) 
  DO UPDATE SET 
    subscription_tier = 'basic',
    updated_at = NOW();
    
  RAISE NOTICE 'Subscription tier updated to basic for user: %', current_user_id;
END $$;

-- Verify the change
SELECT user_id, subscription_tier, updated_at 
FROM profiles 
WHERE user_id = '279fa466-5818-4d03-b4bb-b10f615f8f93';
