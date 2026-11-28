import React from 'react';
import { Clock, ArrowRight, Gavel, Sparkles } from 'lucide-react';

export default function HomeDashboard({
  auctions = [],
  onSelectAuction,
  onExploreClick
}) {
  return (
    <div className="space-y-6">
      {/* 1. Hero Banner matching exact image */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0c0f20] via-[#1b1442] to-[#29175a] border border-[#2d2258] p-6 lg:p-8 text-white shadow-xl">
        {/* Glow ambient circle */}
        <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-[#6d28d9]/30 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-32 w-48 h-48 rounded-full bg-amber-500/10 blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Left Text */}
          <div className="max-w-xl space-y-3">
            <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight">
              BidVelocity{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-300">
                Marketplace
              </span>
            </h1>
            <p className="text-sm text-slate-300 font-medium">
              Real-Time Distributed Bidding & Auction Clearance Engine
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={onExploreClick}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#5b3ee0] to-[#7952f5] hover:from-[#5135cb] hover:to-[#6a44eb] text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition cursor-pointer inline-flex items-center gap-2 group"
              >
                <span>Explore Auctions</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>

          {/* Right 3D Gavel on Pedestal */}
          <div className="relative shrink-0 flex items-center justify-center w-52 h-44">
            {/* Glowing pedestal rings */}
            <div className="absolute bottom-3 w-36 h-7 rounded-full bg-gradient-to-r from-amber-500/40 via-purple-500/50 to-amber-500/40 blur-xs border border-amber-400/30 shadow-lg shadow-purple-500/30" />
            <div className="absolute bottom-5 w-28 h-5 rounded-full bg-[#181335] border border-amber-400/50" />

            {/* 3D Golden Gavel Graphic */}
            <div className="relative z-10 transform -rotate-12 hover:scale-105 transition-transform duration-300">
              <svg className="w-32 h-32 drop-shadow-[0_12px_24px_rgba(245,158,11,0.45)]" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Gavel Head */}
                <rect x="52" y="16" width="46" height="28" rx="6" fill="url(#goldGradient)" stroke="#fef08a" strokeWidth="2" />
                <rect x="46" y="22" width="6" height="16" rx="2" fill="#d97706" />
                <rect x="98" y="22" width="6" height="16" rx="2" fill="#d97706" />
                <rect x="71" y="14" width="8" height="32" rx="2" fill="#fef08a" opacity="0.6" />
                {/* Gavel Handle */}
                <rect x="68" y="42" width="14" height="60" rx="4" transform="rotate(35 68 42)" fill="url(#handleGradient)" stroke="#78350f" strokeWidth="1.5" />
                {/* Brass Bands on handle */}
                <rect x="74" y="52" width="14" height="4" transform="rotate(35 74 52)" fill="#fde047" />
                <rect x="86" y="70" width="14" height="4" transform="rotate(35 86 70)" fill="#fde047" />
                {/* Sparkles */}
                <circle cx="48" cy="18" r="2" fill="#ffffff" className="animate-ping" />
                <circle cx="102" cy="38" r="1.5" fill="#fef08a" />
                <defs>
                  <linearGradient id="goldGradient" x1="52" y1="16" x2="98" y2="44" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#fef08a" />
                    <stop offset="0.4" stopColor="#f59e0b" />
                    <stop offset="0.8" stopColor="#b45309" />
                    <stop offset="1" stopColor="#d97706" />
                  </linearGradient>
                  <linearGradient id="handleGradient" x1="68" y1="42" x2="82" y2="102" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#78350f" />
                    <stop offset="0.5" stopColor="#451a03" />
                    <stop offset="1" stopColor="#92400e" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Active Auctions Section Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900 tracking-tight">
          Active Auctions
        </h2>
        <button
          type="button"
          onClick={onExploreClick}
          className="text-xs font-semibold text-[#5b3ee0] hover:text-[#472abf] cursor-pointer flex items-center gap-1"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 3. Product Cards Grid (3 cards from image) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {auctions.map((item) => {
          const totalSecs = Math.max(0, item.timeRemaining);
          const mins = Math.floor(totalSecs / 60);
          const secs = totalSecs % 60;
          const timeStr = `${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
          const isEndingSoon = item.badge === 'Ending Soon' || totalSecs < 300;

          return (
            <div
              key={item.id}
              className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-sm hover:shadow-md transition flex flex-col justify-between"
            >
              {/* Product Image & Badge */}
              <div className="relative aspect-4/3 w-full bg-slate-50 rounded-xl overflow-hidden mb-3.5 flex items-center justify-center">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-contain p-2 hover:scale-105 transition-transform duration-300"
                />

                {/* Badge Top Right */}
                <div className="absolute top-2.5 right-2.5">
                  {isEndingSoon ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#fff7ed] text-[#ea580c] border border-[#ffedd5]">
                      Ending Soon
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#ecfdf5] text-[#10b981] border border-[#d1fae5]">
                      Live
                    </span>
                  )}
                </div>
              </div>

              {/* Title, Price & Timer */}
              <div className="space-y-1 mb-4">
                <h3 className="text-sm font-bold text-slate-900 tracking-tight">
                  {item.title}
                </h3>
                <div className="text-base font-extrabold text-[#5b3ee0]">
                  ₹{item.startingPrice ? item.startingPrice.toLocaleString() : item.currentPrice.toLocaleString()}
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium pt-0.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>Ends In: {timeStr}</span>
                </div>
              </div>

              {/* View Auction Button */}
              <button
                type="button"
                onClick={() => onSelectAuction(item.id)}
                className="w-full py-2.5 px-4 rounded-xl bg-[#5b3ee0] hover:bg-[#4d32c4] text-white font-bold text-xs shadow-sm transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <span>View Auction</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
