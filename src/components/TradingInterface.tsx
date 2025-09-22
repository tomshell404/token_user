"use client";

import { useState, useEffect, useRef } from "react";
import {
  tradingService,
  Trade,
  Order,
  TradingAccount,
} from "@/services/tradingService";
import { cryptoApi, CryptoCurrency } from "@/services/cryptoApi";
import { forexApi, ForexPair } from '@/services/forexApi';
import { notificationService } from "@/services/notificationService";
import TradingChart from "./TradingChart";
import type { DepositWithdrawal } from '@/services/tradingService';
import { useTheme } from "./ThemeProvider";
import { useNavigation } from "./NavigationProvider";
import { authService, User } from "@/services/authService";

const TRADE_DURATIONS = [30, 60, 120, 180];
// ✅ put helper function here (outside component)
function getRemainingSeconds(trade: Trade): number {
  const start = new Date(trade.startTime).getTime();
  const now = Date.now();
  const elapsed = Math.floor((now - start) / 1000);
  return Math.max(trade.duration - elapsed, 0);
}

function TradeCountdown({ trade }: { trade: Trade }) {
  const [remaining, setRemaining] = useState(getRemainingSeconds(trade));

  useEffect(() => {
    if (trade.status !== "active") return;

    const interval = setInterval(() => {
      setRemaining(getRemainingSeconds(trade));
    }, 1000);

    return () => clearInterval(interval);
  }, [trade]);

  // Format mm:ss
  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;

  return (
    <span className="font-mono text-sm text-blue-500">
      {minutes}:{seconds.toString().padStart(2, "0")}
    </span>
  );
}

// shared types
export type Market = CryptoCurrency | ForexPair;



