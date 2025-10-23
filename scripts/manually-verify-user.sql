-- Manual email verification for users whose verification emails bounced
-- Replace 'user@example.com' with the actual user's email address

UPDATE auth.users
SET email_confirmed_at = NOW()
WHERE email = 'user@example.com' 
AND email_confirmed_at IS NULL;

-- Verify the update
SELECT id, email, email_confirmed_at, created_at
FROM auth.users
WHERE email = 'user@example.com';
