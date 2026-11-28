import React, { useEffect } from 'react';
import { X, Award, CheckCircle, ArrowRight, ShieldCheck, Sparkles, User, Tag } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function WinnerAnnouncementModal({
  winner,
  isOpen,
  onClose,
  onViewLot
}) {
  useEffect(() => {
    if (isOpen) {
      // Fire celebration confetti cannon
      confetti({
        particleCount: 80,
        spread: 90,
        origin: { y: 0.5 },
        colors: ['#f59e0b', '#fbbf24', '#ffffff', '#6366f1', '#10b981']
      });
    }
  }, [isOpen, winner?.announcementId]);

  if (!isOpen || !winner) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-gradient-to-b from-[#13112a] via-[#0d1020] to-[#070914] border-2 border-amber-400/60 p-6 sm:p-8 text-white shadow-[0_0_60px_rgba(245,158,11,0.25)] text-center space-y-6">
        
        {/* Top-Right Close Button (X icon required) */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center transition cursor-pointer z-20 border border-white/20"
          title="Close announcement"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Ambient Top Glow and Decorative Confetti Shapes */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full bg-amber-500/20 blur-[90px] pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-60 h-60 rounded-full bg-indigo-600/20 blur-[80px] pointer-events-none" />

        {/* Trophy & Laurel Wreath Header Graphic */}
        <div className="relative flex justify-center pt-2">
          <div className="relative w-28 h-28 flex items-center justify-center">
            {/* Laurel Wreath SVG */}
            <svg className="absolute w-28 h-28 text-amber-400/90" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M 30,85 C 15,65 15,35 32,18" strokeLinecap="round" />
              <circle cx="22" cy="72" r="2.5" fill="#fbbf24" stroke="none" />
              <circle cx="16" cy="54" r="2.5" fill="#fbbf24" stroke="none" />
              <circle cx="20" cy="36" r="2.5" fill="#fbbf24" stroke="none" />
              <circle cx="30" cy="22" r="2.5" fill="#fbbf24" stroke="none" />
              <path d="M 70,85 C 85,65 85,35 68,18" strokeLinecap="round" />
              <circle cx="78" cy="72" r="2.5" fill="#fbbf24" stroke="none" />
              <circle cx="84" cy="54" r="2.5" fill="#fbbf24" stroke="none" />
              <circle cx="80" cy="36" r="2.5" fill="#fbbf24" stroke="none" />
              <circle cx="70" cy="22" r="2.5" fill="#fbbf24" stroke="none" />
            </svg>

            {/* Golden Trophy Icon */}
            <div className="relative z-10 w-16 h-16 rounded-full bg-gradient-to-b from-amber-300 via-amber-400 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/50 border-2 border-amber-200 animate-bounce">
              <Award className="w-9 h-9 text-amber-950" />
            </div>
          </div>
        </div>

        {/* Titles */}
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-400/40 text-[11px] font-extrabold text-amber-300 uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Official Winner Announcement</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-200 tracking-tight">
            Congratulations! Auction Winner
          </h2>
          <p className="text-xs text-slate-300 font-medium">
            The 15-minute bidding period has concluded and the winner has been verified.
          </p>
        </div>

        {/* Product & Winner Details Card */}
        <div className="rounded-2xl bg-[#14192b]/90 border border-amber-400/40 p-4 sm:p-5 space-y-4 shadow-inner text-left">
          {/* Product Row */}
          <div className="flex items-center gap-3.5 pb-3 border-b border-white/10">
            {winner.productImage && (
              <img
                src={winner.productImage}
                alt={winner.productTitle}
                className="w-16 h-16 rounded-xl object-contain bg-slate-900 border border-slate-700 p-1 shrink-0"
              />
            )}
            <div>
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
                Auction Lot · {winner.auctionId}
              </span>
              <h3 className="text-base font-bold text-white tracking-tight">
                {winner.productTitle || 'Auction Item'}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Total Bids Processed: <strong className="text-slate-200">{winner.totalBids || 1}</strong>
              </p>
            </div>
          </div>

          {/* Winner Row */}
          <div className="flex items-center justify-between gap-4 pt-1">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-amber-500 to-yellow-300 text-amber-950 font-black text-base flex items-center justify-center border-2 border-white shadow-md">
                <User className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-amber-400 tracking-wider block">
                  Winning Bidder
                </span>
                <div className="text-base font-extrabold text-white flex items-center gap-2">
                  <span>{winner.winnerName || 'Winning Trader'}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-400 text-amber-950 uppercase">
                    Winner
                  </span>
                </div>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                Final Winning Bid
              </span>
              <div className="text-xl sm:text-2xl font-black text-emerald-400">
                ₹{Number(winner.winningBid || 0).toLocaleString()}
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl border border-slate-700 bg-white/5 hover:bg-white/10 text-slate-300 font-bold text-xs transition cursor-pointer"
          >
            Continue to Marketplace
          </button>

          {winner.auctionId && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onViewLot(winner.auctionId);
              }}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#5b3ee0] to-[#7952f5] hover:from-[#5135cb] hover:to-[#6a44eb] text-white font-extrabold text-xs shadow-md shadow-indigo-600/30 transition cursor-pointer flex items-center gap-1.5"
            >
              <span>View Cleared Lot</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
