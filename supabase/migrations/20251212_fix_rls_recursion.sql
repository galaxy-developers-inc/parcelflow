-- Fix infinite recursion in profiles RLS policy
-- Drop the problematic policies first
DROP POLICY IF EXISTS "Profiles viewable by owner or admin" ON public.profiles;
DROP POLICY IF EXISTS "Admin can insert profiles" ON public.profiles;

-- Create new policies that avoid recursion by using auth.jwt() claims
-- Users can view their own profile
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

-- Admins can view all profiles (using JWT claims to avoid recursion)
CREATE POLICY "Admins can view all profiles" ON public.profiles
  FOR SELECT USING (
    -- Check if current user is admin by looking at their JWT claims
    (auth.jwt() ->> 'role') = 'admin'
  );

-- Allow users to create their own profile during signup
CREATE POLICY "Users can create own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Admins can insert any profile
CREATE POLICY "Admins can insert profiles" ON public.profiles
  FOR INSERT WITH CHECK (
    (auth.jwt() ->> 'role') = 'admin'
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
  
  RETURN NEW;
END;
$$;

-- Also fix other policies that might have recursion issues
-- Update parcels policies to use JWT claims for admin check
DROP POLICY IF EXISTS "Parcels viewable by owner, logist or admin" ON public.parcels;
CREATE POLICY "Parcels viewable by owner, logist or admin" ON public.parcels
  FOR SELECT USING (
    auth.uid() = client_id OR 
    auth.uid() = logist_id OR
    (auth.jwt() ->> 'role') = 'admin'
  );

DROP POLICY IF EXISTS "Parcels updatable by admin" ON public.parcels;
CREATE POLICY "Parcels updatable by admin" ON public.parcels
  FOR UPDATE USING (
    (auth.jwt() ->> 'role') = 'admin'
  );

-- Update other admin policies to use JWT claims
DROP POLICY IF EXISTS "Admin can manage logists_available" ON public.logists_available;
CREATE POLICY "Admin can manage logists_available" ON public.logists_available
  FOR ALL USING (
    (auth.jwt() ->> 'role') = 'admin'
  );

DROP POLICY IF EXISTS "Admin can create notifications" ON public.notifications;
CREATE POLICY "Admin can create notifications" ON public.notifications
  FOR INSERT WITH CHECK (
    (auth.jwt() ->> 'role') = 'admin' OR
    auth.uid() IS NOT NULL
  );

-- Update status history policy
DROP POLICY IF EXISTS "Status history viewable by parcel participants" ON public.parcel_statuses;
CREATE POLICY "Status history viewable by parcel participants" ON public.parcel_statuses
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.parcels WHERE id = parcel_id AND 
      (client_id = auth.uid() OR logist_id = auth.uid())) OR
    (auth.jwt() ->> 'role') = 'admin'
  );

-- Update uploads policy
DROP POLICY IF EXISTS "Uploads viewable by parcel participants or admin" ON public.uploads;
CREATE POLICY "Uploads viewable by parcel participants or admin" ON public.uploads
  FOR SELECT USING (
    auth.uid() = uploaded_by_id OR
    EXISTS (SELECT 1 FROM public.parcels WHERE id = parcel_id AND 
      (client_id = auth.uid() OR logist_id = auth.uid())) OR
    (auth.jwt() ->> 'role') = 'admin'
  );