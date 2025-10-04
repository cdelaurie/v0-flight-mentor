-- Add test pilot users to the community
-- This script creates sample profiles so you can see how the community directory looks with multiple users

-- Note: These are test users with fake emails. In production, users would sign up through the auth system.
-- For testing purposes, we're adding community profiles that will appear in the directory.

-- First, let's add some test user profiles to the profiles table
-- We'll use UUIDs that don't conflict with real auth users

-- Test Pilot 1: Sarah Johnson - CFI in California
INSERT INTO community_profiles (
  user_id,
  home_airport,
  aircraft_flown,
  bio,
  training_level,
  is_public,
  created_at,
  updated_at
)
SELECT 
  id,
  'KSFO',
  'Cessna 172 Skyhawk',
  'Certified Flight Instructor with 5 years of experience. Love teaching students and building their confidence in the cockpit!',
  'cfi',
  true,
  NOW(),
  NOW()
FROM profiles
WHERE email = 'test-pilot-1@flightmentor.app'
ON CONFLICT (user_id) DO NOTHING;

-- Test Pilot 2: Mike Rodriguez - Commercial pilot in Texas
INSERT INTO community_profiles (
  user_id,
  home_airport,
  aircraft_flown,
  bio,
  training_level,
  is_public,
  created_at,
  updated_at
)
SELECT 
  id,
  'KDFW',
  'Piper PA-28 Cherokee',
  'Commercial pilot working on my CFI. Always happy to connect with other pilots in the DFW area!',
  'commercial',
  true,
  NOW(),
  NOW()
FROM profiles
WHERE email = 'test-pilot-2@flightmentor.app'
ON CONFLICT (user_id) DO NOTHING;

-- Test Pilot 3: Emily Chen - Student pilot in Washington
INSERT INTO community_profiles (
  user_id,
  home_airport,
  aircraft_flown,
  bio,
  training_level,
  is_public,
  created_at,
  updated_at
)
SELECT 
  id,
  'KSEA',
  'Cessna 152',
  'Student pilot working towards my private certificate. Would love to connect with other students or instructors!',
  'student',
  true,
  NOW(),
  NOW()
FROM profiles
WHERE email = 'test-pilot-3@flightmentor.app'
ON CONFLICT (user_id) DO NOTHING;

-- Test Pilot 4: James Wilson - ATP in Florida
INSERT INTO community_profiles (
  user_id,
  home_airport,
  aircraft_flown,
  bio,
  training_level,
  is_public,
  created_at,
  updated_at
)
SELECT 
  id,
  'KMIA',
  'Boeing 737',
  'Airline pilot with 15 years of experience. Happy to mentor aspiring professional pilots!',
  'atp',
  true,
  NOW(),
  NOW()
FROM profiles
WHERE email = 'test-pilot-4@flightmentor.app'
ON CONFLICT (user_id) DO NOTHING;

-- Test Pilot 5: Lisa Martinez - Private pilot in Arizona (same state as you!)
INSERT INTO community_profiles (
  user_id,
  home_airport,
  aircraft_flown,
  bio,
  training_level,
  is_public,
  created_at,
  updated_at
)
SELECT 
  id,
  'KSDL',
  'Cessna 182 Skylane',
  'Private pilot who loves flying around Arizona. Always looking for $100 hamburger buddies!',
  'private',
  true,
  NOW(),
  NOW()
FROM profiles
WHERE email = 'test-pilot-5@flightmentor.app'
ON CONFLICT (user_id) DO NOTHING;

-- Verify the test profiles were created
SELECT 
  cp.id,
  p.email,
  cp.home_airport,
  cp.aircraft_flown,
  cp.training_level,
  cp.is_public
FROM community_profiles cp
JOIN profiles p ON p.id = cp.user_id
WHERE p.email LIKE 'test-pilot-%@flightmentor.app'
ORDER BY p.email;
