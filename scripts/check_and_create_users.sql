-- Check if there are any users in the auth.users table
SELECT COUNT(*) as user_count FROM auth.users;

-- Check if there are any users in our custom users table
SELECT COUNT(*) as custom_user_count FROM public.users;

-- If no users exist, let's see the auth.users table structure
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_schema = 'auth' AND table_name = 'users'
ORDER BY ordinal_position;
