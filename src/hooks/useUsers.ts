import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Profile, UserRole, UserFilters, CreateUserForm } from '@/types';
import { toast } from 'sonner';

export function useUsers(filters?: UserFilters) {
  const [users, setUsers] = useState<Profile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      let query = supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (filters?.role && filters.role !== 'ALL') {
        query = query.eq('role', filters.role);
      }

      if (filters?.search) {
        query = query.or(`email.ilike.%${filters.search}%,full_name.ilike.%${filters.search}%`);
      }

      if (filters?.is_active !== undefined) {
        query = query.eq('is_active', filters.is_active);
      }

      const { data, error: fetchError } = await query;

      if (fetchError) throw fetchError;

      setUsers(data as Profile[]);
    } catch (err: any) {
      setError(err.message);
      toast.error('Ошибка загрузки пользователей');
    } finally {
      setIsLoading(false);
    }
  }, [filters?.role, filters?.search, filters?.is_active]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const updateUser = async (userId: string, updates: Partial<Profile>) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', userId);

      if (error) throw error;

      toast.success('Пользователь обновлен');
      fetchUsers();
      return { error: null };
    } catch (err: any) {
      toast.error(err.message);
      return { error: err.message };
    }
  };

  const toggleUserActive = async (userId: string, isActive: boolean) => {
    return updateUser(userId, { is_active: isActive });
  };

  return {
    users,
    isLoading,
    error,
    refetch: fetchUsers,
    updateUser,
    toggleUserActive,
  };
}

export function useLogists() {
  const [logists, setLogists] = useState<Profile[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchLogists = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('role', 'logist')
          .eq('is_active', true)
          .order('full_name', { ascending: true });

        if (error) throw error;

        setLogists(data as Profile[]);
      } catch (err) {
        console.error('Error fetching logists:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLogists();
  }, []);

  return { logists, isLoading };
}
