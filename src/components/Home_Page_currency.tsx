"use client";

import Image from "next/image";
import { useState } from "react";
import { useNavigation } from './NavigationProvider';
import { useEffect } from "react";

const API_BASE_URL = 'http://192.168.8.100/token-trade-clone/backend';



// const features = [
//   { name: "AI Arbitrage", icon: "https://ext.same-assets.com/2253230233/1444801145.svg", description: "Smart trading" },
//   { name: "Mining pool", icon: "https://ext.same-assets.com/2253230233/1326737676.svg", description: "Earn rewards" },
//   { name: "IEO", icon: "https://ext.same-assets.com/2253230233/1409833388.svg", description: "Early access" },
//   { name: "Options", icon: "https://ext.same-assets.com/2253230233/4148907748.svg", description: "Advanced trading" },
//   { name: "Recharge", icon: "https://ext.same-assets.com/2253230233/1145345847.svg", description: "Add funds" },
//   { name: "Fast trade", icon: "https://ext.same-assets.com/2253230233/1260570680.svg", description: "Quick swap" },
//   { name: "Lending", icon: "https://ext.same-assets.com/2253230233/1712726277.svg", description: "Earn interest" },
//   { name: "Live Chat", icon: "https://ext.same-assets.com/2253230233/3707858581.svg", description: "Get support" }
// ];
const features = [
  {
    name: "AI Arbitrage",
    icon: "https://ext.same-assets.com/2253230233/1444801145.svg",
    description: "Smart trading"
  },
  {
    name: "Mining pool",
    icon: "https://ext.same-assets.com/2253230233/1326737676.svg",
    description: "Earn rewards"
  },
  {
    name: "P2P Trading",
    icon: "https://ext.same-assets.com/2253230233/1409833388.svg",
    description: "Buy & sell"
  },
  {
    name: "Options",
    icon: "https://ext.same-assets.com/2253230233/4148907748.svg",
    description: "Advanced trading"
  },
  {
    name: "Recharge",
    icon: "https://ext.same-assets.com/2253230233/1145345847.svg",
    description: "Add funds"
  },
    {
    name: "Transfer",
    icon: "https://ext.same-assets.com/2253230233/1145345847.svg",
    description: "Send money"
  },
  {
    name: "Fast trade",
    icon: "https://ext.same-assets.com/2253230233/1260570680.svg",
    description: "Quick swap"
  },
  {
    name: "Lending",
    icon: "https://ext.same-assets.com/2253230233/1712726277.svg",
    description: "Earn interest"
  },
  {
    name: "Live Chat",
    icon: "https://ext.same-assets.com/2253230233/3707858581.svg",
    description: "Get support"
  }
];

