export function formatCurrency(value: number): string {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  }
  
  export function formatPercent(value: number): string {
    return new Intl.NumberFormat('pt-BR', {
      style: 'percent',
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    }).format(value / 100);
  }
  
  export function formatNumber(value: number): string {
    return new Intl.NumberFormat('pt-BR').format(value);
  }
  
  export function getChangeColor(value: number): string {
    if (value > 0) return 'text-green-600 dark:text-green-400';
    if (value < 0) return 'text-red-600 dark:text-red-400';
    return 'text-gray-600 dark:text-gray-400';
  }
  
  export function getChangeIcon(value: number): string {
    if (value > 0) return '↗';
    if (value < 0) return '↘';
    return '→';
  }