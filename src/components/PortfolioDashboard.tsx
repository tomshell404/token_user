"use client";

import { useState, useEffect } from 'react';
import { portfolioService, PortfolioHolding, PortfolioStats } from '@/services/portfolioService';
import { cryptoApi, CryptoCurrency } from '@/services/cryptoApi';
import TradingChart from './TradingChart';
import { useTheme } from './ThemeProvider';
import { useNavigation } from './NavigationProvider';



const API_BASE_URL = 'http://192.168.8.100/token-trade-clone/backend';


export default function PortfolioDashboard() {
  const { isDarkMode } = useTheme();
  
  const { isLoggedIn, setIsLoginOpen, user } = useNavigation();
  const [holdings, setHoldings] = useState<PortfolioHolding[]>([]);
  const [stats, setStats] = useState<PortfolioStats | null>(null);
  const [selectedHolding, setSelectedHolding] = useState<PortfolioHolding | null>(null);
  const [performanceData, setPerformanceData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'holdings' | 'performance' | 'analytics'>('overview');
  const [timeframe, setTimeframe] = useState<"1m" | "5m" | "1h" | "1d">("1h");
  const [chartType, setChartType] = useState<"candlestick" | "line" | "volume">("candlestick");
  const [totalTrades, setTotalTrades] = useState<number>(0);
  const [todaysPL, setTodaysPL] = useState<number>(0);
  const [tradeVolume, setTradeVolume] = useState<number>(0);
  const [totalDeposit, setTotalDeposit] = useState<number>(0);
  const [volumePercent, setVolumePercent] = useState<number>(0); // ✅ Add this
  const [totalProfitLossPercent, setTotalProfitLossPercent] = useState<number>(0);

  
  useEffect(() => {
    if (!isLoggedIn) return;

    const loadPortfolioData = () => {
      const portfolioHoldings = portfolioService.getHoldings();
      const portfolioStats = portfolioService.getPortfolioStats();
      const performance = portfolioService.getPerformanceHistory(30);

      setHoldings(portfolioHoldings);
      setStats(portfolioStats);
      setPerformanceData(performance);
      setIsLoading(false);
    };

    loadPortfolioData();

    // Set up real-time updates
    const unsubscribe = portfolioService.onPortfolioUpdate(() => {
      loadPortfolioData();
    });

    // Update prices from crypto API
    const updatePrices = async () => {
      try {
        const cryptoData = await cryptoApi.getTopCryptocurrencies(50);
        const priceData = cryptoData.map(crypto => ({
          symbol: crypto.symbol,
          price: crypto.current_price,
          image: crypto.image,
        }));
        portfolioService.updatePrices(priceData);
      } catch (error) {
        console.error('Error updating portfolio prices:', error);
      }
    };

    updatePrices();
    const priceUpdateInterval = setInterval(updatePrices, 60000); // Update every minute

    return () => {
      unsubscribe();
      clearInterval(priceUpdateInterval);
    };
  }, [isLoggedIn]);


useEffect(() => {
  async function fetchTrades() {
    if (!isLoggedIn || !user?.id) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/trades.php?user_id=${user.id}`);
      if (!response.ok) throw new Error("Failed to fetch trades");

      const trades = await response.json();

      setTotalTrades(trades.length);

      const today = new Date().toISOString().split("T")[0];
      const todaysTrades = trades.filter((trade: { start_time: string; }) => trade.start_time.startsWith(today));
      const totalProfit = todaysTrades.reduce((sum: number, trade: { profit: string; }) => sum + parseFloat(trade.profit), 0);
      setTodaysPL(totalProfit);

      const totalVolume = trades.reduce((sum: number, trade: { amount: string; }) => sum + parseFloat(trade.amount), 0);
      setTradeVolume(totalVolume);

      // Assuming "Deposit" trades are either of type "recharge" or a specific flag
      const depositTrades = trades.filter((trade: { type: string; }) => trade.type === "recharge");
      const totalDeposits = depositTrades.reduce((sum: number, trade: { amount: string; }) => sum + parseFloat(trade.amount), 0);
      setTotalDeposit(totalDeposits);

    } catch (error) {
      console.error("Error fetching trades:", error);
    }
  }

  fetchTrades();
}, [isLoggedIn, user]);



useEffect(() => {
  async function fetchDeposits() {
    if (!isLoggedIn || !user?.id) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/total_deposit.php?user_id=${user.id}`);
      if (!response.ok) throw new Error("Failed to fetch transactions");

      const transactions = await response.json();

      // Only completed deposits
      const deposits = transactions.filter((tx: { type: string; status: string; }) => tx.type === "deposit" && tx.status === "completed");
      const total = deposits.reduce((sum: number, tx: { amount: string; }) => sum + parseFloat(tx.amount), 0);
      setTotalDeposit(total);

      // After fetching trades and deposits
      if (totalDeposit > 0) {
        setTotalProfitLossPercent((todaysPL / totalDeposit) * 100);
      } else {
        setTotalProfitLossPercent(0);
      }


    } catch (error) {
      console.error("Error fetching deposits:", error);
    }
  }

  fetchDeposits();
}, [isLoggedIn, user]);

  const percent = totalDeposit > 0 ? (tradeVolume / totalDeposit) * 100 : 0;
  // setVolumePercent(percent);


  if (!isLoggedIn) {
    return (
      <div className="flex-1 flex items-center justify-center px-4 py-6">
        <div className="text-center animate-fade-in">
          <div className="w-24 h-24 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-4 mx-auto">
            <span className="text-gray-400 text-3xl">📊</span>
          </div>
          <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-2">
            Portfolio Dashboard
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            Sign in to view your portfolio analytics and performance
          </p>
          <button
            onClick={() => setIsLoginOpen(true)}
            className="bg-yellow-400 hover:bg-yellow-500 text-black font-semibold py-3 px-6 rounded-full transition-all hover-lift"
          >
            Sign In
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex-1 px-4 py-6">
        <div className="space-y-6">
          {/* Loading skeleton */}
          <div className="grid grid-cols-2 gap-4">
            <div className="skeleton h-20 rounded-lg"></div>
            <div className="skeleton h-20 rounded-lg"></div>
          </div>
          <div className="skeleton h-64 rounded-lg"></div>
          <div className="space-y-3">
            <div className="skeleton h-16 rounded-lg"></div>
            <div className="skeleton h-16 rounded-lg"></div>
            <div className="skeleton h-16 rounded-lg"></div>
          </div>
        </div>
      </div>
    );
  }

  const tabs = [
    { key: 'overview', label: 'Overview', icon: '📊' },
    { key: 'holdings', label: 'Holdings', icon: '💼' },
    { key: 'performance', label: 'Performance', icon: '📈' },
    { key: 'analytics', label: 'Analytics', icon: '🔍' },
  ];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    const isPositive = value >= 0;
    return (
      <span className={isPositive ? 'price-up' : 'price-down'}>
        {isPositive ? '+' : ''}{value.toFixed(2)}%
      </span>
    );
  };

  const renderOverview = () => (
    <div className="space-y-6 animate-fade-in">
      {/* Portfolio Summary */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 hover-lift">
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Total Value</p>
          <p className="text-xl font-bold text-gray-800 dark:text-gray-100">
            ${tradeVolume.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
          <p className="text-sm">
            {formatPercentage(stats?.totalProfitLossPercentage || 0)}
          </p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 hover-lift">
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">P&L</p>
          {/* <p className={`text-xl font-bold ${(stats?.totalProfitLoss || 0) >= 0 ? 'price-up' : 'price-down'}`}> */}
          <p className={`text-xl font-bold ${(stats?.totalProfitLoss || 0) >= 0 ? 'price-up' : 'price-down'}`}>
            {/* {todaysPL >= 0 ? `+$${todaysPL.toFixed(2)}` : `-$${Math.abs(todaysPL).toFixed(2)}`} */}
            +${todaysPL.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Invested: $${totalDeposit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>
      </div>

      {/* Performance Chart */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">
          Portfolio Performance (30 Days)
        </h3>
        {/* <TradingChart
          symbol="Portfolio"
          timeframe="1D"
          chartType="line"
          height={200}
        /> */}
        <TradingChart
          symbol={`${"BTC".toUpperCase()}USDT`} // ✅ Binance style
          timeframe={timeframe}
          chartType={chartType}
          height={300}
        />
      </div>


      {/* Top Holdings */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">
          Top Holdings
        </h3>
        <div className="space-y-3">
          {holdings.slice(0, 3).map((holding) => (
            <div key={holding.id} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center">
                  <span className="text-black font-bold text-xs">
                    {holding.symbol.slice(0, 2)}
                  </span>
                </div>
                <div>
                  <p className="font-medium text-gray-800 dark:text-gray-100">
                    {holding.symbol}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {/* {holding.amount.toFixed(4)} */}
                    0.00
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-semibold text-gray-800 dark:text-gray-100">
                  {/* {formatCurrency(holding.totalValue)} */}
                  $0.00
                </p>
                <p className="text-xs">
                  {/* {formatPercentage(holding.profitLossPercentage)} */}
                  0.00%
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderHoldings = () => (
    <div className="space-y-4 animate-slide-up">
      {holdings.map((holding, index) => (
        <div
          key={holding.id}
          className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 hover-lift cursor-pointer transition-all"
          style={{ animationDelay: `${index * 0.1}s` }}
          onClick={() => setSelectedHolding(holding)}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-yellow-400 rounded-full flex items-center justify-center">
                <span className="text-black font-bold">
                  {holding.symbol.slice(0, 2)}
                </span>
              </div>
              <div>
                <p className="font-semibold text-gray-800 dark:text-gray-100">
                  {holding.symbol}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {holding.name}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-bold text-gray-800 dark:text-gray-100">
                {/* {formatCurrency(holding.totalValue)} */}
                {formatCurrency(0)}
              </p>
              <p className="text-sm">
                {/* {formatPercentage(holding.profitLossPercentage)} */}
                {formatPercentage(0)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-sm">
            <div>
              <p className="text-gray-500 dark:text-gray-400">Amount</p>
              <p className="font-medium text-gray-800 dark:text-gray-100">
                {holding.amount.toFixed(4)}
              </p>
            </div>
            <div>
              <p className="text-gray-500 dark:text-gray-400">Avg Buy</p>
              <p className="font-medium text-gray-800 dark:text-gray-100">
                {/* {formatCurrency(holding.averageBuyPrice)} */}
                {formatCurrency(0)}
              </p>
            </div>
            <div>
              <p className="text-gray-500 dark:text-gray-400">Current</p>
              <p className="font-medium text-gray-800 dark:text-gray-100">
                {/* {formatCurrency(holding.currentPrice)} */}
                {formatCurrency(0)}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderPerformance = () => {
    const riskMetrics = portfolioService.getRiskMetrics();

    return (
      <div className="space-y-6 animate-fade-in">
        {/* Risk Metrics */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Risk Score</p>
            <p className={`text-lg font-bold ${
              riskMetrics.riskScore === 'Low' ? 'text-green-600' :
              riskMetrics.riskScore === 'Medium' ? 'text-yellow-600' : 'text-red-600'
            }`}>
              {riskMetrics.riskScore}
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Sharpe Ratio</p>
            <p className="text-lg font-bold text-gray-800 dark:text-gray-100">
              {/* {riskMetrics.sharpeRatio.toFixed(2)} */}
              0.00
            </p>
          </div>
        </div>

        {/* Best/Worst Performers */}
        <div className="grid grid-cols-1 gap-4">
          {stats?.bestPerformer && (
            <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 border border-green-200 dark:border-green-800">
              <p className="text-xs text-green-600 dark:text-green-400 mb-1">Best Performer</p>
              <div className="flex justify-between items-center">
                <span className="font-semibold text-green-800 dark:text-green-200">
                  {stats.bestPerformer.symbol}
                </span>
                <span className="text-green-600 dark:text-green-400">
                  {/* +{stats.bestPerformer.profitLossPercentage.toFixed(2)}% */}
                  +0%
                </span>
              </div>
            </div>
          )}

          {stats?.worstPerformer && (
            <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-4 border border-red-200 dark:border-red-800">
              <p className="text-xs text-red-600 dark:text-red-400 mb-1">Worst Performer</p>
              <div className="flex justify-between items-center">
                <span className="font-semibold text-red-800 dark:text-red-200">
                  {stats.worstPerformer.symbol}
                </span>
                <span className="text-red-600 dark:text-red-400">
                  {/* {stats.worstPerformer.profitLossPercentage.toFixed(2)}% */}
                  0%
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderAnalytics = () => {
    const allocations = portfolioService.getAllocations();

    return (
      <div className="space-y-6 animate-slide-up">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">
            Asset Allocation
          </h3>
          <div className="space-y-3">
            {allocations.map((allocation) => (
              <div key={allocation.symbol} className="flex items-center justify-between">
                <span className="font-medium text-gray-800 dark:text-gray-100">
                  {allocation.symbol}
                </span>
                <div className="flex items-center gap-2">
                  <div className="w-24 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-yellow-400 h-2 rounded-full transition-all duration-300"
                      // style={{ width: `${allocation.percentage}%` }}
                      style={{ width: `${0}%` }}
                    ></div>
                  </div>
                  <span className="text-sm text-gray-600 dark:text-gray-400 w-12 text-right">
                    {/* {allocation.percentage.toFixed(1)}% */}
                    {0}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex-1 px-4 py-6">
      {/* Header */}
      <div className="mb-6 animate-fade-in">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-2">
          Portfolio Dashboard
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          Track your cryptocurrency investments and performance
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-2 mb-6 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as any)}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all hover-lift flex items-center gap-2 ${
              activeTab === tab.key
                ? 'bg-yellow-400 text-black'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            <span>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="min-h-[400px]">
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'holdings' && renderHoldings()}
        {activeTab === 'performance' && renderPerformance()}
        {activeTab === 'analytics' && renderAnalytics()}
      </div>
    </div>
  );
}
