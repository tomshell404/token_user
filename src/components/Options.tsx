"use client";

import { useState } from 'react';
import { useNavigation } from './NavigationProvider';

interface OptionContract {
  id: string;
  underlying: string;
  type: 'call' | 'put';
  strikePrice: number;
  currentPrice: number;
  premium: number;
  expiry: string;
  volume: number;
  openInterest: number;
  impliedVolatility: number;
  delta: number;
  gamma: number;
  theta: number;
  vega: number;
}

const optionContracts: OptionContract[] = [
  {
    id: '1',
    underlying: 'BTC',
    type: 'call',
    strikePrice: 70000,
    currentPrice: 67450,
    premium: 1250,
    expiry: '2024-12-27',
    volume: 2.5,
    openInterest: 15.3,
    impliedVolatility: 0.68,
    delta: 0.35,
    gamma: 0.12,
    theta: -15.2,
    vega: 245.8
  },
  {
    id: '2',
    underlying: 'ETH',
    type: 'put',
    strikePrice: 3200,
    currentPrice: 3421,
    premium: 180,
    expiry: '2024-11-29',
    volume: 8.7,
    openInterest: 42.1,
    impliedVolatility: 0.72,
    delta: -0.28,
    gamma: 0.18,
    theta: -8.5,
    vega: 112.3
  },
  {
    id: '3',
    underlying: 'BTC',
    type: 'call',
    strikePrice: 65000,
    currentPrice: 67450,
    premium: 2850,
    expiry: '2025-01-31',
    volume: 1.2,
    openInterest: 8.9,
    impliedVolatility: 0.62,
    delta: 0.67,
    gamma: 0.08,
    theta: -12.8,
    vega: 298.4
  }
];

