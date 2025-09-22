import axios from 'axios';
import { use } from 'react';

// Base URL of your backend API
// const API_BASE_URL = 'http://localhost/token-trade-clone/backend';
const API_BASE_URL = 'http://192.168.8.100/token-trade-clone/backend';


export interface Trade {
  id: string;
  symbol: string;
  type: 'long' | 'short';
  amount: number;
  entryPrice: number;
  currentPrice: number;
  duration: 30 | 60 | 120 | 180; // seconds
  status: 'active' | 'completed' | 'cancelled';
  startTime: string;
  endTime?: string;
  profit: number;
  profitPercentage: number;
  isAutoTrade: boolean;
}

export interface Order {
  id: string;
  symbol: string;
  type: 'limit' | 'stop_loss' | 'take_profit';
  side: 'buy' | 'sell';
  amount: number;
  price: number;
  triggerPrice?: number;
  status: 'pending' | 'filled' | 'cancelled' | 'expired';
  createdAt: string;
  filledAt?: string;
}

export interface TradingAccount {
  balance: number;
  totalDeposited: number;
  totalWithdrawn: number;
  totalProfit: number;
  winRate: number;
  totalTrades: number;
  activeTradesCount: number;
}

export interface DepositWithdrawal {
  id: string;
  type: 'deposit' | 'withdrawal';
  amount: number;
  currency: 'USDT' | 'BTC' | 'ETH';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  txHash?: string;
  screenshot?: string;
  createdAt: string;
  completedAt?: string;
  address?: string;
}

class TradingService {
  // private trades: Trade[] = [];
  private trades: Trade[] = [];
  private orders: Order[] = [];
  private account: TradingAccount;
  private deposits: DepositWithdrawal[] = [];
  private activeTimers: Map<string, NodeJS.Timeout> = new Map();
  private tradeCallbacks: Array<(trades: Trade[]) => void> = [];
  private accountCallbacks: Array<(account: TradingAccount) => void> = [];
  private orderCallbacks: Array<(orders: Order[]) => void> = [];


  // --------------------------------------------------------------------------------------------
  // --------------------------------------------------------------------------------------------

  // Trade history for 24h limit
  private tradeHistory: number[] = [];

