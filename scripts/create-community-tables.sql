-- Create community_profiles table for pilot directory
CREATE TABLE IF NOT EXISTS community_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  home_airport text NOT NULL,
  aircraft_flown text NOT NULL,
  bio text,
  is_public boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  UNIQUE(user_id)
);

-- Create feature_suggestions table
CREATE TABLE IF NOT EXISTS feature_suggestions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  suggestion_text text NOT NULL,
  category text DEFAULT 'general',
  status text DEFAULT 'pending',
  votes integer DEFAULT 0,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Enable RLS
ALTER TABLE community_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE feature_suggestions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for community_profiles
CREATE POLICY "Users can view public community profiles"
  ON community_profiles FOR SELECT
  USING (is_public = true);

CREATE POLICY "Users can insert their own community profile"
  ON community_profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own community profile"
  ON community_profiles FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own community profile"
  ON community_profiles FOR DELETE
  USING (auth.uid() = user_id);

-- RLS Policies for feature_suggestions
CREATE POLICY "Anyone can view feature suggestions"
  ON feature_suggestions FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can insert suggestions"
  ON feature_suggestions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own suggestions"
  ON feature_suggestions FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own suggestions"
  ON feature_suggestions FOR DELETE
  USING (auth.uid() = user_id);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_community_profiles_user_id ON community_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_community_profiles_home_airport ON community_profiles(home_airport);
CREATE INDEX IF NOT EXISTS idx_feature_suggestions_user_id ON feature_suggestions(user_id);
CREATE INDEX IF NOT EXISTS idx_feature_suggestions_status ON feature_suggestions(status);
CREATE INDEX IF NOT EXISTS idx_feature_suggestions_votes ON feature_suggestions(votes DESC);
