"use client";

import { useState } from 'react';
import Image from 'next/image';
import { useNavigation } from './NavigationProvider';

interface P2PAd {
  id: string;
  type: 'buy' | 'sell';
  trader: {
    name: string;
    completedOrders: number;
    rating: number;
    avatar: string;
    isOnline: boolean;
  };
  asset: string;
  fiatCurrency: string;
  price: number;
  available: number;
  limit: {
    min: number;
    max: number;
  };
  paymentMethods: string[];
  completionRate: number;
}

// Sample P2P trading ads data
const sampleAds: P2PAd[] = [
  {
    id: '1',
    type: 'sell',
    trader: {
      name: 'CryptoKing88',
      completedOrders: 1247,
      rating: 4.9,
      avatar: 'https://ext.same-assets.com/2253230233/2931599877.png',
      isOnline: true,
    },
    asset: 'USDT',
    fiatCurrency: 'USD',
    price: 1.002,
    available: 50000,
    limit: {
      min: 50,
      max: 5000,
    },
    paymentMethods: ['Bank Transfer', 'PayPal', 'Wise'],
    completionRate: 98.5,
  },
  {
    id: '2',
    type: 'buy',
    trader: {
      name: 'TradeMaster',
      completedOrders: 892,
      rating: 4.8,
      avatar: 'https://ext.same-assets.com/2253230233/2931599877.png',
      isOnline: true,
    },
    asset: 'BTC',
    fiatCurrency: 'USD',
    price: 67450.00,
    available: 2.5,
    limit: {
      min: 1000,
      max: 50000,
    },
    paymentMethods: ['Bank Transfer', 'Zelle'],
    completionRate: 99.2,
  },
  {
    id: '3',
    type: 'sell',
    trader: {
      name: 'FastTrader',
      completedOrders: 2156,
      rating: 4.95,
      avatar: 'https://ext.same-assets.com/2253230233/2931599877.png',
      isOnline: false,
    },
    asset: 'ETH',
    fiatCurrency: 'USD',
    price: 3421.50,
    available: 15.8,
    limit: {
      min: 200,
      max: 10000,
    },
    paymentMethods: ['Bank Transfer', 'Cash App', 'Venmo'],
    completionRate: 97.8,
  },
  {
    id: '4',
    type: 'buy',
    trader: {
      name: 'ProTrader2024',
      completedOrders: 567,
      rating: 4.7,
      avatar: 'https://ext.same-assets.com/2253230233/2931599877.png',
      isOnline: true,
    },
    asset: 'USDT',
    fiatCurrency: 'EUR',
    price: 0.95,
    available: 25000,
    limit: {
      min: 100,
      max: 3000,
    },
    paymentMethods: ['SEPA Transfer', 'Revolut'],
    completionRate: 96.4,
  },
  {
    id: '5',
    type: 'sell',
    trader: {
      name: 'BlockchainBro',
      completedOrders: 1834,
      rating: 4.85,
      avatar: 'https://ext.same-assets.com/2253230233/2931599877.png',
      isOnline: true,
    },
    asset: 'BTC',
    fiatCurrency: 'USD',
    price: 67380.00,
    available: 1.2,
    limit: {
      min: 500,
      max: 25000,
    },
    paymentMethods: ['Bank Transfer', 'PayPal', 'Cashapp'],
    completionRate: 98.9,
  },
];

