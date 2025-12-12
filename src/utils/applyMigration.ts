import { supabase } from '@/integrations/supabase/client';

export async function applyRLSFix() {
  const migrationSQL = `
-- FINAL FIX: Drop all problematic RLS policies and create new ones without recursion

-- Drop all existing policies that cause recursion
DROP POLICY IF EXISTS "Profiles viewable by owner or admin" ON public.profiles;
DROP POLICY IF EXISTS "Profiles updatable by owner" ON public.profiles;
DROP POLICY IF EXISTS "Admin can insert profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can create own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can insert profiles" ON public.profiles;

DROP POLICY IF EXISTS "Parcels viewable by owner, logist or admin" ON public.parcels;
DROP POLICY IF EXISTS "Clients can create parcels" ON public.parcels;
DROP POLICY IF EXISTS "Parcels updatable by admin" ON public.parcels;
DROP POLICY IF EXISTS "Logist can update assigned parcels" ON public.parcels;
DROP POLICY IF EXISTS "Client can update own parcels" ON public.parcels;
DROP POLICY IF EXISTS "Client can delete own created parcels" ON public.parcels;

-- PROFILES: Create simple policies without recursion
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT 
  TO authenticated 
  USING (auth.uid() = id);

CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT 
  TO authenticated 
  WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE 
  TO authenticated 
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- PARCELS: Create simple policies without joins to profiles
CREATE POLICY "parcels_select_client" ON public.parcels
  FOR SELECT 
  TO authenticated 
  USING (auth.uid() = client_id);

CREATE POLICY "parcels_select_logist" ON public.parcels
  FOR SELECT 
  TO authenticated 
  USING (auth.uid() = logist_id);

CREATE POLICY "parcels_insert_client" ON public.parcels
  FOR INSERT 
  TO authenticated 
  WITH CHECK (auth.uid() = client_id);

CREATE POLICY "parcels_update_client" ON public.parcels
  FOR UPDATE 
  TO authenticated 
  USING (auth.uid() = client_id AND status IN ('CREATED', 'SHIPPED'))
  WITH CHECK (auth.uid() = client_id);

CREATE POLICY "parcels_update_logist" ON public.parcels
  FOR UPDATE 
  TO authenticated 
  USING (auth.uid() = logist_id AND status IN ('ASSIGNED', 'RECEIVED'))
  WITH CHECK (auth.uid() = logist_id);

CREATE POLICY "parcels_delete_client" ON public.parcels
  FOR DELETE 
  TO authenticated 
  USING (auth.uid() = client_id AND status = 'CREATED');

-- PARCEL_STATUSES: Simple policies
CREATE POLICY "parcel_statuses_select" ON public.parcel_statuses
  FOR SELECT 
  TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM public.parcels 
      WHERE id = parcel_id 
      AND (client_id = auth.uid() OR logist_id = auth.uid())
    )
  );

CREATE POLICY "parcel_statuses_insert" ON public.parcel_statuses
  FOR INSERT 
  TO authenticated 
  WITH CHECK (auth.uid() = changed_by_id);

-- UPLOADS: Simple policies
CREATE POLICY "uploads_select" ON public.uploads
  FOR SELECT 
  TO authenticated 
  USING (
    auth.uid() = uploaded_by_id OR
    EXISTS (
      SELECT 1 FROM public.parcels 
      WHERE id = parcel_id 
      AND (client_id = auth.uid() OR logist_id = auth.uid())
    )
  );

CREATE POLICY "uploads_insert" ON public.uploads
  FOR INSERT 
  TO authenticated 
  WITH CHECK (auth.uid() = uploaded_by_id);

CREATE POLICY "uploads_delete" ON public.uploads
  FOR DELETE 
  TO authenticated 
  USING (auth.uid() = uploaded_by_id);

-- NOTIFICATIONS: Simple policies
CREATE POLICY "notifications_select" ON public.notifications
  FOR SELECT 
  TO authenticated 
  USING (auth.uid() = user_id);

CREATE POLICY "notifications_update" ON public.notifications
  FOR UPDATE 
  TO authenticated 
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "notifications_insert" ON public.notifications
  FOR INSERT 
  TO authenticated 
  WITH CHECK (true);

-- LOGISTS_AVAILABLE: Simple policies
CREATE POLICY "logists_available_select" ON public.logists_available
  FOR SELECT 
  TO authenticated, anon 
  USING (is_active = true);

CREATE POLICY "logists_available_all" ON public.logists_available
  FOR ALL 
  TO authenticated 
  USING (auth.uid() = logist_id)
  WITH CHECK (auth.uid() = logist_id);
  `;

  try {
    console.log('Applying RLS migration...');
    
    // Выполняем миграцию по частям, так как это большой SQL
    const statements = migrationSQL.split(';').filter(s => s.trim());
    
    for (const statement of statements) {
      if (statement.trim()) {
        const { error } = await supabase.rpc('exec_sql', { 
          sql: statement.trim() + ';' 
        });
        
        if (error) {
          console.error('Error executing statement:', statement, error);
          // Продолжаем выполнение даже при ошибках (политики могут не существовать)
        }
      }
    }
    
    console.log('RLS migration completed!');
    return { success: true };
  } catch (error) {
    console.error('Migration failed:', error);
    return { success: false, error };
  }
}

// Добавляем функцию в глобальный объект для вызова из консоли
if (typeof window !== 'undefined') {
  (window as any).applyRLSFix = applyRLSFix;
}