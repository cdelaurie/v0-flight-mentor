-- Create table to track daily checkride hint and answer usage
CREATE TABLE IF NOT EXISTS checkride_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  usage_date DATE NOT NULL DEFAULT CURRENT_DATE,
  hints_used INTEGER DEFAULT 0,
  answers_revealed INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, usage_date)
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_checkride_usage_user_date ON checkride_usage(user_id, usage_date);

-- Add RLS policies
ALTER TABLE checkride_usage ENABLE ROW LEVEL SECURITY;

-- Users can only see their own usage
CREATE POLICY "Users can view own checkride usage"
  ON checkride_usage
  FOR SELECT
  USING (auth.uid() = user_id);

-- Users can insert their own usage
CREATE POLICY "Users can insert own checkride usage"
  ON checkride_usage
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own usage
CREATE POLICY "Users can update own checkride usage"
  ON checkride_usage
  FOR UPDATE
  USING (auth.uid() = user_id);
