-- Create question cache table for reusing generated questions
CREATE TABLE IF NOT EXISTS public.checkride_question_cache (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_text TEXT NOT NULL,
  correct_answer TEXT NOT NULL,
  explanation TEXT NOT NULL,
  question_type TEXT NOT NULL,
  topic TEXT NOT NULL,
  level TEXT NOT NULL,
  distractors JSONB, -- For multiple choice questions
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  times_used INTEGER DEFAULT 0,
  last_used_at TIMESTAMP WITH TIME ZONE
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_question_cache_lookup 
ON public.checkride_question_cache(question_type, topic, level);

-- Enable RLS
ALTER TABLE public.checkride_question_cache ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can read cached questions
CREATE POLICY "Anyone can read cached questions"
ON public.checkride_question_cache
FOR SELECT
TO authenticated
USING (true);

-- Policy: System can insert new cached questions
CREATE POLICY "System can insert cached questions"
ON public.checkride_question_cache
FOR INSERT
TO authenticated
WITH CHECK (true);

-- Policy: System can update usage stats
CREATE POLICY "System can update cached questions"
ON public.checkride_question_cache
FOR UPDATE
TO authenticated
USING (true);

-- Create table to track which questions users have mastered
CREATE TABLE IF NOT EXISTS public.user_question_mastery (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  cached_question_id UUID NOT NULL REFERENCES public.checkride_question_cache(id) ON DELETE CASCADE,
  times_seen INTEGER DEFAULT 1,
  times_correct INTEGER DEFAULT 0,
  used_hint BOOLEAN DEFAULT false,
  used_answer BOOLEAN DEFAULT false,
  last_seen_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  mastered BOOLEAN DEFAULT false, -- True if answered correctly without help
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, cached_question_id)
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_user_mastery_lookup 
ON public.user_question_mastery(user_id, mastered);

-- Enable RLS
ALTER TABLE public.user_question_mastery ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only see their own mastery records
CREATE POLICY "Users can view own mastery"
ON public.user_question_mastery
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Policy: Users can insert their own mastery records
CREATE POLICY "Users can insert own mastery"
ON public.user_question_mastery
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own mastery records
CREATE POLICY "Users can update own mastery"
ON public.user_question_mastery
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id);
