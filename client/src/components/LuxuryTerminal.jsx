import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, Clock, Zap, ArrowRight, ArrowUpRight, 
  Maximize2, Award, AlertTriangle, CheckCircle2, ChevronRight, Activity, Flame 
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function LuxuryTerminal({
  auction,
  allAuctions = [],
  onSelectAuction,
  onPlaceBid,
  userProfile,
  optimisticState,
  onOpenActivityFeed
}) {
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [customBidAmount, setCustomBidAmount] = useState('');
  const [simulateConflict, setSimulateConflict] = useState(false);
  const [milliseconds, setMilliseconds] = useState(134);
  const [activeSpecTab, setActiveSpecTab] = useState('DESCRIPTION');

  // Real-time millisecond countdown jitter
  useEffect(() => {
    const msInterval = setInterval(() => {
      setMilliseconds(Math.floor(Math.random() * 899) + 100);
    }, 110);
    return () => clearInterval(msInterval);
  }, []);

  if (!auction) return null;

  // Compute dynamic suggestions (Algorithm 4)
  const baseStep = auction.minIncrement || 2500;
  const currentPrice = optimisticState.isOptimistic
    ? optimisticState.speculativePrice
    : auction.currentPrice;

  const minNextBid = currentPrice + baseStep;

  // Standard increment chips (+ $2,500, + $5,000, + $10,000, + $25,000, MAX BID)
  const incrementChips = [
    { label: `+ $${baseStep.toLocaleString()}`, value: baseStep },
    { label: `+ $${(baseStep * 2).toLocaleString()}`, value: baseStep * 2 },
    { label: `+ $${(baseStep * 4).toLocaleString()}`, value: baseStep * 4 },
    { label: `+ $${(baseStep * 10).toLocaleString()}`, value: baseStep * 10 },
    { label: 'MAX BID', value: baseStep * 20 }
  ];

  const effectiveBidInput = customBidAmount ? Number(customBidAmount) : minNextBid;

  const handleChipClick = (incValue) => {
    const nextAmt = currentPrice + incValue;
    setCustomBidAmount(nextAmt);
  };

  const handleExecuteBid = () => {
    const amt = effectiveBidInput;
    if (amt <= currentPrice) return;

    onPlaceBid({
      auctionId: auction.id,
      amount: amt,
      forceConflict: simulateConflict,
      clientSequence: auction.sequenceNumber
    });

    if (!simulateConflict) {
      confetti({
        particleCount: 35,
        spread: 60,
        origin: { y: 0.8 },
        colors: ['#dc2626', '#ef4444', '#ffffff', '#b91c1c']
      });
    }
  };

  const gallery = auction.galleryImages || [auction.imageUrl, auction.imageUrl, auction.imageUrl];

  const totalSecs = Math.max(0, auction.timeRemaining);
  const hrs = Math.floor(totalSecs / 3600);
  const mins = Math.floor((totalSecs % 3600) / 60);
  const secs = totalSecs % 60;

  const isUserLeading = auction.highestBidder?.id === userProfile.id || optimisticState.isOptimistic;

  return (
    <div className="max-w-[1720px] mx-auto px-4 lg:px-8 py-4 space-y-4">
      {/* 1. Breadcrumbs & Badges Bar - Red & White Theme */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-500 font-medium border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2 tracking-wider">
          <span className="text-slate-600 cursor-pointer hover:text-red-600 font-semibold">THE FLOOR</span>
          <span>/</span>
          <span className="text-slate-600 uppercase">{auction.category}</span>
          <span>/</span>
          <span className="text-slate-600 uppercase">{auction.session || 'EVENING SALE — SESSION III'}</span>
          <span>/</span>
          <span className="text-red-600 font-mono font-bold">{auction.id}</span>
        </div>

        {/* Status Badges */}
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full bg-red-600 text-white font-mono font-bold flex items-center gap-1.5 text-[10px] shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
            LIVE · {auction.id}
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-white text-slate-700 border border-slate-200 font-mono text-[10px] hidden sm:inline shadow-2xs">
            PROVENANCE: ESCROW READY
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-white text-slate-700 border border-slate-200 font-mono text-[10px] hidden md:inline shadow-2xs">
            {auction.session || 'SESSION III'}
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200 font-mono text-[10px] hidden lg:inline font-semibold">
            {auction.date || '14 MAY 2026'}
          </span>
        </div>
      </div>

      {/* 2. Main Two-Column Auction Floor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: Asset Showcase (7 Columns) */}
        <div className="lg:col-span-7 flex flex-col justify-between">
          <div>
            {/* Title & Subtitle */}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif-luxury font-bold text-slate-900 tracking-tight leading-none m-0">
              {auction.title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-2 font-normal leading-relaxed m-0">
              {auction.description}
            </p>

            {/* Provenance Tag in Red & White */}
            <div className="mt-3">
              <span className="px-3 py-1 rounded-full bg-red-50 text-red-700 border border-red-200 text-[10px] font-mono font-bold tracking-wider uppercase inline-block">
                PROVENANCE: {auction.provenance || 'SINGLE OWNER · 2019–PRESENT'}
              </span>
            </div>

            {/* Asset Visual Showcase (Vertical Thumbnails on left + Hero Canvas) */}
            <div className="mt-6 flex gap-4">
              {/* Vertical Thumbnail Strip */}
              <div className="flex flex-col gap-2.5 w-16 sm:w-20 flex-shrink-0">
                {gallery.slice(0, 5).map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImageIdx(idx)}
                    className={`relative w-full aspect-square rounded-lg overflow-hidden border bg-white transition cursor-pointer ${
                      selectedImageIdx === idx
                        ? 'border-red-600 ring-2 ring-red-400/50 shadow-sm'
                        : 'border-slate-200 opacity-70 hover:opacity-100 hover:border-slate-400'
                    }`}
                  >
                    <img src={img} alt="thumbnail" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>

              {/* Main Stage Display (Clean White / Soft Slate Card) */}
              <div className="relative flex-1 aspect-[4/3] rounded-2xl overflow-hidden bg-white border border-slate-200 flex items-center justify-center p-6 shadow-sm group">
                <img
                  src={gallery[selectedImageIdx] || auction.imageUrl}
                  alt={auction.title}
                  className="max-h-full max-w-full object-contain filter drop-shadow-[0_12px_24px_rgba(0,0,0,0.12)] transition-transform duration-700 group-hover:scale-105"
                />

                {/* Bottom Right Full Frame Badge */}
                <div className="absolute bottom-3 right-3 flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/90 backdrop-blur-md border border-slate-200 text-[10px] font-mono text-slate-600 shadow-xs">
                  <span>{selectedImageIdx + 1} / {gallery.length}</span>
                  <span>•</span>
                  <span className="uppercase tracking-wider font-semibold">FULL FRAME</span>
                  <Maximize2 className="w-3 h-3 text-red-600" />
                </div>
              </div>
            </div>
          </div>

          {/* Floor Lots Switcher Bar */}
          <div className="mt-6 p-3 rounded-xl bg-white border border-slate-200 shadow-2xs">
            <div className="flex items-center justify-between text-[11px] text-slate-500 mb-2 font-mono">
              <span className="font-semibold text-slate-700">LIVE FLOOR LOTS ({allAuctions.length}):</span>
              <span className="text-red-600 font-bold">Alg-5 Dynamic Clearance Ranking</span>
            </div>
            <div className="flex gap-2 overflow-x-auto scrollbar-none pb-1">
              {allAuctions.map((auc) => (
                <button
                  key={auc.id}
                  onClick={() => onSelectAuction(auc.id)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-mono transition whitespace-nowrap cursor-pointer ${
                    auc.id === auction.id
                      ? 'bg-red-600 text-white border-red-600 font-bold shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-red-400 hover:text-red-600'
                  }`}
                >
                  <span className={`text-[10px] mr-1 ${auc.id === auction.id ? 'text-red-100' : 'text-slate-400'}`}>
                    #{auc.lotNumber || auc.id}
                  </span>
                  <span>${auc.currentPrice?.toLocaleString()}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Bottom Specifications Tabs */}
          <div className="mt-6 pt-4 border-t border-slate-200">
            <div className="flex gap-6 text-xs font-semibold text-slate-500 tracking-wider uppercase border-b border-slate-200 pb-2">
              {['DESCRIPTION', 'PROVENANCE', 'CONDITION REPORT', 'SETTLEMENT'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveSpecTab(tab)}
                  className={`cursor-pointer transition pb-1 ${
                    activeSpecTab === tab
                      ? 'text-red-600 font-bold border-b-2 border-red-600'
                      : 'hover:text-red-600'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="mt-3 text-xs text-slate-600 leading-relaxed bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
              {activeSpecTab === 'DESCRIPTION' && (
                <p className="m-0">
                  {auction.description} Meticulously catalogued by Horology Specialists with complete archival paperwork, original box, and matching movement certificates.
                </p>
              )}
              {activeSpecTab === 'PROVENANCE' && (
                <p className="m-0">
                  Direct consignment from distinguished European collection. Single owner since original acquisition in 2019. Escrow verification confirmed.
                </p>
              )}
              {activeSpecTab === 'CONDITION REPORT' && (
                <p className="m-0">
                  Case: Pristine unpolished condition with hallmark engravings sharp and untouched. Movement: Running within COSC specifications.
                </p>
              )}
              {activeSpecTab === 'SETTLEMENT' && (
                <p className="m-0">
                  Clearance via BidVelocity smart contract escrow. Cryptographic clearance hash generated upon auction close. Immediate insured custody transfer.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Red & White Live Bidding Panel (5 Columns) */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm relative">
          
          {/* Top Estimate & Bids Header */}
          <div className="flex items-center justify-between text-xs text-slate-500 pb-3 border-b border-slate-200">
            <div>
              <span className="font-semibold text-slate-600">ESTIMATE:</span>{' '}
              <strong className="text-slate-900 font-mono">
                ${((auction.estimateMin || 220000) / 1000).toFixed(0)}K — ${((auction.estimateMax || 280000) / 1000).toFixed(0)}K
              </strong>
            </div>

            <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-50 text-red-600 border border-red-200 text-[10px] font-mono font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse"></span>
              {auction.totalBids || 47} BIDS
            </div>
          </div>

          {/* Current Bid Display (Vibrant Crimson Red) */}
          <div className="mt-4">
            <div className="text-[10px] tracking-widest text-slate-400 font-mono uppercase font-bold">
              CURRENT BID
            </div>
            
            <div className="flex items-baseline gap-3 mt-1">
              <div className="text-4xl sm:text-5xl font-extrabold font-mono-numbers text-red-600 tracking-tight">
                ${currentPrice?.toLocaleString()}
              </div>
              <span className="px-2 py-0.5 rounded bg-red-50 text-red-700 border border-red-200 text-xs font-mono font-bold">
                ▲ +${baseStep?.toLocaleString()}
              </span>
            </div>

            <div className="text-xs text-slate-600 mt-2 font-mono">
              Leading: <strong className="text-slate-900">{isUserLeading ? `${userProfile.name} (You)` : (auction.highestBidder?.name || 'C. Whitlow')}</strong>{' '}
              <span className="text-slate-400">• Paddle {auction.highestBidder?.paddle || '#4419'}</span>
              <div className="text-[10px] text-slate-400 mt-0.5">
                Bid {auction.highestBidder?.origin || 'Floor'} · Monotonic Seq #{auction.sequenceNumber || 47}
              </div>
            </div>
          </div>

          {/* Red Banner: Extended Rule Indicator (Algorithm 1 Anti-Snipe) */}
          <div className="mt-5 p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-mono flex items-center justify-between font-semibold">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse"></span>
              <strong>• CLOSING IN EXTENDED RULE</strong> - +30S ON LATE BID
            </span>
          </div>

          {/* 4-Segment Countdown Clock - Red Boxes with White Numbers (Matching Image 1 & 6) */}
          <div className="mt-3 grid grid-cols-4 gap-2">
            {[
              { val: String(hrs).padStart(2, '0'), label: 'HOURS' },
              { val: String(mins).padStart(2, '0'), label: 'MIN' },
              { val: String(secs).padStart(2, '0'), label: 'SEC' },
              { val: String(milliseconds).padStart(3, '0'), label: 'MS' }
            ].map((box, i) => (
              <div
                key={i}
                className="bg-red-600 text-white rounded-xl p-2.5 text-center flex flex-col justify-center shadow-xs"
              >
                <div className="text-2xl font-bold font-mono-numbers tracking-tight">
                  {box.val}
                </div>
                <div className="text-[9px] font-mono tracking-widest text-red-100 mt-0.5 font-semibold">
                  {box.label}
                </div>
              </div>
            ))}
          </div>

          {/* Rollback Alert or Optimistic Banner (Algorithm 6) */}
          {optimisticState.isOptimistic && (
            <div className="mt-4 p-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 text-xs font-mono flex items-center gap-2 animate-pulse font-medium">
              <Zap className="w-4 h-4 text-blue-600 animate-spin" />
              <span>Speculative bid $ {optimisticState.speculativePrice?.toLocaleString()} queued. Waiting for consensus...</span>
            </div>
          )}

          {optimisticState.rollbackError && (
            <div className="mt-4 p-3 rounded-xl bg-red-50 border-2 border-red-600 text-red-700 text-xs font-mono flex items-start gap-2 animate-shake">
              <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="text-red-900">Rollback Triggered (Alg-6):</strong> {optimisticState.rollbackError}
                <div className="text-[10px] text-red-600 mt-0.5">State snapshot restored atomically.</div>
              </div>
            </div>
          )}

          {/* YOUR BID SECTION */}
          <div className="mt-6 pt-4 border-t border-slate-200">
            <div className="flex items-center justify-between text-xs text-slate-500 font-mono mb-2">
              <span className="uppercase tracking-wider font-bold text-slate-700">YOUR BID</span>
              <span>NEXT MIN. <strong className="text-red-600">${minNextBid.toLocaleString()}</strong></span>
            </div>

            {/* Input Box with +$2,500 inside */}
            <div className="relative flex items-center">
              <span className="absolute left-4 text-lg font-mono font-bold text-slate-400">$</span>
              <input
                type="number"
                value={customBidAmount || minNextBid}
                onChange={(e) => setCustomBidAmount(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-24 py-3 text-lg font-bold font-mono-numbers text-slate-900 focus:outline-none focus:border-red-600 focus:bg-white"
              />
              <span className="absolute right-3 px-2 py-1 rounded bg-red-50 text-red-700 border border-red-200 text-xs font-mono font-bold">
                +${baseStep.toLocaleString()}
              </span>
            </div>

            {/* Increment Chips */}
            <div className="grid grid-cols-5 gap-1.5 mt-3">
              {incrementChips.map((chip, idx) => (
                <button
                  key={idx}
                  onClick={() => handleChipClick(chip.value)}
                  className="py-1.5 rounded-lg bg-white hover:bg-red-50 border border-slate-200 hover:border-red-400 text-[11px] font-mono font-bold text-slate-700 hover:text-red-600 transition cursor-pointer text-center shadow-2xs"
                >
                  {chip.label}
                </button>
              ))}
            </div>

            {/* PLACE BID BIG CRIMSON RED BUTTON */}
            <button
              onClick={handleExecuteBid}
              className="w-full mt-4 py-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm tracking-wide transition-all glow-red-btn flex items-center justify-center gap-2 cursor-pointer font-mono"
            >
              <span>PLACE BID — ${effectiveBidInput.toLocaleString()}</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </button>

            {/* Alg-6 Conflict Test Checkbox */}
            <div className="mt-3 flex items-center justify-between text-[11px] text-slate-600 bg-slate-50 p-2 rounded-lg border border-slate-200">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={simulateConflict}
                  onChange={(e) => setSimulateConflict(e.target.checked)}
                  className="rounded bg-white border-slate-300 text-red-600 focus:ring-0 cursor-pointer"
                />
                <span>Simulate 409 Conflict (<strong className="text-red-600">Alg-6 Rollback</strong>)</span>
              </label>
              <span className="font-mono text-[10px] text-slate-400">
                {simulateConflict ? '⚠️ Next bid will be rejected' : 'Standard Commit'}
              </span>
            </div>

            {/* Disclaimer */}
            <p className="text-[10px] text-slate-400 mt-3 leading-relaxed m-0 font-sans">
              By bidding you accept the buyer's premium of 26% and the Conditions of Sale. Settlement is escrowed; export complies with CH/US jurisdictions.
            </p>
          </div>

          {/* Bottom Bar: Live Bidder Activity & Watchers */}
          <div className="mt-5 pt-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 font-mono">
            <button
              onClick={onOpenActivityFeed}
              className="flex items-center gap-1.5 text-red-600 font-bold hover:underline cursor-pointer"
            >
              <span className="w-2 h-2 rounded-full bg-red-600 animate-ping"></span>
              <span>• LIVE BIDDER ACTIVITY</span>
            </button>

            <span className="text-slate-700 font-semibold">
              {auction.totalBids || 47} BIDS · {auction.watchers || 142} WATCHERS
            </span>
          </div>

        </div>

      </div>
    </div>
  );
}
