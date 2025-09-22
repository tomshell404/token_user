export interface PortfolioHolding {
  id: string;
  symbol: string;
  name: string;
  amount: number;
  averageBuyPrice: number;
  currentPrice: number;
  totalValue: number;
  profitLoss: number;
  profitLossPercentage: number;
  image?: string;
  lastUpdated: string;
}

export interface PortfolioStats {
  totalValue: number;
  totalInvested: number;
  totalProfitLoss: number;
  totalProfitLossPercentage: number;
  bestPerformer: PortfolioHolding | null;
  worstPerformer: PortfolioHolding | null;
  diversificationScore: number;
}

export interface Transaction {
  id: string;
  type: 'buy' | 'sell';
  symbol: string;
  amount: number;
  price: number;
  total: number;
  fee: number;
  timestamp: string;
  notes?: string;
}

class PortfolioService {
  private holdings: PortfolioHolding[] = [];
  private transactions: Transaction[] = [];
  private updateCallbacks: Array<(portfolio: PortfolioHolding[]) => void> = [];

  constructor() {
    this.loadPortfolioData();
    // Initialize with some demo data if empty
    if (this.holdings.length === 0) {
      this.initializeDemoPortfolio();
    }
  }

  // Portfolio Management
  addHolding(symbol: string, name: string, amount: number, buyPrice: number, image?: string): void {
    const existingHolding = this.holdings.find(h => h.symbol === symbol);

    if (existingHolding) {
      // Update existing holding
      const totalAmount = existingHolding.amount + amount;
      const totalValue = (existingHolding.amount * existingHolding.averageBuyPrice) + (amount * buyPrice);
      existingHolding.averageBuyPrice = totalValue / totalAmount;
      existingHolding.amount = totalAmount;
    } else {
      // Add new holding
      const newHolding: PortfolioHolding = {
        id: Math.random().toString(36).substr(2, 9),
        symbol,
        name,
        amount,
        averageBuyPrice: buyPrice,
        currentPrice: buyPrice,
        totalValue: amount * buyPrice,
        profitLoss: 0,
        profitLossPercentage: 0,
        image,
        lastUpdated: new Date().toISOString(),
      };
      this.holdings.push(newHolding);
    }

    // Add transaction record
    this.addTransaction('buy', symbol, amount, buyPrice);
    this.savePortfolioData();
    this.notifyUpdateCallbacks();
  }

  removeHolding(holdingId: string): void {
    this.holdings = this.holdings.filter(h => h.id !== holdingId);
    this.savePortfolioData();
    this.notifyUpdateCallbacks();
  }

  sellHolding(symbol: string, amount: number, sellPrice: number): boolean {
    const holding = this.holdings.find(h => h.symbol === symbol);
    if (!holding || holding.amount < amount) {
      return false;
    }

    holding.amount -= amount;
    if (holding.amount === 0) {
      this.removeHolding(holding.id);
    }

    // Add transaction record
    this.addTransaction('sell', symbol, amount, sellPrice);
    this.savePortfolioData();
    this.notifyUpdateCallbacks();
    return true;
  }

  // Update prices from external source
  updatePrices(priceData: { symbol: string; price: number; image?: string }[]): void {
    let updated = false;

    this.holdings.forEach(holding => {
      const priceInfo = priceData.find(p => p.symbol.toUpperCase() === holding.symbol.toUpperCase());
      if (priceInfo) {
        holding.currentPrice = priceInfo.price;
        holding.totalValue = holding.amount * priceInfo.price;
        holding.profitLoss = holding.totalValue - (holding.amount * holding.averageBuyPrice);
        holding.profitLossPercentage = ((holding.currentPrice - holding.averageBuyPrice) / holding.averageBuyPrice) * 100;
        holding.lastUpdated = new Date().toISOString();
        if (priceInfo.image) holding.image = priceInfo.image;
        updated = true;
      }
    });

    if (updated) {
      this.savePortfolioData();
      this.notifyUpdateCallbacks();
    }
  }

  // Portfolio Analytics
  getPortfolioStats(): PortfolioStats {
    if (this.holdings.length === 0) {
      return {
        totalValue: 0,
        totalInvested: 0,
        totalProfitLoss: 0,
        totalProfitLossPercentage: 0,
        bestPerformer: null,
        worstPerformer: null,
        diversificationScore: 0,
      };
    }

    const totalValue = this.holdings.reduce((sum, h) => sum + h.totalValue, 0);
    const totalInvested = this.holdings.reduce((sum, h) => sum + (h.amount * h.averageBuyPrice), 0);
    const totalProfitLoss = totalValue - totalInvested;
    const totalProfitLossPercentage = totalInvested > 0 ? (totalProfitLoss / totalInvested) * 100 : 0;

    const bestPerformer = this.holdings.reduce((best, current) =>
      !best || current.profitLossPercentage > best.profitLossPercentage ? current : best
    );

    const worstPerformer = this.holdings.reduce((worst, current) =>
      !worst || current.profitLossPercentage < worst.profitLossPercentage ? current : worst
    );

    // Calculate diversification score (0-100, higher is better)
    const holdings = this.holdings.length;
    const maxWeight = Math.max(...this.holdings.map(h => h.totalValue / totalValue));
    const diversificationScore = Math.min(100, (holdings * 10) - (maxWeight * 100));

    return {
      totalValue,
      totalInvested,
      totalProfitLoss,
      totalProfitLossPercentage,
      bestPerformer,
      worstPerformer,
      diversificationScore: Math.max(0, diversificationScore),
    };
  }

