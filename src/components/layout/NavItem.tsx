'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import type { NavigationItem } from '@/lib/types/navigation';

interface NavItemProps {
  item: NavigationItem;
  collapsed?: boolean;
}

export function NavItem({ item, collapsed = false }: NavItemProps) {
  const pathname = usePathname();
  const isActive = pathname === item.href || pathname.startsWith(item.href + '/');

  return (
    <Link
      href={item.href}
      className={cn(
        'group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors',
        isActive
          ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200'
          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-gray-100',
        collapsed && 'justify-center px-3'
      )}
    >
      <item.icon
        className={cn(
          'flex-shrink-0 h-5 w-5',
          isActive 
            ? 'text-blue-500 dark:text-blue-300' 
            : 'text-gray-400 group-hover:text-gray-500 dark:text-gray-400 dark:group-hover:text-gray-300',
          !collapsed && 'mr-3'
        )}
        aria-hidden="true"
      />
      {!collapsed && (
        <>
          {item.name}
          {item.badge && (
            <span className="ml-auto inline-block py-0.5 px-2 text-xs font-medium rounded-full bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300">
              {item.badge}
            </span>
          )}
        </>
      )}
    </Link>
  );
}