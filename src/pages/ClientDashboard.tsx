import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ParcelList } from '@/components/parcels/ParcelList';
import { CreateParcelForm } from '@/components/parcels/CreateParcelForm';
import { useParcels } from '@/hooks/useParcels';
import { ParcelFilters } from '@/types';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Plus, Package } from 'lucide-react';

export default function ClientDashboard() {
  const [filters, setFilters] = useState<ParcelFilters>({ status: 'ALL' });
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const { parcels, isLoading, createParcel, updateParcelStatus, deleteParcel } = useParcels(filters);

  const handleCreate = async (data: any) => {
    const result = await createParcel(data);
    if (!result.error) {
      setCreateModalOpen(false);
    }
    return result;
  };

  return (
    <DashboardLayout title="Мои посылки">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-h1 font-semibold flex items-center gap-2">
              <Package className="h-6 w-6 text-primary" />
              Мои посылки
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Управляйте вашими посылками
            </p>
          </div>
          <Button onClick={() => setCreateModalOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Создать посылку
          </Button>
        </div>

        <ParcelList
          parcels={parcels}
          isLoading={isLoading}
          role="client"
          filters={filters}
          onFiltersChange={setFilters}
          onUpdateStatus={updateParcelStatus}
          onDelete={deleteParcel}
        />
      </div>

      <Dialog open={createModalOpen} onOpenChange={setCreateModalOpen}>
        <DialogContent className="max-w-lg p-0">
          <CreateParcelForm onSubmit={handleCreate} onCancel={() => setCreateModalOpen(false)} />
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
