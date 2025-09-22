"use client";

import { useState, useEffect, useRef } from 'react';
import { useNavigation } from './NavigationProvider';
import { useTheme } from './ThemeProvider';
import DepositWithdrawal from './DepositWithdrawal';
import Transfer from '@/components/Transfer';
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
  const [activeTab, setActiveTab] = useState<'profile' | 'wallet' | 'settings' | 'transfer'>('profile');
  const [balance, setBalance] = useState<number>(0);
  const [balanceVisible, setBalanceVisible] = useState(false); // 👈 balance hidden by default
  

  // const API_BASE_URL = 'http://localhost/token-trade-clone/backend';
  const API_BASE_URL = 'http://192.168.8.100/token-trade-clone/backend';


  const [profileData, setProfileData] = useState({
    name: user?.full_name,
    email: user?.email,
    phone: user?.phone,
    country: user?.country,
    timezone: 'UTC-5 (EST)',
    language: 'English'
  });

  const [securitySettings, setSecuritySettings] = useState({
    twoFactorEnabled: false,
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
    // totalReferrals: 12,
    // activeReferrals: 8,
    // totalEarned: 847.32,
    // thisMonthEarned: 124.50,
    // // referralCode: 'JOHN2024',
    // referralCode: `${user?.full_name.replace(/\s+/g, '')}${new Date().getFullYear()}`,
    // commissionRate: 20
    totalReferrals: 0,
    activeReferrals: 0,
    totalEarned: 0.00,
    thisMonthEarned: 0.00,
    // referralCode: 'JOHN2024',
    referralCode: `${user?.full_name.replace(/\s+/g, '')}${new Date().getFullYear()}`,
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
    {currentSection === 'main' && (
  <>
     {/* Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto">
        {[
          { key: 'profile', label: 'Profile', icon: '👤' },
          { key: 'wallet', label: 'Wallet', icon: '💳' },
          // { key: 'transfer', label: 'Transfer', icon: '⇄' },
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

        <div className="space-y-3">
          {[
            { icon: '👤', profile: 'Profile Settings', description: 'Manage your account', section: 'profile' as PersonalSection, onClick: () => setCurrentSection('profile')},
            { icon: '🔒', security: 'Security', description: '2FA & password', section: 'security' as PersonalSection, onClick: () => setCurrentSection('security') },
            { icon: '🎁', referral: 'Referral Program', description: 'Earn rewards', section: 'referral' as PersonalSection, onClick: () => setCurrentSection('referral') },
            { icon: '📞', support: 'Support', description: 'Get help', section: 'support' as PersonalSection, onClick: () => setCurrentSection('support') },
            { icon: '⚙️', settings: 'Settings', description: 'App preferences', section: 'settings' as PersonalSection, onClick: () => setCurrentSection('settings') },
          ].map((item, index) => {
            // Dynamically get the text value from the item
            const text =
              item.profile || item.security || item.referral || item.support || item.settings;

            return (
              <button
                key={text}
                onClick={item.onClick}
                className="w-full text-left bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 hover-lift transition-all flex items-center justify-between"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                    <span className="text-lg">{item.icon}</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800 dark:text-gray-100">{text}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{item.description}</p>
                  </div>
                </div>
                <span className="text-gray-400">→</span>
              </button>
            );
          })}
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
      {activeTab === 'transfer' && (
        <div className="animate-slide-up">
          <Transfer />
        </div>
      )}
  </>
)}

 
{/* Section Tabs */}
{currentSection === 'settings' && (
  <div className="space-y-6 animate-fade-in">
    <div className="flex items-center gap-3 mb-6">
      <button
        onClick={() => setCurrentSection('main')}
        className="w-8 h-8 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
      >
        ←
      </button>
      <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">App Settings</h2>
    </div>

    <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-medium text-gray-800 dark:text-gray-100">Dark Mode</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">Switch between light and dark themes</p>
        </div>
{/* Dark Mode Switch */}
<div className="flex items-center justify-between">
  
  <button
    onClick={toggleDarkMode}
    className={`w-12 h-6 rounded-full transition-colors ${
      isDarkMode ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'
    }`}
  >
    <div
      className={`w-5 h-5 bg-white rounded-full transition-transform ${
        isDarkMode ? 'translate-x-6' : 'translate-x-0.5'
      }`}
    ></div>
  </button>
</div>

      </div>

      <div className="border-t pt-4 border-gray-200 dark:border-gray-700">
        <p className="font-medium text-gray-800 dark:text-gray-100 mb-3">Language</p>
        <select className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100">
          <option>English</option>
          <option>Spanish</option>
          <option>French</option>
          <option>German</option>
          <option>Japanese</option>
        </select>
      </div>

      <div className="border-t pt-4 border-gray-200 dark:border-gray-700">
        <p className="font-medium text-gray-800 dark:text-gray-100 mb-3">Currency Display</p>
        <select className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100">
          <option>USD ($)</option>
          <option>EUR (€)</option>
          <option>GBP (£)</option>
          <option>JPY (¥)</option>
        </select>
      </div>

      <div className="border-t pt-4 border-gray-200 dark:border-gray-700">
        <p className="font-medium text-gray-800 dark:text-gray-100 mb-3">Price Alerts</p>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-700 dark:text-gray-300">Push Notifications</span>
            <button className="w-10 h-5 bg-blue-500 rounded-full">
              <div className="w-4 h-4 bg-white rounded-full translate-x-5"></div>
            </button>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-700 dark:text-gray-300">Email Alerts</span>
            <button className="w-10 h-5 bg-blue-500 rounded-full">
              <div className="w-4 h-4 bg-white rounded-full translate-x-5"></div>
            </button>
          </div>
        </div>
      </div>

      <button className="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-lg font-medium">
        Save Settings
      </button>
    </div>
  </div>
)}

{currentSection === 'profile' && (
  <div className="space-y-6 animate-fade-in">
    <div className="flex items-center gap-3 mb-6">
      <button
        onClick={() => setCurrentSection('main')}
        className="w-8 h-8 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
      >
        ←
      </button>
      <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">Profile Settings</h2>
    </div>

    <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Full Name</label>
        <input
          type="text"
          value={profileData.name}
          onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
          className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email</label>
        <input
          type="email"
          value={profileData.email}
          onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
          className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Phone</label>
        <input
          type="tel"
          value={profileData.phone}
          onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
          className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Country</label>
        <select
          value={profileData.country}
          onChange={(e) => setProfileData({ ...profileData, country: e.target.value })}
          className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
        >
          <option>United States</option>
          <option>Canada</option>
          <option>United Kingdom</option>
          <option>Germany</option>
          <option>Japan</option>
        </select>
      </div>
      <button className="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-lg font-medium">
        Save Changes
      </button>
    </div>
  </div>
)}

{currentSection === 'security' && (
  <div className="space-y-6 animate-fade-in">
    <div className="flex items-center gap-3 mb-6">
      <button
        onClick={() => setCurrentSection('main')}
        className="w-8 h-8 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
      >
        ←
      </button>
      <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">Security Settings</h2>
    </div>

    <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 space-y-4">
      {/* Two-Factor */}
      <div className="flex items-center justify-between">
        <div>
          <p className="font-medium text-gray-800 dark:text-gray-100">Two-Factor Authentication</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">Add extra security to your account</p>
        </div>
        <button
          onClick={() =>
            setSecuritySettings({ ...securitySettings, twoFactorEnabled: !securitySettings.twoFactorEnabled })
          }
          className={`w-12 h-6 rounded-full transition-all ${
            securitySettings.twoFactorEnabled ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'
          }`}
        >
          <div
            className={`w-5 h-5 bg-white rounded-full transition-transform ${
              securitySettings.twoFactorEnabled ? 'translate-x-6' : 'translate-x-0.5'
            }`}
          ></div>
        </button>
      </div>

      {/* Notifications */}
      <div className="border-t pt-4 border-gray-200 dark:border-gray-700">
        <p className="font-medium text-gray-800 dark:text-gray-100 mb-3">Notification Preferences</p>
        {Object.entries(securitySettings)
          .slice(1)
          .map(([key, value]) => (
            <div key={key} className="flex items-center justify-between mb-3">
              <span className="text-sm text-gray-700 dark:text-gray-300">
                {key.replace(/([A-Z])/g, ' $1').replace(/^./, (str) => str.toUpperCase())}
              </span>
              <button
                onClick={() => setSecuritySettings({ ...securitySettings, [key]: !value })}
                className={`w-10 h-5 rounded-full transition-all ${
                  value ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'
                }`}
              >
                <div
                  className={`w-4 h-4 bg-white rounded-full transition-transform ${
                    value ? 'translate-x-5' : 'translate-x-0.5'
                  }`}
                ></div>
              </button>
            </div>
          ))}
      </div>

      <div className="border-t pt-4 space-y-3 border-gray-200 dark:border-gray-700">
        <button className="w-full bg-yellow-500 hover:bg-yellow-600 text-white py-3 rounded-lg font-medium">
          Change Password
        </button>
        <button className="w-full bg-green-500 hover:bg-green-600 text-white py-3 rounded-lg font-medium">
          Setup 2FA
        </button>
      </div>
    </div>
  </div>
)}

{currentSection === 'referral' && (
  <div className="space-y-6 animate-fade-in">
    <div className="flex items-center gap-3 mb-6">
      <button
        onClick={() => setCurrentSection('main')}
        className="w-8 h-8 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
      >
        ←
      </button>
      <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">Referral Program</h2>
    </div>

    <div className="bg-gradient-to-r from-green-400 to-blue-500 rounded-lg p-6 text-white">
      <h3 className="text-xl font-bold mb-2">Earn {referralStats.commissionRate}% Commission</h3>
      <p className="text-green-100 mb-4">Invite friends and earn from their trading fees</p>
      <div className="bg-white bg-opacity-20 rounded-lg p-3">
        <p className="text-sm">Your Referral Code</p>
        <div className="flex items-center justify-between">
          <p className="text-lg font-bold">{referralStats.referralCode}</p>
          <button className="bg-white bg-opacity-30 hover:bg-opacity-40 px-3 py-1 rounded text-sm">
            Copy
          </button>
        </div>
      </div>
    </div>

    <div className="grid grid-cols-2 gap-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
        <p className="text-sm text-gray-500 dark:text-gray-400">Total Referrals</p>
        <p className="text-2xl font-bold text-gray-800 dark:text-gray-100">{referralStats.totalReferrals}</p>
      </div>
      <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
        <p className="text-sm text-gray-500 dark:text-gray-400">Active</p>
        <p className="text-2xl font-bold text-green-600">{referralStats.activeReferrals}</p>
      </div>
      <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
        <p className="text-sm text-gray-500 dark:text-gray-400">Total Earned</p>
        <p className="text-2xl font-bold text-blue-600">${referralStats.totalEarned}</p>
      </div>
      <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
        <p className="text-sm text-gray-500 dark:text-gray-400">This Month</p>
        <p className="text-2xl font-bold text-purple-600">${referralStats.thisMonthEarned}</p>
      </div>
    </div>

    <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
      <h4 className="font-medium text-gray-800 dark:text-gray-100 mb-3">Share Your Link</h4>
      <div className="flex gap-3">
        <button className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-lg">Share via Email</button>
        <button className="flex-1 bg-green-500 hover:bg-green-600 text-white py-3 rounded-lg">Share via SMS</button>
      </div>
    </div>
  </div>
)}

{currentSection === 'support' && (
  <div className="space-y-6 animate-fade-in">
    <div className="flex items-center gap-3 mb-6">
      <button
        onClick={() => setCurrentSection('main')}
        className="w-8 h-8 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
      >
        ←
      </button>
      <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">Support</h2>
    </div>

    <div className="space-y-3">
      <button className="w-full bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all text-left">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
            <span className="text-lg">💬</span>
          </div>
          <div>
            <p className="font-medium text-gray-800 dark:text-gray-100">Live Chat</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">Get instant help from our team</p>
          </div>
          <span className="text-gray-400 ml-auto">→</span>
        </div>
      </button>

      <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3 mb-3">
          <span className="text-lg">📧</span>
          <p className="font-medium text-gray-800 dark:text-gray-100">Email Support</p>
        </div>
        {/* <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">support@tokentrade.com</p> */}
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">blakerichardson0035@gmail.com</p>
        <p className="text-xs text-gray-400 dark:text-gray-500">Response time: 2-4 hours</p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3 mb-3">
          <span className="text-lg">📚</span>
          <p className="font-medium text-gray-800 dark:text-gray-100">Help Center</p>
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">Browse our comprehensive guides</p>
        <button className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">
          Visit Help Center
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3 mb-3">
          <span className="text-lg">🐛</span>
          <p className="font-medium text-gray-800 dark:text-gray-100">Report a Bug</p>
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">Help us improve the platform</p>
        <button className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm">Report Issue</button>
      </div>
    </div>
  </div>
)}


    </div>
  );
}
