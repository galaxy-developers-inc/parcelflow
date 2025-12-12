-- Fix infinite recursion in profiles RLS policy
-- Drop the problematic policy
DROP POLICY IF EXISTS "Profiles viewable by owner or admin" ON public.profiles;

-- Create a simpler policy that doesn't cause recursion
-- Users can view their own profile
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

-- Admins can view all profiles (separate policy to avoid recursion)
CREATE POLICY "Admins can view all profiles" ON public.profiles
  FOR SELECT USING (
    -- Check if current user is admin by looking at their JWT claims
    -- This avoids querying the profiles table itself
    (auth.jwt() ->> 'role') = 'admin' OR
    -- Fallback: allow if user has admin role in raw_user_meta_data
    EXISTS (
      SELECT 1 FROM auth.users 
      WHERE id = auth.uid() 
      AND (raw_user_meta_data ->> 'role') = 'admin'
    )
  );

-- Also fix the admin insert policy to avoid potential recursion
DROP POLICY IF EXISTS "Admin can insert profiles" ON public.profiles;

CREATE POLICY "Admin can insert profiles" ON public.profiles
  FOR INSERT WITH CHECK (
    -- Check JWT claims first
    (auth.jwt() ->> 'role') = 'admin' OR
    -- Fallback to user metadata
    EXISTS (
      SELECT 1 FROM auth.users 
      WHERE id = auth.uid() 
      AND (raw_user_meta_data ->> 'role') = 'admin'
    ) OR
    -- Allow users to create their own profile (for signup)
    auth.uid() IS NOT NULL
  );

-- Update the handle_new_user function to set role in JWT claims
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, role, full_name)
  VALUES (
    NEW.id, 
    NEW.email, 
    COALESCE(NEW.raw_user_meta_data->>'role', 'client'),
    NEW.raw_user_meta_data->>'full_name'
  );
  
  -- Update user metadata to include role for JWT claims
  UPDATE auth.users 
  SET raw_user_meta_data = COALESCE(raw_user_meta_data, '{}'::jsonb) || 
    jsonb_build_object('role', COALESCE(NEW.raw_user_meta_data->>'role', 'client'))
  WHERE id = NEW.id;
  
  RETURN NEW;
END;
$$;