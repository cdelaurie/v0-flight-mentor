-- Create table to track checkride question history
CREATE TABLE IF NOT EXISTS checkride_question_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  question_topic TEXT, -- Extracted topic for grouping
  level TEXT NOT NULL CHECK (level IN ('student-pilot', 'ppl', 'ifr', 'csel', 'cmel', 'atp')),
  question_type TEXT CHECK (question_type IN ('oral', 'scenario')),
  asked_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  performance_score INTEGER CHECK (performance_score >= 0 AND performance_score <= 100),
  follow_ups_needed INTEGER DEFAULT 0,
  gave_up BOOLEAN DEFAULT FALSE,
  final_grade TEXT CHECK (final_grade IN ('SATISFACTORY', 'NEEDS_IMPROVEMENT')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_checkride_history_user_level ON checkride_question_history(user_id, level);
CREATE INDEX IF NOT EXISTS idx_checkride_history_asked_at ON checkride_question_history(asked_at DESC);
CREATE INDEX IF NOT EXISTS idx_checkride_history_topic ON checkride_question_history(question_topic);

-- Enable RLS
ALTER TABLE checkride_question_history ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only see their own history
CREATE POLICY "Users can view own question history"
  ON checkride_question_history
  FOR SELECT
  USING (auth.uid() = user_id);

-- Policy: Users can insert their own history
CREATE POLICY "Users can insert own question history"
  ON checkride_question_history
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);