  getAllocations(): { symbol: string; percentage: number; value: number }[] {
    const totalValue = this.holdings.reduce((sum, h) => sum + h.totalValue, 0);

    return this.holdings.map(holding => ({
      symbol: holding.symbol,
      percentage: totalValue > 0 ? (holding.totalValue / totalValue) * 100 : 0,
      value: holding.totalValue,
    }));
  }

  // Transaction Management
  private addTransaction(type: 'buy' | 'sell', symbol: string, amount: number, price: number): void {
    const transaction: Transaction = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      symbol,
      amount,
      price,
      total: amount * price,
      fee: (amount * price) * 0.001, // 0.1% fee
      timestamp: new Date().toISOString(),
    };

    this.transactions.unshift(transaction); // Add to beginning
    this.saveTransactionData();
  }

  getTransactions(limit?: number): Transaction[] {
    return limit ? this.transactions.slice(0, limit) : this.transactions;
  }

  getTransactionsBySymbol(symbol: string): Transaction[] {
    return this.transactions.filter(t => t.symbol === symbol);
  }

  // Performance Analytics
  getPerformanceHistory(days = 30): { date: string; value: number }[] {
    // Mock performance history - in real app, this would be calculated from historical data
    const history = [];
    const stats = this.getPortfolioStats();
    const currentValue = stats.totalValue;

    for (let i = days; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);

      // Add some realistic variance
      const variance = (Math.random() - 0.5) * 0.1; // ±5% variance
      const value = currentValue * (1 + variance);

      history.push({
        date: date.toISOString().split('T')[0],
        value: Math.max(0, value),
      });
    }

    return history;
  }

  // Risk Assessment
  getRiskMetrics(): {
    volatility: number;
    sharpeRatio: number;
    maxDrawdown: number;
    riskScore: 'Low' | 'Medium' | 'High';
  } {
    const stats = this.getPortfolioStats();

    // Calculate portfolio volatility based on holdings
    const avgVolatility = this.holdings.reduce((sum, holding) => {
      // Mock volatility calculation - in real app, use historical price data
      const mockVolatility = Math.abs(holding.profitLossPercentage) * 0.3;
      return sum + mockVolatility;
    }, 0) / this.holdings.length;

    const volatility = avgVolatility || 0;
    const sharpeRatio = volatility > 0 ? (stats.totalProfitLossPercentage / volatility) : 0;
    const maxDrawdown = Math.min(...this.holdings.map(h => h.profitLossPercentage));

    let riskScore: 'Low' | 'Medium' | 'High' = 'Low';
    if (volatility > 20) riskScore = 'High';
    else if (volatility > 10) riskScore = 'Medium';

    return {
      volatility,
      sharpeRatio,
      maxDrawdown,
      riskScore,
    };
  }

  // Data Persistence
  private savePortfolioData(): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('token-trade-portfolio', JSON.stringify(this.holdings));
    }
  }

  private saveTransactionData(): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('token-trade-transactions', JSON.stringify(this.transactions));
    }
  }

  private loadPortfolioData(): void {
    if (typeof window !== 'undefined') {
      const savedPortfolio = localStorage.getItem('token-trade-portfolio');
      const savedTransactions = localStorage.getItem('token-trade-transactions');

      if (savedPortfolio) {
        this.holdings = JSON.parse(savedPortfolio);
      }

      if (savedTransactions) {
        this.transactions = JSON.parse(savedTransactions);
      }
    }
  }

  private initializeDemoPortfolio(): void {
    const demoHoldings = [
      { symbol: 'BTC', name: 'Bitcoin', amount: 0.5, price: 42000, image: 'https://assets.coingecko.com/coins/images/1/large/bitcoin.png' },
      { symbol: 'ETH', name: 'Ethereum', amount: 2.5, price: 2600, image: 'https://assets.coingecko.com/coins/images/279/large/ethereum.png' },
      { symbol: 'ADA', name: 'Cardano', amount: 1000, price: 0.45 },
      { symbol: 'SOL', name: 'Solana', amount: 10, price: 95 },
    ];

    demoHoldings.forEach(holding => {
      this.addHolding(holding.symbol, holding.name, holding.amount, holding.price, holding.image);
    });
  }

  // Subscription Management
  onPortfolioUpdate(callback: (portfolio: PortfolioHolding[]) => void): () => void {
    this.updateCallbacks.push(callback);

    // Return unsubscribe function
    return () => {
      this.updateCallbacks = this.updateCallbacks.filter(cb => cb !== callback);
    };
  }

  private notifyUpdateCallbacks(): void {
    this.updateCallbacks.forEach(callback => callback(this.holdings));
  }

  // Getters
  getHoldings(): PortfolioHolding[] {
    return this.holdings;
  }

  getHolding(symbol: string): PortfolioHolding | undefined {
    return this.holdings.find(h => h.symbol === symbol);
  }
}

export const portfolioService = new PortfolioService();
