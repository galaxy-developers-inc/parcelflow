import { useState, useRef } from 'react';
import { Parcel, ParcelStatus } from '@/types';
import { useFileUpload } from '@/hooks/useFileUpload';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  Package, 
  Upload, 
  Image, 
  Video, 
  X, 
  Loader2,
  CheckCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface ConfirmReceiptModalProps {
  parcel: Parcel | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (parcelId: string, status: ParcelStatus, notes?: string) => Promise<any>;
  actionType: 'receipt' | 'shipped';
}

export function ConfirmReceiptModal({ 
  parcel, 
  open, 
  onOpenChange, 
  onConfirm,
  actionType
}: ConfirmReceiptModalProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { uploadFile, isUploading } = useFileUpload();

  const config = {
    receipt: {
      title: 'Подтвердить получение',
      description: 'Загрузите фото или видео как доказательство получения посылки.',
      buttonText: 'Подтвердить получение',
      newStatus: 'RECEIVED' as ParcelStatus,
    },
    shipped: {
      title: 'Отметить как отправленную',
      description: 'Загрузите фото подтверждения отправки.',
      buttonText: 'Подтвердить отправку',
      newStatus: 'SHIPPED' as ParcelStatus,
    },
  };

  const currentConfig = config[actionType];

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    const validFiles = selectedFiles.filter(file => {
      const isImage = file.type.startsWith('image/');
      const isVideo = file.type.startsWith('video/');
      const maxSize = isVideo ? 30 * 1024 * 1024 : 5 * 1024 * 1024;
      return (isImage || isVideo) && file.size <= maxSize;
    });
    setFiles(prev => [...prev, ...validFiles].slice(0, 5));
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleConfirm = async () => {
    if (!parcel || files.length === 0) return;

    setIsSubmitting(true);
    setUploadProgress(0);

    try {
      // Upload files
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const fileType = file.type.startsWith('video/') ? 'video' : 'photo';
        await uploadFile(file, parcel.id, fileType);
        setUploadProgress(((i + 1) / files.length) * 100);
      }

      // Update status
      await onConfirm(parcel.id, currentConfig.newStatus);

      // Reset and close
      setFiles([]);
      onOpenChange(false);
    } catch (error) {
      console.error('Error confirming:', error);
    } finally {
      setIsSubmitting(false);
      setUploadProgress(0);
    }
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setFiles([]);
      setUploadProgress(0);
    }
    onOpenChange(open);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="h-5 w-5 text-primary" />
            {currentConfig.title}
          </DialogTitle>
          <DialogDescription>
            {currentConfig.description}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {parcel && (
            <div className="p-3 rounded-lg bg-muted/50">
              <p className="font-mono font-medium">#{parcel.id.slice(0, 8).toUpperCase()}</p>
              {parcel.client && (
                <p className="text-sm text-muted-foreground">
                  Клиент: {parcel.client.full_name || parcel.client.email}
                </p>
              )}
            </div>
          )}

          {/* File Upload Area */}
          <div
            className={cn(
              'border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors',
              'hover:border-primary/50 hover:bg-accent/50',
              files.length > 0 && 'border-primary/30 bg-accent/30'
            )}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*"
              multiple
              className="hidden"
              onChange={handleFileSelect}
            />
            <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm font-medium">Нажмите для загрузки</p>
            <p className="text-xs text-muted-foreground mt-1">
              Фото до 5MB, видео до 30MB (макс. 5 файлов)
            </p>
          </div>

          {/* File List */}
          {files.length > 0 && (
            <div className="space-y-2">
              {files.map((file, index) => (
                <div 
                  key={index}
                  className="flex items-center gap-3 p-2 rounded-lg bg-muted/50"
                >
                  {file.type.startsWith('video/') ? (
                    <Video className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <Image className="h-4 w-4 text-muted-foreground" />
                  )}
                  <span className="flex-1 text-sm truncate">{file.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {(file.size / 1024 / 1024).toFixed(1)}MB
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFile(index);
                    }}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          {/* Progress */}
          {isSubmitting && uploadProgress > 0 && (
            <div className="space-y-2">
              <Progress value={uploadProgress} className="h-2" />
              <p className="text-xs text-center text-muted-foreground">
                Загрузка... {Math.round(uploadProgress)}%
              </p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            Отмена
          </Button>
          <Button 
            onClick={handleConfirm} 
            disabled={files.length === 0 || isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Отправка...
              </>
            ) : (
              <>
                <CheckCircle className="mr-2 h-4 w-4" />
                {currentConfig.buttonText}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
