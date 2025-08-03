import { LucideIcon } from 'lucide-react';

export interface NavigationItem {
  name: string;
  href: string;
  icon: LucideIcon;
  current?: boolean;
  badge?: string | number;
}

export interface UserMenuAction {
  name: string;
  href?: string;
  action?: () => void;
  icon: LucideIcon;
  divider?: boolean;
}