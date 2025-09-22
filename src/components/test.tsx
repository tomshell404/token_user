"use client";

import { useState, useEffect } from 'react';
import { tradingService, Trade, Order, TradingAccount } from '@/services/tradingService';
import { cryptoApi, CryptoCurrency } from '@/services/cryptoApi';
import { notificationService } from '@/services/notificationService';
import TradingChart from './TradingChart';
import { useTheme } from './ThemeProvider';
import { useNavigation } from './NavigationProvider';

const TRADE_DURATIONS = [30, 60, 120, 180];

export default function TradingInterface({ crypto }: { crypto: CryptoCurrency }) {
  const { isDarkMode } = useTheme();
  const { isLoggedIn, setIsLoginOpen } = useNavigation();
  const [account, setAccount] = useState<TradingAccount | null>(null);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [tradeAmount, setTradeAmount] = useState(100);
  const [tradeDuration, setTradeDuration] = useState<30 | 60 | 120 | 180>(60);
  const [orderType, setOrderType] = useState<'limit' | 'stop_loss' | 'take_profit'>('limit');
  const [orderPrice, setOrderPrice] = useState(crypto.current_price);
  const [isTrading, setIsTrading] = useState(false);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'trade' | 'orders' | 'history'>('trade');

  useEffect(() => {
    if (!isLoggedIn) return;

    // Load initial data
    setAccount(tradingService.getAccount());
    setTrades(tradingService.getTrades());
    setOrders(tradingService.getOrders());

    // Subscribe to updates
    const unsubscribeTrades = tradingService.onTradesUpdate(setTrades);
    const unsubscribeAccount = tradingService.onAccountUpdate(setAccount);
    const unsubscribeOrders = tradingService.onOrdersUpdate(setOrders);

    // Update trading service with current price
    tradingService.updateTradePrice(crypto.symbol, crypto.current_price);
    tradingService.checkOrderExecution(crypto.symbol, crypto.current_price);

    return () => {
      unsubscribeTrades();
      unsubscribeAccount();
      unsubscribeOrders();
    };
  }, [isLoggedIn, crypto.symbol, crypto.current_price]);

  const handleTrade = async (type: 'long' | 'short') => {
    if (!isLoggedIn) {
      setIsLoginOpen(true);
      return;
    }

    if (!account || tradeAmount > account.balance) {
      await notificationService.sendSystemUpdate('Error', 'Insufficient balance');
      return;
    }

    setIsTrading(true);
    try {
      await tradingService.createTrade(
        crypto.symbol,
        type,
        tradeAmount,
        tradeDuration,
        crypto.current_price
      );

      await notificationService.sendTradeUpdate(
        'buy',
        crypto.symbol,
        tradeAmount,
        crypto.current_price
      );
    } catch (error) {
      await notificationService.sendSystemUpdate('Error', error instanceof Error ? error.message : 'Trade failed');
    } finally {
      setIsTrading(false);
    }
  };

  const handleAutoTrade = async () => {
    if (!isLoggedIn) {
      setIsLoginOpen(true);
      return;
    }

    try {
      await tradingService.startAutoTrading(
        crypto.symbol,
        tradeAmount,
        tradeDuration,
        crypto.current_price
      );

      await notificationService.sendSystemUpdate(
        'Auto Trade Started',
        `Auto trading ${crypto.symbol} for ${tradeDuration}s with $${tradeAmount}`
      );
    } catch (error) {
      await notificationService.sendSystemUpdate('Error', error instanceof Error ? error.message : 'Auto trade failed');
    }
  };

  const handleCreateOrder = async () => {
    if (!isLoggedIn) {
      setIsLoginOpen(true);
      return;
    }

    try {
      await tradingService.createOrder({
        symbol: crypto.symbol,
        type: orderType,
        side: 'buy',
        amount: tradeAmount,
        price: orderPrice
      });

      setShowOrderModal(false);
      await notificationService.sendSystemUpdate('Order Created', `${orderType} order created for ${crypto.symbol}`);
    } catch (error) {
      await notificationService.sendSystemUpdate('Error', error instanceof Error ? error.message : 'Order creation failed');
    }
  };

  const formatTimeRemaining = (trade: Trade) => {
    if (trade.status !== 'active') return '';

    const startTime = new Date(trade.startTime).getTime();
    const endTime = startTime + (trade.duration * 1000);
    const remaining = Math.max(0, endTime - Date.now());

    return `${Math.floor(remaining / 1000)}s`;
  };

  const getTradeStatusColor = (trade: Trade) => {
    if (trade.status === 'active') return 'text-blue-600 dark:text-blue-400';
    return trade.profit >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400';
  };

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

  return (
    <div className="space-y-6">
      {/* Account Balance */}
      {account && (
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Balance</p>
              <p className="text-xl font-bold text-gray-800 dark:text-gray-100">
                ${account.balance.toFixed(2)}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Profit</p>
              <p className={`text-xl font-bold ${account.totalProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                ${account.totalProfit.toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Chart */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
            {crypto.symbol} Chart
          </h3>
          <div className="flex gap-2">
            <button className="px-3 py-1 bg-yellow-400 text-black rounded text-sm font-medium">
              Candlestick
            </button>
            <button className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded text-sm">
              Line
            </button>
          </div>
        </div>
        <TradingChart
          symbol={crypto.symbol}
          timeframe="1H"
          chartType="candlestick"
          height={300}
        />
      </div>

      {/* Trading Tabs */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
        <div className="flex border-b border-gray-200 dark:border-gray-700">
          {[
            { key: 'trade', label: 'Quick Trade' },
            { key: 'orders', label: 'Orders' },
            { key: 'history', label: 'History' }
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex-1 py-3 px-4 text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? 'text-yellow-600 border-b-2 border-yellow-400'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-4">
          {activeTab === 'trade' && (
            <div className="space-y-4">
              {/* Trade Amount */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Trade Amount (USD)
                </label>
                <input
                  type="number"
                  value={tradeAmount}
                  onChange={(e) => setTradeAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
                  min="10"
                  max={account?.balance || 1000}
                />
              </div>

              {/* Duration Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Trade Duration
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {TRADE_DURATIONS.map(duration => (
                    <button
                      key={duration}
                      onClick={() => setTradeDuration(duration as any)}
                      className={`py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                        tradeDuration === duration
                          ? 'bg-yellow-400 text-black'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                      }`}
                    >
                      {duration}s
                    </button>
                  ))}
                </div>
              </div>

              {/* Trading Buttons */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => handleTrade('long')}
                  disabled={isTrading}
                  className="bg-green-500 hover:bg-green-600 text-white font-semibold py-3 px-4 rounded-lg transition-all hover-lift disabled:opacity-50"
                >
                  📈 LONG
                </button>
                <button
                  onClick={() => handleTrade('short')}
                  disabled={isTrading}
                  className="bg-red-500 hover:bg-red-600 text-white font-semibold py-3 px-4 rounded-lg transition-all hover-lift disabled:opacity-50"
                >
                  📉 SHORT
                </button>
              </div>

              {/* Auto Trade Button */}
              <button
                onClick={handleAutoTrade}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-4 rounded-lg transition-all hover-lift"
              >
                🤖 Auto Trade (Always Win!)
              </button>

              {/* Create Order Button */}
              <button
                onClick={() => setShowOrderModal(true)}
                className="w-full bg-gray-500 hover:bg-gray-600 text-white font-semibold py-3 px-4 rounded-lg transition-all hover-lift"
              >
                📋 Create Limit/Stop Order
              </button>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-3">
              {orders.filter(o => o.status === 'pending').length === 0 ? (
                <p className="text-center text-gray-500 dark:text-gray-400 py-8">
                  No active orders
                </p>
              ) : (
                orders.filter(o => o.status === 'pending').map(order => (
                  <div key={order.id} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-800 dark:text-gray-100">
                          {order.type.toUpperCase()} {order.side.toUpperCase()}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          ${order.amount} at ${order.price}
                        </p>
                      </div>
                      <span className="px-2 py-1 bg-yellow-100 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400 rounded text-xs">
                        {order.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'history' && (
            <div className="space-y-3">
              {trades.slice(0, 10).map(trade => (
                <div key={trade.id} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        trade.type === 'long' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                      }`}>
                        {trade.type.toUpperCase()}
                      </span>
                      <span className="font-medium text-gray-800 dark:text-gray-100">
                        ${trade.amount}
                      </span>
                    </div>
                    <div className="text-right">
                      <p className={`font-semibold ${getTradeStatusColor(trade)}`}>
                        {trade.status === 'active' ? formatTimeRemaining(trade) : `$${trade.profit.toFixed(2)}`}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {trade.status === 'active' ? 'Active' : `${trade.profitPercentage.toFixed(1)}%`}
                      </p>
                    </div>
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Entry: ${trade.entryPrice.toFixed(2)} | Current: ${trade.currentPrice.toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Order Creation Modal */}
      {showOrderModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-sm w-full p-6">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">
              Create Order
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Order Type
                </label>
                <select
                  value={orderType}
                  onChange={(e) => setOrderType(e.target.value as any)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
                >
                  <option value="limit">Limit Order</option>
                  <option value="stop_loss">Stop Loss</option>
                  <option value="take_profit">Take Profit</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Price (USD)
                </label>
                <input
                  type="number"
                  value={orderPrice}
                  onChange={(e) => setOrderPrice(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
                  step="0.01"
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowOrderModal(false)}
                  className="flex-1 bg-gray-500 hover:bg-gray-600 text-white py-2 px-4 rounded-lg transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateOrder}
                  className="flex-1 bg-yellow-400 hover:bg-yellow-500 text-black py-2 px-4 rounded-lg transition-all"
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
