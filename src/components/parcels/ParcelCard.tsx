import { Parcel } from '@/types';
import { StatusBadge } from '@/components/ui/status-badge';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Eye, 
  Edit, 
  Trash2, 
  UserCheck, 
  Package,
  Clock
} from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { cn } from '@/lib/utils';

interface ParcelCardProps {
  parcel: Parcel;
  role: 'admin' | 'client' | 'logist';
  onView: (parcel: Parcel) => void;
  onEdit?: (parcel: Parcel) => void;
  onDelete?: (parcel: Parcel) => void;
  onAssign?: (parcel: Parcel) => void;
  onConfirmReceipt?: (parcel: Parcel) => void;
  onMarkShipped?: (parcel: Parcel) => void;
  className?: string;
  style?: React.CSSProperties;
}

export function ParcelCard({
  parcel,
  role,
  onView,
  onEdit,
  onDelete,
  onAssign,
  onConfirmReceipt,
  onMarkShipped,
  className,
  style,
}: ParcelCardProps) {
  const canEdit = role === 'client' && parcel.status === 'CREATED';
  const canDelete = role === 'client' && parcel.status === 'CREATED';
  const canAssign = role === 'admin' && parcel.status === 'CREATED';
  const canConfirmReceipt = role === 'logist' && parcel.status === 'ASSIGNED';
  const canMarkShipped = role === 'logist' && parcel.status === 'RECEIVED';

  return (
    <Card className={cn('card-interactive', className)} style={style}>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
              <Package className="h-4 w-4 text-primary" />
            </div>
            <div>
              <p className="font-mono text-sm font-medium">
                #{parcel.id.slice(0, 8).toUpperCase()}
              </p>
              {parcel.tracking_number && (
                <p className="text-[10px] text-muted-foreground">
                  {parcel.tracking_number}
                </p>
              )}
            </div>
          </div>
          <StatusBadge status={parcel.status} size="sm" />
        </div>
      </CardHeader>

      <CardContent className="pb-2">
        <div className="space-y-2 text-sm">
          {role !== 'client' && parcel.client && (
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Клиент:</span>
              <span className="font-medium truncate ml-2">
                {parcel.client.full_name || parcel.client.email}
              </span>
            </div>
          )}

          {parcel.logist ? (
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Логист:</span>
              <span className="font-medium truncate ml-2">
                {parcel.logist.full_name || parcel.logist.email}
              </span>
            </div>
          ) : (
            <div className="flex items-center justify-between text-muted-foreground">
              <span>Логист:</span>
              <span className="italic">Не назначен</span>
            </div>
          )}

          {parcel.weight_kg && (
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Вес:</span>
              <span className="font-medium">{parcel.weight_kg} кг</span>
            </div>
          )}

          <div className="flex items-center gap-1.5 text-xs text-muted-foreground pt-1">
            <Clock className="h-3 w-3" />
            <span>
              {formatDistanceToNow(new Date(parcel.created_at), { 
                addSuffix: true, 
                locale: ru 
              })}
            </span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="pt-2 flex flex-wrap gap-2">
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => onView(parcel)}
          className="flex-1"
        >
          <Eye className="mr-1.5 h-3.5 w-3.5" />
          Детали
        </Button>

        {canAssign && onAssign && (
          <Button 
            variant="default" 
            size="sm" 
            onClick={() => onAssign(parcel)}
            className="flex-1"
          >
            <UserCheck className="mr-1.5 h-3.5 w-3.5" />
            Назначить
          </Button>
        )}

        {canConfirmReceipt && onConfirmReceipt && (
          <Button 
            variant="default" 
            size="sm" 
            onClick={() => onConfirmReceipt(parcel)}
            className="flex-1"
          >
            Подтвердить
          </Button>
        )}

        {canMarkShipped && onMarkShipped && (
          <Button 
            variant="default" 
            size="sm" 
            onClick={() => onMarkShipped(parcel)}
            className="flex-1"
          >
            Отправить
          </Button>
        )}

        {canEdit && onEdit && (
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => onEdit(parcel)}
            className="h-8 w-8"
          >
            <Edit className="h-3.5 w-3.5" />
          </Button>
        )}

        {canDelete && onDelete && (
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => onDelete(parcel)}
            className="h-8 w-8 text-destructive hover:text-destructive"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
