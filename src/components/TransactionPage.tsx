"use client";

import { useState } from 'react';
import { useNavigation } from './NavigationProvider';

export default function TransactionPage() {
  const { isLoggedIn, setIsLoginOpen } = useNavigation();
  const [selectedFilter, setSelectedFilter] = useState('All');

  if (!isLoggedIn) {
    return (
      <div className="flex-1 flex items-center justify-center px-4 py-6">
        <div className="text-center animate-fade-in">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4 mx-auto">
            <span className="text-gray-400 text-3xl">📊</span>
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">View Your Transactions</h2>
          <p className="text-gray-500 mb-6">Sign in to see your trading history</p>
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
      <div className="mb-6 animate-fade-in">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Transactions</h1>
        <p className="text-gray-500 text-sm">Your trading history and orders</p>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-6 animate-slide-up">
        <div className="bg-green-50 rounded-lg p-3 border border-green-200">
          <p className="text-xs text-green-600 mb-1">Total Profit</p>
          <p className="text-sm font-bold text-green-800">+$847.32</p>
        </div>
        <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
          <p className="text-xs text-blue-600 mb-1">Trades</p>
          <p className="text-sm font-bold text-blue-800">47</p>
        </div>
        <div className="bg-purple-50 rounded-lg p-3 border border-purple-200">
          <p className="text-xs text-purple-600 mb-1">Win Rate</p>
          <p className="text-sm font-bold text-purple-800">73.4%</p>
        </div>
      </div>

      <div className="space-y-3 animate-slide-up">
        <div className="bg-white rounded-lg p-4 border border-gray-200 hover-lift">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                <span className="text-green-600 font-bold">↗</span>
              </div>
              <div>
                <p className="font-semibold">BTC/USDT</p>
                <p className="text-xs text-gray-500">Buy • 2 hours ago</p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-bold">+$127.45</p>
              <p className="text-xs text-green-600">Completed</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
