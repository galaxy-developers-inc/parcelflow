import { useNotifications } from '@/hooks/useNotifications';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Bell, 
  Check, 
  CheckCheck, 
  Trash2, 
  Package,
  Truck,
  CreditCard,
  Archive
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import { Notification } from '@/types';

interface NotificationCenterProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const eventIcons: Record<string, React.ElementType> = {
  PARCEL_CREATED: Package,
  PARCEL_ASSIGNED: Package,
  PARCEL_RECEIVED: Check,
  PARCEL_SHIPPED: Truck,
  PARCEL_PAID: CreditCard,
  PARCEL_ARCHIVED: Archive,
};

export function NotificationCenter({ open, onOpenChange }: NotificationCenterProps) {
  const { 
    notifications, 
    isLoading, 
    unreadCount,
    markAsRead, 
    markAllAsRead, 
    deleteNotification 
  } = useNotifications();

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader className="space-y-4 pb-4 border-b">
          <div className="flex items-center justify-between">
            <SheetTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Уведомления
              {unreadCount > 0 && (
                <span className="ml-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1.5 text-[10px] font-medium text-destructive-foreground">
                  {unreadCount}
                </span>
              )}
            </SheetTitle>
            {unreadCount > 0 && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={markAllAsRead}
                className="text-xs"
              >
                <CheckCheck className="mr-1.5 h-3.5 w-3.5" />
                Прочитать все
              </Button>
            )}
          </div>
        </SheetHeader>

        <ScrollArea className="h-[calc(100vh-8rem)] mt-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Bell className="h-12 w-12 text-muted-foreground/30 mb-4" />
              <p className="text-muted-foreground">Нет уведомлений</p>
            </div>
          ) : (
            <div className="space-y-2">
              {notifications.map((notification, index) => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  onMarkAsRead={() => markAsRead(notification.id)}
                  onDelete={() => deleteNotification(notification.id)}
                  style={{ animationDelay: `${index * 50}ms` }}
                />
              ))}
            </div>
          )}
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}

interface NotificationItemProps {
  notification: Notification;
  onMarkAsRead: () => void;
  onDelete: () => void;
  style?: React.CSSProperties;
}

function NotificationItem({ 
  notification, 
  onMarkAsRead, 
  onDelete,
  style 
}: NotificationItemProps) {
  const Icon = eventIcons[notification.event_type] || Bell;

  return (
    <div 
      className={cn(
        'group relative flex gap-3 p-3 rounded-lg transition-colors animate-fade-in',
        notification.is_read 
          ? 'bg-transparent hover:bg-muted/50' 
          : 'bg-accent/50 hover:bg-accent'
      )}
      style={style}
    >
      <div className={cn(
        'flex h-9 w-9 shrink-0 items-center justify-center rounded-full',
        notification.is_read ? 'bg-muted' : 'bg-primary/10'
      )}>
        <Icon className={cn(
          'h-4 w-4',
          notification.is_read ? 'text-muted-foreground' : 'text-primary'
        )} />
      </div>

      <div className="flex-1 min-w-0">
        <p className={cn(
          'text-sm font-medium truncate',
          !notification.is_read && 'text-foreground'
        )}>
          {notification.title}
        </p>
        <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
          {notification.message}
        </p>
        <p className="text-[10px] text-muted-foreground mt-1">
          {formatDistanceToNow(new Date(notification.created_at), { 
            addSuffix: true, 
            locale: ru 
          })}
        </p>
      </div>

      <div className="flex items-start gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        {!notification.is_read && (
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-7 w-7"
            onClick={onMarkAsRead}
          >
            <Check className="h-3.5 w-3.5" />
          </Button>
        )}
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-7 w-7 text-destructive hover:text-destructive"
          onClick={onDelete}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
