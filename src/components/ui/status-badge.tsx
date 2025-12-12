import { cn } from '@/lib/utils';
import { ParcelStatus } from '@/types';
import { Package, Truck, CheckCircle, Clock, Archive, AlertCircle } from 'lucide-react';

interface StatusBadgeProps {
  status: ParcelStatus;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
  className?: string;
}

const statusConfig: Record<ParcelStatus, {
  label: string;
  className: string;
  icon: React.ElementType;
}> = {
  CREATED: {
    label: 'Создана',
    className: 'status-created',
    icon: Clock,
  },
  ASSIGNED: {
    label: 'Назначена',
    className: 'status-assigned',
    icon: Package,
  },
  RECEIVED: {
    label: 'Получена',
    className: 'status-received',
    icon: CheckCircle,
  },
  SHIPPED: {
    label: 'Отправлена',
    className: 'status-shipped',
    icon: Truck,
  },
  PAID: {
    label: 'Оплачена',
    className: 'status-paid',
    icon: CheckCircle,
  },
  ARCHIVED: {
    label: 'Архив',
    className: 'status-archived',
    icon: Archive,
  },
};

const sizeClasses = {
  sm: 'text-[10px] px-2 py-0.5',
  md: 'text-xs px-2.5 py-1',
  lg: 'text-sm px-3 py-1.5',
};

export function StatusBadge({ 
  status, 
  size = 'md', 
  showIcon = true,
  className 
}: StatusBadgeProps) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <span 
      className={cn(
        'status-badge',
        config.className,
        sizeClasses[size],
        className
      )}
    >
      {showIcon && <Icon className={cn(
        'shrink-0',
        size === 'sm' ? 'w-3 h-3' : size === 'md' ? 'w-3.5 h-3.5' : 'w-4 h-4'
      )} />}
      {config.label}
    </span>
  );
}

export function getStatusLabel(status: ParcelStatus): string {
  return statusConfig[status]?.label || status;
}
