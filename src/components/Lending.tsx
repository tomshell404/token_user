"use client";

import { useState } from 'react';
import { useNavigation } from './NavigationProvider';

interface LendingPool {
  id: string;
  asset: string;
  icon: string;
  supplyAPY: number;
  borrowAPY: number;
  totalSupplied: number;
  totalBorrowed: number;
  utilizationRate: number;
  collateralFactor: number;
  liquidationThreshold: number;
  userSupplied: number;
  userBorrowed: number;
  userEarned: number;
}

interface LendingPosition {
  id: string;
  type: 'supply' | 'borrow';
  asset: string;
  amount: number;
  apy: number;
  startDate: string;
  earnedInterest: number;
  status: 'active' | 'withdrawn' | 'repaid';
}

const lendingPools: LendingPool[] = [
  {
    id: '1',
    asset: 'USDT',
    icon: '₮',
    supplyAPY: 8.45,
    borrowAPY: 12.20,
    totalSupplied: 125000000,
    totalBorrowed: 89500000,
    utilizationRate: 71.6,
    collateralFactor: 0.85,
    liquidationThreshold: 0.90,
    userSupplied: 5000,
    userBorrowed: 0,
    userEarned: 156.78
  },
  {
    id: '2',
    asset: 'BTC',
    icon: '₿',
    supplyAPY: 3.25,
    borrowAPY: 6.80,
    totalSupplied: 8540,
    totalBorrowed: 4320,
    utilizationRate: 50.6,
    collateralFactor: 0.75,
    liquidationThreshold: 0.80,
    userSupplied: 0.5,
    userBorrowed: 0,
    userEarned: 78.45
  },
  {
    id: '3',
    asset: 'ETH',
    icon: 'Ξ',
    supplyAPY: 4.67,
    borrowAPY: 8.90,
    totalSupplied: 156780,
    totalBorrowed: 78900,
    utilizationRate: 50.3,
    collateralFactor: 0.80,
    liquidationThreshold: 0.85,
    userSupplied: 2.5,
    userBorrowed: 0.8,
    userEarned: 234.56
  },
  {
    id: '4',
    asset: 'BNB',
    icon: '🔥',
    supplyAPY: 5.23,
    borrowAPY: 9.45,
    totalSupplied: 45600,
    totalBorrowed: 23400,
    utilizationRate: 51.3,
    collateralFactor: 0.70,
    liquidationThreshold: 0.75,
    userSupplied: 10,
    userBorrowed: 0,
    userEarned: 89.23
  }
];

const mockPositions: LendingPosition[] = [
  {
    id: '1',
    type: 'supply',
    asset: 'USDT',
    amount: 5000,
    apy: 8.45,
    startDate: '2024-08-15',
    earnedInterest: 156.78,
    status: 'active'
  },
  {
    id: '2',
    type: 'supply',
    asset: 'ETH',
    amount: 2.5,
    apy: 4.67,
    startDate: '2024-09-01',
    earnedInterest: 34.56,
    status: 'active'
  },
  {
    id: '3',
    type: 'borrow',
    asset: 'ETH',
    amount: 0.8,
    apy: 8.90,
    startDate: '2024-09-10',
    earnedInterest: -12.45,
    status: 'active'
  }
];

