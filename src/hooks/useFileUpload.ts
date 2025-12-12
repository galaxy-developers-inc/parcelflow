import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { FileType } from '@/types';
import { toast } from 'sonner';

interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

export function useFileUpload() {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState<UploadProgress | null>(null);
  const { profile } = useAuth();

  const uploadFile = async (
    file: File,
    parcelId: string,
    fileType: FileType
  ) => {
    if (!profile) {
      return { url: null, error: 'Not authenticated' };
    }

    // Validate file size
    const maxSize = fileType === 'video' ? 30 * 1024 * 1024 : 5 * 1024 * 1024;
    if (file.size > maxSize) {
      const maxMB = maxSize / (1024 * 1024);
      return { url: null, error: `Файл слишком большой. Максимум ${maxMB}MB` };
    }

    // Validate file type
    const allowedTypes: Record<FileType, string[]> = {
      label: ['application/pdf'],
      payment_confirmation: ['application/pdf', 'image/jpeg', 'image/png'],
      photo: ['image/jpeg', 'image/png', 'image/webp'],
      video: ['video/mp4', 'video/quicktime', 'video/webm'],
    };

    if (!allowedTypes[fileType].includes(file.type)) {
      return { url: null, error: 'Неподдерживаемый формат файла' };
    }

    setIsUploading(true);
    setProgress({ loaded: 0, total: file.size, percentage: 0 });

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `${profile.id}/${parcelId}/${fileType}/${fileName}`;

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('parcel-uploads')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('parcel-uploads')
        .getPublicUrl(filePath);

      // Save to uploads table
      const { error: dbError } = await supabase.from('uploads').insert({
        parcel_id: parcelId,
        file_type: fileType,
        file_name: file.name,
        file_url: urlData.publicUrl,
        file_size_bytes: file.size,
        uploaded_by_id: profile.id,
      });

      if (dbError) throw dbError;

      setProgress({ loaded: file.size, total: file.size, percentage: 100 });
      toast.success('Файл загружен');

      return { url: urlData.publicUrl, error: null };
    } catch (err: any) {
      toast.error(err.message);
      return { url: null, error: err.message };
    } finally {
      setIsUploading(false);
      setProgress(null);
    }
  };

  const deleteFile = async (uploadId: string, fileUrl: string) => {
    try {
      // Extract file path from URL
      const urlParts = fileUrl.split('/parcel-uploads/');
      if (urlParts.length > 1) {
        const filePath = urlParts[1];
        await supabase.storage.from('parcel-uploads').remove([filePath]);
      }

      // Delete from uploads table
      const { error } = await supabase
        .from('uploads')
        .delete()
        .eq('id', uploadId);

      if (error) throw error;

      toast.success('Файл удален');
      return { error: null };
    } catch (err: any) {
      toast.error(err.message);
      return { error: err.message };
    }
  };

  return {
    uploadFile,
    deleteFile,
    isUploading,
    progress,
  };
}
