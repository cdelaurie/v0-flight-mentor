-- Step 1: Enable RLS on tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE checkride_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE checkride_question_history ENABLE ROW LEVEL SECURITY;

-- Step 2: Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;

DROP POLICY IF EXISTS "Users can view own usage" ON checkride_usage;
DROP POLICY IF EXISTS "Users can insert own usage" ON checkride_usage;
DROP POLICY IF EXISTS "Users can update own usage" ON checkride_usage;

DROP POLICY IF EXISTS "Users can view own history" ON checkride_question_history;
DROP POLICY IF EXISTS "Users can insert own history" ON checkride_question_history;

-- Step 3: Create policies for profiles table
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Step 4: Create policies for checkride_usage table
CREATE POLICY "Users can view own usage"
  ON checkride_usage FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own usage"
  ON checkride_usage FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own usage"
  ON checkride_usage FOR UPDATE
  USING (auth.uid() = user_id);

-- Step 5: Create policies for checkride_question_history table
CREATE POLICY "Users can view own history"
  ON checkride_question_history FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own history"
  ON checkride_question_history FOR INSERT
  WITH CHECK (auth.uid() = user_id);
