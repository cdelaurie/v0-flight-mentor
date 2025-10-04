# FlightMentor Setup Instructions

## Current Issues

Based on the debug logs, you're experiencing these issues:

1. **Database Schema Missing**: The `subscription_tier` column doesn't exist in the `profiles` table
2. **RLS Policies Blocking**: Row Level Security policies are preventing inserts to `checkride_usage` and `checkride_question_history` tables
3. **Groq Rate Limits**: Your Groq API is hitting rate limits (6000 tokens/minute on free tier)

## Solution: Run the SQL Scripts

You need to run the SQL migration scripts that were created earlier. Here's how:

### Step 1: Access Your Database

1. Go to your Supabase project dashboard
2. Click on the **SQL Editor** in the left sidebar

### Step 2: Run the Migration Scripts in Order

Run these scripts **one at a time** in the SQL Editor:

#### Script 1: Add subscription_tier column
\`\`\`sql
-- Add subscription_tier column to profiles table
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS subscription_tier TEXT DEFAULT 'free' CHECK (subscription_tier IN ('free', 'basic', 'pro', 'elite'));

-- Update existing users to free tier
UPDATE profiles 
SET subscription_tier = 'free' 
WHERE subscription_tier IS NULL;
\`\`\`

#### Script 2: Create checkride_usage table
\`\`\`sql
-- Create checkride_usage table for tracking daily limits
CREATE TABLE IF NOT EXISTS checkride_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  usage_date DATE NOT NULL DEFAULT CURRENT_DATE,
  hints_used INTEGER DEFAULT 0,
  answers_revealed INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, usage_date)
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_checkride_usage_user_date ON checkride_usage(user_id, usage_date);
\`\`\`

#### Script 3: Create checkride_question_history table
\`\`\`sql
-- Create checkride_question_history table for tracking performance
CREATE TABLE IF NOT EXISTS checkride_question_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  question_topic TEXT,
  level TEXT NOT NULL,
  question_type TEXT NOT NULL CHECK (question_type IN ('oral', 'scenario')),
  performance_score INTEGER CHECK (performance_score >= 0 AND performance_score <= 100),
  follow_ups_needed INTEGER DEFAULT 0,
  gave_up BOOLEAN DEFAULT FALSE,
  final_grade TEXT CHECK (final_grade IN ('OUTSTANDING', 'CHECKRIDE_READY', 'REVIEW_NEEDED')),
  asked_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_question_history_user ON checkride_question_history(user_id);
CREATE INDEX IF NOT EXISTS idx_question_history_level ON checkride_question_history(level);
CREATE INDEX IF NOT EXISTS idx_question_history_topic ON checkride_question_history(question_topic);
CREATE INDEX IF NOT EXISTS idx_question_history_date ON checkride_question_history(asked_at);
\`\`\`

#### Script 4: Set up RLS policies
\`\`\`sql
-- Enable RLS on checkride_usage
ALTER TABLE checkride_usage ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own usage
CREATE POLICY "Users can view own usage" ON checkride_usage
  FOR SELECT
  USING (auth.uid() = user_id);

-- Policy: Users can insert their own usage
CREATE POLICY "Users can insert own usage" ON checkride_usage
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own usage
CREATE POLICY "Users can update own usage" ON checkride_usage
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Enable RLS on checkride_question_history
ALTER TABLE checkride_question_history ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own history
CREATE POLICY "Users can view own history" ON checkride_question_history
  FOR SELECT
  USING (auth.uid() = user_id);

-- Policy: Users can insert their own history
CREATE POLICY "Users can insert own history" ON checkride_question_history
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);
\`\`\`

### Step 3: Verify the Setup

After running all scripts, verify everything is working:

1. Sign in to your app
2. Try the "Show Explanation" feature in Checkride Practice
3. Check that the counter displays correctly (e.g., "0/5" for free tier)
4. The debug logs should no longer show RLS policy errors

## Explanation Limits by Tier

The limits are already correctly configured:

- **Free**: 5 explanations per day
- **Basic**: 10 explanations per day
- **Pro**: 15 explanations per day
- **Elite**: Unlimited explanations

These limits apply to both "Show Hint" and "Show Explanation" features.

## Groq Rate Limit Issue

The Groq API rate limit (6000 tokens/minute) is a separate issue. Solutions:

1. **Upgrade Groq Account**: Get a paid Groq account for higher limits
2. **Wait**: Rate limits reset every minute
3. **Alternative**: Switch to a different AI provider (OpenAI, Anthropic, etc.)

## Testing Environment

The errors you're seeing are **NOT** due to the testing environment. They're due to:
1. Missing database schema (fixed by running the SQL scripts above)
2. Groq API rate limits (upgrade or wait)

Once you run the SQL scripts, the "Show Explanation" feature will work correctly and track usage properly.
