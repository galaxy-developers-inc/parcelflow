import { useState } from 'react';
import { Parcel } from '@/types';
import { useLogists } from '@/hooks/useUsers';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Package, User, Loader2 } from 'lucide-react';

interface AssignParcelModalProps {
  parcel: Parcel | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAssign: (parcelId: string, logistId: string) => Promise<any>;
}

export function AssignParcelModal({ 
  parcel, 
  open, 
  onOpenChange, 
  onAssign 
}: AssignParcelModalProps) {
  const [selectedLogist, setSelectedLogist] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { logists, isLoading: logistsLoading } = useLogists();

  const handleAssign = async () => {
    if (!parcel || !selectedLogist) return;
    
    setIsSubmitting(true);
    await onAssign(parcel.id, selectedLogist);
    setIsSubmitting(false);
    setSelectedLogist('');
    onOpenChange(false);
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setSelectedLogist('');
    }
    onOpenChange(open);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="h-5 w-5 text-primary" />
            Назначить логиста
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {parcel && (
            <div className="p-3 rounded-lg bg-muted/50">
              <p className="text-sm text-muted-foreground">Посылка</p>
              <p className="font-mono font-medium">#{parcel.id.slice(0, 8).toUpperCase()}</p>
              {parcel.client && (
                <p className="text-sm text-muted-foreground mt-1">
                  Клиент: {parcel.client.full_name || parcel.client.email}
                </p>
              )}
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-medium">Выберите логиста</label>
            <Select value={selectedLogist} onValueChange={setSelectedLogist}>
              <SelectTrigger>
                <SelectValue placeholder="Выберите логиста..." />
              </SelectTrigger>
              <SelectContent>
                {logistsLoading ? (
                  <div className="flex items-center justify-center py-4">
                    <Loader2 className="h-4 w-4 animate-spin" />
                  </div>
                ) : logists.length === 0 ? (
                  <div className="py-4 text-center text-sm text-muted-foreground">
                    Нет доступных логистов
                  </div>
                ) : (
                  logists.map((logist) => (
                    <SelectItem key={logist.id} value={logist.id}>
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <span>{logist.full_name || logist.email}</span>
                      </div>
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Отмена
          </Button>
          <Button 
            onClick={handleAssign} 
            disabled={!selectedLogist || isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Назначение...
              </>
            ) : (
              'Назначить'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
