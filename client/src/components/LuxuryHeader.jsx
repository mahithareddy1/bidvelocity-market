import React, { useState, useEffect } from 'react';
import { Search, Volume2, VolumeX, Shield, RefreshCw } from 'lucide-react';

export default function LuxuryHeader({
  activeTab,
  onTabChange,
  isConnected,
  simulationSpeed,
  onSpeedChange,
  onResetAuction,
  activeAuction,
  isMuted,
  onToggleSound,
  myBidsCount = 3
}) {
  const [utcTime, setUtcTime] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setUtcTime(now.toTimeString().substring(0, 8) + ' UTC');
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="bg-white border-b border-slate-200 text-slate-800 text-xs select-none shadow-sm">
      {/* 1. Top Ticker Tape Bar - Vibrant Crimson Red & White */}
      <div className="bg-[#dc2626] text-white px-4 py-1.5 overflow-hidden flex items-center justify-between text-[11px] font-mono-numbers shadow-inner">
        <div className="flex items-center gap-6 overflow-hidden whitespace-nowrap">
          <span className="font-bold bg-black/20 px-2 py-0.5 rounded text-white flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span>
            LIVE FLOOR · SESSION III
          </span>
          <span className="text-red-100">{utcTime}</span>
          <span className="font-semibold flex items-center gap-1 text-white">
            <strong className="underline decoration-white/50">LOT 0241</strong> Patek Calatrava 5196P 
            <span className="bg-white text-red-600 font-bold px-1.5 rounded ml-1">▲ $359,500</span>
          </span>
          <span className="text-red-100 flex items-center gap-1">
            <strong>LOT 0188</strong> Basquiat Untitled <span className="text-white font-bold">▲ $4.31M</span>
          </span>
          <span className="text-red-100">
            BIDDERS ONLINE <strong className="text-white">1,247</strong>
          </span>
          <span className="text-red-100 flex items-center gap-1">
            <strong>LOT 0411</strong> Macallan 1926 <span className="text-white font-bold">▲ $1.86M</span>
          </span>
        </div>

        {/* Speed & Cluster Status */}
        <div className="hidden lg:flex items-center gap-3 text-[10px] text-white">
          <div className="flex items-center gap-1 bg-black/20 px-2 py-0.5 rounded border border-white/20">
            <span>Speed:</span>
            {[0, 1, 5, 20].map((spd) => (
              <button
                key={spd}
                onClick={() => onSpeedChange(spd)}
                className={`px-1.5 py-0.2 rounded font-bold cursor-pointer transition ${
                  simulationSpeed === spd
                    ? 'bg-white text-red-600 shadow-sm'
                    : 'text-red-100 hover:text-white'
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>

          <button
            onClick={onToggleSound}
            title={isMuted ? 'Unmute floor audio' : 'Mute floor audio'}
            className="text-white/80 hover:text-white transition cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5 text-white/50" /> : <Volume2 className="w-3.5 h-3.5 text-white" />}
          </button>

          <span className="flex items-center gap-1 text-white font-medium bg-black/20 px-2 py-0.5 rounded">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
            Consensus 3/3
          </span>
        </div>
      </div>

      {/* 2. Main Luxury Header - Crisp White Background with Red Accents */}
      <div className="max-w-[1720px] mx-auto px-4 lg:px-8 py-3.5 flex items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-baseline gap-3 cursor-pointer" onClick={() => onTabChange('floor')}>
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-red-600 text-white flex items-center justify-center font-serif-luxury font-bold text-lg shadow-sm">
              M
            </span>
            <span className="text-2xl lg:text-3xl font-serif-luxury font-bold tracking-tight text-slate-900">
              Meridian
            </span>
          </div>
          <span className="text-[10px] tracking-widest text-slate-400 font-semibold uppercase hidden sm:inline">
            EST. 1873 · NEW YORK · GENEVA
          </span>
        </div>

        {/* Navigation Links */}
        <nav className="flex items-center gap-5 lg:gap-7 text-xs font-semibold">
          <button
            onClick={() => onTabChange('floor')}
            className={`relative py-1 cursor-pointer transition flex items-center gap-1 ${
              activeTab === 'floor' ? 'text-red-600 font-bold' : 'text-slate-600 hover:text-red-600'
            }`}
          >
            <span>The Floor</span>
            <span className="ml-1 text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-red-50 text-red-600 border border-red-200">
              142
            </span>
            {activeTab === 'floor' && (
              <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-red-600 rounded-full"></span>
            )}
          </button>

          <button
            onClick={() => onTabChange('catalogue')}
            className={`py-1 cursor-pointer transition ${
              activeTab === 'catalogue' ? 'text-red-600 font-bold' : 'text-slate-600 hover:text-red-600'
            }`}
          >
            <span>Upcoming</span>
            <span className="ml-1 text-[10px] font-mono text-slate-400">38</span>
          </button>

          <button
            onClick={() => onTabChange('catalogue')}
            className={`py-1 cursor-pointer transition ${
              activeTab === 'catalogue' ? 'text-red-600 font-bold' : 'text-slate-600 hover:text-red-600'
            }`}
          >
            <span>Catalogue</span>
          </button>

          <button
            onClick={() => onTabChange('algorithms')}
            className={`relative py-1 cursor-pointer transition flex items-center gap-1.5 ${
              activeTab === 'algorithms' ? 'text-red-600 font-bold' : 'text-slate-600 hover:text-red-600'
            }`}
          >
            <span className="text-red-600 font-mono text-[10px] bg-red-50 border border-red-200 px-1 rounded font-bold">
              7 ALG
            </span>
            <span>Operations</span>
            {activeTab === 'algorithms' && (
              <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-red-600 rounded-full"></span>
            )}
          </button>

          <button
            onClick={() => onTabChange('ledger')}
            className={`py-1 cursor-pointer transition hidden md:inline ${
              activeTab === 'ledger' ? 'text-red-600 font-bold' : 'text-slate-600 hover:text-red-600'
            }`}
          >
            <span>Settlement Ledger</span>
          </button>
        </nav>

        {/* Right Search, My Bids & User Avatar */}
        <div className="flex items-center gap-3">
          {/* Search Input */}
          <div className="relative hidden md:flex items-center">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3" />
            <input
              type="text"
              placeholder="Search lots, makers..."
              className="bg-slate-50 border border-slate-200 text-xs text-slate-800 pl-8 pr-9 py-1.5 rounded-full w-48 lg:w-56 focus:outline-none focus:border-red-600 focus:bg-white placeholder-slate-400"
            />
            <span className="absolute right-3 text-[10px] font-mono text-slate-400 border border-slate-200 px-1 rounded bg-white">
              ⌘ K
            </span>
          </div>

          {/* My Bids */}
          <button
            onClick={() => onTabChange('portfolio')}
            className="flex items-center gap-1.5 text-xs text-slate-700 hover:text-red-600 px-2 py-1 rounded cursor-pointer font-medium"
          >
            <span>My Bids</span>
            <span className="font-mono text-[11px] text-white bg-red-600 px-1.5 rounded-full font-bold">
              {myBidsCount}
            </span>
          </button>

          {/* User Avatar Circle */}
          <div
            title="Paddle #4419 · Verified Escrow Trader"
            className="w-7 h-7 rounded-full bg-red-600 border border-red-700 flex items-center justify-center text-[10px] font-bold text-white font-mono cursor-pointer shadow-sm"
          >
            RM
          </div>
        </div>
      </div>
    </header>
  );
}
