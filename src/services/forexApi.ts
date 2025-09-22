interface ForexPair {
  id: string;
  symbol: string;
  name: string;
  base: string;
  quote: string;
  current_price: number;
  price_change_24h: number;
  price_change_percentage_24h: number;
  high_24h: number;
  low_24h: number;
  volume_24h: number;
  spread: number;
  pip_value: number;
  market_status: 'open' | 'closed' | 'pre_market';
  last_updated: string;
}

interface ForexRates {
  [key: string]: number;
}

interface ForexHistoricalData {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

class ForexAPI {
  private baseURL = 'https://api.exchangerate-api.com/v4';
  private backupURL = 'https://api.fixer.io/latest';
  private updateInterval: NodeJS.Timeout | null = null;
  private subscribers: Array<(data: ForexPair[]) => void> = [];
  private currentRates: ForexRates = {};
  private previousRates: ForexRates = {};

  // Major forex pairs configuration
  private forexPairs = [
    {
      id: 'eurusd',
      symbol: 'EUR/USD',
      name: 'Euro vs US Dollar',
      base: 'EUR',
      quote: 'USD',
      pip_value: 10,
    },
    {
      id: 'gbpusd',
      symbol: 'GBP/USD',
      name: 'British Pound vs US Dollar',
      base: 'GBP',
      quote: 'USD',
      pip_value: 10,
    },
    {
      id: 'usdjpy',
      symbol: 'USD/JPY',
      name: 'US Dollar vs Japanese Yen',
      base: 'USD',
      quote: 'JPY',
      pip_value: 6.67,
    },
    {
      id: 'audusd',
      symbol: 'AUD/USD',
      name: 'Australian Dollar vs US Dollar',
      base: 'AUD',
      quote: 'USD',
      pip_value: 10,
    },
    {
      id: 'usdcad',
      symbol: 'USD/CAD',
      name: 'US Dollar vs Canadian Dollar',
      base: 'USD',
      quote: 'CAD',
      pip_value: 7.35,
    },
    {
      id: 'usdchf',
      symbol: 'USD/CHF',
      name: 'US Dollar vs Swiss Franc',
      base: 'USD',
      quote: 'CHF',
      pip_value: 11.19,
    },
    {
      id: 'nzdusd',
      symbol: 'NZD/USD',
      name: 'New Zealand Dollar vs US Dollar',
      base: 'NZD',
      quote: 'USD',
      pip_value: 10,
    },
    {
      id: 'eurjpy',
      symbol: 'EUR/JPY',
      name: 'Euro vs Japanese Yen',
      base: 'EUR',
      quote: 'JPY',
      pip_value: 6.15,
    },
    {
      id: 'gbpjpy',
      symbol: 'GBP/JPY',
      name: 'British Pound vs Japanese Yen',
      base: 'GBP',
      quote: 'JPY',
      pip_value: 5.28,
    }
  ];

  async fetchRealTimeRates(): Promise<ForexRates> {
    try {
      // Try primary API first
      const response = await fetch(`${this.baseURL}/latest/USD`);
      if (!response.ok) throw new Error('Primary API failed');

      const data = await response.json();
      return data.rates;
    } catch (error) {
      console.warn('Primary forex API failed, trying backup...');

      try {
        // Fallback to backup API
        const response = await fetch(`${this.backupURL}?access_key=YOUR_API_KEY&base=USD`);
        if (!response.ok) throw new Error('Backup API failed');

        const data = await response.json();
        return data.rates;
      } catch (backupError) {
        console.error('All forex APIs failed, using cached data');
        return this.getFallbackRates();
      }
    }
  }

  private getFallbackRates(): ForexRates {
    // Fallback rates when APIs are unavailable
    return {
      EUR: 0.9217,
      GBP: 0.7912,
      JPY: 149.87,
      AUD: 0.6687,
      CAD: 1.3598,
      CHF: 0.8934,
      NZD: 0.6234
    };
  }

  private calculateMarketStatus(): 'open' | 'closed' | 'pre_market' {
    const now = new Date();
    const utcHour = now.getUTCHours();
    const utcDay = now.getUTCDay();

    // Forex market is closed on weekends
    if (utcDay === 0 || utcDay === 6) {
      return 'closed';
    }

    // Forex market is open 24/5, but has lower liquidity periods
    if (utcHour >= 22 || utcHour < 5) {
      return 'pre_market'; // Asian session
    }

    return 'open';
  }

  private calculateSpread(base: string, quote: string): number {
    // Typical spreads for major pairs (in pips)
    const spreads: { [key: string]: number } = {
      'EURUSD': 0.0001,
      'GBPUSD': 0.0001,
      'USDJPY': 0.01,
      'AUDUSD': 0.0001,
      'USDCAD': 0.0001,
      'USDCHF': 0.0001,
      'NZDUSD': 0.0001,
      'EURJPY': 0.01,
      'GBPJPY': 0.01
    };

    const pair = base + quote;
    return spreads[pair] || 0.0002;
  }

  private calculateVolume(): number {
    // Simulate realistic forex volume (in billions)
    return Math.random() * 1000000000 + 500000000;
  }