export default function HomePage() {
  const { setIsLoginOpen, isLoggedIn, user, setCurrentPage } = useNavigation();
  const [balanceVisible, setBalanceVisible] = useState(false); // 👈 balance hidden by default
  const [totalTrades, setTotalTrades] = useState<number>(0);
  const [todaysPL, setTodaysPL] = useState<number>(0);

const [selectedCurrency, setSelectedCurrency] = useState<'USD' | 'ETB' | 'BTC'>('USD');
const [currencyDropdownOpen, setCurrencyDropdownOpen] = useState(false);

const [exchangeRates, setExchangeRates] = useState<{ [key: string]: number }>({
  USD: 1,
  ETB: 57,   // default fallback
  BTC: 1 / 60000, // default fallback
});

useEffect(() => {
  const fetchExchangeRates = async () => {
    try {
      const response = await fetch('https://open.er-api.com/v6/latest/USD'); // Free API without API key
      const data = await response.json();
      if (data.result === 'success') {
        setExchangeRates({
          USD: 1,
          ETB: data.rates.ETB,
          BTC: 1 / data.rates.BTC, // assuming BTC price in USD
        });
      }
    } catch (error) {
      console.error('Error fetching exchange rates:', error);
    }
  };

  fetchExchangeRates();
}, []);

const convertBalance = (balance: number | undefined) => {
  if (!balance) return 0;
  return balance * (exchangeRates[selectedCurrency] ?? 1);
};

  


  const toggleBalanceVisibility = () => setBalanceVisible(prev => !prev);
        const handleLiveChatClick = () => {
        // Replace 'your_telegram_bot_username' with your actual Telegram bot/channel URL
        window.location.href = "https://t.me/+OUVUMv3Q0TgzZjY0";
      };

useEffect(() => {
  async function fetchTrades() {
    if (!isLoggedIn || !user?.id) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/trades.php?user_id=${user.id}`);
      if (!response.ok) throw new Error("Failed to fetch trades");

      const trades = await response.json();

      // Count total trades
      setTotalTrades(trades.length);

      // Calculate today's P&L
      const today = new Date().toISOString().split("T")[0]; // e.g., "2025-09-19"
      const todaysTrades = trades.filter((trade: { start_time: string; }) => trade.start_time.startsWith(today));
      const totalProfit = todaysTrades.reduce((sum: number, trade: { profit: string; }) => sum + parseFloat(trade.profit), 0);
      setTodaysPL(totalProfit);
      
    } catch (error) {
      console.error("Error fetching trades:", error);
    }
  }

  fetchTrades();
}, [isLoggedIn, user]);

  return (
    <main className="flex-1 px-4 py-6">
      {/* Welcome Section */}
      <div className="text-center mb-8 animate-fade-in">
        <div className="mb-6 flex justify-center">
          <div className="w-48 h-36 relative animate-bounce-subtle">
            <Image
              src="https://ext.same-assets.com/2253230233/2911592275.png"
              alt="Crypto Trading Illustration"
              fill
              className="object-contain"
              priority
            />
          </div>
        </div>

        <h1 className="text-2xl font-bold text-gray-800 mb-2 gradient-text">
          {isLoggedIn ? `Welcome back, ${user?.full_name}!` : 'Welcome Token Trade'}
        </h1>
        <p className="text-gray-500 mb-6 text-sm">
          Open transactions anytime, anywhere safely
        </p>

        {isLoggedIn ? (
          <div className="bg-gradient-to-r from-green-100 to-blue-100 rounded-lg p-4 max-w-sm mx-auto flex flex-col gap-2">
            {/* Label centered */}
            <p className="text-sm text-gray-600 text-center">Account Balance</p>

            {/* Balance + eye toggle */}
<div className="flex justify-center items-center gap-2 relative">
  {/* Balance */}
  <p className="text-xl font-bold text-gray-800">
    {balanceVisible ? `${convertBalance(user?.balance ?? 0).toFixed(2)}` : '****'}
  </p>

  {/* Currency Selector */}
  {balanceVisible && (
    <div className="relative inline-block">
      <button
        onClick={() => setCurrencyDropdownOpen((prev) => !prev)}
        className="text-xl font-bold text-gray-800 flex items-center gap-1 focus:outline-none"
      >
        {selectedCurrency} 
          <span className="text-sm font-normal text-gray-600">⌄</span>
      </button>

      {currencyDropdownOpen && (
        <ul className="absolute mt-1 w-20 rounded-md shadow-lg z-10 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700">
          {['USD', 'ETB', 'BTC'].map((cur) => (
            <li
              key={cur}
              onClick={() => {
                setSelectedCurrency(cur as 'USD' | 'ETB' | 'BTC');
                setCurrencyDropdownOpen(false);
              }}
              className={`px-4 py-1 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 ${
                selectedCurrency === cur ? 'font-bold text-blue-600' : ''
              }`}
            >
              {cur}
            </li>
          ))}
        </ul>
      )}
    </div>
  )}

  {/* Eye Toggle */}
  <button
    onClick={toggleBalanceVisibility}
    className="text-gray-800 opacity-60 hover:opacity-100 transition-all"
    title={balanceVisible ? "Hide Balance" : "Show Balance"}
  >
    {balanceVisible ? '👁️' : '🙈'}
  </button>
</div>


          </div>
        ) : (
          // <button
          //   onClick={() => setIsLoginOpen(true)}
          //   className="w-full max-w-sm bg-yellow-400 hover:bg-yellow-500 text-black font-semibold py-3 px-6 rounded-full transition-all hover-lift hover-scale"
          // >
          //   Log in
          // </button>
<button
  onClick={() => setCurrencyDropdownOpen((prev) => !prev)}
  className="flex items-center gap-1 focus:outline-none"
>
  <span className="text-xl font-bold text-gray-800">{selectedCurrency}</span>
  <span className="text-sm font-normal text-gray-600">▼</span>
</button>

        )}

      </div>

      {/* Features Grid */}
{/* 
      <div className="grid grid-cols-4 gap-3 mb-6 animate-slide-up">
        {features.map((feature, index) => (
          <div
            key={feature.name}
            className="flex flex-col items-center gap-2 group cursor-pointer"
            style={{ animationDelay: `${index * 0.1}s` }}
            // Add the onClick handler for "Live Chat"
            onClick={feature.name === "Live Chat" ? handleLiveChatClick : undefined}
          >
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center hover-lift group-hover:bg-blue-200 transition-all duration-300">
              <Image
                src={feature.icon}
                alt={feature.name}
                width={20}
                height={20}
                className="group-hover:scale-110 transition-transform duration-300"
              />
            </div>
            <span className="text-xs text-gray-600 text-center leading-tight group-hover:text-blue-600 transition-colors">
              {feature.name}
            </span>
          </div>
        ))}
      </div> */}


      {/* Features Grid */}
      <div className="grid grid-cols-4 gap-3 mb-6 animate-slide-up">
        {features.map((feature, index) => (
          <div
            key={feature.name}
            className="flex flex-col items-center gap-2 group cursor-pointer"
            style={{ animationDelay: `${index * 0.1}s` }}
            onClick={() => {
              switch (feature.name) {
                case 'AI Arbitrage':
                  setCurrentPage('ai-arbitrage');
                  break;
                case 'Mining pool':
                  setCurrentPage('mining-pool');
                  break;
                case 'P2P Trading':
                  setCurrentPage('p2p');
                  break;
                case 'Options':
                  setCurrentPage('options');
                  break;
                case 'Recharge':
                  setCurrentPage('recharge');
                  break;
                case 'Transfer':
                  setCurrentPage('transfer');
                  break;
                case 'Fast trade':
                  setCurrentPage('fast-trade');
                  break;
                case 'Lending':
                  setCurrentPage('lending');
                  break;
                case 'Live Chat':
                  setCurrentPage('live-chat');
                  break;
                default:
                  break;
              }
            }}
          >
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center hover-lift group-hover:bg-blue-200 transition-all duration-300">
              <Image
                src={feature.icon}
                alt={feature.name}
                width={20}
                height={20}
                className="group-hover:scale-110 transition-transform duration-300"
              />
            </div>
            <span className="text-xs text-gray-600 text-center leading-tight group-hover:text-blue-600 transition-colors">
              {feature.name}
            </span>
          </div>
        ))}
      </div>
      

      {/* Referral Banner */}
      <div className="bg-gradient-to-r from-yellow-400 via-yellow-300 to-blue-500 rounded-2xl p-6 mb-6 relative overflow-hidden hover-lift cursor-pointer animate-slide-up">
        <div className="relative z-10">
          <p className="text-black text-xs font-medium mb-1 opacity-80">TRADE AND EARN TOGETHER</p>
          <h2 className="text-black text-2xl font-bold mb-0 leading-tight">REFER</h2>
          <h2 className="text-black text-2xl font-bold mb-2 leading-tight">FRIENDS</h2>
          <p className="text-black text-sm font-medium">100 USDT Cash Voucher</p>
        </div>

        <div className="absolute right-4 top-1/2 -translate-y-1/2 animate-bounce-subtle">
          <Image
            src="https://ext.same-assets.com/2253230233/3571422194.png"
            alt="Phone with coins"
            width={90}
            height={90}
            className="object-contain"
          />
        </div>
      </div>

      {/* Quick Stats */}
      {isLoggedIn && (
        <div className="grid grid-cols-2 gap-4 animate-fade-in">
          <div className="bg-white rounded-lg p-4 border border-gray-200 hover-lift">
            <p className="text-xs text-gray-500 mb-1">Today's P&L</p>
            <p className="text-lg font-bold text-green-600">
              {todaysPL >= 0 ? `+$${todaysPL.toFixed(2)}` : `-$${Math.abs(todaysPL).toFixed(2)}`}
            </p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200 hover-lift">
            <p className="text-xs text-gray-500 mb-1">Total Trades</p>
            <p className="text-lg font-bold text-gray-800">{totalTrades}</p>
          </div>
        </div>
      )}
    </main>
  );
}
