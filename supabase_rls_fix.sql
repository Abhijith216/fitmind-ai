-- ============================================================
-- FitMind AI — RLS Policy Fix for New User Profile Creation
-- Run this in your Supabase SQL Editor (supabase.com/dashboard)
-- ============================================================

-- 1. Ensure RLS is enabled on user_profiles (idempotent)
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;

-- 2. Allow authenticated users to INSERT their OWN profile row
-- (Drop first to make this idempotent)
DROP POLICY IF EXISTS "Users can insert own profile" ON public.user_profiles;
CREATE POLICY "Users can insert own profile"
  ON public.user_profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- 3. Allow authenticated users to SELECT their OWN profile
DROP POLICY IF EXISTS "Users can view own profile" ON public.user_profiles;
CREATE POLICY "Users can view own profile"
  ON public.user_profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

-- 4. Allow authenticated users to UPDATE their OWN profile
DROP POLICY IF EXISTS "Users can update own profile" ON public.user_profiles;
CREATE POLICY "Users can update own profile"
  ON public.user_profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- ============================================================
-- Also ensure the other tables have proper INSERT policies
-- (so body stats, food entries, etc. can be created)
-- ============================================================

-- body_stats
ALTER TABLE public.body_stats ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can insert own body_stats" ON public.body_stats;
CREATE POLICY "Users can insert own body_stats"
  ON public.body_stats FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view own body_stats" ON public.body_stats;
CREATE POLICY "Users can view own body_stats"
  ON public.body_stats FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own body_stats" ON public.body_stats;
CREATE POLICY "Users can update own body_stats"
  ON public.body_stats FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own body_stats" ON public.body_stats;
CREATE POLICY "Users can delete own body_stats"
  ON public.body_stats FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- food_entries
ALTER TABLE public.food_entries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can insert own food_entries" ON public.food_entries;
CREATE POLICY "Users can insert own food_entries"
  ON public.food_entries FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view own food_entries" ON public.food_entries;
CREATE POLICY "Users can view own food_entries"
  ON public.food_entries FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

-- scheduled_protocols
ALTER TABLE public.scheduled_protocols ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own scheduled_protocols" ON public.scheduled_protocols;
CREATE POLICY "Users can view own scheduled_protocols"
  ON public.scheduled_protocols FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own scheduled_protocols" ON public.scheduled_protocols;
CREATE POLICY "Users can insert own scheduled_protocols"
  ON public.scheduled_protocols FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own scheduled_protocols" ON public.scheduled_protocols;
CREATE POLICY "Users can update own scheduled_protocols"
  ON public.scheduled_protocols FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);

-- exercise_library
ALTER TABLE public.exercise_library ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own exercise_library" ON public.exercise_library;
CREATE POLICY "Users can view own exercise_library"
  ON public.exercise_library FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own exercise_library" ON public.exercise_library;
CREATE POLICY "Users can insert own exercise_library"
  ON public.exercise_library FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
