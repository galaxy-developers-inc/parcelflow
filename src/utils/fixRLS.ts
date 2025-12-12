import { supabase } from '@/integrations/supabase/client';

export async function fixRLSPolicies() {
  try {
    console.log('Fixing RLS policies...');
    
    // Drop problematic policies
    const dropPolicies = `
      DROP POLICY IF EXISTS "Profiles viewable by owner or admin" ON public.profiles;
      DROP POLICY IF EXISTS "Admin can insert profiles" ON public.profiles;
    `;
    
    await supabase.rpc('exec_sql', { sql: dropPolicies });
    
    // Create new policies without recursion
    const createPolicies = `
      -- Users can view their own profile
      CREATE POLICY "Users can view own profile" ON public.profiles
        FOR SELECT USING (auth.uid() = id);

      -- Admins can view all profiles (using JWT claims to avoid recursion)
      CREATE POLICY "Admins can view all profiles" ON public.profiles
        FOR SELECT USING (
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
    `;
    
    await supabase.rpc('exec_sql', { sql: createPolicies });
    
    console.log('RLS policies fixed successfully!');
    return { success: true };
  } catch (error) {
    console.error('Error fixing RLS policies:', error);
    return { success: false, error };
  }
}