import React, { useState, useEffect } from 'react';
import { Layers, Plus, ArrowRight } from 'lucide-react';
import { authFetch } from '../utils/auth';

export default function MyAuctionsView({
  userProfile,
  onSelectAuction,
  onCreateClick
}) {
  const [auctions, setAuctions] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyAuctions();
  }, [userProfile?.id]);

  const fetchMyAuctions = async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/user/my-auctions');
      const data = await res.json();
      if (data.success && data.auctions) {
        setAuctions(data.auctions);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredLots = filter === 'all'
    ? auctions
    : filter === 'active'
    ? auctions.filter(a => a.status === 'ACTIVE' || a.timeRemaining > 0)
    : auctions.filter(a => a.status === 'CLEARED' || a.status === 'COMPLETED');

  const totalValue = auctions.reduce((acc, cur) => acc + (cur.currentPrice || cur.startingPrice || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Layers className="w-5 h-5 text-[#5b3ee0]" />
            My Auctions
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Private dashboard showing auctions created by your account ({userProfile?.name}).
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateClick}
          className="px-4 py-2.5 rounded-xl bg-[#5b3ee0] hover:bg-[#4d32c4] text-white font-bold text-xs shadow-md shadow-indigo-600/20 transition cursor-pointer flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Auction</span>
        </button>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-sm">
          <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Total Listed</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{auctions.length}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Your published catalog lots</div>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-sm">
          <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Live Auctions</div>
          <div className="text-2xl font-extrabold text-emerald-600 mt-1">
            {auctions.filter(a => a.timeRemaining > 0 && a.status !== 'CLEARED').length}
          </div>
          <div className="text-[11px] text-emerald-600 font-medium mt-0.5">Accepting bids now</div>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-sm">
          <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Cleared / Sold</div>
          <div className="text-2xl font-extrabold text-[#5b3ee0] mt-1">
            {auctions.filter(a => a.status === 'CLEARED' || a.status === 'COMPLETED').length}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">Settlement pending</div>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-sm">
          <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Total Value</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">₹{totalValue.toLocaleString()}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Total lot valuation</div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 border-b border-slate-200 pb-2">
        {[
          { id: 'all', label: 'All Items' },
          { id: 'active', label: 'Active Live' },
          { id: 'cleared', label: 'Cleared / Settled' }
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
              filter === tab.id
                ? 'bg-[#5b3ee0] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Table / Cards List */}
      <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading your auctions...</div>
        ) : filteredLots.length === 0 ? (
          <div className="p-12 text-center text-slate-400 space-y-2">
            <div className="text-sm font-bold text-slate-600">No auctions created yet</div>
            <div className="text-xs">Click "Create New Auction" above to list your first item.</div>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredLots.map((lot) => {
              const isLive = lot.timeRemaining > 0 && lot.status !== 'CLEARED';

              return (
                <div key={lot.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/80 transition">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-xl bg-slate-50 border border-slate-200 p-1 shrink-0 flex items-center justify-center overflow-hidden">
                      <img src={lot.imageUrl} alt={lot.title} className="w-full h-full object-contain" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-slate-400">{lot.id}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isLive ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {isLive ? 'Live' : 'Cleared'}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 mt-0.5">{lot.title}</h3>
                      <div className="text-xs text-slate-500 mt-0.5">
                        Starting: ₹{lot.startingPrice?.toLocaleString()} · Min Increment: ₹{lot.minIncrement?.toLocaleString()}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-6 border-t sm:border-t-0 pt-3 sm:pt-0">
                    <div className="text-left sm:text-right">
                      <div className="text-[11px] text-slate-400">Current Highest Bid</div>
                      <div className="text-base font-extrabold text-[#5b3ee0]">
                        ₹{lot.currentPrice?.toLocaleString()}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        by {lot.highestBidder?.name || 'Starting Price'}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectAuction(lot.id)}
                      className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-[#5b3ee0] text-white font-bold text-xs transition cursor-pointer flex items-center gap-1.5"
                    >
                      <span>View</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
