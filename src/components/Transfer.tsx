"use client";

import { useState } from 'react';
import { useNavigation } from './NavigationProvider';

type TransferMethod = 'email' | 'phone' | 'userid';
type TransferState = 'form' | 'confirmation' | 'processing' | 'receipt';

interface TransferData {
  method: TransferMethod;
  recipient: string;
  amount: string;
  message: string;
  timestamp?: string;
  transactionId?: string;
}

export default function Transfer() {
  const { setCurrentPage, user } = useNavigation();
  const [transferState, setTransferState] = useState<TransferState>('form');
  const [transferMethod, setTransferMethod] = useState<TransferMethod>('email');
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [message, setMessage] = useState('');
  const [transferData, setTransferData] = useState<TransferData | null>(null);
  const [balanceVisible, setBalanceVisible] = useState(false);

  const handleTransferInitiate = () => {
    if (!recipient || !amount) {
      alert('Please fill in all required fields');
      return;
    }

    const data: TransferData = {
      method: transferMethod,
      recipient,
      amount,
      message
    };

    setTransferData(data);
    setTransferState('confirmation');
  };

  const handleConfirmTransfer = async () => {
    if (!transferData) return;

    setTransferState('processing');

    setTimeout(() => {
      const completedTransfer: TransferData = {
        ...transferData,
        timestamp: new Date().toISOString(),
        transactionId: `TXN${Math.random().toString(36).substr(2, 9).toUpperCase()}`
      };

      setTransferData(completedTransfer);
      setTransferState('receipt');
    }, 3000);
  };

  const handleStartNewTransfer = () => {
    setTransferState('form');
    setRecipient('');
    setAmount('');
    setMessage('');
    setTransferData(null);
  };

  const getPlaceholder = () => {
    switch (transferMethod) {
      case 'email':
        return 'Enter email address';
      case 'phone':
        return 'Enter phone number';
      case 'userid':
        return 'Enter User ID';
      default:
        return 'Enter recipient';
    }
  };

  const getInputType = () => {
    switch (transferMethod) {
      case 'email':
        return 'email';
      case 'phone':
        return 'tel';
      default:
        return 'text';
    }
  };

  const getMethodLabel = (method: TransferMethod) => {
    switch (method) {
      case 'email':
        return 'Email';
      case 'phone':
        return 'Phone';
      case 'userid':
        return 'User ID';
      default:
        return 'Unknown';
    }
  };

  const toggleBalanceVisibility = () => setBalanceVisible((prev) => !prev);

  // Processing State
  if (transferState === 'processing') {
    return (
      <main className="flex-1 px-4 py-6 bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg text-center max-w-sm w-full">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
          <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-2">Processing Transfer</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">Please wait while we process your transfer...</p>
          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
            <p className="text-sm text-gray-600 dark:text-gray-300">Transferring ${transferData?.amount}</p>
            <p className="text-sm text-gray-600 dark:text-gray-300">To: {transferData?.recipient}</p>
          </div>
        </div>
      </main>
    );
  }

  // Receipt State
  if (transferState === 'receipt' && transferData) {
    return (
      <main className="flex-1 px-4 py-6 bg-gray-50 dark:bg-gray-900">
        <div className="text-center mb-6">
          <div className="w-20 h-20 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-10 h-10 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-2">Transfer Successful!</h1>
          <p className="text-gray-600 dark:text-gray-400">Your money has been sent successfully</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 mb-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4 text-center">Transfer Receipt</h2>

          <div className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-700">
              <span className="text-gray-600 dark:text-gray-400">Transaction ID</span>
              <span className="font-mono text-sm text-gray-800 dark:text-gray-100">{transferData.transactionId}</span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-700">
              <span className="text-gray-600 dark:text-gray-400">Amount</span>
              <span className="font-bold text-lg text-gray-800 dark:text-gray-100">${transferData.amount}</span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-700">
              <span className="text-gray-600 dark:text-gray-400">Recipient ({getMethodLabel(transferData.method)})</span>
              <span className="text-gray-800 dark:text-gray-100">{transferData.recipient}</span>
            </div>

            <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-700">
              <span className="text-gray-600 dark:text-gray-400">Date & Time</span>
              <span className="text-gray-800 dark:text-gray-100">
                {transferData.timestamp ? new Date(transferData.timestamp).toLocaleString() : 'N/A'}
              </span>
            </div>

            {transferData.message && (
              <div className="py-2 border-b border-gray-100 dark:border-gray-700">
                <span className="text-gray-600 dark:text-gray-400 block mb-1">Message</span>
                <span className="text-gray-800 dark:text-gray-100">{transferData.message}</span>
              </div>
            )}

            <div className="flex justify-between items-center py-2">
              <span className="text-gray-600 dark:text-gray-400">Status</span>
              <span className="bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-300 px-3 py-1 rounded-full text-sm font-medium">
                Completed
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <button
            onClick={handleStartNewTransfer}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-4 rounded-xl transition-all hover:shadow-lg"
          >
            Send Another Transfer
          </button>

          <button
            onClick={() => setCurrentPage('home')}
            className="w-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 font-semibold py-4 rounded-xl transition-all"
          >
            Back to Home
          </button>
        </div>
      </main>
    );
  }

  // Confirmation Dialog
  if (transferState === 'confirmation' && transferData) {
    return (
      <main className="flex-1 px-4 py-6 bg-gray-50 dark:bg-gray-900">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => setTransferState('form')}
            className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </button>
          <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100">Confirm Transfer</h1>
          <div className="w-8"></div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 mb-6 shadow-sm">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-2">Review Your Transfer</h2>
            <p className="text-gray-600 dark:text-gray-400">Please confirm the details below</p>
          </div>

          <div className="space-y-4">
            <div className="bg-blue-50 dark:bg-blue-900 rounded-lg p-4">
              <p className="text-sm text-blue-600 dark:text-blue-300 mb-1">You're sending</p>
              <p className="text-3xl font-bold text-blue-800 dark:text-blue-100">${transferData.amount}</p>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-700">
                <span className="text-gray-600 dark:text-gray-400">To ({getMethodLabel(transferData.method)})</span>
                <span className="font-medium text-gray-800 dark:text-gray-100">{transferData.recipient}</span>
              </div>

              {transferData.message && (
                <div className="py-2 border-b border-gray-100 dark:border-gray-700">
                  <span className="text-gray-600 dark:text-gray-400 block mb-1">Message</span>
                  <span className="text-gray-800 dark:text-gray-100">{transferData.message}</span>
                </div>
              )}

              <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-700">
                <span className="text-gray-600 dark:text-gray-400">Transfer Fee</span>
                <span className="text-gray-800 dark:text-gray-100">$0.00</span>
              </div>

              <div className="flex justify-between items-center py-2 font-bold text-lg">
                <span className="text-gray-800 dark:text-gray-100">Total</span>
                <span className="text-gray-800 dark:text-gray-100">${transferData.amount}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-yellow-50 dark:bg-yellow-900 border border-yellow-200 dark:border-yellow-700 rounded-xl p-4 mb-6">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-yellow-600 dark:text-yellow-300 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            <div>
              <p className="font-medium text-yellow-800 dark:text-yellow-200 mb-1">Important</p>
              <p className="text-sm text-yellow-700 dark:text-yellow-300">
                Please verify the recipient details carefully. Transfers cannot be reversed once completed.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <button
            onClick={handleConfirmTransfer}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-4 rounded-xl transition-all hover:shadow-lg"
          >
            Confirm & Send Transfer
          </button>

          <button
            onClick={() => setTransferState('form')}
            className="w-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 font-semibold py-4 rounded-xl transition-all"
          >
            Cancel
          </button>
        </div>
      </main>
    );
  }

  // Form State
  return (
    <main className="flex-1 px-0 py-2 bg-gray-50 dark:bg-gray-900">
      <div className="flex items-center justify-between mb-3">
        <button
          onClick={() => setCurrentPage('home')}
          className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>
        <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100">Transfer</h1>
        <div className="w-8"></div>
      </div>

      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl p-3 mb-3 text-white">
        <p className="text-sm opacity-80 mb-1">Available Balance</p>
        <div className="mt-4 flex items-left justify-left gap-2">
          <p className="text-2xl font-bold opacity-80" >
            {balanceVisible ? `$${user?.balance.toFixed(2)}` + ' USDT' : '****'}
          </p>
          <button
            onClick={toggleBalanceVisibility}
            className="text-black dark:text-white opacity-60 hover:opacity-100 transition-all"
            title={balanceVisible ? 'Hide Balance' : 'Show Balance'}
          >
            {balanceVisible ? '👁️' : '🙈'}
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl p-3 mb-4 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-2">Transfer Method</h2>

        <div className="flex flex-row items-center gap-2 animate-fade-in py-3">
          <button
            onClick={() => setTransferMethod('email')}
            // utrax
            className={`p-2 rounded-x0.9 border-1 transition-all ${
              transferMethod === 'email'
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300'
                : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
            }`}
          >
            <div className="flex items-left gap-1">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 25 26">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <span className="text-sm font-medium">Email</span>
            </div>
          </button>

          <button
            onClick={() => setTransferMethod('phone')}
            className={`p-2 rounded-x0.9 border-1 transition-all ${
              transferMethod === 'phone'
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300'
                : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
            }`}
          >
            <div className="flex items-left gap-1">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 25 26">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              <span className="text-sm font-medium">Phone</span>
            </div>
          </button>

          <button
            onClick={() => setTransferMethod('userid')}
            className={`p-2 rounded-x0.9 border-1 transition-all ${
              transferMethod === 'userid'
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300'
                : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
            }`}
          >
            <div className="flex items-left gap-1">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 25 26">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.121 17.804A9.004 9.004 0 0112 15c2.485 0 4.735 1.01 6.364 2.636M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span className="text-sm font-medium">User ID</span>
            </div>
          </button>
        </div>

        <div className="space-y-4">
          <input
            type={getInputType()}
            placeholder={getPlaceholder()}
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <input
            type="number"
            placeholder="Enter amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <textarea
            placeholder="Add a message (optional)"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={3}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <button
        onClick={handleTransferInitiate}
        className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-4 rounded-xl transition-all hover:shadow-lg"
      >
        Continue
      </button>
    </main>
  );
}
