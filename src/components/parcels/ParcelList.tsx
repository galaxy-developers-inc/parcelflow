import { useState } from 'react';
import { Parcel, ParcelStatus, ParcelFilters } from '@/types';
import { ParcelCard } from './ParcelCard';
import { ParcelDetailModal } from './ParcelDetailModal';
import { AssignParcelModal } from './AssignParcelModal';
import { ConfirmReceiptModal } from './ConfirmReceiptModal';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Search, 
  Filter, 
  Package,
  Loader2
} from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface ParcelListProps {
  parcels: Parcel[];
  isLoading: boolean;
  role: 'admin' | 'client' | 'logist';
  filters: ParcelFilters;
  onFiltersChange: (filters: ParcelFilters) => void;
  onAssign?: (parcelId: string, logistId: string) => Promise<any>;
  onUpdateStatus?: (parcelId: string, status: ParcelStatus, notes?: string) => Promise<any>;
  onDelete?: (parcelId: string) => Promise<any>;
}

const statusOptions: { value: ParcelStatus | 'ALL'; label: string }[] = [
  { value: 'ALL', label: 'Все статусы' },
  { value: 'CREATED', label: 'Созданные' },
  { value: 'ASSIGNED', label: 'Назначенные' },
  { value: 'RECEIVED', label: 'Полученные' },
  { value: 'SHIPPED', label: 'Отправленные' },
  { value: 'PAID', label: 'Оплаченные' },
  { value: 'ARCHIVED', label: 'Архив' },
];

export function ParcelList({
  parcels,
  isLoading,
  role,
  filters,
  onFiltersChange,
  onAssign,
  onUpdateStatus,
  onDelete,
}: ParcelListProps) {
  const [selectedParcel, setSelectedParcel] = useState<Parcel | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [confirmReceiptOpen, setConfirmReceiptOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [parcelToDelete, setParcelToDelete] = useState<Parcel | null>(null);
  const [actionType, setActionType] = useState<'receipt' | 'shipped'>('receipt');

  const handleView = (parcel: Parcel) => {
    setSelectedParcel(parcel);
    setDetailModalOpen(true);
  };

  const handleAssign = (parcel: Parcel) => {
    setSelectedParcel(parcel);
    setAssignModalOpen(true);
  };

  const handleConfirmReceipt = (parcel: Parcel) => {
    setSelectedParcel(parcel);
    setActionType('receipt');
    setConfirmReceiptOpen(true);
  };

  const handleMarkShipped = (parcel: Parcel) => {
    setSelectedParcel(parcel);
    setActionType('shipped');
    setConfirmReceiptOpen(true);
  };

  const handleDelete = (parcel: Parcel) => {
    setParcelToDelete(parcel);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (parcelToDelete && onDelete) {
      await onDelete(parcelToDelete.id);
    }
    setDeleteDialogOpen(false);
    setParcelToDelete(null);
  };

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Поиск по ID или описанию..."
            value={filters.search || ''}
            onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
            className="pl-9"
          />
        </div>
        <Select
          value={filters.status || 'ALL'}
          onValueChange={(value) => 
            onFiltersChange({ ...filters, status: value as ParcelStatus | 'ALL' })
          }
        >
          <SelectTrigger className="w-full sm:w-[180px]">
            <Filter className="mr-2 h-4 w-4" />
            <SelectValue placeholder="Статус" />
          </SelectTrigger>
          <SelectContent>
            {statusOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : parcels.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <Package className="h-16 w-16 text-muted-foreground/30 mb-4" />
          <p className="text-lg font-medium text-muted-foreground">Нет посылок</p>
          <p className="text-sm text-muted-foreground/70">
            {filters.search || filters.status !== 'ALL' 
              ? 'Попробуйте изменить фильтры'
              : 'Создайте первую посылку'}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {parcels.map((parcel, index) => (
            <ParcelCard
              key={parcel.id}
              parcel={parcel}
              role={role}
              onView={handleView}
              onEdit={handleView}
              onDelete={handleDelete}
              onAssign={handleAssign}
              onConfirmReceipt={handleConfirmReceipt}
              onMarkShipped={handleMarkShipped}
              className="animate-fade-in"
              style={{ animationDelay: `${index * 50}ms` } as any}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      <ParcelDetailModal
        parcelId={selectedParcel?.id || null}
        open={detailModalOpen}
        onOpenChange={setDetailModalOpen}
      />

      {onAssign && (
        <AssignParcelModal
          parcel={selectedParcel}
          open={assignModalOpen}
          onOpenChange={setAssignModalOpen}
          onAssign={onAssign}
        />
      )}

      {onUpdateStatus && (
        <ConfirmReceiptModal
          parcel={selectedParcel}
          open={confirmReceiptOpen}
          onOpenChange={setConfirmReceiptOpen}
          onConfirm={onUpdateStatus}
          actionType={actionType}
        />
      )}

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Удалить посылку?</AlertDialogTitle>
            <AlertDialogDescription>
              Это действие нельзя отменить. Посылка #{parcelToDelete?.id.slice(0, 8).toUpperCase()} будет удалена навсегда.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Отмена</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Удалить
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
