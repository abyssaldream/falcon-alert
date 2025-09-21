import { useState, useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Search, TrendingUp, TrendingDown, DollarSign, AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";
import { useDebounce } from "@/hooks/useDebounce";

interface CoinSearchResult {
  id: string;
  name: string;
  symbol: string;
  market_cap_rank: number | null;
  thumb: string;
  large: string;
}

interface SelectedCoin {
  id: string;
  name: string;
  symbol: string;
  current_price?: number;
  price_change_percentage_24h?: number;
}

interface CryptoSearchProps {
  onCoinSelect?: (coin: SelectedCoin) => void;
  selectedCoinId?: string;
  placeholder?: string;
  showPrices?: boolean;
}

async function searchCryptocurrencies(query: string): Promise<CoinSearchResult[]> {
  if (!query || query.length < 2) return [];
  
  const response = await fetch(`/api/crypto/search?q=${encodeURIComponent(query)}`);
  if (!response.ok) {
    throw new Error(`Search failed: ${response.statusText}`);
  }
  
  const data = await response.json();
  return data.coins || [];
}

async function getCoinPrices(coinIds: string[]): Promise<Record<string, { usd: number; usd_24h_change?: number }>> {
  if (coinIds.length === 0) return {};
  
  const response = await fetch('/api/crypto/prices', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ coinIds }),
  });
  
  if (!response.ok) {
    throw new Error(`Price fetch failed: ${response.statusText}`);
  }
  
  const data = await response.json();
  return data.prices || {};
}

