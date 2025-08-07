import {
    Home,
    CreditCard,
    Banknote,
    Target,
    BarChart3,
    Settings,
  } from 'lucide-react';
  import type { NavigationItem } from '@/lib/types/navigation';
  
  export const navigation: NavigationItem[] = [
    { name: 'Dashboard', href: '/painel', icon: Home },
    { name: 'Transações', href: '/painel/transactions', icon: CreditCard },
    { name: 'Contas', href: '/painel/accounts', icon: Banknote },
    { name: 'Metas', href: '/painel/metas', icon: Target },
    { name: 'Relatórios', href: '/painel/relatorios', icon: BarChart3 },
    { name: 'Configurações', href: '/painel/configuracoes', icon: Settings },
  ];