export interface Bank {
    id: string;
    name: string;
    shortName: string;
    color: string;
    logo?: string;
    category: 'digital' | 'tradicional' | 'fintech';
  }
  
  export const BRAZILIAN_BANKS: Bank[] = [
    // Bancos Digitais
    {
      id: 'nubank',
      name: 'Nubank',
      shortName: 'Nu',
      color: '#8A05BE',
      category: 'digital',
    },
    {
      id: 'inter',
      name: 'Banco Inter',
      shortName: 'Inter',
      color: '#FF7A00',
      category: 'digital',
    },
    {
      id: 'c6',
      name: 'C6 Bank',
      shortName: 'C6',
      color: '#FFD700',
      category: 'digital',
    },
    {
      id: 'btg',
      name: 'BTG Pactual',
      shortName: 'BTG',
      color: '#1E3A8A',
      category: 'digital',
    },
    
    // Bancos Tradicionais
    {
      id: 'itau',
      name: 'Itaú Unibanco',
      shortName: 'Itaú',
      color: '#EC7000',
      category: 'tradicional',
    },
    {
      id: 'bradesco',
      name: 'Bradesco',
      shortName: 'Bradesco',
      color: '#CC092F',
      category: 'tradicional',
    },
    {
      id: 'santander',
      name: 'Santander',
      shortName: 'Santander',
      color: '#EC0000',
      category: 'tradicional',
    },
    {
      id: 'bb',
      name: 'Banco do Brasil',
      shortName: 'BB',
      color: '#FFF100',
      category: 'tradicional',
    },
    {
      id: 'caixa',
      name: 'Caixa Econômica Federal',
      shortName: 'Caixa',
      color: '#0066CC',
      category: 'tradicional',
    },
    
    // Cooperativas
    {
      id: 'sicoob',
      name: 'Sicoob',
      shortName: 'Sicoob',
      color: '#00A859',
      category: 'tradicional',
    },
    {
      id: 'sicredi',
      name: 'Sicredi',
      shortName: 'Sicredi',
      color: '#64BE1E',
      category: 'tradicional',
    },
    
    // Outros
    {
      id: 'original',
      name: 'Banco Original',
      shortName: 'Original',
      color: '#00D4AA',
      category: 'digital',
    },
    
    // Fintechs/Carteiras Digitais
    {
      id: 'mercadopago',
      name: 'Mercado Pago',
      shortName: 'MP',
      color: '#009EE3',
      category: 'fintech',
    },
    {
      id: 'pagseguro',
      name: 'PagSeguro',
      shortName: 'PagBank',
      color: '#00AA55',
      category: 'fintech',
    },
    {
      id: 'stone',
      name: 'Stone',
      shortName: 'Stone',
      color: '#00DA3C',
      category: 'fintech',
    },
    
    // Opção para outros
    {
      id: 'outro',
      name: 'Outro',
      shortName: 'Outro',
      color: '#6B7280',
      category: 'digital',
    },
  ];
  
  export const getBankByName = (bankName: string): Bank | undefined => {
    return BRAZILIAN_BANKS.find(
      bank => bank.name.toLowerCase() === bankName.toLowerCase() ||
             bank.shortName.toLowerCase() === bankName.toLowerCase() ||
             bank.id === bankName.toLowerCase()
    );
  };
  
  export const getBanksByCategory = (category: Bank['category']): Bank[] => {
    return BRAZILIAN_BANKS.filter(bank => bank.category === category);
  };
  
  export const getBankOptions = () => {
    return BRAZILIAN_BANKS.map(bank => ({
      value: bank.name,
      label: bank.name,
      shortName: bank.shortName,
      color: bank.color,
      category: bank.category,
    }));
  };
  
  export const getPopularBanks = (): Bank[] => {
    // Retorna os bancos mais populares primeiro
    const popularIds = ['nubank', 'inter', 'itau', 'bradesco', 'c6', 'santander', 'bb', 'caixa'];
    return popularIds.map(id => BRAZILIAN_BANKS.find(bank => bank.id === id)!).filter(Boolean);
  };
  
  // Cores padrão para contas por tipo
  export const ACCOUNT_TYPE_COLORS = {
    corrente: '#3B82F6', // Blue
    poupanca: '#10B981', // Green  
    caixinha: '#F59E0B', // Amber
  } as const;
  
  // Ícones por tipo de conta (para usar com lucide-react)
  export const ACCOUNT_TYPE_ICONS = {
    corrente: 'CreditCard',
    poupanca: 'PiggyBank',
    caixinha: 'Coins',
  } as const;
  
  // Labels em português
  export const ACCOUNT_TYPE_LABELS = {
    corrente: 'Conta Corrente',
    poupanca: 'Poupança',
    caixinha: 'Caixinha',
  } as const;