export default function TradingInterface({
  crypto,
}: {
  crypto: CryptoCurrency;
}) {
  const { isDarkMode } = useTheme();
  const { isLoggedIn, setIsLoginOpen, user, setUser } = useNavigation();

  const [balance, setBalance] = useState<number>(0);
  const [account, setAccount] = useState<TradingAccount | null>(null);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [activeTrades, setActiveTrades] = useState<Trade[]>([]);
  const [completedTrades, setCompletedTrades] = useState<Trade[]>([]);
  const [totalProfit, setTotalProfit] = useState<number>(0);
  

  // const [transactions, setTransactions] = useState<DepositWithdrawal[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
    // const [transactions, setTransactions] = useState<DepositWithdrawal[]>([]);

  const [tradeAmount, setTradeAmount] = useState(100);
  const [tradeDuration, setTradeDuration] = useState<
    30 | 60 | 120 | 180
  >(60);
  const [orderType, setOrderType] = useState<
    "limit" | "stop_loss" | "take_profit"
  >("limit");
  const [orderPrice, setOrderPrice] = useState(crypto.current_price);

  const [isTrading, setIsTrading] = useState(false);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [timeframe, setTimeframe] = useState<"1m" | "5m" | "1h" | "1d">("1h");
  const [chartType, setChartType] = useState<"candlestick" | "line" | "volume">("candlestick");

  const [activeTab, setActiveTab] = useState<"trade" | "orders" | "history">(
    "trade"
  );
  const [tradeTimers, setTradeTimers] = useState<{ [key: string]: number }>({});


  // autotrading 24hr
// const [autoTradeInfo, setAutoTradeInfo] = useState<{count: number, remainingTime: number}>({count:0, remainingTime:0});
  const [autoTradeInfo, setAutoTradeInfo] = useState<{ count: number; remainingTime: number }>({
    count: 0,
    remainingTime: 0,
  });

  // Live countdown effect
  useEffect(() => {
    if (autoTradeInfo.remainingTime > 0) {
      const interval = setInterval(() => {
        setAutoTradeInfo(prev => {
          if (prev.remainingTime > 0) {
            return { ...prev, remainingTime: prev.remainingTime - 1 };
          }
          clearInterval(interval);
          return prev;
        });
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [autoTradeInfo.remainingTime]);

  // Format time helper
  const formatTime = (seconds: number): string => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hrs > 0) {
      return `${hrs.toString().padStart(2, "0")}:${mins
        .toString()
        .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    }
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

const fetchAutoTradeInfo = async () => {
  const token = authService.getSessionToken();
  const res = await fetch(`${API_BASE_URL}/api/auth/auto-trade-count`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  const data = await res.json();
  setAutoTradeInfo(data);
};

useEffect(() => {
  fetchAutoTradeInfo();
}, []);


  // const API_BASE_URL = "http://localhost/token-trade-clone/backend";
  const API_BASE_URL = "http://192.168.8.100/token-trade-clone/backend";

  useEffect(() => {
  const interval = setInterval(() => {
    const updatedTimers: { [key: string]: number } = {};
    trades.forEach((trade) => {
      if (trade.status === "active") {
        const startTime = new Date(trade.startTime).getTime();
        const endTime = startTime + trade.duration * 1000;
        const remaining = Math.max(0, Math.floor((endTime - Date.now()) / 1000));
        updatedTimers[trade.id] = remaining; // now it will never go below 0
      }
    });
    setTradeTimers(updatedTimers);
  }, 1000);

  return () => clearInterval(interval);
}, [trades]);



useEffect(() => {
  // 🔔 When a trade completes, update user profile and profit
  const unsubscribe = tradingService.onTradeComplete(async (trade) => {
    console.log("Trade completed:", trade);

    // Refresh user balance
    await fetchUserProfile();

    // Refresh trades + total profit
    await fetchLatestTrades();
  });

  return () => unsubscribe();
}, [user?.id]);


  /** 🔹 Fetch user profile when logged in */
/** 🔹 Fetch user profile when logged in */
  // useEffect(() => {
  //   async function fetchUser() {
  //     if (!isLoggedIn) return;

  //     const token = authService.getSessionToken();
  //     if (!token) return;

  //     try {
  //       const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
  //         method: "GET",
  //         headers: {
  //           "Content-Type": "application/json",
  //           Authorization: `Bearer ${token}`,
  //         },
  //       });

  //       const data = await response.json();
  //       if (response.ok && data.user) {
  //         const fetchedUser: User = data.user;
  //         setUser(fetchedUser);
  //         setBalance(fetchedUser.balance || 0);
  //       }
  //     } catch (err) {
  //       console.error("Fetch user data error:", err);
  //     }
  //   }

  //   fetchUser();
  // }, [isLoggedIn, setUser]);

  const fetchedRef = useRef(false);

  useEffect(() => {
    async function fetchUser() {
      if (fetchedRef.current || !isLoggedIn) return; // 👈 block duplicate
      fetchedRef.current = true;

      const token = authService.getSessionToken();
      if (!token) return;

      try {
        const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        });

        const data = await response.json();
        if (response.ok && data.user) {
          const fetchedUser: User = data.user;
          setUser(fetchedUser);
          setBalance(fetchedUser.balance || 0);
          fetchLatestTrades();
        } else {
          console.error('Failed to fetch user data:', data.message || 'Unknown error');
        }
      } catch (err) {
        console.error('Fetch user data error:', err);
      }
    }

    fetchUser();
  }, [isLoggedIn]);


  

  /** 🔹 Load account, trades, orders when logged in */
  useEffect(() => {
    if (!isLoggedIn) return;

    setAccount(tradingService.getAccount());
    const tradeHistory = async () => {
      if (!user?.id) return;
      const history = await tradingService.getTradeHistory(user.id);
      setTrades(history);
    };
    tradeHistory();
    //fetchLatestTrades
    setTrades(tradingService.getTrades());
    setOrders(tradingService.getOrders());

    const unsubTrades = tradingService.onTradesUpdate(setTrades);
    const unsubAccount = tradingService.onAccountUpdate(setAccount);
    const unsubOrders = tradingService.onOrdersUpdate(setOrders);

    tradingService.updateTradePrice(crypto.symbol, crypto.current_price);
    tradingService.checkOrderExecution(crypto.symbol, crypto.current_price);

    return () => {
      unsubTrades();
      unsubAccount();
      unsubOrders();
    };
  }, [isLoggedIn, crypto.symbol, crypto.current_price]);
// useEffect(() => {
//   const unsubscribe = tradingService.onTradeComplete(async (trade) => {
//     console.log("Trade completed:", trade);

//     // 🔄 Fetch fresh user profile from backend
//     await fetchUserProfile();
//   });

//   return () => unsubscribe();
// }, []);
// useEffect(() => {
//   const unsubscribe = tradingService.onTradeComplete(async (trade) => {
//     console.log("Trade completed:", trade);
//     await fetchUserProfile();
//     await fetchLatestTrades(); // 👈 refresh history after completion
//   });

//   return () => unsubscribe();
// }, []);

// useEffect(() => {
//   // Listen for new trades
//   const unsubscribeCreated = tradingService.onTradeCreated(trade => {
//     setActiveTrades(prev => [trade, ...prev]);
//   });

//   // Listen for completed trades
//   const unsubscribeComplete = tradingService.onTradeComplete(trade => {
//     setActiveTrades(prev => prev.filter(t => t.id !== trade.id));
//     setCompletedTrades(prev => [trade, ...prev]);
//   });

//   return () => {
//     unsubscribeCreated();
//     unsubscribeComplete();
//   };
// }, []);

useEffect(() => {
  const unsubscribe = tradingService.onTradesUpdate((trades) => {
    setActiveTrades(trades.filter(t => t.status === "active"));
  });
  return unsubscribe;
}, []);

  const fetchUserProfile = async () => {
    const token = authService.getSessionToken();
    if (!token) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (response.ok && data.user) {
        const fetchedUser: User = data.user;
        setUser(fetchedUser);
        setBalance(fetchedUser.balance || 0);
      } else {
        console.error("Failed to fetch user data:", data.message || "Unknown error");
      }
    } catch (err) {
      console.error("Fetch user data error:", err);
    }
  };




  /** 🔹 Trade Execution */
// const handleTrade = async (type: "long" | "short") => {
//   if (!isLoggedIn) return setIsLoginOpen(true);
//   if (!user?.id) return notificationService.sendSystemUpdate("Error", "User not found");
//   if (!account || tradeAmount > user.balance) {
//     return notificationService.sendSystemUpdate("Error", "Insufficient balance");
//   }

//   setIsTrading(true);
//   try {
//     const newTrade = await tradingService.createTrade(
//       crypto.symbol,
//       type,
//       tradeAmount,
//       tradeDuration,
//       crypto.current_price,
//       false,
//       user.id
//     );

//     // 🚀 Immediately push to activeTrades
//     setActiveTrades(prev => [newTrade, ...prev]);

//     await notificationService.sendTradeUpdate(
//       type === "long" ? "buy" : "sell",
//       crypto.symbol,
//       tradeAmount,
//       crypto.current_price
//     );

//     // 🔄 Refresh balance
//     await fetchUserProfile();
//   } catch (error) {
//     await notificationService.sendSystemUpdate(
//       "Error",
//       error instanceof Error ? error.message : "Trade failed"
//     );
//   } finally {
//     setIsTrading(false);
//   }
// };


// const handleTrade = async (type: "long" | "short") => {
//   if (!isLoggedIn) return setIsLoginOpen(true);
//   if (!user?.id) return notificationService.sendSystemUpdate("Error", "User not found");
  // if (!account || tradeAmount > user.balance) {
  //   return notificationService.sendSystemUpdate("Error", "Insufficient balance");
  // }

//   setIsTrading(true);
//   try {
//     await tradingService.createTrade(
//       crypto.symbol,
//       type,
//       tradeAmount,
//       tradeDuration,
//       crypto.current_price,
//       false,
//       user.id
//     );

    // await notificationService.sendTradeUpdate(
    //   type === "long" ? "buy" : "sell",
    //   crypto.symbol,
    //   tradeAmount,
    //   crypto.current_price
    // );

//     // 🔄 Refresh balance
//     await fetchUserProfile();
//   } catch (error) {
//     await notificationService.sendSystemUpdate(
//       "Error",
//       error instanceof Error ? error.message : "Trade failed"
//     );
//   } finally {
//     setIsTrading(false);
//   }
// };

const handleTrade = async (type: "long" | "short") => {
  if (!isLoggedIn) return setIsLoginOpen(true);

  if (!user?.id) {
    return notificationService.sendSystemUpdate("Error", "User not found");
  }
  if (!account || tradeAmount > user.balance) {
    return notificationService.sendSystemUpdate("Error", "Insufficient balance");
  }

  setIsTrading(true);
  try {
    // Start auto trade
    await tradingService.starManulTrading(
      crypto.symbol,
      tradeAmount,
      type,
      tradeDuration,
      crypto.current_price,
      user?.id // ✅ guaranteed number
    );

    await notificationService.sendTradeUpdate(
      type === "long" ? "buy" : "sell",
      crypto.symbol,
      tradeAmount,
      crypto.current_price
    );

    // 🔄 refresh balance and
    await fetchUserProfile();
  } catch (error) {
    await notificationService.sendSystemUpdate(
      "Error",
      error instanceof Error ? error.message : "Trade failed"
    );
  } finally {
    setIsTrading(false);
  }
};

// Fetch latest 5 trades
// const fetchLatestTrades = async () => {
//   if (!user?.id) return;

//   try {
//     const history = await tradingService.getTradeHistory(user.id);
//     // Sort by createdAt descending and take top 5
//     const top5 = history
//       // .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
//       // .slice(0, 5);

//     setTrades(top5);
//   } catch (err) {
//     console.error('Failed to fetch transactions', err);
//   }
// };

// const fetchLatestTrades = async () => {
//   if (!user?.id) return;
//     // Load latest trades from backend
//   // tradingService.loadTradesFromBackend(user.id);

//   // // Optional: fetch account too
//   // tradingService.loadAccountFromBackend(user.id);


//   try {
//     const history = await tradingService.getTradeHistory(user.id);
//     // Take latest 10 trades
//     setTrades(history.slice(0, 100));
//     console.log("Fetched trades:", history); // debug
//   } catch (err) {
//     console.error("Failed to fetch trades", err);
//   }
// };
const fetchLatestTrades = async () => {
  if (!user?.id) return;
  const history = await tradingService.getTradeHistory(user.id);

  setTrades(history);

  // Calculate total profit from completed trades
  const profitSum = history
    .filter(trade => trade.status === "completed") // only completed
    .reduce((sum, trade) => sum + (trade.profit || 0), 0);

  setTotalProfit(profitSum);
};


  /** 🔹 Auto Trading */
/** 🔹 Auto Trading */
const handleAutoTrade = async () => {
  if (!isLoggedIn) return setIsLoginOpen(true);

  if (!user?.id) {
    return notificationService.sendSystemUpdate("Error", "User not found");
  }

  setIsTrading(true);
  try {
    // Start auto trade
    await tradingService.startAutoTrading(
      crypto.symbol,
      tradeAmount,
      tradeDuration,
      crypto.current_price,
      user.id // ✅ guaranteed number
    );

    await notificationService.sendSystemUpdate(
      "Auto Trade Started",
      `Auto trading ${crypto.symbol} for ${tradeDuration}s with $${tradeAmount}`
    );

    // 🔄 refresh balance and trades after auto trade
    await fetchUserProfile();
  } catch (error) {
    await notificationService.sendSystemUpdate(
      "Error",
      error instanceof Error ? error.message : "Auto trade failed"
    );
  } finally {
    setIsTrading(false);
  }
};



  /** 🔹 Create Limit/Stop/TP Order */
  const handleCreateOrder = async () => {
    if (!isLoggedIn) return setIsLoginOpen(true);

    try {
      await tradingService.createOrder({
        symbol: crypto.symbol,
        type: orderType,
        side: "buy",
        amount: tradeAmount,
        price: orderPrice,
      });

      setShowOrderModal(false);
      await notificationService.sendSystemUpdate(
        "Order Created",
        `${orderType} order created for ${crypto.symbol}`
      );
    } catch (error) {
      await notificationService.sendSystemUpdate(
        "Error",
        error instanceof Error ? error.message : "Order creation failed"
      );
    }
  };

  /** 🔹 Utils */
  const formatTimeRemaining = (trade: Trade) => {
    if (trade.status !== "active") return "";
    const startTime = new Date(trade.startTime).getTime();
    const endTime = startTime + trade.duration * 1000;
    const remaining = Math.max(0, endTime - Date.now());
    return `${Math.floor(remaining / 1000)}s`;
  };

  const getTradeStatusColor = (trade: Trade) => {
    if (trade.status === "active") return "text-blue-600 dark:text-blue-400";
    return trade.profit >= 0
      ? "text-green-600 dark:text-green-400"
      : "text-red-600 dark:text-red-400";
  };

  /** 🔹 Show login prompt if not logged in */
  if (!isLoggedIn) {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-4 mx-auto">
          <span className="text-gray-400 text-2xl">📈</span>
        </div>
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-2">
          Start Trading
        </h3>
        <p className="text-gray-500 dark:text-gray-400 mb-4">
          Sign in to access advanced trading features
        </p>
        <button
          onClick={() => setIsLoginOpen(true)}
          className="bg-yellow-400 hover:bg-yellow-500 text-black font-semibold py-2 px-6 rounded-lg transition-all hover-lift"
        >
          Sign In to Trade
        </button>
      </div>
    );
  }

    const [balanceVisible, setBalanceVisible] = useState(false); // 👈 balance hidden by default
    const toggleBalanceVisibility = () => setBalanceVisible(prev => !prev);

  return (
    <div className="space-y-6">
      {/* 🔹 Account Balance */}
      {account && (
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Balance</p>
              <p className="text-xl font-bold text-gray-800 dark:text-gray-100">
                {/* ${account.balance.toFixed(2)} */}
              <div className="flex items-center gap-2">
                <p className={`text-lg font-semibold ${
                  balanceVisible
                    ? "text-gray-800 dark:text-gray-100"
                    : "text-gray-500 dark:text-gray-400"
                }`}>
                  {balanceVisible ? `$${user?.balance.toFixed(2)}` : '****'}
                </p>
                <button
                  onClick={toggleBalanceVisibility}
                  className="text-black opacity-60 hover:opacity-100 transition-all dark:text-gray-300"
                  title={balanceVisible ? 'Hide Balance' : 'Show Balance'}
                >
                  {balanceVisible ? '👁️' : '🙈'}
                </button>
              </div>
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Total Profit
              </p>
              <p className={`text-xl font-bold  ${totalProfit >= 0 ? "text-green-600" : "text-red-600"}`}>
                ${totalProfit.toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      )}
            {/* Enhanced Chart */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
            {crypto.symbol.toUpperCase()} Chart
          </h3>
        </div>
        {/* 🔹 Controls */}
              {/* Chart Controls */}
                <div className="flex flex-wrap gap-2 mb-3">
                  {/* Timeframe Buttons */}
                  {["1m", "5m", "1h", "1d"].map((tf) => (
                    <button
                      key={tf}
                      onClick={() => setTimeframe(tf as any)}
                      className={`px-3 py-1 rounded-md text-sm ${
                        timeframe === tf
                          ? "bg-yellow-400 text-black font-semibold"
                          : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200"
                      }`}
                    >
                      {tf}
                    </button>
                  ))}

                  {/* Chart Type Buttons */}
                  {["candlestick", "line", "volume"].map((type) => (
                    <button
                      key={type}
                      onClick={() => setChartType(type as any)}
                      className={`px-3 py-1 rounded-md text-sm ${
                        chartType === type
                          ? "bg-blue-500 text-white font-semibold"
                          : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200"
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
        <TradingChart
          symbol={`${crypto.symbol.toUpperCase()}USDT`} // ✅ Binance style
          timeframe={timeframe}
          chartType={chartType}
          height={300}
        />

      </div>
      


      {/* 🔹 Trading Tabs */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
        <div className="flex border-b border-gray-200 dark:border-gray-700">
{[
  { key: "trade", label: "Quick Trade" },
  { key: "orders", label: "Orders" },
  { key: "history", label: "History" },
].map((tab) => (
<button
  key={tab.key}
  onClick={() => {
    setActiveTab(tab.key as any);
    if (tab.key === "history") {
      fetchLatestTrades();
    } 
  }}
  className={`flex-1 py-3 px-4 text-sm font-medium transition-colors ${
    activeTab === tab.key
      ? "text-yellow-600 border-b-2 border-yellow-400"
      : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
  }`}
>
  {tab.label}
</button>

))}

        </div>

        <div className="p-4">
          {activeTab === "trade" && (
            <div className="space-y-4">
              {/* 🔹 Trade Amount */}
              <div>
                <label className="block text-sm mb-2">Trade Amount (USD)</label>
                <input
                  type="number"
                  value={tradeAmount}
                  onChange={(e) => setTradeAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
                  min="10"
                  max={account?.balance || 0}
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Available: ${user?.balance.toFixed(2) || '0.00'}
                </p>
              </div>

              {/* 🔹 Duration */}
              <div>
                <label className="block text-sm mb-2">Trade Duration</label>
                <div className="grid grid-cols-4 gap-2">
                  {TRADE_DURATIONS.map((duration) => (
                    <button
                      key={duration}
                      onClick={() => setTradeDuration(duration as any)}
                      className={`py-2 px-3 rounded-lg text-sm font-medium ${
                        tradeDuration === duration
                          ? "bg-yellow-400 text-black"
                          : "bg-gray-100 dark:bg-gray-700 text-gray-600"
                      }`}
                    >
                      {duration}s
                    </button>
                  ))}
                </div>
              </div>

              {/* 🔹 Trade Buttons */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => handleTrade("long")}
                  disabled={isTrading}
                  className="bg-green-500 text-white py-3 px-4 rounded-lg"
                >
                  📈 LONG
                </button>
                <button
                  onClick={() => handleTrade("short")}
                  disabled={isTrading}
                  className="bg-red-500 text-white py-3 px-4 rounded-lg"
                >
                  📉 SHORT
                </button>
              </div>

              {/* 🔹 Auto Trade */}
              {/* <button
                onClick={handleAutoTrade}
                className="w-full bg-blue-500 text-white py-3 px-4 rounded-lg"
              >
                🤖 Auto Trade
              </button> */}
    <button
      onClick={handleAutoTrade}
      disabled={autoTradeInfo.count >= 3 || isTrading}
      className="w-full bg-blue-500 text-white py-3 px-4 rounded-lg"
    >
      {autoTradeInfo.count >= 3
        ? `🤖 Auto Trade Disabled (${formatTime(autoTradeInfo.remainingTime)})`
        : "🤖 Auto Trade"}
    </button>




              {/* 🔹 Create Order */}
              <button
                onClick={() => setShowOrderModal(true)}
                className="w-full bg-gray-500 text-white py-3 px-4 rounded-lg"
              >
                📋 Create Limit/Stop Order
              </button>
            </div>
          )}
{/* {activeTab === "orders" && (
  <div className="space-y-3">
    {activeTrades.length === 0 ? (
      <p className="text-center text-gray-500">No active trades</p>
    ) : (
      activeTrades.map((trade) => (
        <div
          key={trade.id}
          className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3"
        >
          <div className="flex justify-between mb-2">
            <div className="flex gap-2">
              <span
                className={`px-2 py-1 rounded text-xs ${
                  trade.type === "long"
                    ? "bg-green-100 text-green-600"
                    : "bg-red-100 text-red-600"
                }`}
              >
                {trade.type.toUpperCase()}
              </span>
              <span className="text-gray-800 dark:text-gray-100 font-medium">
                {trade.symbol.toUpperCase()}
              </span>
            </div>
            <div className="text-right">
<p className={`font-semibold ${getTradeStatusColor(trade)}`}>
  {trade.status === "active"
    ? <TradeCountdown trade={trade} />
    : `$${trade.profit.toFixed(2)}`}
</p>

              <p className="text-xs">
                {trade.status === "active"
                  ? "Active"
                  : `${trade.profitPercentage.toFixed(1)}%`}
              </p>
            </div>
          </div>
          <p className="text-xs text-gray-600 dark:text-gray-300">
            Entry: ${trade.entryPrice.toFixed(2)} | Current: ${trade.currentPrice.toFixed(2)} | Amount: ${trade.amount}
          </p>
        </div>
      ))
    )}
  </div>
)}


{activeTab === "history" && (
  <div className="space-y-3">
    {trades.length === 0 ? (
      <p className="text-center text-gray-500">No trade history yet</p>
    ) : (
      trades.slice(0, 10).map((trade) => (
        <div
          key={trade.id}
          className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3"
        >
          <div className="flex justify-between mb-2">
            <div className="flex gap-2">
              <span
                className={`px-2 py-1 rounded text-xs ${
                  trade.type === "long"
                    ? "bg-green-100 text-green-600"
                    : "bg-red-100 text-red-600"
                }`}
              >
                {trade.type.toUpperCase()}
              </span>
              <span>${trade.amount}</span>
            </div>
            <div className="text-right">
<p className={`font-semibold ${getTradeStatusColor(trade)}`}>
  {trade.status === "active"
    ? <TradeCountdown trade={trade} />
    : `$${trade.profit.toFixed(2)}`}
</p>

              <p className="text-xs">
                {trade.status === "active"
                  ? "Active"
                  : `${trade.profitPercentage.toFixed(1)}%`}
              </p>
            </div>
          </div>
          <p className="text-xs">
            Entry: ${trade.entryPrice.toFixed(2)} | Current: $
            {trade.currentPrice.toFixed(2)}
          </p>
        </div>
      ))
    )}
  </div>
)} */}

{activeTab === "orders" && (
  <div className="space-y-3">
    {activeTrades.length === 0 ? (
      <p className="text-center text-gray-500">No active trades</p>
    ) : (
      activeTrades.map((trade) => (
        <div
          key={trade.id}
          className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3"
        >
          <div className="flex justify-between mb-2">
            <div className="flex gap-2">
              <span
                className={`px-2 py-1 rounded text-xs ${
                  trade.type === "long"
                    ? "bg-green-100 text-green-600"
                    : "bg-red-100 text-red-600"
                }`}
              >
                {trade.type.toUpperCase()}
              </span>
              <span className="text-gray-800 dark:text-gray-100 font-medium">
                {trade.symbol.toUpperCase()}
              </span>
            </div>
            <div className="text-right">
              <p className={`font-semibold ${getTradeStatusColor(trade)}`}>
                <TradeCountdown trade={trade} />
              </p>
              <p className="text-xs">Active</p>
            </div>
          </div>
          <p className="text-xs text-gray-600 dark:text-gray-300">
            Entry: ${trade.entryPrice.toFixed(2)} | Current: $
            {trade.currentPrice.toFixed(2)} | Amount: ${trade.amount}
          </p>
        </div>
      ))
    )}
  </div>
)}

{activeTab === "history" && (
  <div className="space-y-3">
    {trades.filter((t) => t.status !== "active").length === 0 ? (
      <p className="text-center text-gray-500">No trade history yet</p>
    ) : (
      trades
        .filter((t) => t.status !== "active") // ✅ only completed/canceled
        .sort(
          (a, b) =>
            new Date(b.startTime).getTime() -
            new Date(a.startTime).getTime()
        )
        .slice(0, 10)
        .map((trade) => (
          <div
            key={trade.id}
            className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3"
          >
            <div className="flex justify-between mb-2">
              <div className="flex gap-2">
                <span
                  className={`px-2 py-1 rounded text-xs ${
                    trade.type === "long"
                      ? "bg-green-100 text-green-600"
                      : "bg-red-100 text-red-600"
                  }`}
                >
                  {trade.type.toUpperCase()}
                </span>
                <span>${trade.amount}</span>
              </div>
              <div className="text-right">
                <p className={`font-semibold ${getTradeStatusColor(trade)}`}>
                  ${trade.profit.toFixed(2)}
                </p>
                <p className="text-xs">
                  {trade.profitPercentage.toFixed(1)}%
                </p>
              </div>
            </div>
            <p className="text-xs">
              Entry: ${trade.entryPrice.toFixed(2)} | Current: $
              {trade.currentPrice.toFixed(2)}
            </p>
          </div>
        ))
    )}
  </div>
)}

        </div>
      </div>

      {/* 🔹 Order Modal */}
      {showOrderModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-sm w-full p-6">
            <h3 className="text-lg font-semibold mb-4">Create Order</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm mb-2">Order Type</label>
                <select
                  value={orderType}
                  onChange={(e) => setOrderType(e.target.value as any)}
                  className="w-full px-3 py-2 border rounded-lg"
                >
                  <option value="limit">Limit Order</option>
                  <option value="stop_loss">Stop Loss</option>
                  <option value="take_profit">Take Profit</option>
                </select>
              </div>
              <div>
                <label className="block text-sm mb-2">Price (USD)</label>
                <input
                  type="number"
                  value={orderPrice}
                  onChange={(e) => setOrderPrice(Number(e.target.value))}
                  className="w-full px-3 py-2 border rounded-lg"
                  step="0.01"
                />
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowOrderModal(false)}
                  className="flex-1 bg-gray-500 text-white py-2 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateOrder}
                  className="flex-1 bg-yellow-400 text-black py-2 rounded-lg"
                >
                  Create
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
