'use client';

import { useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { BRAZILIAN_BANKS, getPopularBanks, getBankByName } from '@/lib/utils/banks';
import type { BankSelectorProps } from '@/lib/types/accounts';

export function BankSelector({ 
  value, 
  onChange, 
  error, 
  placeholder = "Selecione um banco" 
}: BankSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');

  const popularBanks = getPopularBanks();
  const selectedBank = value ? getBankByName(value) : null;

  // Filtrar bancos com base na busca
  const filteredBanks = BRAZILIAN_BANKS.filter(bank =>
    bank.name.toLowerCase().includes(search.toLowerCase()) ||
    bank.shortName.toLowerCase().includes(search.toLowerCase())
  );

  const handleSelect = (bankName: string) => {
    onChange(bankName);
    setIsOpen(false);
    setSearch('');
  };

  return (
    <div className="space-y-2">
      <Label htmlFor="bank-selector">Banco</Label>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            id="bank-selector"
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={isOpen}
            className={cn(
              "w-full justify-between h-10",
              error && "border-red-500"
            )}
          >
            {selectedBank ? (
              <div className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: selectedBank.color }}
                />
                <span>{selectedBank.name}</span>
              </div>
            ) : (
              <span className="text-muted-foreground">{placeholder}</span>
            )}
            <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80 p-0" align="start">
          <div className="p-3 border-b">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar banco..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
          
          <div className="max-h-80 overflow-y-auto">
            {/* Bancos populares */}
            {!search && (
              <div className="p-2">
                <h4 className="text-xs font-medium text-muted-foreground mb-2 px-2">
                  Populares
                </h4>
                {popularBanks.map((bank) => (
                  <button
                    key={bank.id}
                    type="button"
                    className={cn(
                      "w-full flex items-center gap-2 px-2 py-2 text-sm rounded hover:bg-accent",
                      value === bank.name && "bg-accent"
                    )}
                    onClick={() => handleSelect(bank.name)}
                  >
                    <div
                      className="w-3 h-3 rounded-full flex-shrink-0"
                      style={{ backgroundColor: bank.color }}
                    />
                    <span className="flex-1 text-left">{bank.name}</span>
                    {value === bank.name && (
                      <Check className="h-4 w-4 text-primary" />
                    )}
                  </button>
                ))}
              </div>
            )}
            
            {/* Divisor */}
            {!search && <div className="border-t mx-2" />}
            
            {/* Todos os bancos ou resultados da busca */}
            <div className="p-2">
              {search && (
                <h4 className="text-xs font-medium text-muted-foreground mb-2 px-2">
                  Resultados ({filteredBanks.length})
                </h4>
              )}
              {!search && (
                <h4 className="text-xs font-medium text-muted-foreground mb-2 px-2">
                  Todos os bancos
                </h4>
              )}
              
              {filteredBanks.length > 0 ? (
                <>
                  {/* Agrupar por categoria */}
                  {['digital', 'tradicional', 'fintech'].map(category => {
                    const banksInCategory = filteredBanks.filter(bank => bank.category === category);
                    if (banksInCategory.length === 0) return null;
                    
                    return (
                      <div key={category} className="mb-2">
                        {search && (
                          <h5 className="text-xs text-muted-foreground mb-1 px-2 capitalize">
                            {category === 'digital' ? 'Digitais' : 
                             category === 'tradicional' ? 'Tradicionais' : 'Fintechs'}
                          </h5>
                        )}
                        {banksInCategory.map((bank) => (
                          <button
                            key={bank.id}
                            type="button"
                            className={cn(
                              "w-full flex items-center gap-2 px-2 py-2 text-sm rounded hover:bg-accent",
                              value === bank.name && "bg-accent"
                            )}
                            onClick={() => handleSelect(bank.name)}
                          >
                            <div
                              className="w-3 h-3 rounded-full flex-shrink-0"
                              style={{ backgroundColor: bank.color }}
                            />
                            <span className="flex-1 text-left">{bank.name}</span>
                            {bank.shortName !== bank.name && (
                              <span className="text-xs text-muted-foreground">
                                {bank.shortName}
                              </span>
                            )}
                            {value === bank.name && (
                              <Check className="h-4 w-4 text-primary" />
                            )}
                          </button>
                        ))}
                      </div>
                    );
                  })}
                </>
              ) : (
                <p className="text-sm text-muted-foreground px-2 py-4 text-center">
                  Nenhum banco encontrado
                </p>
              )}
            </div>
          </div>
        </PopoverContent>
      </Popover>
      {error && (
        <p className="text-sm text-red-500">{error}</p>
      )}
    </div>
  );
}