export default function CryptoSearch({ 
  onCoinSelect, 
  selectedCoinId, 
  placeholder = "Search cryptocurrencies (e.g., Bitcoin, ETH, BTC)...",
  showPrices = false 
}: CryptoSearchProps) {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const debouncedQuery = useDebounce(query, 300);

  // Search cryptocurrencies
  const { data: searchResults = [], isLoading: isSearching, error: searchError } = useQuery({
    queryKey: ['/api/crypto/search', debouncedQuery],
    queryFn: () => searchCryptocurrencies(debouncedQuery),
    enabled: debouncedQuery.length >= 2,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });

  // Get prices for search results
  const coinIds = useMemo(() => searchResults.map(coin => coin.id), [searchResults]);
  
  const { data: pricesData = {}, isLoading: isLoadingPrices } = useQuery({
    queryKey: ['/api/crypto/prices', coinIds],
    queryFn: () => getCoinPrices(coinIds),
    enabled: showPrices && coinIds.length > 0,
    staleTime: 30 * 1000, // 30 seconds for prices
  });

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('[data-testid="crypto-search-container"]')) {
        setIsOpen(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const handleCoinSelect = (coin: CoinSearchResult) => {
    const selectedCoin: SelectedCoin = {
      id: coin.id,
      name: coin.name,
      symbol: coin.symbol.toUpperCase(),
      current_price: pricesData[coin.id]?.usd,
      price_change_percentage_24h: pricesData[coin.id]?.usd_24h_change,
    };
    
    onCoinSelect?.(selectedCoin);
    setQuery(`${coin.name} (${coin.symbol.toUpperCase()})`);
    setIsOpen(false);
  };

  const formatPrice = (price: number) => {
    if (price >= 1) {
      return `$${price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    } else {
      return `$${price.toFixed(6)}`;
    }
  };

  const formatPercentage = (percentage: number) => {
    const isPositive = percentage >= 0;
    return (
      <span className={`flex items-center gap-1 text-sm font-medium ${
        isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
      }`}>
        {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
        {Math.abs(percentage).toFixed(2)}%
      </span>
    );
  };

  return (
    <div className="relative w-full" data-testid="crypto-search-container">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
        <Input
          type="text"
          placeholder={placeholder}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          className="pl-10 pr-4"
          data-testid="input-crypto-search"
        />
        {isSearching && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <div className="w-4 h-4 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
          </div>
        )}
      </div>

      {/* Search Results Dropdown */}
      {isOpen && (query.length >= 2 || searchResults.length > 0) && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute z-50 w-full mt-1 bg-background border border-border rounded-lg shadow-lg max-h-80 overflow-y-auto"
          data-testid="crypto-search-results"
        >
          {searchError && (
            <Alert className="m-2">
              <AlertTriangle className="w-4 h-4" />
              <AlertDescription>
                {searchError.message.includes('Rate limit') 
                  ? 'Search temporarily unavailable. Please try again in a moment.'
                  : 'Failed to search cryptocurrencies. Please try again.'
                }
              </AlertDescription>
            </Alert>
          )}

          {isSearching && debouncedQuery.length >= 2 && (
            <div className="p-2 space-y-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 p-2">
                  <Skeleton className="w-8 h-8 rounded-full" />
                  <div className="flex-1 space-y-1">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-3 w-16" />
                  </div>
                  {showPrices && (
                    <div className="space-y-1">
                      <Skeleton className="h-4 w-16" />
                      <Skeleton className="h-3 w-12" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {!isSearching && searchResults.length === 0 && debouncedQuery.length >= 2 && (
            <div className="p-4 text-center text-muted-foreground">
              <Search className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>No cryptocurrencies found for "{debouncedQuery}"</p>
              <p className="text-sm mt-1">Try searching for Bitcoin, Ethereum, or coin symbols like BTC, ETH</p>
            </div>
          )}

          {searchResults.map((coin) => {
            const price = pricesData[coin.id];
            const isSelected = coin.id === selectedCoinId;
            
            return (
              <motion.div
                key={coin.id}
                whileHover={{ backgroundColor: 'var(--muted)' }}
                className={`flex items-center gap-3 p-3 cursor-pointer border-b border-border last:border-b-0 hover-elevate ${
                  isSelected ? 'bg-muted' : ''
                }`}
                onClick={() => handleCoinSelect(coin)}
                data-testid={`crypto-option-${coin.id}`}
              >
                <img 
                  src={coin.thumb} 
                  alt={coin.name}
                  className="w-8 h-8 rounded-full"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMTYiIGN5PSIxNiIgcj0iMTYiIGZpbGw9IiNGM0Y0RjYiLz4KPHN2ZyB4PSI4IiB5PSI4IiB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTEyIDJMMTMuMDkgOC4yNkwyMSA5TDEzLjA5IDE1Ljc0TDEyIDIyTDEwLjkxIDE1Ljc0TDMgOUwxMC45MSA4LjI2TDEyIDJaIiBmaWxsPSIjOUNBM0FGIi8+Cjwvc3ZnPgo8L3N2Zz4K';
                  }}
                />
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-foreground truncate">
                      {coin.name}
                    </span>
                    <Badge variant="secondary" className="text-xs">
                      {coin.symbol.toUpperCase()}
                    </Badge>
                    {coin.market_cap_rank && (
                      <Badge variant="outline" className="text-xs">
                        #{coin.market_cap_rank}
                      </Badge>
                    )}
                  </div>
                </div>

                {showPrices && (
                  <div className="text-right min-w-0">
                    {isLoadingPrices ? (
                      <div className="space-y-1">
                        <Skeleton className="h-4 w-16 ml-auto" />
                        <Skeleton className="h-3 w-12 ml-auto" />
                      </div>
                    ) : price ? (
                      <div className="space-y-1">
                        <div className="flex items-center gap-1 text-sm font-medium">
                          <DollarSign className="w-3 h-3" />
                          {formatPrice(price.usd)}
                        </div>
                        {price.usd_24h_change !== undefined && (
                          formatPercentage(price.usd_24h_change)
                        )}
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground">Price unavailable</span>
                    )}
                  </div>
                )}
              </motion.div>
            );
          })}

          {debouncedQuery.length < 2 && (
            <div className="p-4 text-center text-muted-foreground">
              <Search className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>Type at least 2 characters to search</p>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}