  async getForexPairs(): Promise<ForexPair[]> {
    const rates = await this.fetchRealTimeRates();
    this.previousRates = { ...this.currentRates };
    this.currentRates = rates;

    const forexData: ForexPair[] = [];
    const marketStatus = this.calculateMarketStatus();

    for (const pair of this.forexPairs) {
      let currentPrice: number;
      let previousPrice: number = 0;

      // Calculate exchange rate
      if (pair.base === 'USD') {
        currentPrice = rates[pair.quote] || 1;
        previousPrice = this.previousRates[pair.quote] || currentPrice;
      } else if (pair.quote === 'USD') {
        currentPrice = 1 / (rates[pair.base] || 1);
        previousPrice = this.previousRates[pair.base] ? 1 / this.previousRates[pair.base] : currentPrice;
      } else {
        // Cross currency calculation
        const baseToUSD = 1 / (rates[pair.base] || 1);
        const quoteToUSD = 1 / (rates[pair.quote] || 1);
        currentPrice = baseToUSD / quoteToUSD;

        const prevBaseToUSD = this.previousRates[pair.base] ? 1 / this.previousRates[pair.base] : baseToUSD;
        const prevQuoteToUSD = this.previousRates[pair.quote] ? 1 / this.previousRates[pair.quote] : quoteToUSD;
        previousPrice = prevBaseToUSD / prevQuoteToUSD;
      }

      // Calculate 24h change
      const priceChange24h = currentPrice - previousPrice;
      const priceChangePercentage24h = previousPrice > 0 ? (priceChange24h / previousPrice) * 100 : 0;

      // Calculate 24h high/low (simulated based on current price and volatility)
      const volatility = 0.002; // 0.2% typical daily volatility
      const high24h = currentPrice * (1 + volatility);
      const low24h = currentPrice * (1 - volatility);

      forexData.push({
        id: pair.id,
        symbol: pair.symbol,
        name: pair.name,
        base: pair.base,
        quote: pair.quote,
        current_price: currentPrice,
        price_change_24h: priceChange24h,
        price_change_percentage_24h: priceChangePercentage24h,
        high_24h: high24h,
        low_24h: low24h,
        volume_24h: this.calculateVolume(),
        spread: this.calculateSpread(pair.base, pair.quote),
        pip_value: pair.pip_value,
        market_status: marketStatus,
        last_updated: new Date().toISOString()
      });
    }

    return forexData;
  }

async getHistoricalData(
  symbol: string,
  interval: "1m" | "5m" | "15m" | "1h" | "4h" | "1d" = "1h",
  limit: number = 100
): Promise<ForexHistoricalData[]> {
  try {
    // Convert your symbol to Yahoo Finance format, e.g., EUR/USD -> EURUSD=X
    const yfSymbol = symbol.replace("/", "") + "=X";

    // Yahoo Finance interval mapping
    const intervalMap: Record<string, string> = {
      "1m": "1m",
      "5m": "5m",
      "15m": "15m",
      "1h": "60m",
      "4h": "240m",
      "1d": "1d",
    };

    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${yfSymbol}?interval=${intervalMap[interval]}&range=1d`;

    const response = await fetch(url);
    if (!response.ok) throw new Error("Failed to fetch Yahoo Finance data");

    const raw = await response.json();
    const result = raw.chart.result[0];
    const timestamps: number[] = result.timestamp.map((t: number) => t * 1000);
    const ohlc = result.indicators.quote[0];

    const data: ForexHistoricalData[] = timestamps.map((ts, i) => ({
      timestamp: ts,
      open: ohlc.open[i],
      high: ohlc.high[i],
      low: ohlc.low[i],
      close: ohlc.close[i],
      volume: ohlc.volume[i] ?? Math.random() * 1_000_000, // fallback if volume is missing
    }));

    return data.slice(-limit);
  } catch (err) {
    console.warn("Yahoo Finance failed, using simulated fallback:", err);

    // Fallback simulation
    const data: ForexHistoricalData[] = [];
    const now = Date.now();
    const intervalMs = interval.includes("m")
      ? parseInt(interval) * 60000
      : interval === "1h"
      ? 3600000
      : 86400000;
    const basePrice = 1.1;

    for (let i = limit; i >= 0; i--) {
      const timestamp = now - i * intervalMs;
      const change = (Math.random() - 0.5) * 0.001;
      const open = basePrice * (1 + change);
      const close = open * (1 + (Math.random() - 0.5) * 0.001);
      const high = Math.max(open, close) * (1 + Math.random() * 0.001);
      const low = Math.min(open, close) * (1 - Math.random() * 0.001);

      data.push({ timestamp, open, high, low, close, volume: Math.random() * 1_000_000 });
    }

    return data;
  }
}


  startRealTimeUpdates(intervalMs: number = 10000): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
    }

    this.updateInterval = setInterval(async () => {
      try {
        const data = await this.getForexPairs();
        this.subscribers.forEach(callback => callback(data));
      } catch (error) {
        console.error('Error updating forex data:', error);
      }
    }, intervalMs);
  }

  stopRealTimeUpdates(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
  }

  onPriceUpdate(callback: (data: ForexPair[]) => void): () => void {
    this.subscribers.push(callback);

    // Return unsubscribe function
    return () => {
      const index = this.subscribers.indexOf(callback);
      if (index > -1) {
        this.subscribers.splice(index, 1);
      }
    };
  }

  async getMarketStatus(): Promise<'open' | 'closed' | 'pre_market'> {
    return this.calculateMarketStatus();
  }
}

export const forexApi = new ForexAPI();
export type { ForexPair, ForexHistoricalData };
