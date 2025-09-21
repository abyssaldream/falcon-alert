import { createHash } from "node:crypto";

// Rate limiting store for CoinGecko API
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();
const cache = new Map<string, { data: any; expiry: number }>();

// Rate limiting configuration for CoinGecko
const COINGECKO_RATE_LIMIT = 30; // calls per minute
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes for price data
const SEARCH_CACHE_DURATION = 60 * 60 * 1000; // 1 hour for coin list

class CoinGeckoRateLimiter {
  private key = 'coingecko_api';

  isRateLimited(): boolean {
    const now = Date.now();
    const record = rateLimitStore.get(this.key);
    
    if (!record || now > record.resetTime) {
      rateLimitStore.set(this.key, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
      return false;
    }
    
    if (record.count >= COINGECKO_RATE_LIMIT) {
      return true;
    }
    
    record.count++;
    return false;
  }

  getResetTime(): number {
    const record = rateLimitStore.get(this.key);
    return record ? record.resetTime : Date.now();
  }
}

const rateLimiter = new CoinGeckoRateLimiter();

// Cache helpers
function getCacheKey(endpoint: string, params?: Record<string, any>): string {
  const paramString = params ? JSON.stringify(params) : '';
  return createHash('md5').update(`${endpoint}:${paramString}`).digest('hex');
}

function getFromCache(key: string): any | null {
  const cached = cache.get(key);
  if (cached && Date.now() < cached.expiry) {
    return cached.data;
  }
  cache.delete(key);
  return null;
}

function setCache(key: string, data: any, duration: number): void {
  cache.set(key, {
    data,
    expiry: Date.now() + duration
  });
}

// CoinGecko API client
class CoinGeckoApi {
  private baseUrl = 'https://api.coingecko.com/api/v3';
  private apiKey?: string;

  constructor() {
    this.apiKey = process.env.COINGECKO_API_KEY;
  }

  private async makeRequest(endpoint: string, params?: Record<string, any>): Promise<any> {
    // Check rate limit
    if (rateLimiter.isRateLimited()) {
      const resetTime = rateLimiter.getResetTime();
      const waitTime = Math.ceil((resetTime - Date.now()) / 1000);
      throw new Error(`Rate limit exceeded. Try again in ${waitTime} seconds.`);
    }

    // Check cache
    const cacheKey = getCacheKey(endpoint, params);
    const cached = getFromCache(cacheKey);
    if (cached) {
      return cached;
    }

    // Build URL
    const url = new URL(`${this.baseUrl}${endpoint}`);
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          url.searchParams.append(key, String(value));
        }
      });
    }

    // Prepare headers
    const headers: Record<string, string> = {
      'Accept': 'application/json',
      'User-Agent': 'Falcon-Alert/1.0'
    };

    // Add API key as header if available
    if (this.apiKey) {
      headers['x_cg_demo_api_key'] = this.apiKey;
    }

    try {
      const response = await fetch(url.toString(), {
        headers
      });

      if (!response.ok) {
        if (response.status === 429) {
          throw new Error(`Rate limit exceeded. Status: ${response.status}`);
        }
        throw new Error(`CoinGecko API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      
      // Cache the response
      const cacheDuration = endpoint.includes('search') ? SEARCH_CACHE_DURATION : CACHE_DURATION;
      setCache(cacheKey, data, cacheDuration);
      
      return data;
    } catch (error) {
      console.error('CoinGecko API request failed:', error);
      throw error;
    }
  }

  // Search for coins by name or symbol
  async searchCoins(query: string): Promise<CoinSearchResult[]> {
    const data = await this.makeRequest('/search', { query: query.trim() });
    return data.coins?.slice(0, 10) || []; // Limit to 10 results
  }

  // Get coin list (for validation)
  async getCoinsList(): Promise<CoinListItem[]> {
    const data = await this.makeRequest('/coins/list');
    return data || [];
  }

  // Get current price for specific coins
  async getPrice(coinIds: string[], vsCurrency = 'usd'): Promise<Record<string, { usd: number; usd_24h_change?: number }>> {
    const ids = Array.isArray(coinIds) ? coinIds.join(',') : coinIds;
    const data = await this.makeRequest('/simple/price', {
      ids,
      vs_currencies: vsCurrency,
      include_24hr_change: 'true'
    });
    return data || {};
  }

  // Get coin details including market data
  async getCoinDetails(coinId: string): Promise<CoinDetails | null> {
    const data = await this.makeRequest(`/coins/${coinId}`, {
      localization: 'false',
      tickers: 'false',
      market_data: 'true',
      community_data: 'false',
      developer_data: 'false'
    });
    return data;
  }

  // Get multiple coins with market data (efficient for dashboard)
  async getCoinsMarketData(coinIds: string[], vsCurrency = 'usd', perPage = 10): Promise<CoinMarketData[]> {
    const ids = Array.isArray(coinIds) ? coinIds.join(',') : coinIds;
    const data = await this.makeRequest('/coins/markets', {
      vs_currency: vsCurrency,
      ids,
      order: 'market_cap_desc',
      per_page: perPage,
      page: 1,
      sparkline: 'false',
      price_change_percentage: '24h'
    });
    return data || [];
  }

  // Clear cache (useful for testing or manual refresh)
  clearCache(): void {
    cache.clear();
  }

  // Get cache and rate limit status (for debugging)
  getStatus(): { cacheSize: number; rateLimit: any } {
    const record = rateLimitStore.get('coingecko_api');
    return {
      cacheSize: cache.size,
      rateLimit: record ? {
        count: record.count,
        resetTime: new Date(record.resetTime).toISOString(),
        remainingTime: Math.max(0, Math.ceil((record.resetTime - Date.now()) / 1000))
      } : null
    };
  }
}

// Type definitions for CoinGecko API responses
export interface CoinSearchResult {
  id: string;
  name: string;
  symbol: string;
  market_cap_rank: number | null;
  thumb: string;
  large: string;
}

export interface CoinListItem {
  id: string;
  symbol: string;
  name: string;
}

export interface CoinDetails {
  id: string;
  symbol: string;
  name: string;
  description: { en: string };
  image: { thumb: string; small: string; large: string };
  market_cap_rank: number | null;
  market_data: {
    current_price: { usd: number };
    market_cap: { usd: number };
    price_change_percentage_24h: number;
    total_volume: { usd: number };
  };
}

export interface CoinMarketData {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number | null;
  price_change_percentage_24h: number;
  total_volume: number;
}

// Export singleton instance
export const coinGeckoApi = new CoinGeckoApi();