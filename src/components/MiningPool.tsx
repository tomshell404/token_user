"use client";

import { useState, useEffect } from 'react';
import { useNavigation } from './NavigationProvider';

interface MiningPool {
  id: string;
  name: string;
  coin: string;
  algorithm: string;
  hashrate: string;
  difficulty: string;
  blockReward: number;
  fee: number;
  minPayout: number;
  estimatedReward: number;
  apy: number;
  miners: number;
}

interface UserMining {
  poolId: string;
  allocatedHashrate: number;
  totalHashrate: number;
  dailyReward: number;
  totalEarned: number;
  isActive: boolean;
}

const miningPools: MiningPool[] = [
  {
    id: '1',
    name: 'BTC Mining Pool',
    coin: 'BTC',
    algorithm: 'SHA-256',
    hashrate: '245.8 EH/s',
    difficulty: '73.55T',
    blockReward: 6.25,
    fee: 2.5,
    minPayout: 0.001,
    estimatedReward: 0.00045,
    apy: 12.4,
    miners: 28543
  },
  {
    id: '2',
    name: 'ETH Mining Pool',
    coin: 'ETH',
    algorithm: 'Ethash',
    hashrate: '892.4 TH/s',
    difficulty: '14.8P',
    blockReward: 2.0,
    fee: 1.0,
    minPayout: 0.01,
    estimatedReward: 0.0084,
    apy: 18.7,
    miners: 15432
  },
  {
    id: '3',
    name: 'LTC Mining Pool',
    coin: 'LTC',
    algorithm: 'Scrypt',
    hashrate: '512.7 TH/s',
    difficulty: '24.9M',
    blockReward: 12.5,
    fee: 1.5,
    minPayout: 0.1,
    estimatedReward: 0.245,
    apy: 15.2,
    miners: 8934
  }
];