export default function Lending() {
  const { setCurrentPage, isLoggedIn, setIsLoginOpen } = useNavigation();
  const [activeTab, setActiveTab] = useState<'markets' | 'positions'>('markets');
  const [selectedPool, setSelectedPool] = useState<LendingPool | null>(null);
  const [actionType, setActionType] = useState<'supply' | 'borrow' | 'withdraw' | 'repay'>('supply');
  const [amount, setAmount] = useState('');
  const [showActionModal, setShowActionModal] = useState(false);
  const [positions, setPositions] = useState<LendingPosition[]>(mockPositions);

  const totalSupplied = positions
    .filter(p => p.type === 'supply' && p.status === 'active')
    .reduce((sum, p) => sum + p.amount, 0);

  const totalEarned = positions
    .reduce((sum, p) => sum + p.earnedInterest, 0);

  const totalBorrowed = positions
    .filter(p => p.type === 'borrow' && p.status === 'active')
    .reduce((sum, p) => sum + p.amount, 0);

  const handleAction = (pool: LendingPool, action: 'supply' | 'borrow' | 'withdraw' | 'repay') => {
    if (!isLoggedIn) {
      setIsLoginOpen(true);
      return;
    }
    setSelectedPool(pool);
    setActionType(action);
    setShowActionModal(true);
  };

  const executeAction = () => {
    if (!selectedPool || !amount) return;

    const actionAmount = Number(amount);
    if (actionAmount <= 0) return;

    const newPosition: LendingPosition = {
      id: Date.now().toString(),
      type: actionType === 'supply' || actionType === 'withdraw' ? 'supply' : 'borrow',
      asset: selectedPool.asset,
      amount: actionAmount,
      apy: actionType === 'supply' || actionType === 'withdraw' ? selectedPool.supplyAPY : selectedPool.borrowAPY,
      startDate: new Date().toISOString().split('T')[0],
      earnedInterest: 0,
      status: 'active'
    };

    if (actionType === 'supply') {
      setPositions(prev => [...prev, newPosition]);
      alert(`Successfully supplied ${amount} ${selectedPool.asset}`);
    } else if (actionType === 'borrow') {
      setPositions(prev => [...prev, newPosition]);
      alert(`Successfully borrowed ${amount} ${selectedPool.asset}`);
    } else if (actionType === 'withdraw') {
      alert(`Successfully withdrew ${amount} ${selectedPool.asset}`);
    } else if (actionType === 'repay') {
      alert(`Successfully repaid ${amount} ${selectedPool.asset}`);
    }

    setShowActionModal(false);
    setAmount('');
    setSelectedPool(null);
  };

  const getHealthFactor = () => {
    // Simplified health factor calculation
    const collateralValue = totalSupplied * 0.8; // Assuming average 80% collateral factor
    const borrowValue = totalBorrowed;
    if (borrowValue === 0) return null;
    return collateralValue / borrowValue;
  };

  const healthFactor = getHealthFactor();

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
          <h1 className="text-lg font-bold text-gray-800 dark:text-gray-100">Lending & Borrowing</h1>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="bg-green-100 dark:bg-green-900/20 rounded-lg p-3">
            <p className="text-xs text-green-600 dark:text-green-400">Total Earned</p>
            <p className="text-lg font-bold text-green-800 dark:text-green-300">
              ${totalEarned.toFixed(2)}
            </p>
          </div>
          <div className="bg-blue-100 dark:bg-blue-900/20 rounded-lg p-3">
            <p className="text-xs text-blue-600 dark:text-blue-400">Net APY</p>
            <p className="text-lg font-bold text-blue-800 dark:text-blue-300">
              {totalSupplied > 0 ? ((totalEarned / totalSupplied) * 100).toFixed(2) : '0.00'}%
            </p>
          </div>
        </div>

        {healthFactor && (
          <div className={`rounded-lg p-3 mb-4 ${
            healthFactor > 2 ? 'bg-green-100 dark:bg-green-900/20' :
            healthFactor > 1.5 ? 'bg-yellow-100 dark:bg-yellow-900/20' :
            'bg-red-100 dark:bg-red-900/20'
          }`}>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Health Factor</span>
              <span className={`font-bold ${
                healthFactor > 2 ? 'text-green-600' :
                healthFactor > 1.5 ? 'text-yellow-600' :
                'text-red-600'
              }`}>
                {healthFactor.toFixed(2)}
              </span>
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
              {healthFactor < 1.1 ? 'Risk of liquidation!' :
               healthFactor < 1.5 ? 'Low health factor' : 'Good'}
            </p>
          </div>
        )}

        {/* Tabs */}
        <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
          <button
            onClick={() => setActiveTab('markets')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
              activeTab === 'markets'
                ? 'bg-blue-500 text-white'
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            Markets
          </button>
          <button
            onClick={() => setActiveTab('positions')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
              activeTab === 'positions'
                ? 'bg-blue-500 text-white'
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            Your Positions
          </button>
        </div>
      </div>

      {activeTab === 'markets' && (
        <div className="p-4 space-y-3">
          <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3">Lending Markets</h3>

          {lendingPools.map((pool) => (
            <div
              key={pool.id}
              className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center text-xl">
                    {pool.icon}
                  </div>
                  <div>
                    <p className="font-medium text-gray-800 dark:text-gray-100">{pool.asset}</p>
                    <p className="text-xs text-gray-500">
                      Utilization: {pool.utilizationRate.toFixed(1)}%
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-green-600">
                    {pool.supplyAPY.toFixed(2)}% APY
                  </p>
                  <p className="text-xs text-gray-500">Supply</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-3">
                <div>
                  <p className="text-xs text-gray-500">Total Supplied</p>
                  <p className="font-medium text-gray-800 dark:text-gray-100">
                    {pool.totalSupplied.toLocaleString()} {pool.asset}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Borrow APY</p>
                  <p className="font-medium text-red-600">
                    {pool.borrowAPY.toFixed(2)}%
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Your Supply</p>
                  <p className="font-medium text-gray-800 dark:text-gray-100">
                    {pool.userSupplied} {pool.asset}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Your Borrow</p>
                  <p className="font-medium text-gray-800 dark:text-gray-100">
                    {pool.userBorrowed} {pool.asset}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-3">
                <button
                  onClick={() => handleAction(pool, 'supply')}
                  className="py-2 px-4 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition-all"
                >
                  Supply
                </button>
                <button
                  onClick={() => handleAction(pool, 'borrow')}
                  className="py-2 px-4 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-all"
                >
                  Borrow
                </button>
              </div>

              {(pool.userSupplied > 0 || pool.userBorrowed > 0) && (
                <div className="grid grid-cols-2 gap-3">
                  {pool.userSupplied > 0 && (
                    <button
                      onClick={() => handleAction(pool, 'withdraw')}
                      className="py-2 px-4 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg font-medium transition-all"
                    >
                      Withdraw
                    </button>
                  )}
                  {pool.userBorrowed > 0 && (
                    <button
                      onClick={() => handleAction(pool, 'repay')}
                      className="py-2 px-4 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium transition-all"
                    >
                      Repay
                    </button>
                  )}
                </div>
              )}

              <div className="mt-3 text-xs text-gray-500">
                <p>Collateral Factor: {(pool.collateralFactor * 100).toFixed(0)}%</p>
                <p>Liquidation Threshold: {(pool.liquidationThreshold * 100).toFixed(0)}%</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'positions' && (
        <div className="p-4 space-y-3">
          <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3">Your Positions</h3>

          {positions.filter(p => p.status === 'active').length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              No active positions yet
            </div>
          ) : (
            positions.filter(p => p.status === 'active').map((position) => (
              <div
                key={position.id}
                className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700"
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="font-medium text-gray-800 dark:text-gray-100">
                      {position.type === 'supply' ? 'Supplying' : 'Borrowing'} {position.asset}
                    </p>
                    <p className="text-xs text-gray-500">
                      Since {position.startDate}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-medium ${
                      position.type === 'supply' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {position.apy.toFixed(2)}% APY
                    </p>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      position.type === 'supply'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {position.type}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500">Amount</p>
                    <p className="font-medium text-gray-800 dark:text-gray-100">
                      {position.amount} {position.asset}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">
                      {position.type === 'supply' ? 'Earned' : 'Interest Owed'}
                    </p>
                    <p className={`font-medium ${
                      position.earnedInterest >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {position.earnedInterest >= 0 ? '+' : ''}${position.earnedInterest.toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Action Modal */}
      {showActionModal && selectedPool && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">
                {actionType.charAt(0).toUpperCase() + actionType.slice(1)} {selectedPool.asset}
              </h3>
              <button
                onClick={() => setShowActionModal(false)}
                className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
                <div className="text-sm text-gray-600 dark:text-gray-300">
                  {actionType === 'supply' || actionType === 'withdraw' ? 'Supply' : 'Borrow'} APY
                </div>
                <div className="font-medium text-gray-800 dark:text-gray-100">
                  {(actionType === 'supply' || actionType === 'withdraw'
                    ? selectedPool.supplyAPY
                    : selectedPool.borrowAPY
                  ).toFixed(2)}%
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Amount ({selectedPool.asset})
                </label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter amount"
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowActionModal(false)}
                  className="flex-1 py-3 px-4 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button
                  onClick={executeAction}
                  disabled={!amount}
                  className={`flex-1 py-3 px-4 rounded-lg font-medium text-white transition-all ${
                    actionType === 'supply' ? 'bg-green-500 hover:bg-green-600' :
                    actionType === 'borrow' ? 'bg-blue-500 hover:bg-blue-600' :
                    actionType === 'withdraw' ? 'bg-yellow-500 hover:bg-yellow-600' :
                    'bg-red-500 hover:bg-red-600'
                  } disabled:bg-gray-400`}
                >
                  {actionType.charAt(0).toUpperCase() + actionType.slice(1)}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
