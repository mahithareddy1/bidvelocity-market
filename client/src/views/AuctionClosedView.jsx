import React, { useEffect } from 'react';
import { Award, ArrowRight, User } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function AuctionClosedView({
  auction,
  onViewDetails
}) {
  const winner = auction?.highestBidder?.name || 'Buyer_C';
  const winningBid = auction?.currentPrice || 11500;

  useEffect(() => {
    // Fire festive celebration confetti
    const timer = setTimeout(() => {
      confetti({
        particleCount: 80,
        spread: 90,
        origin: { y: 0.5 },
        colors: ['#f59e0b', '#fbbf24', '#ffffff', '#6366f1', '#a855f7']
      });
    }, 200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="relative min-h-[580px] rounded-3xl overflow-hidden bg-[#0a0d1a] border border-[#1e2338] text-white flex flex-col items-center justify-center p-8 shadow-2xl">
      {/* Background ambient glow and sparkling particles */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#241a4a] via-[#0e1122] to-[#0a0d1a] opacity-90" />
      <div className="absolute top-1/4 w-96 h-96 rounded-full bg-amber-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 w-96 h-32 rounded-full bg-indigo-500/10 blur-[100px] pointer-events-none" />

      {/* Decorative Gold Circles in background */}
      <div className="absolute -bottom-16 w-[420px] h-[120px] rounded-[100%] border border-amber-400/20 blur-[0.5px] pointer-events-none" />
      <div className="absolute -bottom-12 w-[340px] h-[90px] rounded-[100%] border border-amber-400/30 blur-[0.5px] pointer-events-none" />

      {/* Confetti particles CSS effect */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <span className="absolute top-12 left-16 w-1.5 h-3 bg-indigo-400 rounded-xs rotate-45 opacity-60 animate-bounce" />
        <span className="absolute top-20 right-20 w-2 h-2 bg-amber-400 rounded-full opacity-70" />
        <span className="absolute top-36 left-1/4 w-1.5 h-3 bg-purple-400 rounded-xs -rotate-12 opacity-50" />
        <span className="absolute top-24 right-1/4 w-2 h-2 bg-pink-400 rounded-full opacity-60" />
        <span className="absolute bottom-28 left-20 w-2 h-3.5 bg-amber-300 rounded-xs rotate-30 opacity-70" />
        <span className="absolute bottom-24 right-24 w-1.5 h-3 bg-indigo-400 rounded-xs -rotate-45 opacity-60" />
      </div>

      {/* Center Content Container */}
      <div className="relative z-10 max-w-md w-full text-center space-y-6">
        {/* Golden Trophy with Laurel Wreath Graphic matching image */}
        <div className="flex justify-center">
          <div className="relative w-28 h-28 flex items-center justify-center">
            {/* Laurel Wreath */}
            <svg className="absolute w-28 h-28 text-amber-400/90" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2.5">
              {/* Left Wreath Branch */}
              <path d="M 30,85 C 15,65 15,35 32,18" strokeLinecap="round" />
              <circle cx="22" cy="72" r="2.5" fill="#fbbf24" stroke="none" />
              <circle cx="16" cy="54" r="2.5" fill="#fbbf24" stroke="none" />
              <circle cx="20" cy="36" r="2.5" fill="#fbbf24" stroke="none" />
              <circle cx="30" cy="22" r="2.5" fill="#fbbf24" stroke="none" />
              {/* Right Wreath Branch */}
              <path d="M 70,85 C 85,65 85,35 68,18" strokeLinecap="round" />
              <circle cx="78" cy="72" r="2.5" fill="#fbbf24" stroke="none" />
              <circle cx="84" cy="54" r="2.5" fill="#fbbf24" stroke="none" />
              <circle cx="80" cy="36" r="2.5" fill="#fbbf24" stroke="none" />
              <circle cx="70" cy="22" r="2.5" fill="#fbbf24" stroke="none" />
            </svg>

            {/* Golden Trophy Center */}
            <div className="relative z-10 w-16 h-16 rounded-full bg-gradient-to-b from-amber-300 via-amber-400 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/40 border border-amber-200">
              <Award className="w-9 h-9 text-amber-950" />
            </div>
          </div>
        </div>

        {/* Headings */}
        <div className="space-y-1.5">
          <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-200 tracking-tight">
            Auction Closed!
          </h2>
          <p className="text-sm text-slate-300 font-medium">
            Congratulations to our winner
          </p>
        </div>

        {/* Glowing Gold Box for Winner matching image */}
        <div className="relative rounded-2xl bg-gradient-to-r from-[#171424] via-[#211b33] to-[#171424] border border-amber-400/50 p-5 shadow-[0_0_35px_rgba(245,158,11,0.2)]">
          <div className="flex items-center justify-center gap-4">
            {/* Avatar Circle */}
            <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-[#1e3a8a] to-[#3b82f6] border-2 border-amber-400/80 flex items-center justify-center text-white shadow-md">
              <User className="w-7 h-7 text-white" />
            </div>

            {/* Winner Details */}
            <div className="text-left space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-white">{winner}</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500 text-amber-950 flex items-center gap-1 shadow-xs">
                  Winner
                </span>
              </div>
              <div className="text-xl font-extrabold text-emerald-400">
                Winning Bid: ₹{winningBid.toLocaleString()}
              </div>
            </div>
          </div>
        </div>

        {/* Subtext */}
        <p className="text-xs text-slate-400">
          Thank you for participating in BidVelocity Auction.
        </p>

        {/* Button: View Auction Details */}
        <div className="pt-2">
          <button
            type="button"
            onClick={onViewDetails}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#5b3ee0] to-[#7952f5] hover:from-[#5135cb] hover:to-[#6a44eb] text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition cursor-pointer inline-flex items-center gap-2"
          >
            <span>View Auction Details</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
