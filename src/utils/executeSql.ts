import { supabase } from '@/integrations/supabase/client';

export async function executeSql(sql: string) {
  try {
    const { data, error } = await supabase.rpc('exec_sql', { sql });
    if (error) {
      console.error('SQL execution error:', error);
      return { success: false, error };
    }
    console.log('SQL executed successfully:', data);
    return { success: true, data };
  } catch (error) {
    console.error('SQL execution failed:', error);
    return { success: false, error };
  }
}

// Функция для создания RPC функции get_user_profile
export async function createGetUserProfileRPC() {
  const sql = `
    -- Create RPC function to get user profile without RLS recursion
    CREATE OR REPLACE FUNCTION get_user_profile(user_id UUID)
    RETURNS TABLE (
      id UUID,
      email TEXT,
      role TEXT,
      full_name TEXT,
      phone TEXT,
      is_active BOOLEAN,
      created_at TIMESTAMPTZ,
      updated_at TIMESTAMPTZ
    )
    LANGUAGE plpgsql
    SECURITY DEFINER
    SET search_path = public
    AS $$
    BEGIN
      -- Check if the requesting user is the same as the profile being requested
      -- or if they are an admin (check via auth.users table to avoid recursion)
      IF auth.uid() = user_id OR 
         EXISTS (
           SELECT 1 FROM auth.users 
           WHERE id = auth.uid() 
           AND (raw_user_meta_data ->> 'role') = 'admin'
         ) THEN
        
        RETURN QUERY
        SELECT p.id, p.email, p.role, p.full_name, p.phone, p.is_active, p.created_at, p.updated_at
        FROM public.profiles p
        WHERE p.id = user_id;
        
      ELSE
        -- Return empty result if not authorized
        RETURN;
      END IF;
    END;
    $$;

    -- Grant execute permission to authenticated users
    GRANT EXECUTE ON FUNCTION get_user_profile(UUID) TO authenticated;
  `;
  
  return executeSql(sql);
}