-- First, insert test users into the profiles table
-- These will be the base user profiles
INSERT INTO profiles (id, email, full_name, first_name, last_name, training_level, home_airport)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'pilot1@test.com', 'Sarah Johnson', 'Sarah', 'Johnson', 'private', 'KLAS'),
  ('22222222-2222-2222-2222-222222222222', 'pilot2@test.com', 'Mike Chen', 'Mike', 'Chen', 'instrument', 'KDFW'),
  ('33333333-3333-3333-3333-333333333333', 'pilot3@test.com', 'Emily Rodriguez', 'Emily', 'Rodriguez', 'commercial', 'KJFK'),
  ('44444444-4444-4444-4444-444444444444', 'pilot4@test.com', 'James Wilson', 'James', 'Wilson', 'atp', 'KORD'),
  ('55555555-5555-5555-5555-555555555555', 'pilot5@test.com', 'Lisa Martinez', 'Lisa', 'Martinez', 'student', 'KSEA')
ON CONFLICT (id) DO NOTHING;

-- Now insert community profiles for these test users
INSERT INTO community_profiles (id, user_id, home_airport, aircraft_flown, bio, is_public, training_level, created_at, updated_at)
VALUES
  (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'KLAS', 'Cessna 172', 'Private pilot looking to connect with other aviators in the Las Vegas area. Love flying over the desert!', true, 'private', NOW(), NOW()),
  (gen_random_uuid(), '22222222-2222-2222-2222-222222222222', 'KDFW', 'Piper Archer', 'Working on my instrument rating. Always happy to share tips and experiences with fellow pilots.', true, 'instrument', NOW(), NOW()),
  (gen_random_uuid(), '33333333-3333-3333-3333-333333333333', 'KJFK', 'Cessna 182', 'Commercial pilot building hours. Interested in connecting with CFIs and other commercial pilots.', true, 'commercial', NOW(), NOW()),
  (gen_random_uuid(), '44444444-4444-4444-4444-444444444444', 'KORD', 'Boeing 737', 'ATP with 5000+ hours. Happy to mentor aspiring airline pilots and share my experience.', true, 'atp', NOW(), NOW()),
  (gen_random_uuid(), '55555555-5555-5555-5555-555555555555', 'KSEA', 'Cessna 152', 'Student pilot just starting my journey! Looking for study buddies and advice from experienced pilots.', true, 'student', NOW(), NOW())
ON CONFLICT (user_id) DO NOTHING;
