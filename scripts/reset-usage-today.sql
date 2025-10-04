-- Reset your usage for today so you can test the limits
DELETE FROM checkride_usage 
WHERE user_id = '279fa466-5818-4d03-b4bb-b10f615f8f93'
AND usage_date = CURRENT_DATE;

-- Verify the reset
SELECT * FROM checkride_usage 
WHERE user_id = '279fa466-5818-4d03-b4bb-b10f615f8f93'
AND usage_date = CURRENT_DATE;
