"use client";

import { useState } from 'react';
import { useNavigation } from './NavigationProvider';

interface PaymentMethod {
  id: string;
  name: string;
  icon: string;
  type: 'card' | 'bank' | 'crypto' | 'e-wallet';
  fee: number;
  minAmount: number;
  maxAmount: number;
  processingTime: string;
  description: string;
}

const paymentMethods: PaymentMethod[] = [
  {
    id: '1',
    name: 'Credit/Debit Card',
    icon: '💳',
    type: 'card',
    fee: 3.5,
    minAmount: 10,
    maxAmount: 10000,
    processingTime: 'Instant',
    description: 'Visa, MasterCard, American Express'
  },
  {
    id: '2',
    name: 'Bank Transfer',
    icon: '🏦',
    type: 'bank',
    fee: 0,
    minAmount: 50,
    maxAmount: 50000,
    processingTime: '1-3 business days',
    description: 'Wire transfer or ACH'
  },
  {
    id: '3',
    name: 'Bitcoin',
    icon: '₿',
    type: 'crypto',
    fee: 0,
    minAmount: 20,
    maxAmount: 100000,
    processingTime: '10-30 minutes',
    description: 'Send BTC to deposit address'
  },
  {
    id: '4',
    name: 'Ethereum',
    icon: 'Ξ',
    type: 'crypto',
    fee: 0,
    minAmount: 20,
    maxAmount: 100000,
    processingTime: '2-10 minutes',
    description: 'Send ETH to deposit address'
  },
  {
    id: '5',
    name: 'PayPal',
    icon: '💙',
    type: 'e-wallet',
    fee: 2.9,
    minAmount: 5,
    maxAmount: 5000,
    processingTime: 'Instant',
    description: 'PayPal account required'
  },
  {
    id: '6',
    name: 'Apple Pay',
    icon: '🍎',
    type: 'e-wallet',
    fee: 3.0,
    minAmount: 10,
    maxAmount: 3000,
    processingTime: 'Instant',
    description: 'Touch ID or Face ID'
  }
];

interface DepositHistory {
  id: string;
  amount: number;
  currency: string;
  method: string;
  status: 'pending' | 'completed' | 'failed';
  date: string;
  fee: number;
}

const mockHistory: DepositHistory[] = [
  {
    id: '1',
    amount: 500,
    currency: 'USD',
    method: 'Credit Card',
    status: 'completed',
    date: '2024-09-16',
    fee: 17.50
  },
  {
    id: '2',
    amount: 1000,
    currency: 'USD',
    method: 'Bank Transfer',
    status: 'pending',
    date: '2024-09-17',
    fee: 0
  },
  {
    id: '3',
    amount: 0.015,
    currency: 'BTC',
    method: 'Bitcoin',
    status: 'completed',
    date: '2024-09-15',
    fee: 0
  }
];

