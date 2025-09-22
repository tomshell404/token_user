"use client";

import { useState, useEffect } from 'react';
import { useNavigation } from './NavigationProvider';

interface ArbitrageOpportunity {
  id: string;
  asset: string;
  buyExchange: string;
  sellExchange: string;
  buyPrice: number;
  sellPrice: number;
  profit: number;
  profitPercentage: number;
  volume: number;
  status: 'active' | 'executing' | 'completed';
}

const mockOpportunities: ArbitrageOpportunity[] = [
  {
    id: '1',
    asset: 'BTC',
    buyExchange: 'Binance',
    sellExchange: 'Coinbase',
    buyPrice: 67340.50,
    sellPrice: 67458.20,
    profit: 117.70,
    profitPercentage: 0.17,
    volume: 1.5,
    status: 'active'
  },
  {
    id: '2',
    asset: 'ETH',
    buyExchange: 'Kraken',
    sellExchange: 'Binance',
    buyPrice: 3415.80,
    sellPrice: 3428.90,
    profit: 13.10,
    profitPercentage: 0.38,
    volume: 5.2,
    status: 'executing'
  },
  {
    id: '3',
    asset: 'USDT',
    buyExchange: 'Coinbase',
    sellExchange: 'Kraken',
    buyPrice: 1.0015,
    sellPrice: 1.0032,
    profit: 0.0017,
    profitPercentage: 0.17,
    volume: 10000,
    status: 'completed'
  }
];

export default function AIArbitrage() {
  const { setCurrentPage, isLoggedIn, setIsLoginOpen } = useNavigation();
  const [opportunities, setOpportunities] = useState<ArbitrageOpportunity[]>(mockOpportunities);
  const [totalProfit, setTotalProfit] = useState(847.32);
  const [isAutoTrading, setIsAutoTrading] = useState(false);
  const [selectedAmount, setSelectedAmount] = useState('1000');

  useEffect(() => {
    // Simulate real-time updates
    const interval = setInterval(() => {
      setOpportunities(prev => prev.map(opp => ({
        ...opp,
        buyPrice: opp.buyPrice + (Math.random() - 0.5) * 10,
        sellPrice: opp.sellPrice + (Math.random() - 0.5) * 10,
        profit: Math.random() * 200,
        profitPercentage: Math.random() * 0.5
      })));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const handleExecuteArbitrage = (opportunity: ArbitrageOpportunity) => {
    if (!isLoggedIn) {
      setIsLoginOpen(true);
      return;
    }

    setOpportunities(prev => prev.map(opp =>
      opp.id === opportunity.id
        ? { ...opp, status: 'executing' as const }
        : opp
    ));

    setTimeout(() => {
      setOpportunities(prev => prev.map(opp =>
        opp.id === opportunity.id
          ? { ...opp, status: 'completed' as const }
          : opp
      ));
      setTotalProfit(prev => prev + opportunity.profit);
    }, 3000);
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
          <h1 className="text-lg font-bold text-gray-800 dark:text-gray-100">AI Arbitrage</h1>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="bg-green-100 dark:bg-green-900/20 rounded-lg p-3">
            <p className="text-xs text-green-600 dark:text-green-400">Total Profit</p>
            <p className="text-lg font-bold text-green-800 dark:text-green-300">${totalProfit.toFixed(2)}</p>
          </div>
          <div className="bg-blue-100 dark:bg-blue-900/20 rounded-lg p-3">
            <p className="text-xs text-blue-600 dark:text-blue-400">Active Opportunities</p>
            <p className="text-lg font-bold text-blue-800 dark:text-blue-300">
              {opportunities.filter(o => o.status === 'active').length}
            </p>
          </div>
        </div>

        {/* Auto Trading Toggle */}
        <div className="flex items-center justify-between bg-gray-100 dark:bg-gray-700 rounded-lg p-3">
          <div>
            <p className="font-medium text-gray-800 dark:text-gray-100">Auto Trading</p>
            <p className="text-xs text-gray-500">Execute trades automatically</p>
          </div>
          <button
            onClick={() => setIsAutoTrading(!isAutoTrading)}
            className={`w-12 h-6 rounded-full transition-all ${
              isAutoTrading ? 'bg-green-500' : 'bg-gray-300'
            }`}
          >
            <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
              isAutoTrading ? 'translate-x-6' : 'translate-x-0.5'
            }`}></div>
          </button>
        </div>
      </div>

      {/* Investment Amount */}
      <div className="p-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Investment Amount (USD)
        </label>
        <input
          type="number"
          value={selectedAmount}
          onChange={(e) => setSelectedAmount(e.target.value)}
          className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
          placeholder="Enter amount"
        />
      </div>

      {/* Opportunities List */}
      <div className="p-4 space-y-3">
        <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3">Arbitrage Opportunities</h3>

        {opportunities.map((opportunity) => (
          <div
            key={opportunity.id}
            className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/20 rounded-full flex items-center justify-center">
                  <span className="font-bold text-orange-600 dark:text-orange-400">
                    {opportunity.asset}
                  </span>
                </div>
                <div>
                  <p className="font-medium text-gray-800 dark:text-gray-100">{opportunity.asset}</p>
                  <p className="text-xs text-gray-500">
                    {opportunity.buyExchange} → {opportunity.sellExchange}
                  </p>
                </div>
              </div>
              <div className={`px-2 py-1 rounded-full text-xs ${
                opportunity.status === 'active' ? 'bg-green-100 text-green-800' :
                opportunity.status === 'executing' ? 'bg-yellow-100 text-yellow-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {opportunity.status}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-3">
              <div>
                <p className="text-xs text-gray-500">Buy Price</p>
                <p className="font-medium text-gray-800 dark:text-gray-100">
                  ${opportunity.buyPrice.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Sell Price</p>
                <p className="font-medium text-gray-800 dark:text-gray-100">
                  ${opportunity.sellPrice.toLocaleString()}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-xs text-gray-500">Potential Profit</p>
                <p className="font-bold text-green-600">
                  ${opportunity.profit.toFixed(2)} ({opportunity.profitPercentage.toFixed(2)}%)
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500">Volume</p>
                <p className="font-medium text-gray-800 dark:text-gray-100">
                  {opportunity.volume} {opportunity.asset}
                </p>
              </div>
            </div>

            {opportunity.status === 'active' && (
              <button
                onClick={() => handleExecuteArbitrage(opportunity)}
                className="w-full py-2 px-4 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-all"
              >
                Execute Arbitrage
              </button>
            )}

            {opportunity.status === 'executing' && (
              <div className="w-full py-2 px-4 bg-yellow-500 text-white rounded-lg font-medium text-center">
                Executing...
              </div>
            )}
          </div>
        ))}
      </div>
    </main>
  );
}
