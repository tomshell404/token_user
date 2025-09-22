// cryptoApi.ts
// CoinGecko API integration for real-time cryptocurrency data

const COINGECKO_API_BASE = "https://api.coingecko.com/api/v3";
const CRYPTOCOMPARE_API_BASE = "https://min-api.cryptocompare.com/data";

export interface CryptoCurrency {
  id: string;
  symbol: string;
  name: string;
  current_price: number;
  price_change_percentage_24h: number;
  market_cap: number;
  total_volume: number;
  image: string;
  last_updated: string;
}

export interface PriceAlert {
  id: string;
  symbol: string;
  targetPrice: number;
  condition: "above" | "below";
  isActive: boolean;
  createdAt: string;
}

class CryptoApiService {
  private baseUrl = COINGECKO_API_BASE;
  private priceAlerts: PriceAlert[] = [];
  private priceUpdateCallbacks: Array<(prices: CryptoCurrency[]) => void> = [];

  // 🔹 Fetch top cryptocurrencies with fallback
  async getTopCryptocurrencies(limit = 50): Promise<CryptoCurrency[]> {
    const primaryUrl = `${this.baseUrl}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=${limit}&page=1&sparkline=false&price_change_percentage=24h`;
    const alternativeUrl = `${CRYPTOCOMPARE_API_BASE}/top/mktcapfull?limit=${limit}&tsym=USD`;

    // Try CoinGecko first
    try {
      const response = await fetch(primaryUrl);
      if (!response.ok) throw new Error(`CoinGecko failed: ${response.status}`);
      // return await response.json();
      // ------------------------------------------------- enhancement: transform data to match CryptoCurrency interface upercase symbols
      const data = await response.json();
      // Transform symbols to uppercase
      return data.map((coin: any) => ({
        ...coin,
        symbol: coin.symbol.toUpperCase(),
      }));
      
    } catch (primaryError) {
      console.warn("Primary API failed, trying alternative...", primaryError);

      // Try alternative API
      try {
        const response = await fetch(alternativeUrl);
        if (!response.ok) throw new Error(`Alternative API failed: ${response.status}`);
        const data = await response.json();

        // Transform CryptoCompare data
        return data.Data.map((item: any) => ({
          id: item.CoinInfo.Name.toLowerCase(),
          symbol: item.CoinInfo.Name,
          name: item.CoinInfo.FullName,
          current_price: item.RAW?.USD?.PRICE || 0,
          price_change_percentage_24h: item.RAW?.USD?.CHANGEPCT24HOUR || 0,
          market_cap: item.RAW?.USD?.MKTCAP || 0,
          total_volume: item.RAW?.USD?.TOTALVOLUME24H || 0,
          image: `https://www.cryptocompare.com${item.CoinInfo.ImageUrl}`,
          last_updated: new Date().toISOString(),
        }));
      } catch (alternativeError) {
        console.error("Alternative API also failed, returning mock data", alternativeError);
        return this.getMockCryptoData();
      }
    }
  }

  // 🔹 Get cryptocurrency by ID (CoinGecko only)
  async getCryptocurrencyById(id: string): Promise<CryptoCurrency | null> {
    try {
      const response = await fetch(
        `${this.baseUrl}/coins/markets?vs_currency=usd&ids=${id}&price_change_percentage=24h`
      );
      if (!response.ok) throw new Error("Failed to fetch cryptocurrency data");
      const data = await response.json();
      return data[0] || null;
    } catch (error) {
      console.error("Error fetching crypto data:", error);
      return null;
    }
  }

  // 🔹 Historical data (CoinGecko)
  async getHistoricalData(coinId: string, days = 30): Promise<any> {
    try {
      const response = await fetch(
        `${this.baseUrl}/coins/${coinId}/market_chart?vs_currency=usd&days=${days}`
      );
      if (!response.ok) throw new Error("Failed to fetch historical data");
      return await response.json();
    } catch (error) {
      console.error("Error fetching historical data:", error);
      return this.getMockHistoricalData();
    }
  }

