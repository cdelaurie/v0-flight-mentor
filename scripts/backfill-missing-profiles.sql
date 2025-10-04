-- Backfill profiles for existing users who don't have profiles yet
-- This handles users who signed up before the trigger was created

INSERT INTO public.profiles (id, subscription_tier, created_at, updated_at)
SELECT 
  id,
  'free' as subscription_tier,
  created_at,
  NOW() as updated_at
FROM auth.users
WHERE id NOT IN (SELECT id FROM public.profiles)
ON CONFLICT (id) DO NOTHING;

-- Verify the backfill worked
SELECT 
  COUNT(*) as total_users,
  (SELECT COUNT(*) FROM public.profiles) as total_profiles
FROM auth.users;
