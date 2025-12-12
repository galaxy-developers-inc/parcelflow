import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useLogists } from '@/hooks/useUsers';
import { useFileUpload } from '@/hooks/useFileUpload';
import { CreateParcelForm as CreateParcelFormType } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { 
  Package, 
  User, 
  Scale, 
  FileText, 
  Upload,
  X,
  Loader2,
  Plus
} from 'lucide-react';
import { cn } from '@/lib/utils';

const formSchema = z.object({
  logist_id: z.string().optional(),
  description: z.string().min(10, 'Минимум 10 символов'),
  weight_kg: z.coerce.number().min(0.1, 'Минимум 0.1 кг').max(1000, 'Максимум 1000 кг'),
});

interface CreateParcelFormProps {
  onSubmit: (data: CreateParcelFormType) => Promise<any>;
  onCancel?: () => void;
}

export function CreateParcelForm({ onSubmit, onCancel }: CreateParcelFormProps) {
  const [labelFile, setLabelFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { logists, isLoading: logistsLoading } = useLogists();
  const { uploadFile } = useFileUpload();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
    reset,
  } = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      logist_id: '',
      description: '',
      weight_kg: 0,
    },
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'application/pdf' && file.size <= 5 * 1024 * 1024) {
      setLabelFile(file);
    }
  };

  const handleFormSubmit = async (data: z.infer<typeof formSchema>) => {
    setIsSubmitting(true);

    try {
      const result = await onSubmit({
        logist_id: data.logist_id || '',
        description: data.description,
        weight_kg: data.weight_kg,
      });

      if (result.data && labelFile) {
        await uploadFile(labelFile, result.data.id, 'label');
      }

      if (!result.error) {
        reset();
        setLabelFile(null);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="w-full max-w-lg mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plus className="h-5 w-5 text-primary" />
          Создать посылку
        </CardTitle>
        <CardDescription>
          Заполните информацию о новой посылке
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit(handleFormSubmit)}>
        <CardContent className="space-y-4">
          {/* Logist Selection */}
          <div className="space-y-2">
            <Label htmlFor="logist_id" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              Логист (опционально)
            </Label>
            <Select 
              onValueChange={(value) => setValue('logist_id', value)}
              value={watch('logist_id')}
            >
              <SelectTrigger>
                <SelectValue placeholder="Выберите логиста..." />
              </SelectTrigger>
              <SelectContent>
                {logistsLoading ? (
                  <div className="flex items-center justify-center py-4">
                    <Loader2 className="h-4 w-4 animate-spin" />
                  </div>
                ) : (
                  logists.map((logist) => (
                    <SelectItem key={logist.id} value={logist.id}>
                      {logist.full_name || logist.email}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Можно оставить пустым — администратор назначит позже
            </p>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Описание *
            </Label>
            <Textarea
              id="description"
              placeholder="Опишите содержимое посылки..."
              rows={4}
              {...register('description')}
              className={cn(errors.description && 'border-destructive')}
            />
            {errors.description && (
              <p className="text-xs text-destructive">{errors.description.message}</p>
            )}
          </div>

          {/* Weight */}
          <div className="space-y-2">
            <Label htmlFor="weight_kg" className="flex items-center gap-2">
              <Scale className="h-4 w-4" />
              Вес (кг) *
            </Label>
            <Input
              id="weight_kg"
              type="number"
              step="0.1"
              min="0.1"
              placeholder="0.0"
              {...register('weight_kg')}
              className={cn(errors.weight_kg && 'border-destructive')}
            />
            {errors.weight_kg && (
              <p className="text-xs text-destructive">{errors.weight_kg.message}</p>
            )}
          </div>

          {/* Label Upload */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Upload className="h-4 w-4" />
              Этикетка (PDF)
            </Label>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf"
              className="hidden"
              onChange={handleFileSelect}
            />
            
            {labelFile ? (
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <FileText className="h-5 w-5 text-primary" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{labelFile.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {(labelFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setLabelFile(null)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="mr-2 h-4 w-4" />
                Загрузить этикетку
              </Button>
            )}
            <p className="text-xs text-muted-foreground">
              Максимум 5MB, формат PDF
            </p>
          </div>
        </CardContent>

        <CardFooter className="flex gap-3">
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
              Отмена
            </Button>
          )}
          <Button type="submit" disabled={isSubmitting} className="flex-1">
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Создание...
              </>
            ) : (
              <>
                <Package className="mr-2 h-4 w-4" />
                Создать посылку
              </>
            )}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
