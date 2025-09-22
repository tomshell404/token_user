"use client";

import { useState, useEffect } from 'react';
import { useNavigation } from './NavigationProvider';

interface CryptoCurrency {
  symbol: string;
  name: string;
  price: number;
  icon: string;
  balance: number;
}

const cryptocurrencies: CryptoCurrency[] = [
  { symbol: 'BTC', name: 'Bitcoin', price: 67450.32, icon: '₿', balance: 0.0234 },
  { symbol: 'ETH', name: 'Ethereum', price: 3421.87, icon: 'Ξ', balance: 1.5678 },
  { symbol: 'USDT', name: 'Tether', price: 1.0002, icon: '₮', balance: 2500.00 },
  { symbol: 'BNB', name: 'Binance Coin', price: 634.21, icon: '🔥', balance: 5.2345 },
  { symbol: 'ADA', name: 'Cardano', price: 0.4567, icon: '🔺', balance: 1000.00 },
  { symbol: 'SOL', name: 'Solana', price: 145.78, icon: '☀️', balance: 12.5678 },
  { symbol: 'DOT', name: 'Polkadot', price: 7.89, icon: '⚫', balance: 45.6789 },
  { symbol: 'MATIC', name: 'Polygon', price: 0.8934, icon: '🔷', balance: 567.89 }
];

interface TradeHistory {
  id: string;
  fromSymbol: string;
  toSymbol: string;
  fromAmount: number;
  toAmount: number;
  rate: number;
  fee: number;
  timestamp: string;
  status: 'completed' | 'pending' | 'failed';
}

const mockTradeHistory: TradeHistory[] = [
  {
    id: '1',
    fromSymbol: 'BTC',
    toSymbol: 'ETH',
    fromAmount: 0.01,
    toAmount: 0.1967,
    rate: 19.67,
    fee: 0.25,
    timestamp: '2024-09-17T10:30:00Z',
    status: 'completed'
  },
  {
    id: '2',
    fromSymbol: 'USDT',
    toSymbol: 'BNB',
    fromAmount: 500,
    toAmount: 0.7883,
    rate: 0.00158,
    fee: 1.25,
    timestamp: '2024-09-16T15:45:00Z',
    status: 'completed'
  }
];

