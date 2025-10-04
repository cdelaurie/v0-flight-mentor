-- Verify RLS is enabled
SELECT schemaname, tablename, rowsecurity
FROM pg_tables
WHERE tablename IN ('profiles', 'checkride_usage', 'checkride_question_history');

-- Verify policies exist
SELECT schemaname, tablename, policyname
FROM pg_policies
WHERE tablename IN ('profiles', 'checkride_usage', 'checkride_question_history')
ORDER BY tablename, policyname;

-- Check subscription tiers
SELECT subscription_tier, COUNT(*) as user_count
FROM profiles
GROUP BY subscription_tier;
