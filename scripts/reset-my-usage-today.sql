-- Reset usage for today (for testing purposes)
-- This will allow you to test the daily limits again

-- Delete today's usage record for your user
DELETE FROM checkride_usage
WHERE user_id = '279fa466-5818-4d03-b4bb-b10f615f8f93'
AND usage_date = CURRENT_DATE;

-- Verify the deletion
SELECT * FROM checkride_usage
WHERE user_id = '279fa466-5818-4d03-b4bb-b10f615f8f93'
AND usage_date = CURRENT_DATE;