export default function MiningPool() {
  const { setCurrentPage, isLoggedIn, setIsLoginOpen } = useNavigation();
  const [userMining, setUserMining] = useState<UserMining[]>([
    {
      poolId: '1',
      allocatedHashrate: 150,
      totalHashrate: 1000,
      dailyReward: 0.00045,
      totalEarned: 0.0234,
      isActive: true
    }
  ]);
  const [totalEarnings, setTotalEarnings] = useState(0.0234);
  const [selectedPool, setSelectedPool] = useState<string>('');
  const [hashrateAmount, setHashrateAmount] = useState('');

  useEffect(() => {
    // Simulate real-time earnings update
    const interval = setInterval(() => {
      setUserMining(prev => prev.map(mining => ({
        ...mining,
        dailyReward: mining.dailyReward + (Math.random() * 0.00001),
        totalEarned: mining.totalEarned + (Math.random() * 0.00001)
      })));
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const handleJoinPool = () => {
    if (!isLoggedIn) {
      setIsLoginOpen(true);
      return;
    }

    if (!selectedPool || !hashrateAmount) return;

    const pool = miningPools.find(p => p.id === selectedPool);
    if (!pool) return;

    const newMining: UserMining = {
      poolId: selectedPool,
      allocatedHashrate: Number(hashrateAmount),
      totalHashrate: Number(hashrateAmount),
      dailyReward: (Number(hashrateAmount) / 1000) * pool.estimatedReward,
      totalEarned: 0,
      isActive: true
    };

    setUserMining(prev => [...prev, newMining]);
    setSelectedPool('');
    setHashrateAmount('');
  };

  const handleStopMining = (poolId: string) => {
    setUserMining(prev => prev.map(mining =>
      mining.poolId === poolId
        ? { ...mining, isActive: false }
        : mining
    ));
  };

  const getUserMiningForPool = (poolId: string) => {
    return userMining.find(mining => mining.poolId === poolId);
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
          <h1 className="text-lg font-bold text-gray-800 dark:text-gray-100">Mining Pool</h1>
        </div>

        {/* Mining Stats */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="bg-green-100 dark:bg-green-900/20 rounded-lg p-3">
            <p className="text-xs text-green-600 dark:text-green-400">Total Earned</p>
            <p className="text-sm font-bold text-green-800 dark:text-green-300">
              {totalEarnings.toFixed(6)} BTC
            </p>
          </div>
          <div className="bg-blue-100 dark:bg-blue-900/20 rounded-lg p-3">
            <p className="text-xs text-blue-600 dark:text-blue-400">Active Pools</p>
            <p className="text-sm font-bold text-blue-800 dark:text-blue-300">
              {userMining.filter(m => m.isActive).length}
            </p>
          </div>
          <div className="bg-purple-100 dark:bg-purple-900/20 rounded-lg p-3">
            <p className="text-xs text-purple-600 dark:text-purple-400">Hashrate</p>
            <p className="text-sm font-bold text-purple-800 dark:text-purple-300">
              {userMining.reduce((total, m) => total + (m.isActive ? m.allocatedHashrate : 0), 0)} TH/s
            </p>
          </div>
        </div>
      </div>

      {/* Join Pool Section */}
      <div className="p-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3">Join Mining Pool</h3>

        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Select Pool
            </label>
            <select
              value={selectedPool}
              onChange={(e) => setSelectedPool(e.target.value)}
              className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
            >
              <option value="">Choose a mining pool</option>
              {miningPools.filter(pool => !getUserMiningForPool(pool.id)?.isActive).map(pool => (
                <option key={pool.id} value={pool.id}>
                  {pool.name} - {pool.apy}% APY
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Hashrate Allocation (TH/s)
            </label>
            <input
              type="number"
              value={hashrateAmount}
              onChange={(e) => setHashrateAmount(e.target.value)}
              placeholder="Enter hashrate amount"
              className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
            />
          </div>

          <button
            onClick={handleJoinPool}
            disabled={!selectedPool || !hashrateAmount}
            className="w-full py-3 px-4 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white rounded-lg font-medium transition-all"
          >
            Start Mining
          </button>
        </div>
      </div>

      {/* Mining Pools List */}
      <div className="p-4 space-y-3">
        <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-3">Available Mining Pools</h3>

        {miningPools.map((pool) => {
          const userPool = getUserMiningForPool(pool.id);

          return (
            <div
              key={pool.id}
              className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-yellow-100 dark:bg-yellow-900/20 rounded-full flex items-center justify-center">
                    <span className="font-bold text-yellow-600 dark:text-yellow-400">
                      {pool.coin}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-800 dark:text-gray-100">{pool.name}</p>
                    <p className="text-xs text-gray-500">{pool.algorithm}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-green-600">{pool.apy}% APY</p>
                  <p className="text-xs text-gray-500">{pool.fee}% fee</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-3">
                <div>
                  <p className="text-xs text-gray-500">Pool Hashrate</p>
                  <p className="font-medium text-gray-800 dark:text-gray-100">{pool.hashrate}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Miners</p>
                  <p className="font-medium text-gray-800 dark:text-gray-100">
                    {pool.miners.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Block Reward</p>
                  <p className="font-medium text-gray-800 dark:text-gray-100">
                    {pool.blockReward} {pool.coin}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Min Payout</p>
                  <p className="font-medium text-gray-800 dark:text-gray-100">
                    {pool.minPayout} {pool.coin}
                  </p>
                </div>
              </div>

              {userPool?.isActive && (
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 mb-3">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-blue-800 dark:text-blue-300">
                      Your Mining Stats
                    </span>
                    <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                      Active
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-blue-600 dark:text-blue-400">Hashrate</p>
                      <p className="font-medium text-blue-800 dark:text-blue-300">
                        {userPool.allocatedHashrate} TH/s
                      </p>
                    </div>
                    <div>
                      <p className="text-blue-600 dark:text-blue-400">Daily Reward</p>
                      <p className="font-medium text-blue-800 dark:text-blue-300">
                        {userPool.dailyReward.toFixed(6)} {pool.coin}
                      </p>
                    </div>
                    <div>
                      <p className="text-blue-600 dark:text-blue-400">Total Earned</p>
                      <p className="font-medium text-blue-800 dark:text-blue-300">
                        {userPool.totalEarned.toFixed(6)} {pool.coin}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleStopMining(pool.id)}
                    className="w-full mt-3 py-2 px-4 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-medium transition-all"
                  >
                    Stop Mining
                  </button>
                </div>
              )}

              <div className="text-sm text-gray-600 dark:text-gray-400">
                <p>Estimated daily reward: {pool.estimatedReward} {pool.coin} per TH/s</p>
                <p>Difficulty: {pool.difficulty}</p>
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
}