  // 🔹 Real-time OHLC chart data
  async getRealtimeChartData(
    coinId: string,
    days = 1
  ): Promise<{ time: number; open: number; high: number; low: number; close: number }[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}/coins/${coinId}/ohlc?vs_currency=usd&days=${days}`
      );
      if (!response.ok) throw new Error("Failed to fetch OHLC data");
      const data = await response.json();
      return data.map((candle: any) => ({
        time: candle[0],
        open: candle[1],
        high: candle[2],
        low: candle[3],
        close: candle[4],
      }));
    } catch (error) {
      console.error("Error fetching OHLC data:", error);
      return [];
    }
  }

  // 🔔 Price alerts system
  addPriceAlert(symbol: string, targetPrice: number, condition: "above" | "below"): PriceAlert {
    const alert: PriceAlert = {
      id: Math.random().toString(36).substr(2, 9),
      symbol,
      targetPrice,
      condition,
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    this.priceAlerts.push(alert);
    this.savePriceAlerts();
    return alert;
  }

  removePriceAlert(alertId: string): void {
    this.priceAlerts = this.priceAlerts.filter((a) => a.id !== alertId);
    this.savePriceAlerts();
  }

  getPriceAlerts(): PriceAlert[] {
    return this.priceAlerts;
  }

  private savePriceAlerts(): void {
    if (typeof window !== "undefined") {
      localStorage.setItem("token-trade-alerts", JSON.stringify(this.priceAlerts));
    }
  }

  private loadPriceAlerts(): void {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("token-trade-alerts");
      if (saved) this.priceAlerts = JSON.parse(saved);
    }
  }

  checkPriceAlerts(currentPrices: CryptoCurrency[]): void {
    this.priceAlerts.forEach((alert) => {
      if (!alert.isActive) return;
      const crypto = currentPrices.find(
        (c) => c.symbol.toUpperCase() === alert.symbol.toUpperCase()
      );
      if (!crypto) return;

      const shouldTrigger =
        (alert.condition === "above" && crypto.current_price >= alert.targetPrice) ||
        (alert.condition === "below" && crypto.current_price <= alert.targetPrice);

      if (shouldTrigger) {
        this.triggerNotification(alert, crypto.current_price);
        alert.isActive = false;
        this.savePriceAlerts();
      }
    });
  }

  private triggerNotification(alert: PriceAlert, currentPrice: number): void {
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification(`Price Alert: ${alert.symbol}`, {
        body: `${alert.symbol} is now ${alert.condition} $${alert.targetPrice}. Current: $${currentPrice.toFixed(
          2
        )}`,
        icon: "/favicon.ico",
      });
    }
  }

  async requestNotificationPermission(): Promise<boolean> {
    if ("Notification" in window) {
      const permission = await Notification.requestPermission();
      return permission === "granted";
    }
    return false;
  }

  startPriceUpdates(interval = 30000): void {
    const updatePrices = async () => {
      try {
        const prices = await this.getTopCryptocurrencies(20);
        this.checkPriceAlerts(prices);
        this.priceUpdateCallbacks.forEach((cb) => cb(prices));
      } catch (error) {
        console.error("Error updating prices:", error);
      }
    };

    updatePrices();
    setInterval(updatePrices, interval);
  }

  onPriceUpdate(callback: (prices: CryptoCurrency[]) => void): void {
    this.priceUpdateCallbacks.push(callback);
  }

  // 🔹 Mock data
  private getMockCryptoData(): CryptoCurrency[] {
    return [
      {
        id: "bitcoin",
        symbol: "BTC",
        name: "Bitcoin",
        current_price: 43250,
        price_change_percentage_24h: 2.34,
        market_cap: 847000000000,
        total_volume: 28500000000,
        image: "https://assets.coingecko.com/coins/images/1/large/bitcoin.png",
        last_updated: new Date().toISOString(),
      },
      {
        id: "ethereum",
        symbol: "ETH",
        name: "Ethereum",
        current_price: 2680.5,
        price_change_percentage_24h: 1.78,
        market_cap: 322000000000,
        total_volume: 15200000000,
        image: "https://assets.coingecko.com/coins/images/279/large/ethereum.png",
        last_updated: new Date().toISOString(),
      },
    ];
  }

  private getMockHistoricalData(): any {
    const now = Date.now();
    const prices = [];
    for (let i = 30; i >= 0; i--) {
      const timestamp = now - i * 24 * 60 * 60 * 1000;
      const basePrice = 43000;
      const variation = (Math.random() - 0.5) * 2000;
      prices.push([timestamp, basePrice + variation]);
    }
    return { prices };
  }
}

export const cryptoApi = new CryptoApiService();
