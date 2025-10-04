-- Fix RLS policies for profiles, checkride_usage, and checkride_question_history tables

-- Enable RLS on profiles table
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can read own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;

-- Create policies for profiles table
CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- Enable RLS on checkride_usage table
ALTER TABLE checkride_usage ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can read own usage" ON checkride_usage;
DROP POLICY IF EXISTS "Users can insert own usage" ON checkride_usage;
DROP POLICY IF EXISTS "Users can update own usage" ON checkride_usage;

-- Create policies for checkride_usage table
CREATE POLICY "Users can read own usage"
  ON checkride_usage FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own usage"
  ON checkride_usage FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own usage"
  ON checkride_usage FOR UPDATE
  USING (auth.uid() = user_id);

-- Added RLS policies for checkride_question_history table
-- Enable RLS on checkride_question_history table
ALTER TABLE checkride_question_history ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can read own question history" ON checkride_question_history;
DROP POLICY IF EXISTS "Users can insert own question history" ON checkride_question_history;

-- Create policies for checkride_question_history table
CREATE POLICY "Users can read own question history"
  ON checkride_question_history FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own question history"
  ON checkride_question_history FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Create trigger to auto-create profiles on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, subscription_tier)
  VALUES (NEW.id, 'free')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Create trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
