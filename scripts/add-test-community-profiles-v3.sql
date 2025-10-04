-- First, let's check what users exist and add community profiles for them
-- This script will add community profiles for any existing auth users that don't have one yet

-- Insert test community profiles using existing user IDs from your database
-- Replace these UUIDs with actual user IDs from your Supabase auth.users table

INSERT INTO community_profiles (user_id, home_airport, aircraft_flown, bio, training_level, is_public)
SELECT 
  id as user_id,
  CASE 
    WHEN email LIKE '%cdelaurie%' THEN 'KSAN'
    WHEN email LIKE '%raquel%' THEN 'KPHX'
    ELSE 'KJFK'
  END as home_airport,
  CASE 
    WHEN email LIKE '%1%' THEN 'Cessna 172'
    WHEN email LIKE '%2%' THEN 'Piper Archer'
    ELSE 'Cirrus SR22'
  END as aircraft_flown,
  'Test pilot profile' as bio,
  CASE 
    WHEN email LIKE '%1%' THEN 'private'
    WHEN email LIKE '%2%' THEN 'instrument'
    ELSE 'commercial'
  END as training_level,
  true as is_public
FROM profiles
WHERE id NOT IN (SELECT user_id FROM community_profiles WHERE user_id IS NOT NULL)
ON CONFLICT (user_id) DO NOTHING;
