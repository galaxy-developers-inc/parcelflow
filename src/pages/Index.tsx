import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Package, ArrowRight, Shield, Truck, Users, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Index() {
  const { user, profile, isLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user && profile) {
      const routes = { admin: '/admin', client: '/client', logist: '/logist' };
      navigate(routes[profile.role] || '/client');
    }
  }, [user, profile, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/80 backdrop-blur sticky top-0 z-50">
        <div className="container-mobile flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
              <Package className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-xl">ParcelFlow</span>
          </div>
          <Button asChild>
            <Link to="/auth">
              Войти <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </header>

      {/* Hero */}
      <section className="py-20 md:py-32">
        <div className="container-mobile text-center">
          <h1 className="text-display-lg mb-6 animate-fade-in">
            Управление посылками
            <span className="block gradient-text">просто и эффективно</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8 animate-fade-in animation-delay-100">
            Полный контроль над логистикой: от создания посылки до доставки. 
            Для клиентов, логистов и администраторов.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in animation-delay-200">
            <Button size="lg" asChild>
              <Link to="/auth">Начать работу <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-muted/50">
        <div className="container-mobile">
          <h2 className="text-h1 text-center mb-12">Три роли — одна система</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-card border animate-fade-in">
              <Users className="h-10 w-10 text-primary mb-4" />
              <h3 className="text-h3 mb-2">Клиент</h3>
              <p className="text-muted-foreground">Создавайте посылки, загружайте документы, отслеживайте статус в реальном времени</p>
            </div>
            <div className="p-6 rounded-2xl bg-card border animate-fade-in animation-delay-100">
              <Truck className="h-10 w-10 text-primary mb-4" />
              <h3 className="text-h3 mb-2">Логист</h3>
              <p className="text-muted-foreground">Получайте назначения, подтверждайте получение, загружайте фото доставки</p>
            </div>
            <div className="p-6 rounded-2xl bg-card border animate-fade-in animation-delay-200">
              <Shield className="h-10 w-10 text-primary mb-4" />
              <h3 className="text-h3 mb-2">Админ</h3>
              <p className="text-muted-foreground">Управляйте пользователями, назначайте логистов, контролируйте весь процесс</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t">
        <div className="container-mobile text-center text-sm text-muted-foreground">
          © 2024 ParcelFlow. Создано с Lovable.
        </div>
      </footer>
    </div>
  );
}
