"use client";

import { useState, useEffect, useRef } from 'react';
import { useNavigation } from './NavigationProvider';
import { useTheme } from './ThemeProvider';
import DepositWithdrawal from './DepositWithdrawal';
import { authService, User } from '@/services/authService';

type PersonalSection = 'main' | 'profile' | 'security' | 'payment' | 'trading' | 'referral' | 'support' | 'settings';

interface PaymentMethod {
  id: string;
  type: 'card' | 'bank' | 'crypto';
  name: string;
  details: string;
  isDefault: boolean;
  status: 'active' | 'expired' | 'pending';
}

interface TradingPreference {
  id: string;
  name: string;
  value: boolean | string | number;
  type: 'boolean' | 'select' | 'number';
  options?: string[];
}

export default function PersonalPage() {
  const { isLoggedIn, setIsLoginOpen, user, setUser, logout } = useNavigation();
  const [currentSection, setCurrentSection] = useState<PersonalSection>('main');
  const { isDarkMode, toggleDarkMode } = useTheme();
  const [activeTab, setActiveTab] = useState<'profile' | 'wallet' | 'settings'>('profile');
  const [balance, setBalance] = useState<number>(0);
  const [balanceVisible, setBalanceVisible] = useState(false); // 👈 balance hidden by default

  // const API_BASE_URL = 'http://localhost/token-trade-clone/backend';
  const API_BASE_URL = 'http://192.168.8.100/token-trade-clone/backend';


  const [profileData, setProfileData] = useState({
    name: user?.full_name || 'John Doe',
    email: 'john.doe@example.com',
    phone: '+1 (555) 123-4567',
    country: 'United States',
    timezone: 'UTC-5 (EST)',
    language: 'English'
  });

  const [securitySettings, setSecuritySettings] = useState({
    twoFactorEnabled: true,
    emailNotifications: true,
    smsNotifications: false,
    loginAlerts: true,
    tradingAlerts: true
  });

  const [paymentMethods] = useState<PaymentMethod[]>([
    {
      id: '1',
      type: 'card',
      name: 'Visa ****1234',
      details: 'Expires 12/26',
      isDefault: true,
      status: 'active'
    },
    {
      id: '2',
      type: 'bank',
      name: 'Chase Bank',
      details: 'Account ***4567',
      isDefault: false,
      status: 'active'
    },
    {
      id: '3',
      type: 'crypto',
      name: 'Bitcoin Wallet',
      details: 'bc1q...xyz',
      isDefault: false,
      status: 'active'
    }
  ]);

  const [tradingPreferences, setTradingPreferences] = useState<TradingPreference[]>([
    { id: '1', name: 'Auto Trading', value: false, type: 'boolean' },
    { id: '2', name: 'Risk Level', value: 'Medium', type: 'select', options: ['Low', 'Medium', 'High'] },
    { id: '3', name: 'Max Trade Amount', value: 1000, type: 'number' },
    { id: '4', name: 'Stop Loss %', value: 5, type: 'number' },
    { id: '5', name: 'Take Profit %', value: 10, type: 'number' },
    { id: '6', name: 'Email Trade Alerts', value: true, type: 'boolean' }
  ]);

  const [referralStats] = useState({
    totalReferrals: 12,
    activeReferrals: 8,
    totalEarned: 847.32,
    thisMonthEarned: 124.50,
    referralCode: 'JOHN2024',
    commissionRate: 20
  });


  // Fetch user profile on mount or when logged in
  // useEffect(() => {
  //   async function fetchUser() {
  //     if (!isLoggedIn) return;

  //     const token = authService.getSessionToken();
  //     if (!token) return;

  //     try {
  //       const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
  //         method: 'GET',
  //         headers: {
  //           'Content-Type': 'application/json',
  //           'Authorization': `Bearer ${token}`
  //         }
  //       });

  //       const data = await response.json();
  //       if (response.ok && data.user) {
  //         const fetchedUser: User = data.user;
  //         setUser(fetchedUser);
  //         setBalance(fetchedUser.balance || 0);
  //       } else {
  //         console.error('Failed to fetch user data:', data.message || 'Unknown error');
  //       }
  //     } catch (err) {
  //       console.error('Fetch user data error:', err);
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
        } else {
          console.error('Failed to fetch user data:', data.message || 'Unknown error');
        }
      } catch (err) {
        console.error('Fetch user data error:', err);
      }
    }

    fetchUser();
  }, [isLoggedIn]);


  const handleLogout = async () => {
    try {
      await logout(); // Calls authService.logout() + clears local state + localStorage
      setCurrentSection('main');
      console.log('Logged out successfully');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };
 
  const updateTradingPreference = (id: string, value: boolean | string | number) => {
    setTradingPreferences(prev => prev.map(pref =>
      pref.id === id ? { ...pref, value } : pref
    ));
  };

  const menuItems = [
    { icon: '👤', label: 'Profile Settings', description: 'Manage your account', section: 'profile' as PersonalSection },
    { icon: '🔒', label: 'Security', description: '2FA & password', section: 'security' as PersonalSection },
    { icon: '💳', label: 'Payment Methods', description: 'Cards & wallets', section: 'payment' as PersonalSection },
    { icon: '📊', label: 'Trading Preferences', description: 'Customize experience', section: 'trading' as PersonalSection },
    { icon: '🎁', label: 'Referral Program', description: 'Earn rewards', section: 'referral' as PersonalSection },
    { icon: '📞', label: 'Support', description: 'Get help', section: 'support' as PersonalSection },
    { icon: '⚙️', label: 'Settings', description: 'App preferences', section: 'settings' as PersonalSection },
  ];  

  const toggleBalanceVisibility = () => setBalanceVisible((prev) => !prev);

  if (!isLoggedIn) {
    return (
      <div className="flex-1 flex items-center justify-center px-4 py-6">
        <div className="text-center animate-fade-in">
          <div className="w-24 h-24 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-4 mx-auto">
            <span className="text-gray-400 text-3xl">👤</span>
          </div>
          <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-2">Access Your Profile</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">Sign in to view your account settings</p>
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

  return (
    <div className="flex-1 px-4 py-6">
      {/* Header */}
      <div className="mb-6 animate-fade-in">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-2">Profile</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">Manage your account and trading settings</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto">
        {[
          { key: 'profile', label: 'Profile', icon: '👤' },
          { key: 'wallet', label: 'Wallet', icon: '💳' },
          { key: 'settings', label: 'Settings', icon: '⚙️' }
        ].map((tab) => (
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
      {activeTab === 'profile' && (
        <div className="space-y-6 animate-fade-in">
          {/* Profile Header */}
          <div className="bg-gradient-to-r from-yellow-400 to-blue-500 rounded-2xl p-6 text-center">
            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">👤</span>
            </div>
            <h1 className="text-xl font-bold text-black mb-1">{user?.full_name}</h1>
            <p className="text-black opacity-80 text-sm">Premium Trading Member</p>

            {/* Balance with hide/show */}
            <div className="mt-4 bg-white bg-opacity-20 rounded-lg p-3 flex items-center justify-center gap-2">
              <div className="text-sm text-black">Trading Balance</div>
              <div className="flex items-center gap-2">
                <p className="text-black font-bold text-lg">
                  {balanceVisible ? `$${user?.balance.toFixed(2)}`+' USDT' : '****'}
                </p>
                <button
                  onClick={toggleBalanceVisibility}
                  className="text-black opacity-60 hover:opacity-100 transition-all"
                  title={balanceVisible ? 'Hide Balance' : 'Show Balance'}
                >
                  {balanceVisible ? '👁️' : '🙈'}
                </button>
              </div>
            </div>
          </div>

          {/* Profile Menu */}
            {/* const menuItems = [
    { icon: '👤', label: 'Profile Settings', description: 'Manage your account', section: 'profile' as PersonalSection },
    { icon: '🔒', label: 'Security', description: '2FA & password', section: 'security' as PersonalSection },
    { icon: '💳', label: 'Payment Methods', description: 'Cards & wallets', section: 'payment' as PersonalSection },
    { icon: '📊', label: 'Trading Preferences', description: 'Customize experience', section: 'trading' as PersonalSection },
    { icon: '🎁', label: 'Referral Program', description: 'Earn rewards', section: 'referral' as PersonalSection },
    { icon: '📞', label: 'Support', description: 'Get help', section: 'support' as PersonalSection },
    { icon: '⚙️', label: 'Settings', description: 'App preferences', section: 'settings' as PersonalSection },
  ];   */}
          {/* <div className="space-y-3">
            {[
              { icon: '👤', label: 'Profile Settings', description: 'Manage your account', section: 'profile' as PersonalSection },
              { icon: '🔒', label: 'Security', description: '2FA & password', section: 'security' as PersonalSection },
              // { icon: '💳', label: 'Payment Methods', description: 'Cards & wallets' },
              // { icon: '📊', label: 'Trading Preferences', description: 'Customize experience' },
              { icon: '🎁', label: 'Referral Program', description: 'Earn rewards', section: 'referral' as PersonalSection  },
              { icon: '📞', label: 'Support', description: 'Get help', section: 'support' as PersonalSection },
              { icon: '⚙️', label: 'Settings', description: 'App preferences', section: 'settings' as PersonalSection },
            ].map((item, index) => (
              
              <div key={item.label} className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 hover-lift cursor-pointer transition-all" style={{ animationDelay: `${index * 0.1}s` }}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                      <span className="text-lg">{item.icon}</span>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800 dark:text-gray-100">{item.label}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{item.description}</p>
                    </div>
                  </div>
                  <span className="text-gray-400">→</span>
                </div>
              </div>
            ))}
          </div> */}
          {/* <div className="space-y-3">
            {[
              // { icon: '👤', label: 'Profile Settings', description: 'Manage your account', onClick: () => console.log('Profile clicked') },
              { icon: '👤', label: 'Profile Settings', description: 'Manage your account', section: 'profile' as PersonalSection, onClick: () => setCurrentSection('main') },
              { icon: '🔒', label: 'Security', description: '2FA & password', onClick: () => console.log('Security clicked') },
              { icon: '🎁', label: 'Referral Program', description: 'Earn rewards', onClick: () => console.log('Referral clicked') },
              { icon: '📞', label: 'Support', description: 'Get help', onClick: () => console.log('Support clicked') },
              { icon: '⚙️', label: 'Settings', description: 'App preferences', onClick: () => console.log('Settings clicked') },
            ].map((item, index) => (
              <button
                key={item.label}
                onClick={item.onClick} // Each button has its own click handler
                className="w-full text-left bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 hover-lift transition-all flex items-center justify-between"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                    <span className="text-lg">{item.icon}</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800 dark:text-gray-100">{item.label}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{item.description}</p>
                  </div>
                </div>
                <span className="text-gray-400">→</span>
              </button>
            ))}
          </div> */}
<div className="space-y-3">
  {[
    { icon: '👤', label: 'Profile Settings', description: 'Manage your account', section: 'profile' as PersonalSection, onClick: () => setCurrentSection('profile') },
    { icon: '🔒', label: 'Security', description: '2FA & password', section: 'security' as PersonalSection, onClick: () => setCurrentSection('security') },
    { icon: '💳', label: 'Payment Methods', description: 'Cards & wallets', section: 'payment' as PersonalSection, onClick: () => setCurrentSection('payment') },
    { icon: '📊', label: 'Trading Preferences', description: 'Customize experience', section: 'trading' as PersonalSection, onClick: () => setCurrentSection('trading') },
    { icon: '🎁', label: 'Referral Program', description: 'Earn rewards', section: 'referral' as PersonalSection, onClick: () => setCurrentSection('referral') },
    { icon: '📞', label: 'Support', description: 'Get help', section: 'support' as PersonalSection, onClick: () => setCurrentSection('support') },
    { icon: '⚙️', label: 'Settings', description: 'App preferences', section: 'settings' as PersonalSection, onClick: () => setCurrentSection('settings') },
  ].map((item, index) => (
    <button
      key={item.label}
      onClick={item.onClick}
      className="w-full text-left bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 hover-lift transition-all flex items-center justify-between"
      style={{ animationDelay: `${index * 0.1}s` }}
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
          <span className="text-lg">{item.icon}</span>
        </div>
        <div>
          <p className="font-semibold text-gray-800 dark:text-gray-100">{item.label}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">{item.description}</p>
        </div>
      </div>
      <span className="text-gray-400">→</span>
    </button>
  ))}
</div>
          


          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="w-full bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 font-semibold py-3 px-6 rounded-lg border border-red-200 dark:border-red-800 transition-all hover-lift"
          >
            🚪 Sign Out
          </button>
        </div>
      )}

      {activeTab === 'wallet' && (
        <div className="animate-slide-up">
          <DepositWithdrawal />
        </div>
      )}

          {/* Dynamic Personal Sections */}
{currentSection === 'profile' && (
  <div className="mt-6">
    <h2 className="font-bold text-lg mb-2">Profile Section</h2>
    <p>Name: {user?.full_name}</p>
    <p>Email: {user?.email}</p>
    <p>Phone: {user?.phone}</p>
  </div>
)}

{currentSection === 'security' && (
  <div className="mt-6">
    <h2 className="font-bold text-lg mb-2">Security Section</h2>
    <p>2FA: {securitySettings.twoFactorEnabled ? 'Enabled' : 'Disabled'}</p>
    <p>Email Notifications: {securitySettings.emailNotifications ? 'On' : 'Off'}</p>
    <p>SMS Notifications: {securitySettings.smsNotifications ? 'On' : 'Off'}</p>
  </div>
)}

{currentSection === 'payment' && (
  <div className="mt-6 space-y-4">
    <h2 className="font-bold text-lg mb-2">Payment Methods</h2>
    {paymentMethods.map(method => (
      <div key={method.id} className="flex justify-between p-3 bg-gray-100 dark:bg-gray-700 rounded-lg">
        <div>{method.name} ({method.details})</div>
        <div>{method.isDefault ? 'Default' : method.status}</div>
      </div>
    ))}
  </div>
)}

{currentSection === 'trading' && (
  <div className="mt-6 space-y-4">
    <h2 className="font-bold text-lg mb-2">Trading Preferences</h2>
    {tradingPreferences.map(pref => (
      <div key={pref.id} className="flex items-center justify-between p-3 bg-gray-100 dark:bg-gray-700 rounded-lg">
        <span>{pref.name}</span>
        {pref.type === 'boolean' && (
          <input
            type="checkbox"
            checked={pref.value as boolean}
            onChange={(e) => updateTradingPreference(pref.id, e.target.checked)}
          />
        )}
        {pref.type === 'select' && (
          <select value={pref.value as string} onChange={(e) => updateTradingPreference(pref.id, e.target.value)}>
            {pref.options?.map(option => <option key={option} value={option}>{option}</option>)}
          </select>
        )}
        {pref.type === 'number' && (
          <input
            type="number"
            value={pref.value as number}
            onChange={(e) => updateTradingPreference(pref.id, Number(e.target.value))}
          />
        )}
      </div>
    ))}
  </div>
)}

{currentSection === 'referral' && (
  <div className="mt-6">
    <h2 className="font-bold text-lg mb-2">Referral Stats</h2>
    <p>Total Referrals: {referralStats.totalReferrals}</p>
    <p>Active Referrals: {referralStats.activeReferrals}</p>
    <p>Total Earned: ${referralStats.totalEarned.toFixed(2)}</p>
  </div>
)}

{currentSection === 'support' && (
  <div className="mt-6">
    <h2 className="font-bold text-lg mb-2">Support Section</h2>
    <p>Contact support at support@example.com</p>
  </div>
)}

{currentSection === 'settings' && (
  <div className="mt-6">
    <h2 className="font-bold text-lg mb-2">App Settings</h2>
    <p>Dark Mode: {isDarkMode ? 'Enabled' : 'Disabled'}</p>
    <button onClick={toggleDarkMode} className="mt-2 px-3 py-1 bg-yellow-400 rounded">Toggle Dark Mode</button>
  </div>
)}

    </div>
  );
}