export default function FastTrade() {
  const { setCurrentPage, isLoggedIn, setIsLoginOpen } = useNavigation();
  const [fromCurrency, setFromCurrency] = useState<CryptoCurrency>(cryptocurrencies[0]);
  const [toCurrency, setToCurrency] = useState<CryptoCurrency>(cryptocurrencies[1]);
  const [fromAmount, setFromAmount] = useState('');
  const [toAmount, setToAmount] = useState('');
  const [slippage, setSlippage] = useState('0.5');
  const [isLoading, setIsLoading] = useState(false);
  const [tradeHistory, setTradeHistory] = useState<TradeHistory[]>(mockTradeHistory);
  const [activeTab, setActiveTab] = useState<'trade' | 'history'>('trade');

  const exchangeRate = fromCurrency.price / toCurrency.price;
  const tradeFee = 0.25; // 0.25% trading fee

  useEffect(() => {
    if (fromAmount && !isNaN(Number(fromAmount))) {
      const amount = Number(fromAmount);
      const fee = amount * (tradeFee / 100);
      const afterFee = amount - fee;
      const converted = afterFee * exchangeRate;
      setToAmount(converted.toFixed(6));
    } else {
      setToAmount('');
    }
  }, [fromAmount, fromCurrency, toCurrency, exchangeRate]);

  const handleSwapCurrencies = () => {
    const temp = fromCurrency;
    setFromCurrency(toCurrency);
    setToCurrency(temp);
    setFromAmount('');
    setToAmount('');
  };

  const handleTrade = async () => {
    if (!isLoggedIn) {
      setIsLoginOpen(true);
      return;
    }

    if (!fromAmount || Number(fromAmount) <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    if (Number(fromAmount) > fromCurrency.balance) {
      alert('Insufficient balance');
      return;
    }

    setIsLoading(true);

    // Simulate trade execution
    setTimeout(() => {
      const newTrade: TradeHistory = {
        id: Date.now().toString(),
        fromSymbol: fromCurrency.symbol,
        toSymbol: toCurrency.symbol,
        fromAmount: Number(fromAmount),
        toAmount: Number(toAmount),
        rate: exchangeRate,
        fee: Number(fromAmount) * (tradeFee / 100),
        timestamp: new Date().toISOString(),
        status: 'completed'
      };

      setTradeHistory(prev => [newTrade, ...prev]);
      alert(`Successfully swapped ${fromAmount} ${fromCurrency.symbol} for ${toAmount} ${toCurrency.symbol}`);
      setFromAmount('');
      setToAmount('');
      setIsLoading(false);
    }, 2000);
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  return (
    <main className="flex-1 bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3 mb-4">
          <button
            onClick={() => setCurrentPage('home')}
            className="w-8 h-8 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
          >
            ←
          </button>
          <h1 className="text-lg font-bold text-gray-800 dark:text-gray-100">Fast Trade</h1>
        </div>

        {/* Tabs */}
        <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
          <button
            onClick={() => setActiveTab('trade')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
              activeTab === 'trade'
                ? 'bg-blue-500 text-white'
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            Swap
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
              activeTab === 'history'
                ? 'bg-blue-500 text-white'
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            History
          </button>
        </div>
      </div>

      {activeTab === 'trade' && (
        <div className="p-4 space-y-4">
          {/* From Currency */}
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-gray-600 dark:text-gray-300">From</span>
              <span className="text-xs text-gray-500">
                Balance: {fromCurrency.balance} {fromCurrency.symbol}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <select
                value={fromCurrency.symbol}
                onChange={(e) => {
                  const currency = cryptocurrencies.find(c => c.symbol === e.target.value);
                  if (currency) setFromCurrency(currency);
                }}
                className="flex-none p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
              >
                {cryptocurrencies.map(crypto => (
                  <option key={crypto.symbol} value={crypto.symbol}>
                    {crypto.icon} {crypto.symbol}
                  </option>
                ))}
              </select>

              <input
                type="number"
                value={fromAmount}
                onChange={(e) => setFromAmount(e.target.value)}
                placeholder="0.00"
                className="flex-1 p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 text-right text-lg font-medium"
              />
            </div>

            <div className="mt-2 text-right">
              <span className="text-sm text-gray-500">
                ≈ ${fromAmount ? (Number(fromAmount) * fromCurrency.price).toFixed(2) : '0.00'}
              </span>
            </div>
          </div>

          {/* Swap Button */}
          <div className="flex justify-center">
            <button
              onClick={handleSwapCurrencies}
              className="w-10 h-10 bg-blue-500 hover:bg-blue-600 text-white rounded-full flex items-center justify-center transition-all hover:scale-110"
            >
              ↕️
            </button>
          </div>

          {/* To Currency */}
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-gray-600 dark:text-gray-300">To</span>
              <span className="text-xs text-gray-500">
                Balance: {toCurrency.balance} {toCurrency.symbol}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <select
                value={toCurrency.symbol}
                onChange={(e) => {
                  const currency = cryptocurrencies.find(c => c.symbol === e.target.value);
                  if (currency) setToCurrency(currency);
                }}
                className="flex-none p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
              >
                {cryptocurrencies.map(crypto => (
                  <option key={crypto.symbol} value={crypto.symbol}>
                    {crypto.icon} {crypto.symbol}
                  </option>
                ))}
              </select>

              <div className="flex-1 p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-100 text-right text-lg font-medium">
                {toAmount || '0.00'}
              </div>
            </div>

            <div className="mt-2 text-right">
              <span className="text-sm text-gray-500">
                ≈ ${toAmount ? (Number(toAmount) * toCurrency.price).toFixed(2) : '0.00'}
              </span>
            </div>
          </div>

          {/* Trade Details */}
          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-300">Exchange Rate</span>
                <span className="text-gray-800 dark:text-gray-100">
                  1 {fromCurrency.symbol} = {exchangeRate.toFixed(6)} {toCurrency.symbol}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-300">Trading Fee ({tradeFee}%)</span>
                <span className="text-gray-800 dark:text-gray-100">
                  {fromAmount ? (Number(fromAmount) * (tradeFee / 100)).toFixed(6) : '0'} {fromCurrency.symbol}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-300">Slippage Tolerance</span>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={slippage}
                    onChange={(e) => setSlippage(e.target.value)}
                    className="w-16 p-1 text-xs border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100"
                    step="0.1"
                    min="0.1"
                    max="10"
                  />
                  <span className="text-gray-800 dark:text-gray-100">%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Swap Button */}
          <button
            onClick={handleTrade}
            disabled={!fromAmount || Number(fromAmount) <= 0 || Number(fromAmount) > fromCurrency.balance || isLoading}
            className="w-full py-4 px-4 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white rounded-lg font-medium text-lg transition-all"
          >
            {isLoading ? 'Swapping...' : `Swap ${fromCurrency.symbol} for ${toCurrency.symbol}`}
          </button>
        </div>
      )}

      {activeTab === 'history' && (
        <div className="p-4 space-y-3">
          <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3">Trade History</h3>

          {tradeHistory.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              No trades yet
            </div>
          ) : (
            tradeHistory.map((trade) => (
              <div
                key={trade.id}
                className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700"
              >
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="font-medium text-gray-800 dark:text-gray-100">
                      {trade.fromAmount} {trade.fromSymbol} → {trade.toAmount} {trade.toSymbol}
                    </p>
                    <p className="text-xs text-gray-500">
                      Rate: 1 {trade.fromSymbol} = {trade.rate.toFixed(6)} {trade.toSymbol}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      trade.status === 'completed' ? 'bg-green-100 text-green-800' :
                      trade.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {trade.status}
                    </span>
                  </div>
                </div>

                <div className="flex justify-between text-xs text-gray-500">
                  <span>{formatTime(trade.timestamp)}</span>
                  <span>Fee: {trade.fee.toFixed(6)} {trade.fromSymbol}</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </main>
  );
}