  constructor() {
    this.account = this.loadAccount();
    this.loadTradingData();
    this.loadTradeHistory();
    this.loadAutoTradeTimestamps();
  }

  
  // Fetch transaction history from backend for a given user
async getTransactionHistory(userId: number): Promise<DepositWithdrawal[]> {
  try {
    const response = await axios.get(`${API_BASE_URL}/api/auth/admin/transactions`, {
      params: { action: 'history', user_id: userId },
    });

    // Update local deposits array
    this.deposits = response.data;

    // Notify callbacks if needed
    this.notifyCallbacks();

    return response.data;
  } catch (error) {
    console.error('Failed to fetch transaction history:', error);
    return [];
  }
}


async getTradeHistory(userId: number): Promise<Trade[]> {
  try {
    const response = await axios.get(`${API_BASE_URL}/api/auth/trades`, {
      params: { user_id: userId },
    });

    const data = response.data;

    // Map API response to proper Trade type
    const allowedDurations = [30, 60, 120, 180] as const;

    const trades: Trade[] = data
      .filter(
        (trade: any) =>
          trade.status === "completed" || trade.status === "cancelled"
      )
      .map((trade: any) => ({
        id: trade.id,
        userId: Number(trade.user_id),
        symbol: trade.symbol,
        type: trade.type as "long" | "short",
        amount: Number(trade.amount),
        entryPrice: Number(trade.entry_price),
        currentPrice: Number(trade.current_price),
        duration: allowedDurations.includes(Number(trade.duration) as any)
          ? (Number(trade.duration) as 30 | 60 | 120 | 180)
          : 60, // fallback
        status: trade.status as "completed" | "cancelled",
        startTime: trade.start_time,
        endTime: trade.end_time || undefined,
        profit: Number(trade.profit),
        profitPercentage: Number(trade.profit_percentage),
        isAutoTrade: trade.is_auto_trade === "1",
      }));

    return trades;
  } catch (err) {
    console.error("Failed to fetch trade history", err);
    return [];
  }
}

// --- Helper: restore timers for active trades ---
private restoreTradeTimers(userId?: number) {
  this.trades.forEach(trade => {
    if (trade.status === "active") {
      const start = new Date(trade.startTime).getTime();
      const now = Date.now();
      const elapsed = Math.floor((now - start) / 1000);
      const remaining = trade.duration - elapsed;

      if (remaining > 0) {
        // Restart timer for remaining time
        const timer = setTimeout(() => {
          this.completeTrade(trade.id, false, userId);
        }, remaining * 1000);

        this.activeTimers.set(trade.id, timer);
      } else {
        // If expired, complete instantly
        this.completeTrade(trade.id, false, userId);
      }
    }
  });
}






// --- Create trade in DB ---
async createTrade(
  symbol: string,
  type: 'long' | 'short',
  amount: number,
  duration: 30 | 60 | 120 | 180,
  currentPrice: number,
  isAutoTrade = false,
  userId?: number
): Promise<Trade> {
  if (!userId) throw new Error("User ID is required");

  // ✅ Stop execution here if balance is not enough
  const latestAccount = await this.loadAccountFromBackend(userId);
  // const latestTrade = await this.loadTradesFromBackend(userId);
  if (amount > latestAccount.balance) {
    throw new Error("Insufficient balance for auto trading");
  }

  // --- Rate limit ---
  const now = Date.now();
  this.tradeHistory = this.tradeHistory.filter(ts => now - ts < 10 * 1000);
  if (this.tradeHistory.length >= 3) {
    throw new Error('Trade limit reached. Please wait 10 seconds.');
  }
  this.tradeHistory.push(now);

  const trade: Trade = {
    id: Math.random().toString(36).substr(2, 9),
    symbol,
    type,
    amount,
    entryPrice: currentPrice,
    currentPrice,
    duration,
    status: 'active',
    startTime: new Date().toISOString(),
    profit: 0,
    profitPercentage: 0,
    isAutoTrade
  };
  this.trades.unshift(trade);
  this.notifyTradeCreated(trade); // <--- trigger the "Orders" tab update immediately
  this.account.balance -= amount;
  this.account.activeTradesCount++;

  this.setTradeTimer(trade, userId);

  this.saveTradingData();
  this.saveTradeHistory();
  this.notifyCallbacks();
  
  
  // return trade;


  // Since Normale trade is not dedacting
  if (!isAutoTrade){
    const response = await axios.post(`${API_BASE_URL}/api/auth/update_trade_balance`, {
      userId,          // <-- pass user ID
      amount,
      symbol,
      type,
      duration,
      currentPrice,
      isAutoTrade,
    });
    return response.data;    
  }
  try {
    // Use a typed axios request to avoid TS inference issues
    const response = await axios.post<{ id: number; message: string }>(
      `${API_BASE_URL}/api/auth/trades`,
      {
        user_id: userId,
        symbol,
        type,
        amount,
        entry_price: currentPrice,
        current_price: currentPrice,
        duration,
        status: 'active',
        start_time: trade.startTime,
        is_auto_trade: isAutoTrade,
      }
    );

    // Assign DB ID
    
    trade.id = response.data.id.toString();

    // this.saveTradingData();
    // // Update frontend state
    // this.trades.unshift(trade);
    // this.account.balance -= amount;
    // this.account.activeTradesCount++;
    // this.setTradeTimer(trade, userId);
    // this.notifyCallbacks();

    console.log("Trade created:", response.data.message);

    return trade;

  } catch (error: any) {
    console.error("Trade creation error:", error.response?.data || error.message);

    // ⚡ Only throw if axios truly failed
    if (error.response && error.response.status >= 400) {
      throw new Error("Trade creation failed");
    }

    // If backend returned 200 OK but TS threw, allow it
    return trade;
  }
  
}



private setTradeTimer(trade: Trade, userId?: number): void {
  const timer = setTimeout(() => {
    this.completeTrade(trade.id, true, userId); // always win in simulation
    
  }, trade.duration * 1000);

  this.activeTimers.set(trade.id, timer);
}

private tradeCompleteCallbacks: Array<(trade: Trade) => void> = [];

onTradeComplete(callback: (trade: Trade) => void): () => void {
  this.tradeCompleteCallbacks.push(callback);
  return () => {
    this.tradeCompleteCallbacks = this.tradeCompleteCallbacks.filter(cb => cb !== callback);
  };
}

private notifyTradeComplete(trade: Trade): void {
  this.tradeCompleteCallbacks.forEach(cb => cb(trade));
}




// --- New callback for created trades ---
private tradeCreatedCallbacks: Array<(trade: Trade) => void> = [];

onTradeCreated(callback: (trade: Trade) => void): () => void {
  this.tradeCreatedCallbacks.push(callback);
  return () => {
    this.tradeCreatedCallbacks = this.tradeCreatedCallbacks.filter(cb => cb !== callback);
  };
}

private notifyTradeCreated(trade: Trade): void {
  this.tradeCreatedCallbacks.forEach(cb => cb(trade));
}

private async completeTrade(
  tradeId: string, forceWin = false, userId?: number): Promise<void> {
  const trade = this.trades.find(t => t.id === tradeId);
  if (!trade || trade.status !== "active") return;

  const timer = this.activeTimers.get(tradeId);
  if (timer) {
    clearTimeout(timer);
    this.activeTimers.delete(tradeId);
  }

  // --- Calculate profit
  if (forceWin) {
    trade.profit = trade.amount * 0.15;
    trade.profitPercentage = 15;
  } else {
    const priceChange = (trade.currentPrice - trade.entryPrice) / trade.entryPrice;
    const multiplier = trade.type === "long" ? 1 : -1;
    trade.profitPercentage = priceChange * multiplier * 100;
    trade.profit = trade.amount * (trade.profitPercentage / 100);
  }


  trade.status = "completed";
  trade.endTime = new Date().toISOString();

  // --- Sync with backend first
  if (!userId) {
    console.error("User ID not provided for DB update");
    return;
  }

  // try {
    
  //   await axios.patch(`${API_BASE_URL}/api/auth/trades.php/${trade.id}`, {
  //     current_price: trade.currentPrice,
  //     profit: trade.profit,
  //     profit_percentage: trade.profitPercentage,
  //     status: trade.status,
  //     end_time: trade.endTime,
  //   });  } catch (error) {
  //   console.error("Failed to complete trade in DB:", error);
  // }
  
    // update balance in DB
    await axios.post(`${API_BASE_URL}/api/auth/update_trade_balance`, {
      userId,
      amount: trade.amount,
      profit: trade.profit,
    });

    // update balance

    // ✅ Now update local account
    this.account.balance += trade.amount + trade.profit;
    this.account.totalProfit += trade.profit;
    this.account.activeTradesCount--;
    this.account.totalTrades++;

    const winningTrades = this.trades.filter(t => t.status === "completed" && t.profit > 0).length;
    this.account.winRate = (winningTrades / this.account.totalTrades) * 100;

    this.saveTradingData();
    this.notifyCallbacks();
    this.notifyTradeComplete(trade);
    

    console.log("Trade completed & synced with backend");

}

