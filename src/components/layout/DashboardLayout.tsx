import { ReactNode } from 'react';
import { Header } from './Header';
import { cn } from '@/lib/utils';

interface DashboardLayoutProps {
  children: ReactNode;
  title?: string;
  className?: string;
}

export function DashboardLayout({ children, title, className }: DashboardLayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      <Header title={title} />
      <main className={cn('container-mobile py-4 md:py-6', className)}>
        {children}
      </main>
    </div>
  );
}
