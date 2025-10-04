-- Add training_level column to community_profiles
ALTER TABLE community_profiles 
ADD COLUMN IF NOT EXISTS training_level TEXT;

-- Add training_level column to profiles
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS training_level TEXT;

-- Add comment for documentation
COMMENT ON COLUMN community_profiles.training_level IS 'Student pilot training level: student, private, instrument, commercial, cfi, atp';
COMMENT ON COLUMN profiles.training_level IS 'Student pilot training level: student, private, instrument, commercial, cfi, atp';