  updateTradePrice(symbol: string, newPrice: number): void {
    const activeTrades = this.trades.filter(t => t.symbol === symbol && t.status === 'active');
    activeTrades.forEach(trade => {
      trade.currentPrice = newPrice;
      const priceChange = (newPrice - trade.entryPrice) / trade.entryPrice;
      const multiplier = trade.type === 'long' ? 1 : -1;
      trade.profitPercentage = priceChange * multiplier * 100;
      trade.profit = trade.amount * (trade.profitPercentage / 100);
    });
    this.notifyCallbacks();
  }

  // --- Orders ---
  async createOrder(order: Omit<Order, 'id' | 'status' | 'createdAt'>): Promise<Order> {
    const newOrder: Order = {
      ...order,
      id: Math.random().toString(36).substr(2, 9),
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    this.orders.unshift(newOrder);
    this.saveOrderData();
    this.notifyOrderCallbacks();
    return newOrder;
  }

  checkOrderExecution(symbol: string, currentPrice: number): void {
    const pendingOrders = this.orders.filter(o => o.symbol === symbol && o.status === 'pending');
    pendingOrders.forEach(order => {
      let shouldFill = false;
      switch (order.type) {
        case 'limit':
          shouldFill = (order.side === 'buy' && currentPrice <= order.price) ||
                       (order.side === 'sell' && currentPrice >= order.price);
          break;
        case 'stop_loss':
          shouldFill = (order.side === 'sell' && currentPrice <= order.price);
          break;
        case 'take_profit':
          shouldFill = (order.side === 'sell' && currentPrice >= order.price);
          break;
      }
      if (shouldFill) {
        this.fillOrder(order.id);
      }
    });
  }

  private fillOrder(orderId: string): void {
    const order = this.orders.find(o => o.id === orderId);
    if (!order) return;
    order.status = 'filled';
    order.filledAt = new Date().toISOString();
    this.saveOrderData();
    this.notifyOrderCallbacks();
  }
  // In TradingService class
public finalizeTrade(tradeId: string, forceWin?: boolean, userId?: number) {

  return this.completeTrade(tradeId, forceWin, userId);
  
}



// Fetch the latest account from backend
async loadAccountFromBackend(userId: number): Promise<TradingAccount> {
  try {
    const response = await axios.get(`${API_BASE_URL}/api/auth/account.php`, {
      params: { user_id: userId },
    });

    const data = response.data;

    // Convert numeric fields to numbers
    this.account = {
      balance: Number(data.balance ?? 0),
      totalDeposited: Number(data.totalDeposited ?? 0),
      totalWithdrawn: Number(data.totalWithdrawn ?? 0),
      totalProfit: Number(data.totalProfit ?? 0),
      winRate: Number(data.winRate ?? 0),
      totalTrades: Number(data.totalTrades ?? 0),
      activeTradesCount: Number(data.activeTradesCount ?? 0),
    };

    this.notifyCallbacks();
    return this.account;
  } catch (error) {
    console.error("Failed to fetch account from backend:", error);
    return this.account; // fallback to local
  }
}

async loadTradesFromBackend(userId: number): Promise<Trade[]> {
  try {
    const response = await axios.get(`${API_BASE_URL}/api/auth/trades`, {
      params: { user_id: userId },
    });

    this.trades = response.data.map((t: any) => ({
      ...t,
      amount: Number(t.amount),
      entryPrice: Number(t.entry_price),
      currentPrice: Number(t.current_price),
      profit: Number(t.profit),
      profitPercentage: Number(t.profit_percentage),
      duration: Number(t.duration) as 30 | 60 | 120 | 180,
      isAutoTrade: !!t.is_auto_trade,
      startTime: t.start_time,
      endTime: t.end_time || undefined,
    }));

    // ✅ Recalculate balance from trades
    let balance = this.account.balance;
    this.trades.forEach(trade => {
      if (trade.status === 'completed') balance += trade.amount + trade.profit;
      else if (trade.status === 'active') balance -= trade.amount;
    });
    this.account.balance = balance;

    // ⏳ Restore timers for active trades
    this.restoreTradeTimers(userId);

    this.notifyCallbacks();
    return this.trades;
  } catch (error) {
    console.error("Failed to fetch trades from backend:", error);
    return [];
  }
}

  // -------------------------------- Working version --------------------------------
  // --- Deposits / Withdrawals ---
async createDeposit(
  userId: number,
  amount: number,
  currency: 'USDT' | 'BTC' | 'ETH',
  screenshot?: string
): Promise<DepositWithdrawal> {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/api/auth/admin/transactions?action=deposit`,
      {
        user_id: userId,
        amount,
        currency,
        status: "pending", 
        description: "User deposit request",
        screenshot,
      }
    );

    const deposit: DepositWithdrawal = response.data;
    this.deposits.unshift(deposit);

    this.notifyCallbacks();
    return deposit;
  } catch (error) {
    console.error("Failed to create deposit:", error);
    throw new Error("Deposit failed");
  }
}

async createWithdrawal(
  userId: number,
  amount: number,
  currency: 'USDT' | 'BTC' | 'ETH',
  address: string
): Promise<DepositWithdrawal> {
  // 1. Fetch real-time account
  const latestAccount = await this.loadAccountFromBackend(userId);

  // 2. Check balance
  if (amount > latestAccount.balance) {
    throw new Error("Insufficient balance");
  }


  try {
    const response = await axios.post(
      `${API_BASE_URL}/api/auth/admin/transactions?action=withdraw`,
      {
        user_id: userId,
        amount,
        currency,
        status: "pending",
        description: "User withdrawal request",
        address,
      }
    );

    const withdrawal: DepositWithdrawal = response.data;
    this.deposits.unshift(withdrawal);

    // Update local account
    this.account.balance -= amount;
    this.account.totalWithdrawn += amount;

    this.notifyCallbacks();
    return withdrawal;
  } catch (error) {
    console.error("Failed to create withdrawal:", error);
    throw new Error("Withdrawal failed");
  }
}

// --------------------------------- End Working version ---------------------------------


  // --- Fetch from DB ---
  async fetchTransactions(userId: number): Promise<void> {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/auth/transactions`, {
        params: { user_id: userId },
      });

      this.deposits = response.data;
      this.notifyCallbacks();
    } catch (error) {
      console.error("Failed to fetch transactions:", error);
    }
  }


  private approveDeposit(depositId: string): void {
    const deposit = this.deposits.find(d => d.id === depositId);
    if (!deposit) return;
    deposit.status = 'completed';
    deposit.completedAt = new Date().toISOString();
    deposit.txHash = this.generateTxHash();
    this.account.balance += deposit.amount;
    this.account.totalDeposited += deposit.amount;
    this.saveDepositData();
    this.notifyCallbacks();
  }

  private completeWithdrawal(withdrawalId: string): void {
    const withdrawal = this.deposits.find(d => d.id === withdrawalId);
    if (!withdrawal) return;
    withdrawal.status = 'completed';
    withdrawal.completedAt = new Date().toISOString();
    this.saveDepositData();
  }

  private generateDepositAddress(currency: string): string {
    const addresses: Record<string, string> = {
      USDT: 'TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE',
      BTC: '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa',
      ETH: '0x742d35Cc6634C0532925a3b8D5c4e5F0d6d123456'
    };
    return addresses[currency] || addresses.USDT;
  }

  private generateTxHash(): string {
    return '0x' + Math.random().toString(16).substr(2, 64);
  }

