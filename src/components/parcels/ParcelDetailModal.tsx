import { useParcelDetail } from '@/hooks/useParcels';
import { StatusBadge } from '@/components/ui/status-badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { 
  Package, 
  User, 
  Calendar, 
  Scale, 
  FileText,
  Download,
  ExternalLink,
  CheckCircle,
  Clock,
  Loader2
} from 'lucide-react';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { ParcelStatus } from '@/types';

interface ParcelDetailModalProps {
  parcelId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const statusOrder: ParcelStatus[] = ['CREATED', 'ASSIGNED', 'RECEIVED', 'SHIPPED', 'PAID', 'ARCHIVED'];
const statusLabels: Record<ParcelStatus, string> = {
  CREATED: 'Создана',
  ASSIGNED: 'Назначена',
  RECEIVED: 'Получена',
  SHIPPED: 'Отправлена',
  PAID: 'Оплачена',
  ARCHIVED: 'Архив',
};

export function ParcelDetailModal({ parcelId, open, onOpenChange }: ParcelDetailModalProps) {
  const { parcel, isLoading } = useParcelDetail(parcelId);

  if (!parcelId) return null;

  const currentStatusIndex = parcel ? statusOrder.indexOf(parcel.status) : -1;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] p-0">
        <DialogHeader className="p-6 pb-0">
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center gap-2">
              <Package className="h-5 w-5 text-primary" />
              Посылка #{parcel?.id.slice(0, 8).toUpperCase()}
            </DialogTitle>
            {parcel && <StatusBadge status={parcel.status} />}
          </div>
        </DialogHeader>

        <ScrollArea className="max-h-[70vh]">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : parcel ? (
            <div className="p-6 pt-4 space-y-6">
              {/* Info Section */}
              <div className="grid gap-3">
                <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <div className="flex-1">
                    <p className="text-xs text-muted-foreground">Клиент</p>
                    <p className="font-medium">
                      {parcel.client?.full_name || parcel.client?.email}
                    </p>
                  </div>
                </div>

                {parcel.logist && (
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <div className="flex-1">
                      <p className="text-xs text-muted-foreground">Логист</p>
                      <p className="font-medium">
                        {parcel.logist.full_name || parcel.logist.email}
                      </p>
                    </div>
                  </div>
                )}

                {parcel.weight_kg && (
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                    <Scale className="h-4 w-4 text-muted-foreground" />
                    <div className="flex-1">
                      <p className="text-xs text-muted-foreground">Вес</p>
                      <p className="font-medium">{parcel.weight_kg} кг</p>
                    </div>
                  </div>
                )}

                {parcel.description && (
                  <div className="p-3 rounded-lg bg-muted/50">
                    <p className="text-xs text-muted-foreground mb-1">Описание</p>
                    <p className="text-sm">{parcel.description}</p>
                  </div>
                )}
              </div>

              <Separator />

              {/* Timeline */}
              <div>
                <h4 className="font-medium mb-4 flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  История статусов
                </h4>
                <div className="space-y-0">
                  {statusOrder.map((status, index) => {
                    const isCompleted = index <= currentStatusIndex;
                    const isCurrent = index === currentStatusIndex;
                    const statusEntry = parcel.statuses?.find(s => s.status === status);
                    
                    return (
                      <div 
                        key={status} 
                        className={cn(
                          'timeline-item',
                          index === statusOrder.length - 1 && 'pb-0'
                        )}
                      >
                        <div className={cn(
                          'timeline-dot',
                          isCompleted && 'timeline-dot-completed',
                          isCurrent && 'ring-2 ring-offset-2 ring-primary'
                        )}>
                          {isCompleted && (
                            <CheckCircle className="h-3 w-3 text-primary-foreground" />
                          )}
                        </div>
                        <div className="flex items-center justify-between">
                          <span className={cn(
                            'text-sm',
                            isCompleted ? 'font-medium' : 'text-muted-foreground'
                          )}>
                            {statusLabels[status]}
                          </span>
                          {statusEntry && (
                            <span className="text-xs text-muted-foreground">
                              {format(new Date(statusEntry.created_at), 'dd MMM HH:mm', { locale: ru })}
                            </span>
                          )}
                          {!isCompleted && (
                            <span className="text-xs text-muted-foreground italic flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              Ожидание
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Uploads */}
              {parcel.uploads && parcel.uploads.length > 0 && (
                <>
                  <Separator />
                  <div>
                    <h4 className="font-medium mb-4 flex items-center gap-2">
                      <FileText className="h-4 w-4" />
                      Файлы
                    </h4>
                    <div className="space-y-2">
                      {parcel.uploads.map((upload) => (
                        <div 
                          key={upload.id}
                          className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 group"
                        >
                          <FileText className="h-4 w-4 text-muted-foreground" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">
                              {upload.file_name}
                            </p>
                            <p className="text-xs text-muted-foreground capitalize">
                              {upload.file_type.replace('_', ' ')}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            asChild
                          >
                            <a href={upload.file_url} target="_blank" rel="noopener noreferrer">
                              <ExternalLink className="h-4 w-4" />
                            </a>
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="p-6 text-center text-muted-foreground">
              Посылка не найдена
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
