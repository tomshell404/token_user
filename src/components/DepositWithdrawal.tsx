"use client";

import { useState, useEffect } from 'react';
import { tradingService, TradingAccount } from '@/services/tradingService';
import type { DepositWithdrawal } from '@/services/tradingService';
import { notificationService } from '@/services/notificationService';
import { useTheme } from './ThemeProvider';
import { useNavigation } from './NavigationProvider';
import { QRCode } from 'react-qrcode-logo';


const CURRENCIES = [
  {
    symbol: 'USDT',
    name: 'Tether USD',
    network: 'TRC20',
    // qrCode: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRkZGIi8+PHJlY3QgeD0iNDAiIHk9IjQwIiB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIGZpbGw9IiMwMDAiLz48L2c+PC9zdmc+',
    address: 'TNS1owjFo4ZJxvZpc9GhNNcGEZrj8YvRFT'
  },
  {
    symbol: 'BTC',
    name: 'Bitcoin',
    network: 'BTC',
    // qrCode: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRkZGIi8+PHJlY3QgeD0iNDAiIHk9IjQwIiB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIGZpbGw9IiMwMDAiLz48L2c+PC9zdmc+',
    address: 'bc1qs2h3h6zvh4zk4ru5y2my7ll8t2pr9ny62pvd32'
  },
  {
    symbol: 'ETH',
    name: 'Ethereum',
    network: 'ERC20',
    // qrCode: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRkZGIi8+PHJlY3QgeD0iNDAiIHk9IjQwIiB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIGZpbGw9IiMwMDAiLz48L2c+PC9zdmc+',
    address: '0xa8C6e526D0AECb7E261DC0CB189aEb2CE4218731'
  }
];

