-- Fix RLS policy for checkride_question_cache table
-- This allows the server to insert and read cached questions

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow server to manage question cache" ON checkride_question_cache;

-- Create a policy that allows all operations on checkride_question_cache
-- Since this is a cache table that doesn't contain user-specific data,
-- we can allow all operations
CREATE POLICY "Allow server to manage question cache"
ON checkride_question_cache
FOR ALL
USING (true)
WITH CHECK (true);

-- Ensure RLS is enabled
ALTER TABLE checkride_question_cache ENABLE ROW LEVEL SECURITY;
