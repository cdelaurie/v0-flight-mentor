-- Create qa_usage table for tracking Basic Q&A usage
CREATE TABLE IF NOT EXISTS qa_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  usage_date DATE NOT NULL,
  questions_asked INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, usage_date)
);

-- Create atc_usage table for tracking ATC Communications usage
CREATE TABLE IF NOT EXISTS atc_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  usage_date DATE NOT NULL,
  questions_asked INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, usage_date)
);

-- Enable RLS
ALTER TABLE qa_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE atc_usage ENABLE ROW LEVEL SECURITY;

-- Create policies for qa_usage
CREATE POLICY "Users can view their own qa usage"
  ON qa_usage FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own qa usage"
  ON qa_usage FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own qa usage"
  ON qa_usage FOR UPDATE
  USING (auth.uid() = user_id);

-- Create policies for atc_usage
CREATE POLICY "Users can view their own atc usage"
  ON atc_usage FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own atc usage"
  ON atc_usage FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own atc usage"
  ON atc_usage FOR UPDATE
  USING (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_qa_usage_user_date ON qa_usage(user_id, usage_date);
CREATE INDEX IF NOT EXISTS idx_atc_usage_user_date ON atc_usage(user_id, usage_date);