export default function Recharge() {
  const { setCurrentPage, isLoggedIn, setIsLoginOpen } = useNavigation();
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);
  const [amount, setAmount] = useState('');
  const [showDepositForm, setShowDepositForm] = useState(false);
  const [depositHistory, setDepositHistory] = useState<DepositHistory[]>(mockHistory);
  const [activeTab, setActiveTab] = useState<'deposit' | 'history'>('deposit');

  const handleMethodSelect = (method: PaymentMethod) => {
    if (!isLoggedIn) {
      setIsLoginOpen(true);
      return;
    }
    setSelectedMethod(method);
    setShowDepositForm(true);
  };

  const handleDeposit = () => {
    if (!selectedMethod || !amount) return;

    const depositAmount = Number(amount);
    if (depositAmount < selectedMethod.minAmount || depositAmount > selectedMethod.maxAmount) {
      alert(`Amount must be between ${selectedMethod.minAmount} and ${selectedMethod.maxAmount}`);
      return;
    }

    const fee = (depositAmount * selectedMethod.fee) / 100;
    const newDeposit: DepositHistory = {
      id: Date.now().toString(),
      amount: depositAmount,
      currency: selectedMethod.type === 'crypto' ? selectedMethod.name.toUpperCase() : 'USD',
      method: selectedMethod.name,
      status: 'pending',
      date: new Date().toISOString().split('T')[0],
      fee: fee
    };

    setDepositHistory(prev => [newDeposit, ...prev]);
    alert(`Deposit of ${depositAmount} initiated via ${selectedMethod.name}`);
    setShowDepositForm(false);
    setSelectedMethod(null);
    setAmount('');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100';
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'failed': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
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
          <h1 className="text-lg font-bold text-gray-800 dark:text-gray-100">Add Funds</h1>
        </div>

        {/* Tabs */}
        <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
          <button
            onClick={() => setActiveTab('deposit')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
              activeTab === 'deposit'
                ? 'bg-blue-500 text-white'
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            Deposit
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

      {activeTab === 'deposit' && (
        <div className="p-4 space-y-3">
          <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3">Choose Payment Method</h3>

          {paymentMethods.map((method) => (
            <div
              key={method.id}
              onClick={() => handleMethodSelect(method)}
              className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 cursor-pointer hover:shadow-md transition-all"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center text-xl">
                    {method.icon}
                  </div>
                  <div>
                    <p className="font-medium text-gray-800 dark:text-gray-100">{method.name}</p>
                    <p className="text-xs text-gray-500">{method.description}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-800 dark:text-gray-100">
                    {method.fee > 0 ? `${method.fee}% fee` : 'No fee'}
                  </p>
                  <p className="text-xs text-gray-500">{method.processingTime}</p>
                </div>
              </div>

              <div className="flex justify-between text-xs text-gray-500">
                <span>Min: ${method.minAmount.toLocaleString()}</span>
                <span>Max: ${method.maxAmount.toLocaleString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'history' && (
        <div className="p-4 space-y-3">
          <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3">Deposit History</h3>

          {depositHistory.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              No deposit history yet
            </div>
          ) : (
            depositHistory.map((deposit) => (
              <div
                key={deposit.id}
                className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700"
              >
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="font-medium text-gray-800 dark:text-gray-100">
                      {deposit.amount} {deposit.currency}
                    </p>
                    <p className="text-xs text-gray-500">via {deposit.method}</p>
                  </div>
                  <div className="text-right">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(deposit.status)}`}>
                      {deposit.status}
                    </span>
                  </div>
                </div>

                <div className="flex justify-between text-xs text-gray-500">
                  <span>{deposit.date}</span>
                  <span>Fee: ${deposit.fee.toFixed(2)}</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Deposit Form Modal */}
      {showDepositForm && selectedMethod && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">
                Deposit via {selectedMethod.name}
              </h3>
              <button
                onClick={() => setShowDepositForm(false)}
                className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
                <div className="text-sm text-gray-600 dark:text-gray-300">Payment Method</div>
                <div className="font-medium text-gray-800 dark:text-gray-100">
                  {selectedMethod.name}
                </div>
                <div className="text-sm text-gray-500">
                  {selectedMethod.fee > 0 ? `${selectedMethod.fee}% fee` : 'No fee'} • {selectedMethod.processingTime}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Amount ({selectedMethod.type === 'crypto' ? selectedMethod.name : 'USD'})
                </label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder={`${selectedMethod.minAmount} - ${selectedMethod.maxAmount}`}
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
                />
              </div>

              {amount && selectedMethod.fee > 0 && (
                <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3">
                  <div className="text-sm text-yellow-800 dark:text-yellow-200">
                    Fee: ${((Number(amount) * selectedMethod.fee) / 100).toFixed(2)} <br />
                    Total: ${(Number(amount) + (Number(amount) * selectedMethod.fee) / 100).toFixed(2)}
                  </div>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => setShowDepositForm(false)}
                  className="flex-1 py-3 px-4 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeposit}
                  disabled={!amount || Number(amount) < selectedMethod.minAmount || Number(amount) > selectedMethod.maxAmount}
                  className="flex-1 py-3 px-4 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white rounded-lg font-medium transition-all"
                >
                  Deposit
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
