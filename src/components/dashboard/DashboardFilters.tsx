'use client';

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Badge } from '@/components/ui/badge';
import { CalendarIcon, Filter, X, RotateCcw } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface DashboardFiltersProps {
  onFiltersChange?: (filters: FilterState) => void;
  initialFilters?: Partial<FilterState>;
}

interface FilterState {
  dateRange: {
    from: Date | undefined;
    to: Date | undefined;
  };
  categories: string[];
  cards: string[];
  status: string[];
  people: string[];
}

const MOCK_OPTIONS = {
  categories: [
    'Alimentação', 'Moradia', 'Transporte', 'Saúde', 'Educação', 
    'Lazer', 'Financiamento', 'Empréstimo', 'Pessoais', 'Comunicação'
  ],
  cards: [
    'C6 Black', 'Nubank', 'Visa', 'Mastercard', 'Inter', 'Bradesco'
  ],
  status: [
    'Realizado', 'Previsto'
  ],
  people: [
    'Você', 'Cônjuge', 'Filhos', 'Família'
  ]
};

export function DashboardFilters({ onFiltersChange, initialFilters }: DashboardFiltersProps) {
  const [filters, setFilters] = useState<FilterState>({
    dateRange: { from: undefined, to: undefined },
    categories: [],
    cards: [],
    status: ['Realizado'], // Default to "Realizado"
    people: [],
    ...initialFilters
  });

  const [showFilters, setShowFilters] = useState(false);

  const updateFilters = (newFilters: Partial<FilterState>) => {
    const updatedFilters = { ...filters, ...newFilters };
    setFilters(updatedFilters);
    onFiltersChange?.(updatedFilters);
  };

  const handleMultiSelectChange = (field: keyof FilterState, value: string) => {
    if (field === 'dateRange') return;
    
    const currentValues = filters[field] as string[];
    const newValues = currentValues.includes(value)
      ? currentValues.filter(v => v !== value)
      : [...currentValues, value];
    
    updateFilters({ [field]: newValues });
  };

  const clearFilters = () => {
    const clearedFilters: FilterState = {
      dateRange: { from: undefined, to: undefined },
      categories: [],
      cards: [],
      status: ['Realizado'],
      people: [],
    };
    setFilters(clearedFilters);
    onFiltersChange?.(clearedFilters);
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (filters.dateRange.from || filters.dateRange.to) count++;
    if (filters.categories.length > 0) count++;
    if (filters.cards.length > 0) count++;
    if (filters.status.length > 1 || (filters.status.length === 1 && !filters.status.includes('Realizado'))) count++;
    if (filters.people.length > 0) count++;
    return count;
  };

  const activeFiltersCount = getActiveFiltersCount();

  return (
    <Card className="mb-6">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4" />
            <span className="font-medium">Filtros</span>
            {activeFiltersCount > 0 && (
              <Badge variant="secondary" className="text-xs">
                {activeFiltersCount}
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              disabled={activeFiltersCount === 0}
            >
              <RotateCcw className="h-4 w-4 mr-1" />
              Limpar
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
            >
              {showFilters ? 'Ocultar' : 'Mostrar'} Filtros
            </Button>
          </div>
        </div>

        {showFilters && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Date Range Filter */}
            <div className="space-y-2">
              <Label>Período</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {filters.dateRange?.from ? (
                      filters.dateRange.to ? (
                        <>
                          {format(filters.dateRange.from, "dd/MM/yyyy", { locale: ptBR })} -{" "}
                          {format(filters.dateRange.to, "dd/MM/yyyy", { locale: ptBR })}
                        </>
                      ) : (
                        format(filters.dateRange.from, "dd/MM/yyyy", { locale: ptBR })
                      )
                    ) : (
                      <span>Selecione o período</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    initialFocus
                    mode="range"
                    defaultMonth={filters.dateRange?.from}
                    selected={filters.dateRange}
                    onSelect={(range) => updateFilters({ dateRange: range || { from: undefined, to: undefined } })}
                    numberOfMonths={2}
                    locale={ptBR}
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Categories Filter */}
            <div className="space-y-2">
              <Label>Categorias</Label>
              <Select onValueChange={(value) => handleMultiSelectChange('categories', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione categorias" />
                </SelectTrigger>
                <SelectContent>
                  {MOCK_OPTIONS.categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={filters.categories.includes(category)}
                          onChange={() => {}}
                          className="rounded"
                        />
                        {category}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {filters.categories.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {filters.categories.map((category) => (
                    <Badge key={category} variant="secondary" className="text-xs">
                      {category}
                      <X
                        className="h-3 w-3 ml-1 cursor-pointer"
                        onClick={() => handleMultiSelectChange('categories', category)}
                      />
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            {/* Cards Filter */}
            <div className="space-y-2">
              <Label>Cartões</Label>
              <Select onValueChange={(value) => handleMultiSelectChange('cards', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione cartões" />
                </SelectTrigger>
                <SelectContent>
                  {MOCK_OPTIONS.cards.map((card) => (
                    <SelectItem key={card} value={card}>
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={filters.cards.includes(card)}
                          onChange={() => {}}
                          className="rounded"
                        />
                        {card}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {filters.cards.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {filters.cards.map((card) => (
                    <Badge key={card} variant="secondary" className="text-xs">
                      {card}
                      <X
                        className="h-3 w-3 ml-1 cursor-pointer"
                        onClick={() => handleMultiSelectChange('cards', card)}
                      />
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            {/* Status Filter */}
            <div className="space-y-2">
              <Label>Status</Label>
              <Select onValueChange={(value) => handleMultiSelectChange('status', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione status" />
                </SelectTrigger>
                <SelectContent>
                  {MOCK_OPTIONS.status.map((status) => (
                    <SelectItem key={status} value={status}>
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={filters.status.includes(status)}
                          onChange={() => {}}
                          className="rounded"
                        />
                        {status}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {filters.status.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {filters.status.map((status) => (
                    <Badge key={status} variant="secondary" className="text-xs">
                      {status}
                      <X
                        className="h-3 w-3 ml-1 cursor-pointer"
                        onClick={() => handleMultiSelectChange('status', status)}
                      />
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            {/* People Filter */}
            <div className="space-y-2">
              <Label>Pessoas</Label>
              <Select onValueChange={(value) => handleMultiSelectChange('people', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione pessoas" />
                </SelectTrigger>
                <SelectContent>
                  {MOCK_OPTIONS.people.map((person) => (
                    <SelectItem key={person} value={person}>
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={filters.people.includes(person)}
                          onChange={() => {}}
                          className="rounded"
                        />
                        {person}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {filters.people.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {filters.people.map((person) => (
                    <Badge key={person} variant="secondary" className="text-xs">
                      {person}
                      <X
                        className="h-3 w-3 ml-1 cursor-pointer"
                        onClick={() => handleMultiSelectChange('people', person)}
                      />
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}