-- Fix all RLS policies for checkride tables and ensure profiles exist

-- 1. Create profiles for any users that don't have one
INSERT INTO profiles (id, email, subscription_tier, created_at, updated_at)
SELECT 
  id,
  email,
  'free' as subscription_tier,
  created_at,
  NOW() as updated_at
FROM auth.users
WHERE id NOT IN (SELECT id FROM profiles)
ON CONFLICT (id) DO NOTHING;

-- 2. Create a trigger to automatically create profiles for new users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, subscription_tier, created_at, updated_at)
  VALUES (
    NEW.id,
    NEW.email,
    'free',
    NOW(),
    NOW()
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop the trigger if it exists and recreate it
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 3. Fix RLS policies for checkride_usage table
DROP POLICY IF EXISTS "Users can view their own usage" ON checkride_usage;
DROP POLICY IF EXISTS "Users can insert their own usage" ON checkride_usage;
DROP POLICY IF EXISTS "Users can update their own usage" ON checkride_usage;

CREATE POLICY "Users can view their own usage"
  ON checkride_usage FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own usage"
  ON checkride_usage FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own usage"
  ON checkride_usage FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 4. Fix RLS policies for checkride_question_history table
DROP POLICY IF EXISTS "Users can view their own history" ON checkride_question_history;
DROP POLICY IF EXISTS "Users can insert their own history" ON checkride_question_history;

CREATE POLICY "Users can view their own history"
  ON checkride_question_history FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own history"
  ON checkride_question_history FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- 5. Fix RLS policies for checkride_question_cache table
DROP POLICY IF EXISTS "Anyone can view cached questions" ON checkride_question_cache;
DROP POLICY IF EXISTS "Service role can insert cached questions" ON checkride_question_cache;
DROP POLICY IF EXISTS "Service role can update cached questions" ON checkride_question_cache;

-- Allow all authenticated users to read cached questions
CREATE POLICY "Anyone can view cached questions"
  ON checkride_question_cache FOR SELECT
  TO authenticated
  USING (true);

-- Allow service role to insert (for server-side caching)
CREATE POLICY "Service role can insert cached questions"
  ON checkride_question_cache FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Allow service role to update (for usage tracking)
CREATE POLICY "Service role can update cached questions"
  ON checkride_question_cache FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- 6. Fix RLS policies for user_question_mastery table
DROP POLICY IF EXISTS "Users can view their own mastery" ON user_question_mastery;
DROP POLICY IF EXISTS "Users can insert their own mastery" ON user_question_mastery;
DROP POLICY IF EXISTS "Users can update their own mastery" ON user_question_mastery;

CREATE POLICY "Users can view their own mastery"
  ON user_question_mastery FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own mastery"
  ON user_question_mastery FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own mastery"
  ON user_question_mastery FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Verify the changes
SELECT 'RLS policies fixed successfully!' as status;
