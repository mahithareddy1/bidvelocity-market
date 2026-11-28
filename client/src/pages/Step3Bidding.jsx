import React, { useState } from 'react';
import { Gavel, Clock, ArrowRight, ArrowLeft, ShieldCheck, Zap } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function Step3Bidding({
  auction,
  allAuctions = [],
  onSelectAuction,
  onPlaceBid,
  userProfile,
  optimisticState,
  events = [],
  onNextStep,
  onPrevStep
}) {
  const [customAmount, setCustomAmount] = useState('');

  if (!auction) return null;

  const baseStep = auction.minIncrement || 2500;
  const currentPrice = optimisticState.isOptimistic
    ? optimisticState.speculativePrice
    : auction.currentPrice;

  const minNextBid = currentPrice + baseStep;
  const effectiveAmount = customAmount ? Number(customAmount) : minNextBid;

  const handleQuickAdd = (inc) => {
    setCustomAmount(currentPrice + inc);
  };

  const handleBidSubmit = (e) => {
    e.preventDefault();
    if (effectiveAmount <= currentPrice) return;

    onPlaceBid({
      auctionId: auction.id,
      amount: effectiveAmount,
      forceConflict: false,
      clientSequence: auction.sequenceNumber
    });

    confetti({
      particleCount: 35,
      spread: 60,
      origin: { y: 0.8 },
      colors: ['#dc2626', '#ffffff', '#ef4444']
    });
  };

  const isUserLeading = auction.highestBidder?.id === userProfile.id || optimisticState.isOptimistic;

  const totalSecs = Math.max(0, auction.timeRemaining);
  const mins = Math.floor(totalSecs / 60);
  const secs = totalSecs % 60;

  return (
    <div className="max-w-4xl mx-auto py-6">
      {/* Step Title */}
      <div className="mb-6 text-center">
        <span className="text-xs font-mono font-bold text-red-600 bg-red-50 border border-red-200 px-3 py-1 rounded-full uppercase">
          Step 3 of 6
        </span>
        <h1 className="text-2xl font-bold text-slate-900 mt-2">3. Real-Time Bidding</h1>
        <p className="text-sm text-slate-500 mt-1">Buyers place bids and the engine validates each bid</p>
      </div>

      {/* Lot Selector */}
      <div className="flex gap-2 overflow-x-auto pb-3 mb-4">
        {allAuctions.map((auc) => (
          <button
            key={auc.id}
            onClick={() => onSelectAuction(auc.id)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-mono transition cursor-pointer whitespace-nowrap ${
              auc.id === auction.id
                ? 'bg-red-600 text-white border-red-600 font-bold shadow-xs'
                : 'bg-white text-slate-700 border-slate-200 hover:border-red-300'
            }`}
          >
            <span>{auc.id}:</span> <span className="font-bold">${auc.currentPrice?.toLocaleString()}</span>
          </button>
        ))}
      </div>

      {/* Main Bidding Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Left: Item Visual & Info (6 Cols) */}
        <div className="md:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-50 border border-slate-200 mb-4 flex items-center justify-center p-3">
              <img
                src={auction.imageUrl}
                alt={auction.title}
                className="max-h-full max-w-full object-contain"
              />
              <span className="absolute top-3 left-3 bg-red-600 text-white font-mono font-bold text-[10px] px-2 py-0.5 rounded shadow-xs">
                {auction.id} · LIVE
              </span>
            </div>

            <h2 className="text-xl font-bold text-slate-900 leading-tight m-0">{auction.title}</h2>
            <p className="text-xs text-slate-500 mt-1 line-clamp-2">{auction.description}</p>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-mono">
            <span className="text-slate-500">Seller: <strong className="text-slate-800">{auction.seller}</strong></span>
            <span className="text-slate-500">Estimate: <strong className="text-slate-800">${(auction.estimateMin / 1000).toFixed(0)}k - ${(auction.estimateMax / 1000).toFixed(0)}k</strong></span>
          </div>
        </div>

        {/* Right: Real-Time Bidding Panel (6 Cols) */}
        <div className="md:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          {/* Price & Countdown */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <div className="text-[10px] font-mono font-bold text-slate-400 uppercase">CURRENT HIGHEST BID</div>
              <div className="text-3xl font-extrabold font-mono text-red-600 mt-0.5">
                ${currentPrice?.toLocaleString()}
              </div>
              <div className="text-xs font-mono text-slate-600 mt-1">
                Leader: <strong className="text-slate-900">{isUserLeading ? `${userProfile.name} (You)` : auction.highestBidder?.name}</strong>
              </div>
            </div>

            <div className="text-right">
              <div className="text-[10px] font-mono text-slate-400 uppercase">TIME REMAINING</div>
              <div className="bg-red-600 text-white font-mono font-bold text-xl px-3 py-1 rounded-xl mt-1 shadow-xs">
                {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
              </div>
              <div className="text-[10px] text-slate-400 font-mono mt-1">{auction.totalBids} bids recorded</div>
            </div>
          </div>

          {/* Place Bid Form */}
          <form onSubmit={handleBidSubmit} className="mt-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-mono text-slate-500">
              <span className="font-bold text-slate-700">YOUR BID AMOUNT:</span>
              <span>Min Valid: <strong className="text-red-600">${minNextBid.toLocaleString()}</strong></span>
            </div>

            <div className="relative">
              <span className="absolute left-4 top-2.5 text-lg font-mono font-bold text-slate-400">$</span>
              <input
                type="number"
                value={customAmount || minNextBid}
                onChange={(e) => setCustomAmount(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2.5 text-lg font-bold font-mono text-slate-900 focus:outline-none focus:border-red-600 focus:bg-white"
              />
            </div>

            {/* Quick Step Buttons */}
            <div className="grid grid-cols-4 gap-1.5">
              {[baseStep, baseStep * 2, baseStep * 4, baseStep * 10].map((inc, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleQuickAdd(inc)}
                  className="py-1.5 rounded-lg bg-slate-50 hover:bg-red-50 border border-slate-200 hover:border-red-300 text-[11px] font-mono font-bold text-slate-700 hover:text-red-600 transition cursor-pointer"
                >
                  +${inc.toLocaleString()}
                </button>
              ))}
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm tracking-wide transition cursor-pointer shadow-sm flex items-center justify-center gap-2"
            >
              <Gavel className="w-4 h-4" />
              <span>Submit & Validate Bid (${effectiveAmount.toLocaleString()})</span>
            </button>
          </form>

          {/* Real-Time Engine Validation Feed */}
          <div className="mt-4 pt-3 border-t border-slate-100">
            <div className="text-[10px] font-mono font-bold uppercase text-slate-400 mb-1.5 flex items-center justify-between">
              <span>Engine Validation Stream:</span>
              <span className="text-emerald-600 font-semibold">Active Consensus</span>
            </div>
            <div className="space-y-1 text-xs font-mono max-h-24 overflow-y-auto">
              {events.slice(0, 3).map((ev, idx) => (
                <div key={idx} className="p-1.5 rounded bg-slate-50 border border-slate-200 text-slate-700 flex items-center justify-between text-[11px]">
                  <span>Validated: <strong>${ev.currentPrice?.toLocaleString()}</strong> by {ev.highestBidder?.name}</span>
                  <span className="text-emerald-600 font-bold">✓ ACCEPTED</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="mt-6 flex justify-between">
        <button
          onClick={() => onPrevStep(2)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-slate-400" />
          <span>Back to Step 2 (Create)</span>
        </button>

        <button
          onClick={() => onNextStep(4)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition cursor-pointer"
        >
          <span>Next: Step 4 (Bid Arbitration)</span>
          <ArrowRight className="w-4 h-4 text-red-400" />
        </button>
      </div>
    </div>
  );
}
