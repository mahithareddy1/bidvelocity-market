import React, { useState } from 'react';
import { TrendingUp, Clock, Flame, Search, ArrowUp, ArrowDown, Shield, ChevronRight } from 'lucide-react';

export default function AuctionLeaderboard({
  auctions = [],
  activeAuctionId,
  onSelectAuction
}) {
  const [filter, setFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredAuctions = auctions.filter((auc) => {
    if (filter === 'ACTIVE' && auc.status === 'CLEARED') return false;
    if (filter === 'CLOSING' && auc.timeRemaining > 60) return false;
    if (filter === 'RESERVE_MET' && !auc.isReserveMet) return false;
    if (searchQuery && !auc.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col h-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-purple-400" />
          <h3 className="text-sm font-bold text-white m-0">
            Alg-5: Multi-Factor Auction Ranking Leaderboard
          </h3>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
          {[
            { id: 'ALL', label: 'All' },
            { id: 'ACTIVE', label: 'Active' },
            { id: 'CLOSING', label: 'Closing Soon' },
            { id: 'RESERVE_MET', label: 'Reserve Met' }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setFilter(item.id)}
              className={`px-2.5 py-1 rounded text-[11px] font-medium transition cursor-pointer ${
                filter === item.id
                  ? 'bg-purple-600 text-white font-bold shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Search Input */}
      <div className="relative mt-3">
        <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
        <input
          type="text"
          placeholder="Filter ranked auctions by title or keyword..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-purple-500 placeholder-slate-600 font-mono"
        />
      </div>

      {/* Table / List */}
      <div className="mt-3 flex-1 overflow-y-auto space-y-2 pr-1 max-h-[380px]">
        {filteredAuctions.length === 0 ? (
          <div className="text-center py-8 text-xs text-slate-500">
            No auctions matching current ranking filters.
          </div>
        ) : (
          filteredAuctions.map((auc) => {
            const isSelected = auc.id === activeAuctionId;
            const isClosed = auc.status === 'CLEARED' || auc.status === 'CLOSED';

            return (
              <div
                key={auc.id}
                onClick={() => onSelectAuction(auc.id)}
                className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                  isSelected
                    ? 'bg-purple-950/30 border-purple-500/60 shadow-lg shadow-purple-900/20'
                    : 'bg-slate-950/60 border-slate-800/80 hover:bg-slate-800/60 hover:border-slate-700'
                }`}
              >
                {/* Rank & Trend */}
                <div className="flex items-center gap-3">
                  <div className="flex flex-col items-center justify-center w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 font-mono text-xs font-extrabold">
                    <span className={auc.currentRank <= 3 ? 'text-amber-400' : 'text-slate-300'}>
                      #{auc.currentRank || '-'}
                    </span>
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white line-clamp-1">
                        {auc.title}
                      </span>
                      {auc.rankingBadge && (
                        <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-slate-800 text-slate-300 border border-slate-700 uppercase">
                          {auc.rankingBadge}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5 font-mono">
                      <span>Clearance Score: <strong className="text-purple-300">{auc.clearanceScore || 0}</strong></span>
                      <span>•</span>
                      <span>Bids: {auc.totalBids}</span>
                      <span>•</span>
                      <span className="text-cyan-400">{auc.velocity || 0} /s</span>
                    </div>
                  </div>
                </div>

                {/* Price & Countdown */}
                <div className="text-right flex items-center gap-3">
                  <div>
                    <div className="text-sm font-extrabold font-mono text-emerald-400">
                      ${auc.currentPrice?.toLocaleString()}
                    </div>
                    <div className={`text-[10px] font-mono ${
                      isClosed ? 'text-slate-500' : auc.timeRemaining < 30 ? 'text-rose-400 font-bold animate-pulse' : 'text-slate-400'
                    }`}>
                      {isClosed ? 'CLEARED' : `${Math.floor(auc.timeRemaining / 60)}m ${auc.timeRemaining % 60}s`}
                    </div>
                  </div>
                  <ChevronRight className={`w-4 h-4 ${isSelected ? 'text-purple-400' : 'text-slate-600'}`} />
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="mt-3 pt-2 border-t border-slate-800/80 text-[10px] text-slate-500 flex justify-between font-mono">
        <span>Formula: Score = 0.40·U(t) + 0.35·Velocity + 0.25·Liquidity - Anomaly</span>
        <span>Re-computed @ 1Hz</span>
      </div>
    </div>
  );
}