export default function Options() {
  const { setCurrentPage, isLoggedIn, setIsLoginOpen } = useNavigation();
  const [selectedContract, setSelectedContract] = useState<OptionContract | null>(null);
  const [tradeType, setTradeType] = useState<'buy' | 'sell'>('buy');
  const [quantity, setQuantity] = useState('');
  const [showTradeModal, setShowTradeModal] = useState(false);
  const [portfolioValue, setPortfolioValue] = useState(45780.50);
  const [totalPnL, setTotalPnL] = useState(2340.75);

  const handleTrade = (contract: OptionContract) => {
    if (!isLoggedIn) {
      setIsLoginOpen(true);
      return;
    }
    setSelectedContract(contract);
    setShowTradeModal(true);
  };

  const executeTrade = () => {
    if (!selectedContract || !quantity) return;

    const tradeValue = Number(quantity) * selectedContract.premium;
    alert(`${tradeType === 'buy' ? 'Bought' : 'Sold'} ${quantity} ${selectedContract.underlying} ${selectedContract.type} options for $${tradeValue.toFixed(2)}`);

    setShowTradeModal(false);
    setQuantity('');
    setSelectedContract(null);
  };

  const getMoneyness = (contract: OptionContract) => {
    const moneyness = contract.currentPrice / contract.strikePrice;
    if (contract.type === 'call') {
      if (moneyness > 1.05) return { label: 'ITM', color: 'text-green-600' };
      if (moneyness > 0.95) return { label: 'ATM', color: 'text-yellow-600' };
      return { label: 'OTM', color: 'text-red-600' };
    } else {
      if (moneyness < 0.95) return { label: 'ITM', color: 'text-green-600' };
      if (moneyness < 1.05) return { label: 'ATM', color: 'text-yellow-600' };
      return { label: 'OTM', color: 'text-red-600' };
    }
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
          <h1 className="text-lg font-bold text-gray-800 dark:text-gray-100">Options Trading</h1>
        </div>

        {/* Portfolio Stats */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="bg-blue-100 dark:bg-blue-900/20 rounded-lg p-3">
            <p className="text-xs text-blue-600 dark:text-blue-400">Portfolio Value</p>
            <p className="text-lg font-bold text-blue-800 dark:text-blue-300">
              ${portfolioValue.toLocaleString()}
            </p>
          </div>
          <div className="bg-green-100 dark:bg-green-900/20 rounded-lg p-3">
            <p className="text-xs text-green-600 dark:text-green-400">Total P&L</p>
            <p className="text-lg font-bold text-green-800 dark:text-green-300">
              +${totalPnL.toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* Options Chain */}
      <div className="p-4 space-y-3">
        <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3">Options Chain</h3>

        {optionContracts.map((contract) => {
          const moneyness = getMoneyness(contract);
          const daysToExpiry = Math.ceil((new Date(contract.expiry).getTime() - Date.now()) / (1000 * 60 * 60 * 24));

          return (
            <div
              key={contract.id}
              className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/20 rounded-full flex items-center justify-center">
                    <span className="font-bold text-purple-600 dark:text-purple-400">
                      {contract.underlying}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-800 dark:text-gray-100">
                      {contract.underlying} {contract.strikePrice.toLocaleString()} {contract.type.toUpperCase()}
                    </p>
                    <p className="text-xs text-gray-500">
                      Expires {contract.expiry} ({daysToExpiry} days)
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gray-800 dark:text-gray-100">
                    ${contract.premium.toLocaleString()}
                  </p>
                  <span className={`text-xs font-medium ${moneyness.color}`}>
                    {moneyness.label}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-3">
                <div>
                  <p className="text-xs text-gray-500">Current Price</p>
                  <p className="font-medium text-gray-800 dark:text-gray-100">
                    ${contract.currentPrice.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Volume</p>
                  <p className="font-medium text-gray-800 dark:text-gray-100">
                    {contract.volume} {contract.underlying}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Open Interest</p>
                  <p className="font-medium text-gray-800 dark:text-gray-100">
                    {contract.openInterest} {contract.underlying}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Implied Vol</p>
                  <p className="font-medium text-gray-800 dark:text-gray-100">
                    {(contract.impliedVolatility * 100).toFixed(1)}%
                  </p>
                </div>
              </div>

              {/* Greeks */}
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 mb-3">
                <p className="text-xs font-medium text-gray-600 dark:text-gray-300 mb-2">Greeks</p>
                <div className="grid grid-cols-4 gap-3 text-xs">
                  <div>
                    <p className="text-gray-500">Delta</p>
                    <p className="font-medium text-gray-800 dark:text-gray-100">
                      {contract.delta.toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500">Gamma</p>
                    <p className="font-medium text-gray-800 dark:text-gray-100">
                      {contract.gamma.toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500">Theta</p>
                    <p className="font-medium text-gray-800 dark:text-gray-100">
                      {contract.theta.toFixed(1)}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500">Vega</p>
                    <p className="font-medium text-gray-800 dark:text-gray-100">
                      {contract.vega.toFixed(1)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => {
                    setTradeType('buy');
                    handleTrade(contract);
                  }}
                  className="py-2 px-4 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition-all"
                >
                  Buy
                </button>
                <button
                  onClick={() => {
                    setTradeType('sell');
                    handleTrade(contract);
                  }}
                  className="py-2 px-4 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium transition-all"
                >
                  Sell
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Trade Modal */}
      {showTradeModal && selectedContract && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">
                {tradeType === 'buy' ? 'Buy' : 'Sell'} Option
              </h3>
              <button
                onClick={() => setShowTradeModal(false)}
                className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
                <div className="text-sm text-gray-600 dark:text-gray-300">Contract</div>
                <div className="font-medium text-gray-800 dark:text-gray-100">
                  {selectedContract.underlying} {selectedContract.strikePrice} {selectedContract.type.toUpperCase()}
                </div>
                <div className="text-sm text-gray-500">
                  Premium: ${selectedContract.premium}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Quantity (Contracts)
                </label>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="Enter quantity"
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
                />
              </div>

              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3">
                <div className="text-sm text-yellow-800 dark:text-yellow-200">
                  Total Cost: {' '}
                  <span className="font-medium">
                    ${quantity ? (Number(quantity) * selectedContract.premium).toFixed(2) : '0.00'}
                  </span>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowTradeModal(false)}
                  className="flex-1 py-3 px-4 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button
                  onClick={executeTrade}
                  disabled={!quantity}
                  className={`flex-1 py-3 px-4 rounded-lg font-medium text-white transition-all ${
                    tradeType === 'buy'
                      ? 'bg-green-500 hover:bg-green-600 disabled:bg-gray-400'
                      : 'bg-red-500 hover:bg-red-600 disabled:bg-gray-400'
                  }`}
                >
                  {tradeType === 'buy' ? 'Buy' : 'Sell'} Option
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
