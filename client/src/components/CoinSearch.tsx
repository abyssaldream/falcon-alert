import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export interface Coin {
  id: string;
  name: string;
  symbol: string;
  current_price: number;
  price_change_percentage_24h: number;
}

interface CoinSearchProps {
  onSelect?: (coin: Coin) => void;
  selectedCoin?: Coin | null;
  placeholder?: string;
}

// Mock data for top cryptocurrencies - todo: remove mock functionality
const mockCoins: Coin[] = [
  { id: "bitcoin", name: "Bitcoin", symbol: "btc", current_price: 45230.50, price_change_percentage_24h: 2.3 },
  { id: "ethereum", name: "Ethereum", symbol: "eth", current_price: 2840.20, price_change_percentage_24h: -1.2 },
  { id: "binancecoin", name: "BNB", symbol: "bnb", current_price: 285.60, price_change_percentage_24h: 0.8 },
  { id: "solana", name: "Solana", symbol: "sol", current_price: 98.45, price_change_percentage_24h: 4.2 },
  { id: "cardano", name: "Cardano", symbol: "ada", current_price: 0.42, price_change_percentage_24h: -2.1 },
  { id: "avalanche-2", name: "Avalanche", symbol: "avax", current_price: 28.90, price_change_percentage_24h: 1.7 },
  { id: "chainlink", name: "Chainlink", symbol: "link", current_price: 14.80, price_change_percentage_24h: 3.4 },
  { id: "polygon", name: "Polygon", symbol: "matic", current_price: 0.85, price_change_percentage_24h: -0.9 },
];

export default function CoinSearch({ onSelect, selectedCoin, placeholder = "Search cryptocurrencies..." }: CoinSearchProps) {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [filteredCoins, setFilteredCoins] = useState<Coin[]>([]);

  useEffect(() => {
    if (query.length > 0) {
      // todo: remove mock functionality - replace with real API call
      const filtered = mockCoins.filter(coin =>
        coin.name.toLowerCase().includes(query.toLowerCase()) ||
        coin.symbol.toLowerCase().includes(query.toLowerCase())
      );
      setFilteredCoins(filtered);
      setIsOpen(true);
    } else {
      setFilteredCoins(mockCoins.slice(0, 6)); // Show top 6 by default
      setIsOpen(false);
    }
  }, [query]);

  const handleSelect = (coin: Coin) => {
    onSelect?.(coin);
    setQuery(coin.name);
    setIsOpen(false);
    console.log('Coin selected:', coin);
  };

  const handleClear = () => {
    setQuery("");
    onSelect?.(null as any);
    setIsOpen(false);
  };

  const handleInputFocus = () => {
    if (!selectedCoin) {
      setIsOpen(true);
    }
  };

  return (
    <div className="relative">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
        <Input
          type="text"
          placeholder={placeholder}
          value={selectedCoin ? selectedCoin.name : query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={handleInputFocus}
          className="pl-10 pr-10"
          data-testid="input-coin-search"
        />
        {(query || selectedCoin) && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-1 top-1/2 transform -translate-y-1/2 h-6 w-6"
            onClick={handleClear}
            data-testid="button-clear-search"
          >
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="absolute z-50 w-full mt-2 bg-popover border border-popover-border rounded-md shadow-lg max-h-80 overflow-y-auto"
          >
            <div className="p-2">
              {query.length === 0 && (
                <div className="px-3 py-2 text-xs text-muted-foreground border-b border-popover-border">
                  Popular Cryptocurrencies
                </div>
              )}
              
              {filteredCoins.length > 0 ? (
                <div className="space-y-1">
                  {filteredCoins.map((coin) => (
                    <motion.button
                      key={coin.id}
                      className="w-full text-left p-3 hover-elevate rounded-md transition-colors"
                      onClick={() => handleSelect(coin)}
                      data-testid={`button-select-${coin.id}`}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                            <span className="text-xs font-semibold text-primary uppercase">
                              {coin.symbol}
                            </span>
                          </div>
                          <div>
                            <p className="font-medium text-foreground">{coin.name}</p>
                            <p className="text-sm text-muted-foreground uppercase">
                              {coin.symbol}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-mono text-sm font-medium text-foreground">
                            ${coin.current_price.toLocaleString('en-US', { 
                              minimumFractionDigits: 2,
                              maximumFractionDigits: coin.current_price >= 1 ? 2 : 6
                            })}
                          </p>
                          <Badge 
                            variant={coin.price_change_percentage_24h >= 0 ? "default" : "destructive"}
                            className="text-xs"
                          >
                            {coin.price_change_percentage_24h >= 0 ? '+' : ''}
                            {coin.price_change_percentage_24h.toFixed(1)}%
                          </Badge>
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </div>
              ) : (
                <div className="p-4 text-center text-muted-foreground">
                  <p>No cryptocurrencies found</p>
                  <p className="text-xs mt-1">Try a different search term</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}