export default function P2PTrading() {
  const { setCurrentPage, isLoggedIn, setIsLoginOpen } = useNavigation();
  const [activeTab, setActiveTab] = useState<'buy' | 'sell'>('buy');
  const [selectedAsset, setSelectedAsset] = useState('USDT');
  const [selectedFiat, setSelectedFiat] = useState('USD');
  const [showTradeModal, setShowTradeModal] = useState(false);
  const [selectedAd, setSelectedAd] = useState<P2PAd | null>(null);
  const [tradeAmount, setTradeAmount] = useState('');

  const assets = ['USDT', 'BTC', 'ETH', 'BNB'];
  const fiats = ['USD', 'EUR', 'GBP', 'JPY'];

  const filteredAds = sampleAds.filter(ad =>
    ad.type === activeTab &&
    ad.asset === selectedAsset &&
    ad.fiatCurrency === selectedFiat
  );

  const handleTradeClick = (ad: P2PAd) => {
    if (!isLoggedIn) {
      setIsLoginOpen(true);
      return;
    }
    setSelectedAd(ad);
    setShowTradeModal(true);
  };

  const handleTrade = () => {
    // Simulate trade execution
    alert(`Trade initiated: ${activeTab === 'buy' ? 'Buying' : 'Selling'} ${tradeAmount} ${selectedAsset} for ${selectedFiat}`);
    setShowTradeModal(false);
    setTradeAmount('');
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
          <h1 className="text-lg font-bold text-gray-800 dark:text-gray-100">P2P Trading</h1>
        </div>

        {/* Buy/Sell Tabs */}
        <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1 mb-4">
          <button
            onClick={() => setActiveTab('buy')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
              activeTab === 'buy'
                ? 'bg-green-500 text-white'
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            Buy
          </button>
          <button
            onClick={() => setActiveTab('sell')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
              activeTab === 'sell'
                ? 'bg-red-500 text-white'
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            Sell
          </button>
        </div>

        {/* Asset and Fiat Selection */}
        <div className="flex gap-3">
          <select
            value={selectedAsset}
            onChange={(e) => setSelectedAsset(e.target.value)}
            className="flex-1 p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
          >
            {assets.map(asset => (
              <option key={asset} value={asset}>{asset}</option>
            ))}
          </select>
          <select
            value={selectedFiat}
            onChange={(e) => setSelectedFiat(e.target.value)}
            className="flex-1 p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
          >
            {fiats.map(fiat => (
              <option key={fiat} value={fiat}>{fiat}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Ads List */}
      <div className="p-4 space-y-3">
        {filteredAds.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            No {activeTab} orders available for {selectedAsset}/{selectedFiat}
          </div>
        ) : (
          filteredAds.map((ad) => (
            <div
              key={ad.id}
              className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all"
            >
              {/* Trader Info */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Image
                      src={ad.trader.avatar}
                      alt={ad.trader.name}
                      width={32}
                      height={32}
                      className="rounded-full"
                    />
                    {ad.trader.isOnline && (
                      <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-800 dark:text-gray-100">
                        {ad.trader.name}
                      </span>
                      <span className="text-yellow-500">
                        {'★'.repeat(Math.floor(ad.trader.rating))}
                      </span>
                      <span className="text-xs text-gray-500">
                        ({ad.trader.rating})
                      </span>
                    </div>
                    <div className="text-xs text-gray-500">
                      {ad.trader.completedOrders} orders • {ad.completionRate}% completion
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-gray-800 dark:text-gray-100">
                    {ad.price.toLocaleString()} {ad.fiatCurrency}
                  </div>
                  <div className="text-xs text-gray-500">
                    Available: {ad.available} {ad.asset}
                  </div>
                </div>
              </div>

              {/* Limits and Payment Methods */}
              <div className="mb-3">
                <div className="text-sm text-gray-600 dark:text-gray-300 mb-1">
                  Limit: {ad.limit.min.toLocaleString()} - {ad.limit.max.toLocaleString()} {ad.fiatCurrency}
                </div>
                <div className="flex flex-wrap gap-1">
                  {ad.paymentMethods.map((method, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs rounded"
                    >
                      {method}
                    </span>
                  ))}
                </div>
              </div>

              {/* Trade Button */}
              <button
                onClick={() => handleTradeClick(ad)}
                className={`w-full py-2 px-4 rounded-lg font-medium text-white transition-all hover:opacity-90 ${
                  activeTab === 'buy'
                    ? 'bg-green-500 hover:bg-green-600'
                    : 'bg-red-500 hover:bg-red-600'
                }`}
              >
                {activeTab === 'buy' ? 'Buy' : 'Sell'} {selectedAsset}
              </button>
            </div>
          ))
        )}
      </div>

      {/* Trade Modal */}
      {showTradeModal && selectedAd && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">
                {activeTab === 'buy' ? 'Buy' : 'Sell'} {selectedAsset}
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
                <div className="text-sm text-gray-600 dark:text-gray-300">Trading with</div>
                <div className="font-medium text-gray-800 dark:text-gray-100">
                  {selectedAd.trader.name}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Amount ({selectedFiat})
                </label>
                <input
                  type="number"
                  value={tradeAmount}
                  onChange={(e) => setTradeAmount(e.target.value)}
                  placeholder={`${selectedAd.limit.min} - ${selectedAd.limit.max}`}
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
                />
              </div>

              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3">
                <div className="text-sm text-yellow-800 dark:text-yellow-200">
                  You will {activeTab === 'buy' ? 'receive' : 'send'}: {' '}
                  <span className="font-medium">
                    {tradeAmount ? (Number(tradeAmount) / selectedAd.price).toFixed(6) : '0'} {selectedAsset}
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
                  onClick={handleTrade}
                  disabled={!tradeAmount || Number(tradeAmount) < selectedAd.limit.min || Number(tradeAmount) > selectedAd.limit.max}
                  className={`flex-1 py-3 px-4 rounded-lg font-medium text-white transition-all ${
                    activeTab === 'buy'
                      ? 'bg-green-500 hover:bg-green-600 disabled:bg-gray-400'
                      : 'bg-red-500 hover:bg-red-600 disabled:bg-gray-400'
                  }`}
                >
                  Confirm {activeTab === 'buy' ? 'Buy' : 'Sell'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