export default function DepositWithdrawal() {
  const { isDarkMode } = useTheme();
  const { isLoggedIn, setIsLoginOpen, user } = useNavigation();
  const [activeTab, setActiveTab] = useState<'deposit' | 'withdraw' | 'history'>('deposit');
  const [selectedCurrency, setSelectedCurrency] = useState(CURRENCIES[0]);
  const [amount, setAmount] = useState('');
  const [withdrawAddress, setWithdrawAddress] = useState('');
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [account, setAccount] = useState<TradingAccount | null>(null);
  const [transactions, setTransactions] = useState<DepositWithdrawal[]>([]);
  const [balanceVisible, setBalanceVisible] = useState(false); // 👈 balance hidden by default
  const toggleBalanceVisibility = () => setBalanceVisible((prev) => !prev);
  

  // useEffect(() => {
  //   if (!isLoggedIn) return;

  //   setAccount(tradingService.getAccount());
  //   setTransactions(tradingService.getDeposits());

  //   const unsubscribeAccount = tradingService.onAccountUpdate(setAccount);

  //   return unsubscribeAccount;
  // }, [isLoggedIn]);

  useEffect(() => {
  if (!isLoggedIn || !user?.id) return;

  setAccount(tradingService.getAccount());

  fetchLatestTransactions(); // fetch top 5 from backend

  const unsubscribeAccount = tradingService.onAccountUpdate(setAccount);
  return unsubscribeAccount;
}, [isLoggedIn, user?.id]);










//   useEffect(() => {
//   if (!isLoggedIn || !user?.id) return;

//   setAccount(tradingService.getAccount());

//   const fetchTransactions = async () => {
//     try {
//       const history = await tradingService.getTransactionHistory(user.id);
//       setTransactions(history);
//     } catch (err) {
//       console.error('Failed to fetch transactions', err);
//     }
//   };

//   fetchTransactions();

//   const unsubscribeAccount = tradingService.onAccountUpdate(setAccount);
//   return unsubscribeAccount;
// }, [isLoggedIn, user?.id]);






const totalDeposited = transactions
  .filter(tx => tx.type === 'deposit' && tx.status === 'completed')
  .reduce((sum, tx) => sum + tx.amount, 0);

const totalWithdrawn = transactions
  .filter(tx => tx.type === 'withdrawal' && tx.status === 'completed')
  .reduce((sum, tx) => sum + tx.amount, 0);




const fetchLatestTransactions = async () => {
  if (!user?.id) return;

  try {
    const history = await tradingService.getTransactionHistory(user.id);
    // Sort by createdAt descending and take top 5
    const top5 = history
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);

    setTransactions(top5);
    // fetch user profile to get updated balance
    
    const updatedUser = await tradingService.loadAccountFromBackend(user.id);
    if (updatedUser) {
      user.balance = updatedUser.balance; // Update balance in navigation context
    }
  } catch (err) {
    console.error('Failed to fetch transactions', err);
  }
};


  const handleScreenshotUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setScreenshot(file);

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshotPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeposit = async () => {
    if (!isLoggedIn) {
      setIsLoginOpen(true);
      return;
    }

    if (!amount || parseFloat(amount) <= 0) {
      await notificationService.sendSystemUpdate('Error', 'Please enter a valid amount');
      return;
    }

    if (!screenshot) {
      await notificationService.sendSystemUpdate('Error', 'Please upload payment screenshot');
      return;
    }

    setIsProcessing(true);
    try {
      await tradingService.createDeposit(
        // user?.id,                         // 👈 user ID added
        user!.id,                         // 👈 user ID added
        parseFloat(amount),
        selectedCurrency.symbol as any,
        screenshotPreview || undefined
      );

      setAmount('');
      setScreenshot(null);
      setScreenshotPreview(null);

      await notificationService.sendSystemUpdate(
        'Deposit Submitted',
        `Your ${selectedCurrency.symbol} deposit of $${amount} is being processed. Funds will be available within 3-5 minutes.`
      );
    } catch (error) {
      await notificationService.sendSystemUpdate('Error', error instanceof Error ? error.message : 'Deposit failed');
    } finally {
      setIsProcessing(false);
    }
      // await tradingService.createDeposit(user!.id, parseFloat(amount), selectedCurrency.symbol as any, screenshotPreview || undefined);

    // Refresh latest transactions
    await fetchLatestTransactions();

    
  };

  const handleWithdraw = async () => {
    if (!isLoggedIn) {
      setIsLoginOpen(true);
      return;
    }

    if (!amount || parseFloat(amount) <= 0) {
      await notificationService.sendSystemUpdate('Error', 'Please enter a valid amount');
      return;
    }

    if (!withdrawAddress) {
      await notificationService.sendSystemUpdate('Error', 'Please enter withdrawal address');
      return;
    }

    if (parseFloat(amount) > (account?.balance || 0)) {
      await notificationService.sendSystemUpdate('Error', 'Insufficient balance');
      return;
    }

    setIsProcessing(true);
    try {
      await tradingService.createWithdrawal(
        // user?.id,                         // 👈 user ID added
        user!.id,                         // 👈 user ID added
        parseFloat(amount),
        selectedCurrency.symbol as any,
        withdrawAddress
      );


      setAmount('');
      setWithdrawAddress('');

      await notificationService.sendSystemUpdate(
        'Withdrawal Submitted',
        `Your ${selectedCurrency.symbol} withdrawal of $${amount} is being processed.`
      );
    } catch (error) {
      await notificationService.sendSystemUpdate('Error', error instanceof Error ? error.message : 'Withdrawal failed');
    } finally {
      setIsProcessing(false);
    }
      // await tradingService.createWithdrawal(user!.id, parseFloat(amount), selectedCurrency.symbol as any, withdrawAddress);

      // Refresh latest transactions
      await fetchLatestTransactions();
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    notificationService.sendSystemUpdate('Copied', 'Address copied to clipboard');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/20';
      case 'pending':
        return 'text-yellow-600 dark:text-yellow-400 bg-yellow-100 dark:bg-yellow-900/20';
      case 'processing':
        return 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/20';
      default:
        return 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/20';
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-4 mx-auto">
          <span className="text-gray-400 text-2xl">💳</span>
        </div>
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-2">
          Deposit & Withdraw
        </h3>
        <p className="text-gray-500 dark:text-gray-400 mb-4">
          Sign in to manage your funds
        </p>
        <button
          onClick={() => setIsLoginOpen(true)}
          className="bg-yellow-400 hover:bg-yellow-500 text-black font-semibold py-2 px-6 rounded-lg transition-all hover-lift"
        >
          Sign In
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Account Balance */}
      {account && (
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-3">
            Account Balance
          </h3>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Available</p>
              <div className="flex items-center gap-2">
                <p className={`text-lg font-semibold ${
                  balanceVisible
                    ? "text-gray-800 dark:text-gray-100"
                    : "text-gray-500 dark:text-gray-400"
                }`}>
                  {balanceVisible ? `$${user?.balance.toFixed(2)} USDT` : '****'}
                </p>
                <button
                  onClick={toggleBalanceVisibility}
                  className="text-black opacity-60 hover:opacity-100 transition-all dark:text-gray-300"
                  title={balanceVisible ? 'Hide Balance' : 'Show Balance'}
                >
                  {balanceVisible ? '👁️' : '🙈'}
                </button>
              </div>

            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Deposited</p>
              <p className="text-lg font-semibold text-gray-800 dark:text-gray-100">
                {/* ${account?.totalDeposited?.toFixed(2) ?? "0.00"} */}
                ${totalDeposited.toFixed(2)}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Withdrawn</p>
              <p className="text-lg font-semibold text-gray-800 dark:text-gray-100">
                {/* ${account?.totalWithdrawn?.toFixed(2) ?? "0.00"} */}
                ${totalWithdrawn.toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
        <div className="flex border-b border-gray-200 dark:border-gray-700">
          {[
            { key: 'deposit', label: 'Deposit', icon: '💳' },
            { key: 'withdraw', label: 'Withdraw', icon: '💸' },
            { key: 'history', label: 'History', icon: '📋' }
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex-1 py-3 px-4 text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
                activeTab === tab.key
                  ? 'text-yellow-600 border-b-2 border-yellow-400'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              <span>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-4">
          {/* Currency Selection */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Select Currency
            </label>
            <div className="grid grid-cols-3 gap-2">
              {CURRENCIES.map(currency => (
                <button
                  key={currency.symbol}
                  onClick={() => setSelectedCurrency(currency)}
                  className={`p-3 rounded-lg border transition-all ${
                    selectedCurrency.symbol === currency.symbol
                      ? 'border-yellow-400 bg-yellow-50 dark:bg-yellow-900/20'
                      : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                  }`}
                >
                  <div className="text-center">
                    <div className="font-semibold text-gray-800 dark:text-gray-100">
                      {currency.symbol}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {currency.network}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {activeTab === 'deposit' && (
            <div className="space-y-4">
              {/* QR Code */}
              <div className="text-center">
                <div className="bg-white p-4 rounded-lg inline-block mb-4">
                  <QRCode value={selectedCurrency.address} size={128} />
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  Send {selectedCurrency.symbol} to this address:
                </p>
                <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-3 flex items-center justify-between">
                  <span className="text-sm font-mono text-gray-800 dark:text-gray-100 truncate mr-2">
                    {selectedCurrency.address}
                  </span>
                  <button
                    onClick={() => copyToClipboard(selectedCurrency.address)}
                    className="text-yellow-600 hover:text-yellow-500 font-medium text-sm"
                  >
                    Copy
                  </button>
                </div>
              </div>

              {/* Amount Input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Deposit Amount (USD)
                </label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
                  placeholder="Enter amount"
                  min="10"
                />
              </div>

              {/* Screenshot Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Upload Payment Screenshot *
                </label>
                <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4 text-center">
                  {screenshotPreview ? (
                    <div>
                      <img
                        src={screenshotPreview}
                        alt="Payment Screenshot"
                        className="w-32 h-32 object-cover mx-auto rounded-lg mb-2"
                      />
                      <button
                        onClick={() => {
                          setScreenshot(null);
                          setScreenshotPreview(null);
                        }}
                        className="text-red-600 hover:text-red-500 text-sm"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <div>
                      <div className="w-12 h-12 bg-gray-100 dark:bg-gray-600 rounded-lg flex items-center justify-center mx-auto mb-2">
                        <span className="text-gray-400 text-xl">📷</span>
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleScreenshotUpload}
                        className="hidden"
                        id="screenshot-upload"
                      />
                      <label
                        htmlFor="screenshot-upload"
                        className="cursor-pointer text-yellow-600 hover:text-yellow-500 font-medium"
                      >
                        Click to upload screenshot
                      </label>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Upload proof of payment
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <button
                onClick={handleDeposit}
                disabled={isProcessing || !amount || !screenshot}
                className="w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-3 px-4 rounded-lg transition-all hover-lift disabled:opacity-50"
              >
                {isProcessing ? 'Processing...' : 'Submit Deposit'}
              </button>
            </div>
          )}

          {activeTab === 'withdraw' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Withdrawal Amount (USD)
                </label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
                  placeholder="Enter amount"
                  min="10"
                  max={account?.balance || 0}
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Available: ${user?.balance.toFixed(2) || '0.00'}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {selectedCurrency.symbol} Address
                </label>
                <input
                  type="text"
                  value={withdrawAddress}
                  onChange={(e) => setWithdrawAddress(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
                  placeholder={`Enter your ${selectedCurrency.symbol} address`}
                />
              </div>

              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3">
                <p className="text-yellow-800 dark:text-yellow-200 text-sm">
                  ⚠️ Please double-check your address. Withdrawals cannot be reversed.
                </p>
              </div>

              <button
                onClick={handleWithdraw}
                disabled={isProcessing || !amount || !withdrawAddress}
                className="w-full bg-red-500 hover:bg-red-600 text-white font-semibold py-3 px-4 rounded-lg transition-all hover-lift disabled:opacity-50"
              >
                {isProcessing ? 'Processing...' : 'Submit Withdrawal'}
              </button>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="space-y-3">
              {transactions.length === 0 ? (
                <p className="text-center text-gray-500 dark:text-gray-400 py-8">
                  No transaction history
                </p>
              ) : (
                transactions.map(tx => (
                  <div key={tx.id} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          tx.type === 'deposit' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                        }`}>
                          {tx.type.toUpperCase()}
                        </span>
                        <span className="font-medium text-gray-800 dark:text-gray-100">
                          ${tx.amount} {tx.currency}
                        </span>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(tx.status)}`}>
                        {tx.status}
                      </span>
                    </div>

                    {tx.txHash && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 font-mono truncate">
                        TX: {tx.txHash}
                      </p>
                    )}

                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {new Date(tx.createdAt).toLocaleString()}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
