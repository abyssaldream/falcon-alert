import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import CryptoSearch from "@/components/CryptoSearch";
import { useAuth } from "@/contexts/AuthContext";

interface SelectedCoin {
  id: string;
  name: string;
  symbol: string;
  current_price?: number;
  price_change_percentage_24h?: number;
}

export default function CryptoTestPage() {
  const { user } = useAuth();
  const [selectedCoin, setSelectedCoin] = useState<SelectedCoin | null>(null);

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">CoinGecko API Test</h1>
          <p className="text-muted-foreground">Test the cryptocurrency search and price data integration</p>
        </div>

        {user && (
          <div className="text-sm text-muted-foreground">
            Logged in as: {user.email} {user.isSubscribed ? "(Pro)" : "(Free)"}
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Cryptocurrency Search</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">
                Search with prices:
              </label>
              <CryptoSearch 
                onCoinSelect={setSelectedCoin}
                selectedCoinId={selectedCoin?.id}
                showPrices={true}
                placeholder="Try searching: Bitcoin, Ethereum, BTC, ETH..."
              />
            </div>

            {selectedCoin && (
              <div className="mt-6 p-4 bg-muted rounded-lg">
                <h3 className="font-semibold text-foreground mb-3">Selected Cryptocurrency:</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p><strong>Name:</strong> {selectedCoin.name}</p>
                    <p><strong>Symbol:</strong> {selectedCoin.symbol}</p>
                    <p><strong>ID:</strong> <Badge variant="outline">{selectedCoin.id}</Badge></p>
                  </div>
                  <div>
                    {selectedCoin.current_price && (
                      <p><strong>Current Price:</strong> ${selectedCoin.current_price.toLocaleString()}</p>
                    )}
                    {selectedCoin.price_change_percentage_24h !== undefined && (
                      <p>
                        <strong>24h Change:</strong> 
                        <span className={selectedCoin.price_change_percentage_24h >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}>
                          {selectedCoin.price_change_percentage_24h >= 0 ? '+' : ''}
                          {selectedCoin.price_change_percentage_24h.toFixed(2)}%
                        </span>
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Basic Search (No Prices)</CardTitle>
          </CardHeader>
          <CardContent>
            <CryptoSearch 
              placeholder="Basic search without price data..."
              showPrices={false}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>API Integration Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="text-sm">
              <p>✅ <strong>CoinGecko API:</strong> Integrated with rate limiting (30 calls/min)</p>
              <p>✅ <strong>Caching:</strong> 5-minute cache for prices, 1-hour for search</p>
              <p>✅ <strong>Search:</strong> Real-time cryptocurrency search</p>
              <p>✅ <strong>Price Data:</strong> Current prices and 24h changes</p>
              <p>✅ <strong>Error Handling:</strong> Rate limit and network error handling</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}