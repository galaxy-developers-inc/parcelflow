import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ParcelList } from '@/components/parcels/ParcelList';
import { useParcels } from '@/hooks/useParcels';
import { ParcelFilters } from '@/types';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Truck } from 'lucide-react';

export default function LogistDashboard() {
  const [filters, setFilters] = useState<ParcelFilters>({ status: 'ALL' });
  const [activeTab, setActiveTab] = useState('active');
  const { parcels, isLoading, updateParcelStatus } = useParcels(filters);

  const filteredParcels = parcels.filter(p => {
    if (activeTab === 'active') return ['ASSIGNED', 'RECEIVED'].includes(p.status);
    if (activeTab === 'completed') return ['SHIPPED', 'PAID', 'ARCHIVED'].includes(p.status);
    return true;
  });

  return (
    <DashboardLayout title="Мои доставки">
      <div className="space-y-6">
        <div>
          <h1 className="text-h1 font-semibold flex items-center gap-2">
            <Truck className="h-6 w-6 text-primary" />
            Мои доставки
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Управляйте назначенными посылками
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="active">Активные</TabsTrigger>
            <TabsTrigger value="completed">Завершенные</TabsTrigger>
            <TabsTrigger value="all">Все</TabsTrigger>
          </TabsList>
        </Tabs>

        <ParcelList
          parcels={filteredParcels}
          isLoading={isLoading}
          role="logist"
          filters={filters}
          onFiltersChange={setFilters}
          onUpdateStatus={updateParcelStatus}
        />
      </div>
    </DashboardLayout>
  );
}
