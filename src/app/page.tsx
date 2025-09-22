"use client";

import { useState } from 'react';
import Image from "next/image";
import { NavigationProvider, useNavigation } from '@/components/NavigationProvider';
import { ThemeProvider, useTheme } from '@/components/ThemeProvider';
import HomePage from '@/components/HomePage';
import MarketPage from '@/components/MarketPage';
import TransactionPage from '@/components/TransactionPage';
import PersonalPage from '@/components/PersonalPage';
import PortfolioDashboard from '@/components/PortfolioDashboard';
import NewsPage from '@/components/NewsPage';
import P2PTrading from '@/components/P2PTrading';
import AIArbitrage from '@/components/AIArbitrage';
import MiningPool from '@/components/MiningPool';
import Options from '@/components/Options';
import Recharge from '@/components/Recharge';
import Transfer from '@/components/Transfer';
import FastTrade from '@/components/FastTrade';
import Lending from '@/components/Lending';
import LiveChat from '@/components/LiveChat';

import LoginModal from '@/components/LoginModal';

function NotificationBadge() {
  const { unreadNotificationCount } = useNavigation();

  if (unreadNotificationCount === 0) return null;

  return (
    <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center notification-badge">
      <span className="text-white text-xs font-bold">
        {unreadNotificationCount > 9 ? '9+' : unreadNotificationCount}
      </span>
    </div>
  );
}
// function NotificationBadge() {
//   const { unreadNotificationCount } = useNavigation();

//   if (unreadNotificationCount === 0) return null;

//   return (
//     <div
//       className="
//         absolute -top-1 -right-1
//         w-3 h-3 text-[10px]   /* default for very small screens */
//         sm:w-4 sm:h-4 sm:text-xs  /* slightly larger on small+ */
//         md:w-5 md:h-5 md:text-sm  /* larger on medium+ */
//         bg-red-500 rounded-full flex items-center justify-center 
//         notification-badge
//       "
//     >
//       <span className="text-white font-bold leading-none">
//         {unreadNotificationCount > 9 ? '9+' : unreadNotificationCount}
//       </span>
//     </div>
//   );
// }

function HeaderControls() {
  const { isDarkMode, toggleDarkMode } = useTheme();
  const { notifications, markNotificationAsRead } = useNavigation();
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <div className="flex items-center gap-2">
      {/* Notifications */}
      <div className="relative">
        <button
          onClick={() => setShowNotifications(!showNotifications)}
          className="relative w-8 h-8 bg-yellow-400 rounded flex items-center justify-center hover-lift cursor-pointer"
        >
          <span className="text-black text-sm">🔔</span>
          <NotificationBadge />
        </button>

{showNotifications && (
  <div
    className="
      absolute right-0 top-10 
      w-72 sm:w-80 md:w-96   /* responsive widths */
      max-w-[90vw]           /* prevent overflow on very small screens */
      bg-white dark:bg-gray-800 
      border border-gray-200 dark:border-gray-700 
      rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto
    "
  >
    <div className="p-3 border-b border-gray-200 dark:border-gray-700">
      <h3 className="font-semibold text-gray-800 dark:text-gray-100">Notifications</h3>
    </div>
    <div className="divide-y divide-gray-200 dark:divide-gray-700">
      {notifications.slice(0, 10).map((notification) => (
        <div
          key={notification.id}
          className={`p-3 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer ${
            !notification.isRead ? 'bg-blue-50 dark:bg-blue-900/20' : ''
          }`}
          onClick={() => {
            markNotificationAsRead(notification.id);
            if (notification.actionUrl) {
              window.open(notification.actionUrl, '_blank');
            }
          }}
        >
          <div className="flex items-start gap-2">
            <div
              className={`w-2 h-2 rounded-full mt-2 ${
                notification.priority === 'high'
                  ? 'bg-red-500'
                  : notification.priority === 'medium'
                  ? 'bg-yellow-500'
                  : 'bg-blue-500'
              }`}
            ></div>
            <div className="flex-1">
              <p className="font-medium text-gray-800 dark:text-gray-100 text-sm">
                {notification.title}
              </p>
              <p className="text-gray-600 dark:text-gray-300 text-xs">
                {notification.message}
              </p>
              <p className="text-gray-400 text-xs mt-1">
                {new Date(notification.timestamp).toLocaleTimeString()}
              </p>
            </div>
          </div>
        </div>
      ))}
      {notifications.length === 0 && (
        <div className="p-6 text-center text-gray-500 dark:text-gray-400">
          No notifications yet
        </div>
      )}
    </div>
  </div>
)}

      </div>

      {/* Dark Mode Toggle */}
      <button
        onClick={toggleDarkMode}
        className="w-8 h-8 bg-yellow-400 rounded flex items-center justify-center hover-lift cursor-pointer"
      >
        <span className="text-black text-sm">{isDarkMode ? '☀️' : '🌙'}</span>
      </button>

      {/* Settings */}
      <button className="w-8 h-8 bg-yellow-400 rounded flex items-center justify-center hover-lift cursor-pointer">
        <span className="text-black text-sm">⚙️</span>
      </button>
    </div>
  );
}

