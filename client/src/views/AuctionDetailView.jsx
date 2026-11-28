import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Clock,
  Crown,
  CheckCircle,
  Gavel,
  User,
  TrendingUp,
  Award,
  Users,
  AlertTriangle,
  Heart
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function AuctionDetailView({
  auction,
  onBack,
  onPlaceBid,
  userProfile,
  isWatchlisted = false,
  onToggleWatchlist,
  onTriggerClosedView,
  viewerCount = 1,
  onJoinPresence,
  onLeavePresence
}) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [isBidding, setIsBidding] = useState(false);
  const [customBid, setCustomBid] = useState('');

  useEffect(() => {
    if (auction?.id && onJoinPresence) {
      onJoinPresence(auction.id);
    }
    return () => {
      if (auction?.id && onLeavePresence) {
        onLeavePresence(auction.id);
      }
    };
  }, [auction?.id]);

  if (!auction) return null;

  const images = auction.galleryImages || [auction.imageUrl, auction.imageUrl, auction.imageUrl];
  const totalSecs = Math.max(0, auction.timeRemaining);
  const hrs = Math.floor(totalSecs / 3600);
  const mins = Math.floor((totalSecs % 3600) / 60);
  const secs = totalSecs % 60;

  const currentPrice = auction.currentPrice || 10000;
  const minIncrement = auction.minIncrement || 500;
  const nextMinBid = currentPrice + minIncrement;
  const bidAmountToPlace = customBid ? Number(customBid) : nextMinBid;

  const isUserLeading = Boolean(
    auction.highestBidder &&
    userProfile &&
    auction.highestBidder.id === userProfile.id
  );

  const userHasBidOnThis = Boolean(
    auction.bidHistory &&
    userProfile &&
    auction.bidHistory.some(b => b.bidderId === userProfile.id)
  );

  const isUserOutbid = userHasBidOnThis && !isUserLeading;

  const handleBidClick = async () => {
    if (bidAmountToPlace < nextMinBid) return;
    setIsBidding(true);
    try {
      await onPlaceBid({
        auctionId: auction.id,
        amount: bidAmountToPlace,
        clientSequence: auction.sequenceNumber
      });
      setCustomBid('');
      confetti({
        particleCount: 40,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#5b3ee0', '#10b981', '#f59e0b']
      });
    } finally {
      setIsBidding(false);
    }
  };

  const bidHistory = auction.bidHistory && auction.bidHistory.length > 0
    ? auction.bidHistory
    : [
        { sequence: 103, bidderName: 'Buyer_C', amount: 11500, timeAgo: '2s ago', isLead: true },
        { sequence: 102, bidderName: 'Buyer_B', amount: 11000, timeAgo: '6s ago' },
        { sequence: 101, bidderName: 'Buyer_A', amount: 10500, timeAgo: '10s ago' }
      ];

  return (
    <div className="space-y-6">
      {/* Top Bar: Back Button, Presence, Watchlist */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 hover:text-[#5b3ee0] transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Auctions</span>
        </button>

        <div className="flex items-center gap-3">
          {/* Active Viewers Real-Time Indicator */}
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#1e1b4b]/10 text-[#5b3ee0] border border-[#5b3ee0]/20">
            <Users className="w-3.5 h-3.5 text-[#5b3ee0] animate-pulse" />
            <span>{Math.max(1, viewerCount)} Connected Participants</span>
          </div>

          {/* Watchlist Toggle */}
          {onToggleWatchlist && (
            <button
              type="button"
              onClick={() => onToggleWatchlist(auction.id)}
              className={`p-2 rounded-xl border transition cursor-pointer ${
                isWatchlisted
                  ? 'bg-rose-50 border-rose-300 text-rose-600'
                  : 'bg-white border-slate-200 text-slate-500 hover:text-slate-800'
              }`}
              title={isWatchlisted ? 'Remove from Watchlist' : 'Add to Watchlist'}
            >
              <Heart className={`w-4 h-4 ${isWatchlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
            </button>
          )}

          {/* Simulate Auction Close Button */}
          <button
            type="button"
            onClick={onTriggerClosedView}
            className="px-3 py-1.5 rounded-lg border border-amber-300 bg-amber-50 text-amber-800 text-[11px] font-semibold hover:bg-amber-100 cursor-pointer flex items-center gap-1.5 transition"
          >
            <Award className="w-3.5 h-3.5 text-amber-600" />
            <span>Simulate Close</span>
          </button>
        </div>
      </div>

      {/* Leading / Outbid Real-Time Status Alerts */}
      {isUserLeading && (
        <div className="bg-[#ecfdf5] border border-[#a7f3d0] text-emerald-900 rounded-2xl p-4 shadow-xs flex items-center gap-3 animate-fade-in">
          <Crown className="w-6 h-6 text-emerald-600 shrink-0" />
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wide text-emerald-800">
              Leading Bidder 👑
            </div>
            <div className="text-xs font-medium text-emerald-700 mt-0.5">
              You currently hold the highest bid of <strong>₹{currentPrice.toLocaleString()}</strong>. If no higher bids land before deadline, you will win this lot!
            </div>
          </div>
        </div>
      )}

      {isUserOutbid && (
        <div className="bg-[#fffbeb] border border-[#fde68a] text-amber-950 rounded-2xl p-4 shadow-xs flex items-center gap-3 animate-fade-in">
          <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0" />
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wide text-amber-800">
              Outbid Alert ⚠️
            </div>
            <div className="text-xs font-medium text-amber-700 mt-0.5">
              Another bidder outbid you with <strong>₹{currentPrice.toLocaleString()}</strong>. Submit next minimum bid of <strong>₹{nextMinBid.toLocaleString()}</strong> to reclaim lead!
            </div>
          </div>
        </div>
      )}

      {/* Main Product Card */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Image and 3 Thumbnails (5 Cols) */}
          <div className="lg:col-span-5 space-y-3">
            <div className="w-full aspect-4/3 bg-slate-50 border border-slate-200/80 rounded-2xl overflow-hidden flex items-center justify-center p-4">
              <img
                src={images[selectedImage] || auction.imageUrl}
                alt={auction.title}
                className="w-full h-full object-contain hover:scale-105 transition-transform duration-300"
              />
            </div>

            {/* 3 Thumbnails */}
            <div className="grid grid-cols-3 gap-3">
              {images.slice(0, 3).map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImage(idx)}
                  className={`aspect-4/3 rounded-xl border-2 overflow-hidden bg-slate-50 p-1 cursor-pointer transition ${
                    selectedImage === idx
                      ? 'border-[#5b3ee0] ring-2 ring-[#5b3ee0]/20'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <img src={img} alt={`Thumb ${idx}`} className="w-full h-full object-contain" />
                </button>
              ))}
            </div>
          </div>

          {/* Right Column: Title, Timer, Stats, Next Bid & Place Bid (7 Cols) */}
          <div className="lg:col-span-7 space-y-5">
            {/* Title & Subtitle */}
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-slate-400">{auction.id}</span>
                <span className="text-xs text-slate-400">· Seller: <strong className="text-slate-600">{auction.seller || 'TechWorld Retailer'}</strong></span>
              </div>
              <h1 className="text-xl lg:text-2xl font-extrabold text-slate-900 tracking-tight mt-0.5">
                {auction.title}
              </h1>
              <p className="text-xs text-slate-500 font-medium mt-1">
                {auction.subtitle || auction.description}
              </p>
            </div>

            {/* Badges Row: Live Auction + Timer Card */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              {/* Live Auction Badge */}
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#ecfdf5] text-[#10b981] border border-[#d1fae5]">
                  <span className="w-2 h-2 rounded-full bg-[#10b981] animate-ping" />
                  Live Auction
                </span>
                <div className="w-28 h-1 bg-emerald-100 rounded-full overflow-hidden">
                  <div className="w-3/4 h-full bg-emerald-500 rounded-full" />
                </div>
              </div>

              {/* Timer Card matching image (pink/red card with 00:08:32) */}
              <div className="bg-[#fff1f2] border border-[#ffe4e6] rounded-xl px-4 py-2 flex items-center gap-3">
                <Clock className="w-5 h-5 text-red-500" />
                <div>
                  <div className="font-mono text-base font-extrabold text-red-600 tracking-wider">
                    {String(hrs).padStart(2, '0')} : {String(mins).padStart(2, '0')} : {String(secs).padStart(2, '0')}
                  </div>
                  <div className="flex justify-between text-[9px] font-bold text-red-400 uppercase tracking-widest px-0.5">
                    <span>Hrs</span>
                    <span>Min</span>
                    <span>Sec</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 3 Stats Cards in a row */}
            <div className="grid grid-cols-3 gap-3">
              {/* Starting Price */}
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 text-center">
                <div className="text-[11px] font-semibold text-slate-500">Starting Price</div>
                <div className="text-base font-extrabold text-slate-900 mt-1">
                  ₹{(auction.startingPrice || 10000).toLocaleString()}
                </div>
              </div>

              {/* Min Increment */}
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 text-center">
                <div className="text-[11px] font-semibold text-slate-500">Min Increment</div>
                <div className="text-base font-extrabold text-slate-900 mt-1">
                  ₹{minIncrement.toLocaleString()}
                </div>
              </div>

              {/* Current Highest Bid */}
              <div className="bg-[#ecfdf5] border border-[#d1fae5] rounded-xl p-3 text-center">
                <div className="text-[11px] font-semibold text-emerald-700 flex items-center justify-center gap-1">
                  <Crown className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Current Highest Bid</span>
                </div>
                <div className="text-base font-extrabold text-emerald-600 mt-1">
                  ₹{currentPrice.toLocaleString()}
                </div>
                <div className="text-[10px] text-emerald-800 font-semibold truncate mt-0.5">
                  by {auction.highestBidder?.name || 'Starting Price'}
                </div>
              </div>
            </div>

            {/* Next Minimum Bid Banner */}
            <div className="bg-[#ecfdf5] border border-[#d1fae5] rounded-xl px-4 py-2.5 flex items-center justify-between gap-2 text-xs font-bold text-emerald-800">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Next Minimum Bid: ₹{nextMinBid.toLocaleString()}</span>
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setCustomBid(nextMinBid)}
                  className="px-2 py-0.5 rounded bg-white border border-emerald-300 text-emerald-700 text-[10px] hover:bg-emerald-50 cursor-pointer font-semibold"
                >
                  Min (+₹{minIncrement})
                </button>
                <button
                  type="button"
                  onClick={() => setCustomBid(nextMinBid + minIncrement)}
                  className="px-2 py-0.5 rounded bg-white border border-emerald-300 text-emerald-700 text-[10px] hover:bg-emerald-50 cursor-pointer font-semibold"
                >
                  Power (+₹{minIncrement * 2})
                </button>
              </div>
            </div>

            {/* Place Bid Button */}
            <button
              type="button"
              onClick={handleBidClick}
              disabled={isBidding || auction.status === 'CLEARED'}
              className="w-full py-3.5 px-6 rounded-xl bg-[#5b3ee0] hover:bg-[#4d32c4] active:scale-[0.99] text-white font-extrabold text-sm shadow-md shadow-indigo-600/30 transition cursor-pointer flex items-center justify-center gap-2.5 disabled:opacity-50"
            >
              <Gavel className="w-4 h-4 -rotate-45" />
              <span>
                {isBidding
                  ? 'Validating & Broadcasting Bid...'
                  : auction.status === 'CLEARED'
                  ? 'Auction Closed'
                  : `Place Bid of ₹${bidAmountToPlace.toLocaleString()}`}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Section: Bid History (Left) and Live Activity Graph (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Bid History (7 Cols) */}
        <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900 tracking-tight">Bid History</h3>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[11px] font-semibold text-emerald-600">Authoritative Shared Log</span>
            </div>
            <div className="text-[11px] text-slate-400 font-mono">
              Seq #{auction.sequenceNumber || 100}
            </div>
          </div>

          <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
            {bidHistory.map((b, idx) => {
              const isFirst = idx === 0;
              const isMe = userProfile && (b.bidderId === userProfile.id || b.bidderName === userProfile.name);
              return (
                <div key={idx} className={`py-2.5 px-2 rounded-lg flex items-center justify-between text-xs transition ${isMe ? 'bg-indigo-50/50' : ''}`}>
                  <div className="flex items-center gap-2.5">
                    {isFirst ? (
                      <Crown className="w-4 h-4 text-amber-500 shrink-0" />
                    ) : (
                      <User className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                    <span className="font-semibold text-slate-800">
                      {b.bidderName || b.name}
                      {isMe && <span className="ml-1.5 px-1.5 py-0.2 rounded text-[10px] font-bold bg-[#5b3ee0] text-white">YOU</span>}
                    </span>
                  </div>

                  <div className="flex items-center gap-6">
                    <span className="font-bold text-slate-900">
                      ₹{b.amount.toLocaleString()}
                    </span>
                    <span className="text-slate-400 text-[11px] w-16 text-right">
                      {b.timeAgo || `${(idx + 1) * 3}s ago`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Live Activity Chart (5 Cols) */}
        <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-2xl p-5 shadow-sm space-y-3 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 tracking-tight">Live Activity</h3>
          </div>

          {/* SVG Wave Line Graph */}
          <div className="w-full h-32 relative flex items-end">
            <svg className="w-full h-full overflow-visible" viewBox="0 0 300 100" preserveAspectRatio="none">
              <line x1="0" y1="20" x2="300" y2="20" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3 3" />
              <line x1="0" y1="50" x2="300" y2="50" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3 3" />
              <line x1="0" y1="80" x2="300" y2="80" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3 3" />

              <defs>
                <linearGradient id="purpleGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7952f5" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#7952f5" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              <path
                d="M 0,80 Q 50,75 100,55 T 200,45 T 300,20 L 300,100 L 0,100 Z"
                fill="url(#purpleGradient)"
              />

              <path
                d="M 0,80 Q 50,75 100,55 T 200,45 T 300,20"
                fill="none"
                stroke="#6366f1"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              <circle cx="300" cy="20" r="4" fill="#6366f1" />
              <circle cx="300" cy="20" r="7" fill="#6366f1" opacity="0.3" className="animate-ping" />
            </svg>

            <div className="absolute left-0 top-0 text-[10px] text-slate-400 font-mono">15k</div>
            <div className="absolute left-0 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 font-mono">10k</div>
            <div className="absolute left-0 bottom-0 text-[10px] text-slate-400 font-mono">5k</div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
            <span>Synchronized Real-Time Feed</span>
            <span className="text-emerald-600 font-semibold flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> Live Bidding
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
