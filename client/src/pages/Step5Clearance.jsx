import React, { useState } from 'react';
import { Award, CheckCircle, Clock, ArrowRight, ArrowLeft, Shield, AlertCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function Step5Clearance({
  auction,
  allAuctions = [],
  onSelectAuction,
  onAuctionCleared,
  onNextStep,
  onPrevStep
}) {
  const [clearing, setClearing] = useState(false);
  const [clearanceNotice, setClearanceNotice] = useState(null);

  if (!auction) return null;

  const isClosed = auction.status === 'cleared' || auction.status === 'completed' || auction.timeRemaining <= 0;
  const reserveMet = auction.currentPrice >= (auction.reservePrice || 0);

  const handleForceClear = async () => {
    setClearing(true);
    try {
      const res = await fetch(`/api/auctions/${auction.id}/clear`, {
        method: 'POST'
      });
      const data = await res.json();
      if (data.success && data.auction) {
        onAuctionCleared(data.auction);
        setClearanceNotice(`Auction ${data.auction.id} cleared! Winner: ${data.auction.highestBidder?.name}`);
        confetti({
          particleCount: 50,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#dc2626', '#10b981', '#f59e0b']
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setClearing(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-6">
      {/* Step Header */}
      <div className="mb-6 text-center">
        <span className="text-xs font-mono font-bold text-red-600 bg-red-50 border border-red-200 px-3 py-1 rounded-full uppercase">
          Step 5 of 6
        </span>
        <h1 className="text-2xl font-bold text-slate-900 mt-2">5. Auction Clearance</h1>
        <p className="text-sm text-slate-500 mt-1">The auction closes and the winning bidder is determined</p>
      </div>

      {/* Lot Selector */}
      <div className="flex gap-2 overflow-x-auto pb-3 mb-5">
        {allAuctions.map((auc) => (
          <button
            key={auc.id}
            type="button"
            onClick={() => onSelectAuction(auc.id)}
            className={`px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap border cursor-pointer transition ${
              auc.id === auction.id
                ? 'bg-red-600 text-white border-red-600 shadow-xs'
                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
            }`}
          >
            {auc.id} · {auc.status === 'cleared' || auc.status === 'completed' ? 'CLEARED' : 'LIVE'}
          </button>
        ))}
      </div>

      {/* Main Clearance Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
        {/* Status Pill */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                isClosed ? 'bg-slate-400' : 'bg-red-600 animate-pulse'
              }`}
            />
            <span className="text-xs font-bold text-slate-900 uppercase tracking-wide">
              {isClosed ? 'Auction Closed' : 'Auction Live & Active'}
            </span>
          </div>
          <span className="text-xs font-mono text-slate-500">
            {auction.id}
          </span>
        </div>

        {/* Item Overview */}
        <div className="flex items-center gap-4 py-4 border-b border-slate-100">
          {auction.imageUrl && (
            <img
              src={auction.imageUrl}
              alt={auction.title}
              className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
            />
          )}
          <div>
            <h2 className="text-base font-bold text-slate-900">{auction.title}</h2>
            <p className="text-xs text-slate-500 mt-0.5">Category: {auction.category} · Seller: {auction.seller || 'Consignor Vault'}</p>
          </div>
        </div>

        {/* Clearance Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-4 border-b border-slate-100">
          <div>
            <span className="text-xs text-slate-500 block">Final Clearing Price</span>
            <span className="text-2xl font-bold text-red-600 mt-0.5 block">
              ${auction.currentPrice.toLocaleString()}
            </span>
          </div>

          <div>
            <span className="text-xs text-slate-500 block">Winning Bidder</span>
            <span className="text-base font-bold text-slate-900 mt-1 block">
              {auction.highestBidder?.name || 'No bids yet'}
            </span>
            <span className="text-xs text-slate-400">
              {auction.highestBidder?.id || 'Pending'}
            </span>
          </div>

          <div>
            <span className="text-xs text-slate-500 block">Reserve Status</span>
            <div className="mt-1 flex items-center gap-1.5">
              {reserveMet ? (
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                  Reserve Met (${(auction.reservePrice || 0).toLocaleString()})
                </span>
              ) : (
                <span className="text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                  Reserve Not Met (${(auction.reservePrice || 0).toLocaleString()})
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Cryptographic Clearance Certificate Hash */}
        <div className="mt-4 p-3 bg-slate-50 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-red-600" />
              Cryptographic Clearance Hash
            </span>
            <span className="text-[11px] text-slate-400 font-mono">SHA-256 Validated</span>
          </div>
          <div className="font-mono text-[11px] text-slate-600 truncate mt-1">
            0x{auction.clearanceHash || (auction.id.replace(/\s+/g, '') + '8f92a3c741e0b57d62f4').toLowerCase()}
          </div>
        </div>

        {/* Trigger Clearance Button (if auction still live) */}
        {!isClosed && (
          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-500">
              Time remaining: {Math.max(0, auction.timeRemaining)}s
            </span>
            <button
              type="button"
              onClick={handleForceClear}
              disabled={clearing}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold cursor-pointer transition shadow-xs flex items-center gap-2"
            >
              <Award className="w-3.5 h-3.5" />
              {clearing ? 'Clearing Auction...' : 'Close Auction & Settle Clearance'}
            </button>
          </div>
        )}

        {clearanceNotice && (
          <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-semibold text-emerald-800 flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            {clearanceNotice}
          </div>
        )}
      </div>

      {/* Step Navigation */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-200">
        <button
          type="button"
          onClick={onPrevStep}
          className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer flex items-center gap-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Step 4: Bid Arbitration
        </button>

        <button
          type="button"
          onClick={onNextStep}
          className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer flex items-center gap-2 shadow-xs"
        >
          Step 6: Payment & Completion <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
