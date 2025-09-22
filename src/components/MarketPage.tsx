"use client";

import { useState, useEffect } from 'react';
import { cryptoApi, CryptoCurrency } from '@/services/cryptoApi';
import { forexApi, ForexPair } from '@/services/forexApi';
import { notificationService } from '@/services/notificationService';
import TradingChart from './TradingChart';
import TradingInterface from './TradingInterface';
import { useTheme } from './ThemeProvider';

const categories = ['All', 'Favorites', 'Spot', 'Futures', 'Innovation'];

export default function MarketPage() {
  const { isDarkMode } = useTheme();
  const [marketType, setMarketType] = useState<'crypto' | 'forex'>('crypto');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [cryptoData, setCryptoData] = useState<CryptoCurrency[]>([]);
  const [forexData, setForexData] = useState<ForexPair[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCrypto, setSelectedCrypto] = useState<CryptoCurrency | null>(null);
  const [selectedForex, setSelectedForex] = useState<ForexPair | null>(null);
  const [showChart, setShowChart] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'market_cap' | 'price' | 'change' | 'volume'>('market_cap');
  const [priceAlerts, setPriceAlerts] = useState<{[symbol: string]: number}>({});
  const [timeframe, setTimeframe] = useState<"1m" | "5m" | "1h" | "1d">("1h");
  const [chartType, setChartType] = useState<"candlestick" | "line" | "volume">("candlestick");
  const [activeTab, setActiveTab] = useState<'overview' | 'trading'>('overview');

  useEffect(() => {
    if (marketType === 'crypto') {
      loadCryptoData();
    } else {
      loadForexData();
    }
    loadFavorites();

    // Set up real-time price updates
    if (marketType === 'crypto') {
      cryptoApi.onPriceUpdate((prices) => {
        setCryptoData(prices);
      });
      cryptoApi.startPriceUpdates(30000);
    } else {
      // Set up real-time forex updates
      const unsubscribe = forexApi.onPriceUpdate((prices) => {
        setForexData(prices);
      });
      forexApi.startRealTimeUpdates(10000); // Update every 10 seconds

      return () => {
        unsubscribe();
        forexApi.stopRealTimeUpdates();
      };
    }
  }, [marketType]);

  const loadCryptoData = async () => {
    setIsLoading(true);
    try {
      const data = await cryptoApi.getTopCryptocurrencies(50);
      setCryptoData(data);
    } catch (error) {
      console.error('Error loading crypto data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadForexData = async () => {
    setIsLoading(true);
    try {
      const data = await forexApi.getForexPairs();
      setForexData(data);
    } catch (error) {
      console.error('Error loading forex data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadFavorites = () => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(`${marketType}-favorites`);
      if (saved) {
        setFavorites(JSON.parse(saved));
      }
    }
  };

  const saveFavorites = (newFavorites: string[]) => {
    setFavorites(newFavorites);
    if (typeof window !== 'undefined') {
      localStorage.setItem(`${marketType}-favorites`, JSON.stringify(newFavorites));
    }
  };

  const toggleFavorite = (symbol: string) => {
    const newFavorites = favorites.includes(symbol)
      ? favorites.filter(f => f !== symbol)
      : [...favorites, symbol];
    saveFavorites(newFavorites);
  };

  const addPriceAlert = async (item: CryptoCurrency | ForexPair) => {
    const targetPrice = prompt(`Set price alert for ${item.symbol}. Current price: ${marketType === 'forex' ? item.current_price.toFixed(4) : `$${item.current_price.toFixed(2)}`}`);
    if (targetPrice && !isNaN(Number(targetPrice))) {
      const price = Number(targetPrice);
      const condition = price > item.current_price ? 'above' : 'below';

      if (marketType === 'crypto') {
        cryptoApi.addPriceAlert(item.symbol, price, condition);
      }

      setPriceAlerts(prev => ({ ...prev, [item.symbol]: price }));

      await notificationService.sendSystemUpdate(
        'Price Alert Set',
        `You'll be notified when ${item.symbol} goes ${condition} ${marketType === 'forex' ? price.toFixed(4) : `$${price.toFixed(2)}`}`
      );
    }
  };

  const filteredCryptoData = cryptoData
    .filter(crypto => {
      if (selectedCategory === 'Favorites') {
        return favorites.includes(crypto.symbol);
      }
      if (searchTerm) {
        return crypto.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
               crypto.symbol.toLowerCase().includes(searchTerm.toLowerCase());
      }
      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'price':
          return b.current_price - a.current_price;
        case 'change':
          return b.price_change_percentage_24h - a.price_change_percentage_24h;
        case 'volume':
          return b.total_volume - a.total_volume;
        default:
          return b.market_cap - a.market_cap;
      }
    });

  const filteredForexData = forexData
    .filter(pair => {
      if (selectedCategory === 'Favorites') {
        return favorites.includes(pair.symbol);
      }
      if (searchTerm) {
        return pair.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
               pair.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
               pair.base.toLowerCase().includes(searchTerm.toLowerCase()) ||
               pair.quote.toLowerCase().includes(searchTerm.toLowerCase());
      }
      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'price':
          return b.current_price - a.current_price;
        case 'change':
          return b.price_change_percentage_24h - a.price_change_percentage_24h;
        case 'volume':
          return b.volume_24h - a.volume_24h;
        default:
          return b.volume_24h - a.volume_24h;
      }
    });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const formatForexPrice = (price: number, symbol: string) => {
    // Different precision for different pairs
    if (symbol.includes('JPY')) {
      return price.toFixed(2);
    }
    return price.toFixed(4);
  };

  const formatVolume = (volume: number) => {
    if (volume >= 1e9) return `$${(volume / 1e9).toFixed(1)}B`;
    if (volume >= 1e6) return `$${(volume / 1e6).toFixed(1)}M`;
    if (volume >= 1e3) return `$${(volume / 1e3).toFixed(1)}K`;
    return `$${volume.toFixed(0)}`;
  };

  const getCryptoMarketStats = () => {
    const totalMarketCap = cryptoData.reduce((sum, crypto) => sum + crypto.market_cap, 0);
    const totalVolume = cryptoData.reduce((sum, crypto) => sum + crypto.total_volume, 0);
    const avgChange = cryptoData.reduce((sum, crypto) => sum + crypto.price_change_percentage_24h, 0) / cryptoData.length;

    return { totalMarketCap, totalVolume, avgChange };
  };



  const getForexMarketStats = () => {
    const totalVolume = forexData.reduce((sum, pair) => sum + pair.volume_24h, 0);
    const avgChange = forexData.reduce((sum, pair) => sum + pair.price_change_percentage_24h, 0) / forexData.length;
    const activePairs = forexData.filter(pair => pair.market_status === 'open').length;

    return { totalVolume, avgChange, activePairs };
  };

  const cryptoStats = getCryptoMarketStats();
  const forexStats = getForexMarketStats();

  // Chart view for selected item
  // if (showChart && (selectedCrypto || selectedForex)) {
  //   const selectedItem = selectedCrypto || selectedForex;
  //   return (
  //     <div className="flex-1 px-4 py-6">
  //       <div className="mb-4 flex items-center justify-between">
  //         <button
  //           onClick={() => {
  //             setShowChart(false);
  //             setSelectedCrypto(null);
  //             setSelectedForex(null);
  //           }}
  //           className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100"
  //         >
  //           ← Back to Market
  //         </button>
  //         <button
  //           onClick={() => toggleFavorite(selectedItem!.symbol)}
  //           className={`p-2 rounded-lg transition-colors ${
  //             favorites.includes(selectedItem!.symbol)
  //               ? 'text-yellow-500 bg-yellow-100 dark:bg-yellow-900/20'
  //               : 'text-gray-400 hover:text-yellow-500'
  //           }`}
  //         >
  //           ⭐
  //         </button>
  //       </div>
        
  //       {/* Tabs */}
  //       <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 mb-4">
  //         <div className="flex border-b border-gray-200 dark:border-gray-700">
  //           <button
  //             onClick={() => setActiveTab('overview')}
  //             className={`flex-1 py-3 px-4 text-sm font-medium transition-colors ${
  //               activeTab === 'overview'
  //                 ? 'text-yellow-600 border-b-2 border-yellow-400'
  //                 : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
  //             }`}
  //           >
  //             📊 Overview
  //           </button>
  //           <button
  //             onClick={() => setActiveTab('trading')}
  //             className={`flex-1 py-3 px-4 text-sm font-medium transition-colors ${
  //               activeTab === 'trading'
  //                 ? 'text-yellow-600 border-b-2 border-yellow-400'
  //                 : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
  //             }`}
  //           >
  //             🚀 Trading
  //           </button>
  //         </div>
  //       </div>

  //       {/* Tab Content */}
  //       {activeTab === 'overview' && (
  //         <div className="space-y-4">

  //         </div>
  //       )}
        
  //       {activeTab === 'trading' && selectedCrypto && (
  //         <TradingInterface crypto={selectedCrypto} /> // or whatever your Market type is
  //       )}




  //       <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 mb-4">
  //         <div className="flex items-center justify-between mb-4">
  //           <div className="flex items-center gap-3">
  //             <div className="w-12 h-12 bg-yellow-400 rounded-full flex items-center justify-center">
  //               <span className="text-black font-bold">
  //                 {marketType === 'crypto'
  //                   ? selectedItem!.symbol.slice(0, 2)
  //                   : selectedItem!.symbol.split('/')[0]
  //                 }
  //               </span>
  //             </div>
  //             <div>
  //               <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100">
  //                 {marketType === 'crypto' ? (selectedItem as CryptoCurrency).name : (selectedItem as ForexPair).name}
  //               </h1>
  //               <p className="text-gray-500 dark:text-gray-400">{selectedItem!.symbol}</p>
  //             </div>
  //           </div>
  //           <div className="text-right">
  //             <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">
  //               {marketType === 'crypto'
  //                 ? formatCurrency(selectedItem!.current_price)
  //                 : formatForexPrice(selectedItem!.current_price, selectedItem!.symbol)
  //               }
  //             </p>
  //             <p className={`text-sm ${
  //               selectedItem!.price_change_percentage_24h >= 0 ? 'price-up' : 'price-down'
  //             }`}>
  //               {selectedItem!.price_change_percentage_24h >= 0 ? '+' : ''}
  //               {selectedItem!.price_change_percentage_24h.toFixed(2)}%
  //             </p>
  //           </div>
  //         </div>

  //         <div className="grid grid-cols-2 gap-4 mb-4">
  //           {marketType === 'crypto' ? (
  //             <>
  //               <div>
  //                 <p className="text-xs text-gray-500 dark:text-gray-400">Market Cap</p>
  //                 <p className="font-semibold text-gray-800 dark:text-gray-100">
  //                   {formatVolume((selectedItem as CryptoCurrency).market_cap)}
  //                 </p>
  //               </div>
  //               <div>
  //                 <p className="text-xs text-gray-500 dark:text-gray-400">24h Volume</p>
  //                 <p className="font-semibold text-gray-800 dark:text-gray-100">
  //                   {formatVolume((selectedItem as CryptoCurrency).total_volume)}
  //                 </p>
  //               </div>
  //             </>
  //           ) : (
  //             <>

  //               <div>
  //                 <p className="text-xs text-gray-500 dark:text-gray-400">24h High</p>
  //                 <p className="font-semibold text-gray-800 dark:text-gray-100">
  //                   {formatForexPrice((selectedItem as ForexPair).high_24h, selectedItem!.symbol)}
  //                 </p>
  //               </div>
  //               <div>
  //                 <p className="text-xs text-gray-500 dark:text-gray-400">24h Low</p>
  //                 <p className="font-semibold text-gray-800 dark:text-gray-100">
  //                   {formatForexPrice((selectedItem as ForexPair).low_24h, selectedItem!.symbol)}
  //                 </p>
  //               </div>
  //               <div>
  //                 <p className="text-xs text-gray-500 dark:text-gray-400">Spread</p>
  //                 <p className="font-semibold text-gray-800 dark:text-gray-100">
  //                   {(selectedItem as ForexPair).spread.toFixed(4)} pips
  //                 </p>
  //               </div>
  //               <div>
  //                 <p className="text-xs text-gray-500 dark:text-gray-400">Pip Value</p>
  //                 <p className="font-semibold text-gray-800 dark:text-gray-100">
  //                   ${(selectedItem as ForexPair).pip_value.toFixed(2)}
  //                 </p>
  //               </div>
  //             </>
  //           )}
  //         </div>

  //         <button
  //           onClick={() => addPriceAlert(selectedItem!)}
  //           className="w-full bg-yellow-400 hover:bg-yellow-500 text-black font-semibold py-2 px-4 rounded-lg transition-all hover-lift mb-4"
  //         >
  //           🔔 Set Price Alert
  //         </button>
  //       </div>

  //       <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
  //             {/* Chart Controls */}
  //               <div className="flex flex-wrap gap-2 mb-3">
  //                 {/* Timeframe Buttons */}
  //                 {["1m", "5m", "1h", "1d"].map((tf) => (
  //                   <button
  //                     key={tf}
  //                     onClick={() => setTimeframe(tf as any)}
  //                     className={`px-3 py-1 rounded-md text-sm ${
  //                       timeframe === tf
  //                         ? "bg-yellow-400 text-black font-semibold"
  //                         : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200"
  //                     }`}
  //                   >
  //                     {tf}
  //                   </button>
  //                 ))}

  //                 {/* Chart Type Buttons */}
  //                 {["candlestick", "line", "volume"].map((type) => (
  //                   <button
  //                     key={type}
  //                     onClick={() => setChartType(type as any)}
  //                     className={`px-3 py-1 rounded-md text-sm ${
  //                       chartType === type
  //                         ? "bg-blue-500 text-white font-semibold"
  //                         : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200"
  //                     }`}
  //                   >
  //                     {type}
  //                   </button>
  //                 ))}
  //               </div>

  //               <TradingChart
  //                 symbol={`${selectedItem!.symbol.toUpperCase()}USDT`}
  //                 timeframe={timeframe}    // ✅ dynamic
  //                 chartType={chartType}    // ✅ dynamic
  //                 height={300}
  //               />
  //       </div>
  //     </div>
  //   );


  // }
// Chart view for selected item
if (showChart && (selectedCrypto || selectedForex)) {
  const selectedItem = selectedCrypto || selectedForex;

  return (
    <div className="flex-1 px-4 py-6">
      <div className="mb-4 flex items-center justify-between">
        <button
          onClick={() => {
            setShowChart(false);
            setSelectedCrypto(null);
            setSelectedForex(null);
          }}
          className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100"
        >
          ← Back to Market
        </button>
        <button
          onClick={() => toggleFavorite(selectedItem!.symbol)}
          className={`p-2 rounded-lg transition-colors ${
            favorites.includes(selectedItem!.symbol)
              ? 'text-yellow-500 bg-yellow-100 dark:bg-yellow-900/20'
              : 'text-gray-400 hover:text-yellow-500'
          }`}
        >
          ⭐
        </button>
      </div>

      {/* Tabs */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 mb-4">
        <div className="flex border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex-1 py-3 px-4 text-sm font-medium transition-colors ${
              activeTab === 'overview'
                ? 'text-yellow-600 border-b-2 border-yellow-400'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            📊 Overview
          </button>
          <button
            onClick={() => setActiveTab('trading')}
            className={`flex-1 py-3 px-4 text-sm font-medium transition-colors ${
              activeTab === 'trading'
                ? 'text-yellow-600 border-b-2 border-yellow-400'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            🚀 Trading
          </button>
        </div>
      </div>

      {/* TradingInterface only for crypto in trading tab */}
      {activeTab === 'trading' && marketType === 'crypto' && selectedCrypto && (
        <TradingInterface crypto={selectedCrypto} />
      )}

      {/* Info + chart block for everything else (overview tab or forex) */}
      {!(activeTab === 'trading' && marketType === 'crypto') && (
        <>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 mb-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-yellow-400 rounded-full flex items-center justify-center">
                  <span className="text-black font-bold">
                    {marketType === 'crypto'
                      ? selectedItem!.symbol.slice(0, 2)
                      : selectedItem!.symbol.split('/')[0]
                    }
                  </span>
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100">
                    {marketType === 'crypto'
                      ? (selectedItem as CryptoCurrency).name
                      : (selectedItem as ForexPair).name}
                  </h1>
                  <p className="text-gray-500 dark:text-gray-400">{selectedItem!.symbol}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                  {marketType === 'crypto'
                    ? formatCurrency(selectedItem!.current_price)
                    : formatForexPrice(selectedItem!.current_price, selectedItem!.symbol)
                  }
                </p>
                <p className={`text-sm ${
                  selectedItem!.price_change_percentage_24h >= 0 ? 'price-up' : 'price-down'
                }`}>
                  {selectedItem!.price_change_percentage_24h >= 0 ? '+' : ''}
                  {selectedItem!.price_change_percentage_24h.toFixed(2)}%
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              {marketType === 'crypto' ? (
                <>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Market Cap</p>
                    <p className="font-semibold text-gray-800 dark:text-gray-100">
                      {formatVolume((selectedItem as CryptoCurrency).market_cap)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">24h Volume</p>
                    <p className="font-semibold text-gray-800 dark:text-gray-100">
                      {formatVolume((selectedItem as CryptoCurrency).total_volume)}
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">24h High</p>
                    <p className="font-semibold text-gray-800 dark:text-gray-100">
                      {formatForexPrice((selectedItem as ForexPair).high_24h, selectedItem!.symbol)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">24h Low</p>
                    <p className="font-semibold text-gray-800 dark:text-gray-100">
                      {formatForexPrice((selectedItem as ForexPair).low_24h, selectedItem!.symbol)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Spread</p>
                    <p className="font-semibold text-gray-800 dark:text-gray-100">
                      {(selectedItem as ForexPair).spread.toFixed(4)} pips
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Pip Value</p>
                    <p className="font-semibold text-gray-800 dark:text-gray-100">
                      ${(selectedItem as ForexPair).pip_value.toFixed(2)}
                    </p>
                  </div>
                </>
              )}
            </div>

            <button
              onClick={() => addPriceAlert(selectedItem!)}
              className="w-full bg-yellow-400 hover:bg-yellow-500 text-black font-semibold py-2 px-4 rounded-lg transition-all hover-lift mb-4"
            >
              🔔 Set Price Alert
            </button>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
            {/* Chart Controls */}
            <div className="flex flex-wrap gap-2 mb-3">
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
              symbol={`${selectedItem!.symbol.toUpperCase()}USDT`}
              timeframe={timeframe}
              chartType={chartType}
              height={300}
            />
          </div>
        </>
      )}
    </div>
  );
}

  return (
    <div className="flex-1 px-4 py-6">
      {/* Header */}
      <div className="mb-6 animate-fade-in">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-2">Market</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          Real-time {marketType === 'crypto' ? 'cryptocurrency' : 'forex'} prices
        </p>
      </div>

      {/* Market Type Selector */}
      <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1 mb-6">
        <button
          onClick={() => {
            setMarketType('crypto');
            setSearchTerm('');
            setFavorites([]);
          }}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
            marketType === 'crypto'
              ? 'bg-yellow-400 text-black'
              : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
          }`}
        >
          🪙 Cryptocurrency
        </button>
        <button
          onClick={() => {
            setMarketType('forex');
            setSearchTerm('');
            setFavorites([]);
          }}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
            marketType === 'forex'
              ? 'bg-yellow-400 text-black'
              : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
          }`}
        >
          💱 Forex
        </button>
      </div>

      {/* Market Stats */}
      {marketType === 'crypto' ? (
        <div className="grid grid-cols-3 gap-3 mb-6 animate-slide-up">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Market Cap</p>
            <p className="text-sm font-bold text-gray-800 dark:text-gray-100">
              {formatVolume(cryptoStats.totalMarketCap)}
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">24h Volume</p>
            <p className="text-sm font-bold text-gray-800 dark:text-gray-100">
              {formatVolume(cryptoStats.totalVolume)}
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Avg Change</p>
            <p className={`text-sm font-bold ${cryptoStats.avgChange >= 0 ? 'price-up' : 'price-down'}`}>
              {cryptoStats.avgChange >= 0 ? '+' : ''}{cryptoStats.avgChange.toFixed(2)}%
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-3 mb-6 animate-slide-up">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Daily Volume</p>
            <p className="text-sm font-bold text-gray-800 dark:text-gray-100">
              {formatVolume(forexStats.totalVolume)}
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Active Pairs</p>
            <p className="text-sm font-bold text-gray-800 dark:text-gray-100">
              {forexStats.activePairs}
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Avg Change</p>
            <p className={`text-sm font-bold ${forexStats.avgChange >= 0 ? 'price-up' : 'price-down'}`}>
              {forexStats.avgChange >= 0 ? '+' : ''}{forexStats.avgChange.toFixed(2)}%
            </p>
          </div>
        </div>
      )}

      {/* Search and Sort */}
      <div className="mb-4 space-y-3">
        <input
          type="text"
          placeholder={`Search ${marketType === 'crypto' ? 'cryptocurrencies' : 'currency pairs'}...`}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-yellow-400 focus:border-transparent outline-none"
        />

        <div className="flex gap-2 overflow-x-auto">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'market_cap' | 'price' | 'change' | 'volume')}
            className="px-3 py-1 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-sm"
          >
            {marketType === 'crypto' ? (
              <>
                <option value="market_cap">Market Cap</option>
                <option value="price">Price</option>
                <option value="change">24h Change</option>
                <option value="volume">Volume</option>
              </>
            ) : (
              <>
                <option value="volume">Volume</option>
                <option value="price">Price</option>
                <option value="change">24h Change</option>
              </>
            )}
          </select>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 mb-4 overflow-x-auto animate-slide-up">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all hover-lift ${
              selectedCategory === category
                ? 'bg-yellow-400 text-black'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            {category}
            {category === 'Favorites' && favorites.length > 0 && (
              <span className="ml-1 bg-yellow-500 text-black rounded-full px-1 text-xs">
                {favorites.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="space-y-3">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="skeleton h-16 rounded-lg"></div>
          ))}
        </div>
      )}

      {/* Trading Pairs List */}
      {!isLoading && marketType === 'crypto' && (
        <div className="space-y-3 animate-slide-up">
          {filteredCryptoData.map((crypto, index) => (
            <div
              key={crypto.id}
              className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 hover-lift cursor-pointer transition-all"
              style={{ animationDelay: `${index * 0.05}s` }}
              onClick={() => {
                setSelectedCrypto(crypto);
                setShowChart(true);
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-yellow-400 rounded-full flex items-center justify-center">
                    <span className="text-black font-bold text-sm">
                      {crypto.symbol.slice(0, 2)}
                    </span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-gray-800 dark:text-gray-100">
                        {crypto.symbol}/USDT
                      </p>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(crypto.symbol);
                        }}
                        className={`text-sm ${
                          favorites.includes(crypto.symbol) ? 'text-yellow-500' : 'text-gray-400'
                        }`}
                      >
                        ⭐
                      </button>
                      {priceAlerts[crypto.symbol] && (
                        <span className="text-xs bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 px-2 py-1 rounded-full">
                          Alert: ${priceAlerts[crypto.symbol]}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Vol {formatVolume(crypto.total_volume)}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="font-bold text-gray-800 dark:text-gray-100">
                    {formatCurrency(crypto.current_price)}
                  </p>
                  <p className={`text-sm font-medium ${
                    crypto.price_change_percentage_24h >= 0 ? 'price-up' : 'price-down'
                  }`}>
                    {crypto.price_change_percentage_24h >= 0 ? '+' : ''}
                    {crypto.price_change_percentage_24h.toFixed(2)}%
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Forex Pairs List */}
      {!isLoading && marketType === 'forex' && (
        <div className="space-y-3 animate-slide-up">
          {filteredForexData.map((pair, index) => (
            <div
              key={pair.id}
              className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 hover-lift cursor-pointer transition-all"
              style={{ animationDelay: `${index * 0.05}s` }}
              onClick={() => {
                setSelectedForex(pair);
                setShowChart(true);
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-400 rounded-full flex items-center justify-center">
                    <span className="text-black font-bold text-sm">
                      {pair.base}
                    </span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-gray-800 dark:text-gray-100">
                        {pair.symbol}
                      </p>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(pair.symbol);
                        }}
                        className={`text-sm ${
                          favorites.includes(pair.symbol) ? 'text-yellow-500' : 'text-gray-400'
                        }`}
                      >
                        ⭐
                      </button>
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        pair.market_status === 'open'
                          ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                          : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
                      }`}>
                        {pair.market_status}
                      </span>
                      {priceAlerts[pair.symbol] && (
                        <span className="text-xs bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 px-2 py-1 rounded-full">
                          Alert: {priceAlerts[pair.symbol]}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Vol {formatVolume(pair.volume_24h)} • Spread: {pair.spread.toFixed(4)}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="font-bold text-gray-800 dark:text-gray-100">
                    {formatForexPrice(pair.current_price, pair.symbol)}
                  </p>
                  <p className={`text-sm font-medium ${
                    pair.price_change_percentage_24h >= 0 ? 'price-up' : 'price-down'
                  }`}>
                    {pair.price_change_percentage_24h >= 0 ? '+' : ''}
                    {pair.price_change_percentage_24h.toFixed(2)}%
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* No Results */}
      {!isLoading && (
        (marketType === 'crypto' && filteredCryptoData.length === 0) ||
        (marketType === 'forex' && filteredForexData.length === 0)
      ) && (
        <div className="text-center py-12">
          <p className="text-gray-500 dark:text-gray-400">
            No {marketType === 'crypto' ? 'cryptocurrencies' : 'forex pairs'} found matching your criteria
          </p>
        </div>
      )}

      {/* Quick Trade Button */}
    <div className="fixed bottom-20 right-4">
      <button
        onClick={() => {
          if (!selectedCrypto && cryptoData.length > 0) {
            setSelectedCrypto(cryptoData[0]); // automatically select first crypto
          }
          setShowChart(true);       // open chart/trading view
          setActiveTab('trading');  // switch to Trading tab
        }}
        className={`bg-yellow-400 hover:bg-yellow-500 text-black font-semibold px-6 py-3 rounded-full shadow-lg hover-lift transition-all animate-pulse-glow`}
      >
        🚀 Quick Trade
      </button>
    </div>
    </div>
  );
}
