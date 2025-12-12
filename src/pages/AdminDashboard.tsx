import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ParcelList } from '@/components/parcels/ParcelList';
import { useParcels } from '@/hooks/useParcels';
import { useUsers } from '@/hooks/useUsers';
import { ParcelFilters, Profile } from '@/types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Shield, Package, Users, Search, ToggleLeft, ToggleRight } from 'lucide-react';

export default function AdminDashboard() {
  const [filters, setFilters] = useState<ParcelFilters>({ status: 'ALL' });
  const [userSearch, setUserSearch] = useState('');
  const { parcels, isLoading, assignParcel, updateParcelStatus } = useParcels(filters);
  const { users, isLoading: usersLoading, toggleUserActive } = useUsers({ search: userSearch });

  const stats = {
    total: parcels.length,
    created: parcels.filter(p => p.status === 'CREATED').length,
    inProgress: parcels.filter(p => ['ASSIGNED', 'RECEIVED', 'SHIPPED'].includes(p.status)).length,
    completed: parcels.filter(p => ['PAID', 'ARCHIVED'].includes(p.status)).length,
  };

  return (
    <DashboardLayout title="Админ панель">
      <div className="space-y-6">
        <div>
          <h1 className="text-h1 font-semibold flex items-center gap-2">
            <Shield className="h-6 w-6 text-primary" />
            Панель администратора
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Управление системой</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Всего</CardTitle></CardHeader><CardContent><p className="text-2xl font-bold">{stats.total}</p></CardContent></Card>
          <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Новые</CardTitle></CardHeader><CardContent><p className="text-2xl font-bold text-status-created">{stats.created}</p></CardContent></Card>
          <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">В работе</CardTitle></CardHeader><CardContent><p className="text-2xl font-bold text-status-assigned">{stats.inProgress}</p></CardContent></Card>
          <Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Завершено</CardTitle></CardHeader><CardContent><p className="text-2xl font-bold text-status-received">{stats.completed}</p></CardContent></Card>
        </div>

        <Tabs defaultValue="parcels">
          <TabsList>
            <TabsTrigger value="parcels" className="gap-2"><Package className="h-4 w-4" />Посылки</TabsTrigger>
            <TabsTrigger value="users" className="gap-2"><Users className="h-4 w-4" />Пользователи</TabsTrigger>
          </TabsList>

          <TabsContent value="parcels" className="mt-6">
            <ParcelList parcels={parcels} isLoading={isLoading} role="admin" filters={filters} onFiltersChange={setFilters} onAssign={assignParcel} onUpdateStatus={updateParcelStatus} />
          </TabsContent>

          <TabsContent value="users" className="mt-6 space-y-4">
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Поиск пользователей..." value={userSearch} onChange={(e) => setUserSearch(e.target.value)} className="pl-9" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {users.map((user) => (
                <Card key={user.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium">{user.full_name || user.email}</p>
                        <p className="text-sm text-muted-foreground">{user.email}</p>
                        <Badge variant="outline" className="mt-2 capitalize">{user.role}</Badge>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => toggleUserActive(user.id, !user.is_active)}>
                        {user.is_active ? <ToggleRight className="h-5 w-5 text-status-received" /> : <ToggleLeft className="h-5 w-5 text-muted-foreground" />}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
