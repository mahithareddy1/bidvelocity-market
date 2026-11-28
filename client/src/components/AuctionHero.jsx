import React, { useState, useEffect } from 'react';
import { 
  Gavel, Clock, Flame, ShieldAlert, Award, ArrowUpRight, 
  RotateCcw, AlertTriangle, CheckCircle, Zap, ShieldCheck 
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function AuctionHero({
  auction,
  onPlaceBid,
  userProfile,
  optimisticState,
  onResetAuction
}) {
  const [selectedBidAmount, setSelectedBidAmount] = useState('');
  const [simulateConflict, setSimulateConflict] = useState(false);
  const [priceFlash, setPriceFlash] = useState(false);

  // Flash price when updated via Adaptive Bid Update (Algorithm 1)
  useEffect(() => {
    if (auction?.currentPrice) {
      setPriceFlash(true);
      const timer = setTimeout(() => setPriceFlash(false), 600);
      return () => clearTimeout(timer);
    }
  }, [auction?.currentPrice]);

  if (!auction) {
    return (
      <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-8 text-center text-slate-500">
        Loading auction clearance terminal...
      </div>
    );
  }

  // Calculate dynamic recommendations based on Algorithm 4
  const suggestions = auction.dynamicSuggestions?.suggestions || [
    { label: 'Min Next Bid', amount: auction.currentPrice + 5000, tag: 'Standard (+1x)' },
    { label: 'Power Step', amount: auction.currentPrice + 10000, tag: 'Aggressive (+2x)' },
    { label: 'Market Buster', amount: auction.currentPrice + 25000, tag: 'High Velocity (+5x)' },
    { label: 'Clean Round', amount: Math.ceil((auction.currentPrice + 5000) / 10000) * 10000, tag: 'Clean Round' }
  ];

  const effectivePrice = optimisticState.isOptimistic 
    ? optimisticState.speculativePrice 
    : auction.currentPrice;

  const effectiveBidder = optimisticState.isOptimistic
    ? { id: userProfile.id, name: `${userProfile.name} (You - Optimistic)` }
    : auction.highestBidder;

  const isUserLeading = effectiveBidder?.id === userProfile.id;
  const isClosed = auction.status === 'CLEARED' || auction.status === 'CLOSED';
  const reservePct = auction.reservePrice > 0 
    ? Math.min(100, Math.round((auction.currentPrice / auction.reservePrice) * 100)) 
    : 100;

  const handleQuickBid = (amount) => {
    setSelectedBidAmount(amount);
    triggerBid(amount);
  };

  const handleCustomBidSubmit = (e) => {
    e.preventDefault();
    const amt = Number(selectedBidAmount);
    if (!amt || amt <= auction.currentPrice) return;
    triggerBid(amt);
  };

  const triggerBid = (amount) => {
    onPlaceBid({
      auctionId: auction.id,
      amount,
      forceConflict: simulateConflict,
      clientSequence: auction.sequenceNumber
    });

    if (!simulateConflict) {
      confetti({
        particleCount: 30,
        spread: 60,
        origin: { y: 0.8 }
      });
    }
  };

  return (
    <div className={`relative bg-slate-900/90 border rounded-2xl overflow-hidden shadow-2xl transition-all ${
      optimisticState.shakeError ? 'border-rose-500 animate-shake shadow-rose-900/30' : 'border-slate-800'
    }`}>
      {/* Top Status Header */}
      <div className="bg-slate-950/70 border-b border-slate-800 px-6 py-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-md text-xs font-mono font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
            {auction.id}
          </span>
          <span className="text-xs text-slate-400 font-medium">Category:</span>
          <span className="text-xs text-slate-200 font-semibold">{auction.category}</span>
        </div>

        <div className="flex items-center gap-3">
          {/* Anti-Snipe Extension Indicator */}
          {auction.status === 'EXTENDED' && (
            <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse">
              <Zap className="w-3.5 h-3.5" />
              ANTI-SNIPE +30s EXTENSION ACTIVE
            </span>
          )}

          {/* Reserve Status */}
          {auction.reservePrice && (
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
              auction.isReserveMet 
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' 
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}>
              {auction.isReserveMet ? '✓ RESERVE MET' : 'RESERVE NOT YET MET'}
            </span>
          )}

          {/* Ranking Badge */}
          {auction.rankingBadge && (
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-500/20 text-purple-300 border border-purple-500/40">
              {auction.rankingBadge}
            </span>
          )}
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Asset Visual & Specs */}
        <div className="lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="relative rounded-xl overflow-hidden border border-slate-800 h-52 bg-slate-950">
              <img 
                src={auction.imageUrl} 
                alt={auction.title}
                className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent"></div>
              
              <div className="absolute top-3 left-3 flex items-center gap-2">
                <span className={`px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider ${
                  isClosed
                    ? 'bg-rose-500 text-white'
                    : auction.timeRemaining < 30
                    ? 'bg-amber-500 text-slate-950 animate-pulse'
                    : 'bg-emerald-500 text-slate-950'
                }`}>
                  {auction.status}
                </span>
                <span className="px-2 py-1 rounded-md text-xs font-mono bg-slate-950/80 text-slate-300 border border-slate-800">
                  Seq: #{auction.sequenceNumber}
                </span>
              </div>

              {/* Clearance Winner Stamp when Closed */}
              {isClosed && (
                <div className="absolute inset-0 bg-slate-950/90 flex flex-col items-center justify-center p-4 text-center">
                  <Award className="w-12 h-12 text-amber-400 mb-2 animate-bounce" />
                  <div className="text-xl font-bold text-white uppercase tracking-wider">
                    AUCTION CLEARED & SETTLED
                  </div>
                  <div className="text-sm text-emerald-400 font-semibold mt-1">
                    Winner: {auction.highestBidder?.name}
                  </div>
                  <div className="text-xs text-slate-400 mt-2 font-mono">
                    Final Price: ${auction.currentPrice?.toLocaleString()}
                  </div>
                </div>
              )}
            </div>

            <h2 className="text-xl font-bold text-white mt-4 line-clamp-1">{auction.title}</h2>
            <p className="text-xs text-slate-400 mt-1 line-clamp-2">{auction.description}</p>
          </div>

          {/* Reserve Progress */}
          {auction.reservePrice && (
            <div className="mt-4 pt-4 border-t border-slate-800">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Clearance Liquidity Target</span>
                <span className="font-mono text-slate-200">
                  ${auction.currentPrice?.toLocaleString()} / ${auction.reservePrice?.toLocaleString()} ({reservePct}%)
                </span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 ${
                    auction.isReserveMet ? 'bg-gradient-to-r from-emerald-500 to-cyan-400' : 'bg-cyan-500'
                  }`}
                  style={{ width: `${reservePct}%` }}
                ></div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Dynamic Price Engine, Countdown & Smart Bidding */}
        <div className="lg:col-span-7 flex flex-col justify-between">
          {/* Price & Countdown Ribbon */}
          <div className="grid grid-cols-2 gap-4 bg-slate-950/60 border border-slate-800 rounded-xl p-4">
            <div>
              <div className="text-xs text-slate-400 flex items-center gap-1.5 font-medium">
                <span>Current Clearance Price</span>
                {priceFlash && (
                  <span className="text-[10px] font-bold text-emerald-400 animate-pulse">
                    ▲ UPDATED
                  </span>
                )}
              </div>
              <div className={`text-3xl lg:text-4xl font-extrabold font-mono tracking-tight transition-colors duration-300 mt-1 ${
                priceFlash ? 'text-emerald-400 scale-105 transform origin-left' : 'text-white'
              }`}>
                ${effectivePrice?.toLocaleString()}
              </div>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs text-slate-400">Leading:</span>
                <span className={`text-xs font-semibold ${isUserLeading ? 'text-emerald-400' : 'text-cyan-300'}`}>
                  {effectiveBidder?.name} {isUserLeading && '★ (You)'}
                </span>
              </div>
            </div>

            <div className="border-l border-slate-800 pl-4 flex flex-col justify-between">
              <div>
                <div className="text-xs text-slate-400 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  <span>Clearance Countdown</span>
                </div>
                <div className={`text-2xl lg:text-3xl font-extrabold font-mono mt-1 ${
                  auction.timeRemaining < 30 ? 'text-rose-400 animate-pulse' : 'text-slate-100'
                }`}>
                  {Math.floor(auction.timeRemaining / 60)}m {auction.timeRemaining % 60}s
                </div>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
                <span>Total Bids: <strong className="text-slate-200">{auction.totalBids}</strong></span>
                <span>Velocity: <strong className="text-cyan-400">{auction.velocity || 0} /s</strong></span>
              </div>
            </div>
          </div>

          {/* Optimistic UI Banner or Rollback Error Alert (Algorithm 6) */}
          {optimisticState.isOptimistic && (
            <div className="mt-3 p-3 rounded-xl bg-blue-950/40 border border-blue-500/40 flex items-center justify-between text-xs text-blue-300 animate-pulse">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-blue-400 animate-spin" />
                <span>
                  <strong>Algorithm 6 (Optimistic UI):</strong> Speculative bid of ${optimisticState.speculativePrice?.toLocaleString()} placed. Awaiting cluster consensus...
                </span>
              </div>
            </div>
          )}

          {optimisticState.rollbackError && (
            <div className="mt-3 p-3 rounded-xl bg-rose-950/40 border border-rose-500/60 flex items-start gap-2 text-xs text-rose-300">
              <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="text-rose-200">Algorithm 6 Rollback Triggered:</strong> {optimisticState.rollbackError}
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Restored previous authoritative state snapshot safely.
                </div>
              </div>
            </div>
          )}

          {/* Algorithm 4: Dynamic Bid Increment Suggestion Buttons */}
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-emerald-400" />
                Alg-4: Dynamic Bid Increment Suggestions
              </span>
              <span className="text-[11px] text-slate-400 font-mono">
                Base Increment: ${auction.minIncrement?.toLocaleString()} (scaled by velocity)
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {suggestions.map((sug, idx) => (
                <button
                  key={idx}
                  disabled={isClosed}
                  onClick={() => handleQuickBid(sug.amount)}
                  className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/50 transition-all text-center group disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  <span className="text-[10px] text-slate-400 font-medium group-hover:text-cyan-300">
                    {sug.tag}
                  </span>
                  <span className="text-sm font-bold font-mono text-white group-hover:text-emerald-400 mt-0.5">
                    ${sug.amount.toLocaleString()}
                  </span>
                  <span className="text-[10px] text-emerald-500 font-mono">
                    +{((sug.amount - auction.currentPrice) / 1000).toFixed(1)}k
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Custom Bid Input & Simulation Toggles */}
          <div className="mt-4 pt-3 border-t border-slate-800 flex flex-col gap-3">
            <form onSubmit={handleCustomBidSubmit} className="flex gap-2">
              <div className="relative flex-1">
                <span className="absolute left-3 top-2.5 text-slate-500 font-mono font-bold">$</span>
                <input
                  type="number"
                  placeholder={`Enter bid >= $${(auction.currentPrice + 1000).toLocaleString()}`}
                  value={selectedBidAmount}
                  onChange={(e) => setSelectedBidAmount(e.target.value)}
                  disabled={isClosed}
                  className="w-full pl-8 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-cyan-500 focus:outline-none text-white font-mono text-sm disabled:opacity-50"
                />
              </div>
              <button
                type="submit"
                disabled={isClosed || !selectedBidAmount || Number(selectedBidAmount) <= auction.currentPrice}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-bold text-sm shadow-lg shadow-cyan-600/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 transition cursor-pointer"
              >
                <Gavel className="w-4 h-4" />
                <span>Place Bid</span>
              </button>
            </form>

            {/* Interactive Toggle for Algorithm 6 Demonstration */}
            <div className="flex items-center justify-between text-xs bg-slate-950/40 border border-slate-800/80 rounded-xl px-3 py-2">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={simulateConflict}
                  onChange={(e) => setSimulateConflict(e.target.checked)}
                  className="w-4 h-4 rounded text-rose-500 focus:ring-0 bg-slate-900 border-slate-700 cursor-pointer"
                />
                <span className="text-slate-300">
                  Simulate Network Conflict (Test <strong className="text-amber-400">Alg-6 Rollback</strong>)
                </span>
              </label>
              <span className="text-[11px] text-slate-500">
                {simulateConflict ? '⚠️ Next bid will be rejected by cluster' : 'Normal commit mode'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
