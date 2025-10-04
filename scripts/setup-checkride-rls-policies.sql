-- Enable RLS on checkride tables (if not already enabled)
ALTER TABLE checkride_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE checkride_question_history ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can insert their own usage" ON checkride_usage;
DROP POLICY IF EXISTS "Users can view their own usage" ON checkride_usage;
DROP POLICY IF EXISTS "Users can update their own usage" ON checkride_usage;

DROP POLICY IF EXISTS "Users can insert their own question history" ON checkride_question_history;
DROP POLICY IF EXISTS "Users can view their own question history" ON checkride_question_history;

-- Create policies for checkride_usage
CREATE POLICY "Users can insert their own usage" 
ON checkride_usage 
FOR INSERT 
TO authenticated 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own usage" 
ON checkride_usage 
FOR SELECT 
TO authenticated 
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own usage" 
ON checkride_usage 
FOR UPDATE 
TO authenticated 
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Create policies for checkride_question_history
CREATE POLICY "Users can insert their own question history" 
ON checkride_question_history 
FOR INSERT 
TO authenticated 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own question history" 
ON checkride_question_history 
FOR SELECT 
TO authenticated 
USING (auth.uid() = user_id);
