import React, { useState } from 'react';
import { Search, Filter, ArrowUpRight, Clock, Award, ShieldCheck, Zap, Gavel } from 'lucide-react';

export default function MarketplaceCatalog({
  auctions = [],
  onSelectAuction,
  onQuickBid
}) {
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('RANK');

  const categories = ['ALL', 'Horology', 'Post-War & Contemporary Art', 'Finest & Rarest Spirits', 'Enterprise Infrastructure'];

  const filteredAuctions = auctions.filter((auc) => {
    if (selectedCategory !== 'ALL' && auc.category !== selectedCategory) return false;
    if (searchQuery && !auc.title.toLowerCase().includes(searchQuery.toLowerCase()) && !auc.description.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    return true;
  });

  filteredAuctions.sort((a, b) => {
    if (sortBy === 'PRICE_DESC') return b.currentPrice - a.currentPrice;
    if (sortBy === 'PRICE_ASC') return a.currentPrice - b.currentPrice;
    if (sortBy === 'TIME_LEFT') return a.timeRemaining - b.timeRemaining;
    if (sortBy === 'BIDS') return b.totalBids - a.totalBids;
    return (b.clearanceScore || 0) - (a.clearanceScore || 0);
  });

  return (
    <div className="space-y-6">
      {/* Hero Header - Red & White Theme */}
      <div className="bg-gradient-to-r from-red-600 via-red-700 to-rose-700 border border-red-500 rounded-2xl p-6 sm:p-8 relative overflow-hidden shadow-sm text-white">
        <div className="relative z-10 max-w-3xl">
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-white text-red-600 font-mono shadow-xs">
              INSTITUTIONAL ASSET CATALOG
            </span>
            <span className="text-xs text-red-100 font-semibold">• High-Assurance Clearance Floor</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-serif-luxury font-bold text-white tracking-tight m-0">
            Meridian Premier Auction Catalogue
          </h1>
          <p className="text-sm text-red-100 mt-2 mb-0">
            Direct distributed bidding on prime horology, post-war fine art, rare single malts, and frontier supercomputing clusters.
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-2xs">
        {/* Categories Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto scrollbar-none pb-1 md:pb-0">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-red-600 bg-slate-50 border border-slate-200 hover:border-red-300'
              }`}
            >
              {cat === 'ALL' ? 'All Lots' : cat}
            </button>
          ))}
        </div>

        {/* Search & Sort Controls */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search lots, makers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-red-600 font-mono focus:bg-white"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 focus:outline-none focus:border-red-600 font-mono cursor-pointer"
          >
            <option value="RANK">Alg-5 Clearance Rank</option>
            <option value="PRICE_DESC">Highest Price</option>
            <option value="PRICE_ASC">Lowest Price</option>
            <option value="TIME_LEFT">Ending Soonest</option>
            <option value="BIDS">Most Active (Bids)</option>
          </select>
        </div>
      </div>

      {/* Asset Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredAuctions.map((auc) => {
          const isClosed = auc.status === 'CLEARED' || auc.status === 'CLOSED';
          const reservePct = auc.reservePrice > 0 
            ? Math.min(100, Math.round((auc.currentPrice / auc.reservePrice) * 100)) 
            : 100;

          return (
            <div
              key={auc.id}
              className="bg-white border border-slate-200 hover:border-red-500 rounded-2xl overflow-hidden shadow-2xs hover:shadow-md transition-all duration-300 flex flex-col group"
            >
              {/* Asset Image */}
              <div className="relative h-48 bg-slate-100 overflow-hidden">
                <img
                  src={auc.imageUrl}
                  alt={auc.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />

                {/* Status & Rank Badge */}
                <div className="absolute top-3 left-3 flex items-center gap-1.5">
                  <span className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wider ${
                    isClosed
                      ? 'bg-slate-800 text-white'
                      : auc.timeRemaining < 30
                      ? 'bg-red-600 text-white animate-pulse'
                      : 'bg-red-600 text-white'
                  }`}>
                    {auc.status}
                  </span>
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-white/90 text-red-700 border border-red-200 shadow-2xs">
                    Lot #{auc.lotNumber || auc.id}
                  </span>
                </div>

                <div className="absolute top-3 right-3">
                  <span className="px-2.5 py-0.5 rounded-md text-[10px] font-mono bg-white/90 text-slate-700 border border-slate-200 font-bold shadow-2xs">
                    {auc.id}
                  </span>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-[11px] font-mono text-red-600 font-bold uppercase tracking-wider">
                    {auc.category}
                  </div>
                  <h3 className="text-base font-serif-luxury font-bold text-slate-900 mt-1 line-clamp-1 group-hover:text-red-600 transition-colors">
                    {auc.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                    {auc.description}
                  </p>
                </div>

                {/* Price & Countdown */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] text-slate-400 font-semibold">CURRENT BID</div>
                    <div className="text-xl font-extrabold font-mono text-red-600">
                      ${auc.currentPrice?.toLocaleString()}
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-[10px] text-slate-400 font-semibold flex items-center gap-1 justify-end">
                      <Clock className="w-3 h-3 text-red-600" />
                      <span>TIME LEFT</span>
                    </div>
                    <div className="text-sm font-bold font-mono text-slate-900">
                      {isClosed ? 'SETTLED' : `${Math.floor(auc.timeRemaining / 60)}m ${auc.timeRemaining % 60}s`}
                    </div>
                  </div>
                </div>

                {/* Card CTA */}
                <div className="mt-4 pt-3 border-t border-slate-100">
                  <button
                    onClick={() => onSelectAuction(auc.id)}
                    className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <span>Enter Live Auction Floor</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-white" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