// Add this helper to TradingService
getActiveAutoTrades(): Trade[] {
  return this.trades.filter(t => t.status === 'active' && t.isAutoTrade);
}


// timestamps of auto trades in the last 24h
private autoTradeTimestamps: number[] = [];
private loadAutoTradeTimestamps(): void {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem('auto-trade-timestamps');
    if (saved) this.autoTradeTimestamps = JSON.parse(saved);
  }
}

private saveAutoTradeTimestamps(): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem('auto-trade-timestamps', JSON.stringify(this.autoTradeTimestamps));
  }
}

// --- Auto Trading ---
async startAutoTrading(
  symbol: string,
  amount: number,
  duration: 30 | 60 | 120 | 180,
  currentPrice: number,
  userId: number,
  isAutoTrade = false
): Promise<void> {
  
  // ✅ Stop execution here if balance is not enough
  const latestAccount = await this.loadAccountFromBackend(userId);
  // const latestTrade = await this.loadTradesFromBackend(userId);
  if (amount > latestAccount.balance) {
    throw new Error("Insufficient balance for auto trading");
  }

  // --- Clean up timestamps older than 24 hours ---
  const now = Date.now();
  // const oneDay = 24 * 60 * 60 * 1000;
  const oneDay = 10 * 1000;
  this.autoTradeTimestamps = this.autoTradeTimestamps.filter(ts => now - ts < oneDay);

  // --- Check limit ---
  if (this.autoTradeTimestamps.length >= 3) {
    throw new Error("Auto trade limit reached. You can only start 3 auto trades per 24 hours.");
  }

  // --- Record this auto trade ---
  this.autoTradeTimestamps.push(now);
  this.saveAutoTradeTimestamps();
  const type = Math.random() > 0.5 ? "long" : "short";

  // create trade only if balance is sufficient
  await this.createTrade(symbol, type, amount, duration, currentPrice, true, userId);

  try {
    const response = await axios.post(`${API_BASE_URL}/api/auth/update_trade_balance`, {
      userId,          // <-- pass user ID
      amount,
      symbol,
      type,
      duration,
      currentPrice,
      isAutoTrade,
    });
    return response.data;
  } catch (error) {
    throw new Error("Insufficient balance");
  }
}




  // --- Persistence ---
  private loadAccount(): TradingAccount {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('trading-account');
      if (saved) return JSON.parse(saved);
    }
    console.log("Loading default account");
    console.log(this.account);  
    return {
      // balance: 1000,
      balance: 1000,
      totalDeposited: 1000,
      totalWithdrawn: 0,
      totalProfit: 0,
      winRate: 0,
      totalTrades: 0,
      activeTradesCount: 0
    };
  }
  
  private loadTradingData(): void {
  if (typeof window !== 'undefined') {
    const savedTrades = localStorage.getItem('trading-trades');
    const savedOrders = localStorage.getItem('trading-orders');
    const savedDeposits = localStorage.getItem('trading-deposits');

    if (savedTrades) this.trades = JSON.parse(savedTrades);
    if (savedOrders) this.orders = JSON.parse(savedOrders);
    if (savedDeposits) this.deposits = JSON.parse(savedDeposits);

    // ✅ Recalculate balance from trades
    const initialBalance = 1000; // default if not loaded
    let balance = initialBalance;

    this.trades.forEach(trade => {
      if (trade.status === 'completed') {
        balance += trade.amount + trade.profit; // add completed trade profit + original amount
      } else if (trade.status === 'active') {
        balance -= trade.amount; // deduct active trades
      }
    });

    // Update local account
    this.account.balance = balance;

    // Restore timers for local saved trades
    this.restoreTradeTimers();
  }
}

  private saveTradingData(): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('trading-account', JSON.stringify(this.account));
      localStorage.setItem('trading-trades', JSON.stringify(this.trades));
    }
  }

  private saveOrderData(): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('trading-orders', JSON.stringify(this.orders));
    }
  }

  private saveDepositData(): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('trading-deposits', JSON.stringify(this.deposits));
    }
  }

  private loadTradeHistory(): void {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('trade-history');
      if (saved) this.tradeHistory = JSON.parse(saved);
    }
  }

  private saveTradeHistory(): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('trade-history', JSON.stringify(this.tradeHistory));
    }
  }

  // --- Getters ---
  getTrades(): Trade[] {
    return this.trades;
  }

  getActiveTrades(): Trade[] {
    return this.trades.filter(t => t.status === 'active');
  }

  getOrders(): Order[] {
    return this.orders;
  }

  getAccount(): TradingAccount {
    return this.account;
  }

  getDeposits(): DepositWithdrawal[] {
    return this.deposits;
  }

  // --- Callbacks ---
  onTradesUpdate(callback: (trades: Trade[]) => void): () => void {
    this.tradeCallbacks.push(callback);
    return () => {
      this.tradeCallbacks = this.tradeCallbacks.filter(cb => cb !== callback);
    };
  }

  onAccountUpdate(callback: (account: TradingAccount) => void): () => void {
    this.accountCallbacks.push(callback);
    return () => {
      this.accountCallbacks = this.accountCallbacks.filter(cb => cb !== callback);
    };
  }

  onOrdersUpdate(callback: (orders: Order[]) => void): () => void {
    this.orderCallbacks.push(callback);
    return () => {
      this.orderCallbacks = this.orderCallbacks.filter(cb => cb !== callback);
    };
  }

  private notifyCallbacks(): void {
    this.tradeCallbacks.forEach(callback => callback(this.trades));
    this.accountCallbacks.forEach(callback => callback(this.account));
  }

  private notifyOrderCallbacks(): void {
    this.orderCallbacks.forEach(callback => callback(this.orders));
  }

  // --- Cleanup ---
  destroy(): void {
    this.activeTimers.forEach(timer => clearTimeout(timer));
    this.activeTimers.clear();
  }
  
}

export const tradingService = new TradingService();
