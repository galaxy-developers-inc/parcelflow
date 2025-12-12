import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Parcel, ParcelWithDetails, ParcelStatus, ParcelFilters, CreateParcelForm } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';

export function useParcels(filters?: ParcelFilters) {
  const [parcels, setParcels] = useState<Parcel[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { profile, role } = useAuth();

  const fetchParcels = useCallback(async () => {
    if (!profile) return;
    
    setIsLoading(true);
    setError(null);

    try {
      let query = supabase
        .from('parcels')
        .select(`
          *,
          client:profiles!parcels_client_id_fkey(id, email, full_name, role),
          logist:profiles!parcels_logist_id_fkey(id, email, full_name, role)
        `)
        .order('created_at', { ascending: false });

      // Apply filters based on role
      if (role === 'client') {
        query = query.eq('client_id', profile.id);
      } else if (role === 'logist') {
        query = query.eq('logist_id', profile.id);
      }

      // Apply status filter
      if (filters?.status && filters.status !== 'ALL') {
        query = query.eq('status', filters.status);
      }

      // Apply search filter
      if (filters?.search) {
        query = query.or(`id.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
      }

      // Apply logist filter
      if (filters?.logist_id) {
        query = query.eq('logist_id', filters.logist_id);
      }

      const { data, error: fetchError } = await query;

      if (fetchError) {
        throw fetchError;
      }

      setParcels(data as Parcel[]);
    } catch (err: any) {
      setError(err.message);
      toast.error('Ошибка загрузки посылок');
    } finally {
      setIsLoading(false);
    }
  }, [profile, role, filters?.status, filters?.search, filters?.logist_id]);

  useEffect(() => {
    fetchParcels();
  }, [fetchParcels]);

  // Real-time subscription
  useEffect(() => {
    const channel = supabase
      .channel('parcels-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'parcels' },
        () => {
          fetchParcels();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchParcels]);

  const createParcel = async (data: CreateParcelForm) => {
    if (!profile) return { error: 'Not authenticated' };

    try {
      const { data: newParcel, error } = await supabase
        .from('parcels')
        .insert({
          client_id: profile.id,
          logist_id: data.logist_id || null,
          description: data.description,
          weight_kg: data.weight_kg,
          status: 'CREATED',
        })
        .select()
        .single();

      if (error) throw error;

      // Create status history entry
      await supabase.from('parcel_statuses').insert({
        parcel_id: newParcel.id,
        status: 'CREATED',
        changed_by_id: profile.id,
        notes: 'Посылка создана',
      });

      toast.success('Посылка успешно создана');
      fetchParcels();
      return { data: newParcel, error: null };
    } catch (err: any) {
      toast.error(err.message);
      return { data: null, error: err.message };
    }
  };

  const updateParcelStatus = async (
    parcelId: string, 
    newStatus: ParcelStatus, 
    notes?: string
  ) => {
    if (!profile) return { error: 'Not authenticated' };

    try {
      const timestampField = {
        'ASSIGNED': 'assigned_at',
        'RECEIVED': 'received_at',
        'SHIPPED': 'shipped_at',
        'PAID': 'paid_at',
      }[newStatus];

      const updateData: any = { status: newStatus };
      if (timestampField) {
        updateData[timestampField] = new Date().toISOString();
      }

      const { error } = await supabase
        .from('parcels')
        .update(updateData)
        .eq('id', parcelId);

      if (error) throw error;

      // Create status history entry
      await supabase.from('parcel_statuses').insert({
        parcel_id: parcelId,
        status: newStatus,
        changed_by_id: profile.id,
        notes: notes || `Статус изменен на ${newStatus}`,
      });

      toast.success('Статус обновлен');
      fetchParcels();
      return { error: null };
    } catch (err: any) {
      toast.error(err.message);
      return { error: err.message };
    }
  };

  const assignParcel = async (parcelId: string, logistId: string) => {
    if (!profile) return { error: 'Not authenticated' };

    try {
      const { error } = await supabase
        .from('parcels')
        .update({ 
          logist_id: logistId, 
          status: 'ASSIGNED',
          assigned_at: new Date().toISOString() 
        })
        .eq('id', parcelId);

      if (error) throw error;

      // Create status history entry
      await supabase.from('parcel_statuses').insert({
        parcel_id: parcelId,
        status: 'ASSIGNED',
        changed_by_id: profile.id,
        notes: 'Посылка назначена логисту',
      });

      toast.success('Посылка назначена логисту');
      fetchParcels();
      return { error: null };
    } catch (err: any) {
      toast.error(err.message);
      return { error: err.message };
    }
  };

  const deleteParcel = async (parcelId: string) => {
    try {
      const { error } = await supabase
        .from('parcels')
        .delete()
        .eq('id', parcelId);

      if (error) throw error;

      toast.success('Посылка удалена');
      fetchParcels();
      return { error: null };
    } catch (err: any) {
      toast.error(err.message);
      return { error: err.message };
    }
  };

  return {
    parcels,
    isLoading,
    error,
    refetch: fetchParcels,
    createParcel,
    updateParcelStatus,
    assignParcel,
    deleteParcel,
  };
}

export function useParcelDetail(parcelId: string | null) {
  const [parcel, setParcel] = useState<ParcelWithDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchParcel = useCallback(async () => {
    if (!parcelId) {
      setParcel(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { data, error: fetchError } = await supabase
        .from('parcels')
        .select(`
          *,
          client:profiles!parcels_client_id_fkey(*),
          logist:profiles!parcels_logist_id_fkey(*),
          uploads(*),
          statuses:parcel_statuses(*, changed_by:profiles!parcel_statuses_changed_by_id_fkey(*))
        `)
        .eq('id', parcelId)
        .single();

      if (fetchError) throw fetchError;

      setParcel(data as ParcelWithDetails);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [parcelId]);

  useEffect(() => {
    fetchParcel();
  }, [fetchParcel]);

  return { parcel, isLoading, error, refetch: fetchParcel };
}