function BottomNavigation() {
  const { currentPage, setCurrentPage } = useNavigation();

  const navItems = [
    {
      key: 'home' as const,
      label: 'Home',
      icon: 'https://ext.same-assets.com/2253230233/985869249.svg'
    },
    {
      key: 'market' as const,
      label: 'Market',
      icon: 'https://ext.same-assets.com/2253230233/4078511842.svg'
    },
    {
      key: 'news' as const,
      label: 'News',
      icon: '📰'
    },
    {
      key: 'portfolio' as const,
      label: 'Portfolio',
      icon: '📊'
    },
    {
      key: 'personal' as const,
      label: 'Personal',
      icon: 'https://ext.same-assets.com/2253230233/836580304.svg'
    },
  ];

  return (
    <nav className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 px-4 py-3 animate-slide-up">
      <div className="flex items-center justify-around">
        {navItems.map((item) => (
          <button
            key={item.key}
            onClick={() => setCurrentPage(item.key)}
            className={`flex flex-col items-center gap-1 transition-all hover-scale ${
              currentPage === item.key ? 'transform scale-105' : ''
            }`}
          >
            <div className="w-6 h-6 flex items-center justify-center">
              {item.key === 'portfolio' || item.key === 'news' ? (
                <span className={`text-lg transition-all ${
                  currentPage === item.key ? 'scale-110' : ''
                }`}>
                  {item.icon}
                </span>
              ) : (
                <Image
                  src={item.icon as string}
                  alt={item.label}
                  width={20}
                  height={20}
                  className={`transition-all ${
                    currentPage === item.key ? 'scale-110' : ''
                  }`}
                />
              )}
            </div>
            <span className={`text-xs font-medium transition-colors ${
              currentPage === item.key
                ? 'text-yellow-500'
                : 'text-gray-400 dark:text-gray-500'
            }`}>
              {item.label}
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
}

function AppContent() {
  const { currentPage } = useNavigation();

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage />;
      case 'market':
        return <MarketPage />;
      case 'news':
        return <NewsPage />;
      case 'portfolio':
        return <PortfolioDashboard />;
      case 'transaction':
        return <TransactionPage />;
      case 'personal':
        return <PersonalPage />;
      case 'p2p':
        return <P2PTrading />;
      case 'ai-arbitrage':
        return <AIArbitrage />;
      case 'mining-pool':
        return <MiningPool />;
      case 'options':
        return <Options />;
      case 'recharge':
        return <Recharge />;
      case 'transfer':
        return <Transfer />;
      case 'fast-trade':
        return <FastTrade />;
      case 'lending':
        return <Lending />;
      case 'live-chat':
        return <LiveChat />;

      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col max-w-md mx-auto lg:max-w-lg xl:max-w-xl transition-colors duration-300">
      {/* Header */}
      <header className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 animate-fade-in border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center hover-scale">
            <Image
              src="https://ext.same-assets.com/2253230233/2931599877.png"
              alt="Token Trade Logo"
              width={20}
              height={20}
              className="rounded-full"
            />
          </div>
          <span className="font-semibold text-gray-800 dark:text-gray-100">Token Trade</span>
        </div>

        <HeaderControls />
      </header>

      {/* Page Content */}
      <div className="flex-1 relative">
        <div className="absolute inset-0 overflow-auto">
          {renderPage()}
        </div>
      </div>

      {/* Bottom Navigation */}
      <BottomNavigation />

      {/* Login Modal */}
      <LoginModal />
    </div>
  );
}

export default function Home() {
  return (
    <ThemeProvider>
      <NavigationProvider>
        <AppContent />
      </NavigationProvider>
    </ThemeProvider>
  );
}
