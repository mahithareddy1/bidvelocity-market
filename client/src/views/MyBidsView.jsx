import React, { useState, useEffect } from 'react';
import { Tag, Crown, AlertTriangle, CheckCircle, ArrowRight, Clock } from 'lucide-react';
import { authFetch } from '../utils/auth';

export default function MyBidsView({
  userProfile,
  onSelectAuction
}) {
  const [bids, setBids] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyBids();
  }, [userProfile?.id]);

  const fetchMyBids = async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/user/my-bids');
      const data = await res.json();
      if (data.success && data.bids) {
        setBids(data.bids);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredBids = filter === 'all'
    ? bids
    : bids.filter(b => b.status.toLowerCase() === filter);

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <Tag className="w-5 h-5 text-[#5b3ee0]" />
          My Bids
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Private dashboard showing bids placed by your account ({userProfile?.name}).
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-sm">
          <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Total Bids Placed</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{bids.length}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Participating lots</div>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-sm">
          <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Leading (Winning)</div>
          <div className="text-2xl font-extrabold text-emerald-600 mt-1">
            {bids.filter(b => b.status === 'LEADING').length}
          </div>
          <div className="text-[11px] text-emerald-600 font-medium mt-0.5">Current highest bid</div>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-sm">
          <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Outbid Alerts</div>
          <div className="text-2xl font-extrabold text-amber-500 mt-1">
            {bids.filter(b => b.status === 'OUTBID').length}
          </div>
          <div className="text-[11px] text-amber-600 font-medium mt-0.5">Counter-bid recommended</div>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-sm">
          <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Auctions Won</div>
          <div className="text-2xl font-extrabold text-[#5b3ee0] mt-1">
            {bids.filter(b => b.status === 'WON').length}
          </div>
          <div className="text-[11px] text-indigo-500 font-medium mt-0.5">Cleared in your favor</div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 border-b border-slate-200 pb-2">
        {[
          { id: 'all', label: 'All Bids' },
          { id: 'leading', label: 'Leading' },
          { id: 'outbid', label: 'Outbid' },
          { id: 'won', label: 'Won' }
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

      {/* Bids List */}
      <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading your bids...</div>
        ) : filteredBids.length === 0 ? (
          <div className="p-12 text-center text-slate-400 space-y-2">
            <div className="text-sm font-bold text-slate-600">No bids found</div>
            <div className="text-xs">Browse the active auctions and place bids to track them here.</div>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredBids.map((bid) => (
              <div key={bid.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/80 transition">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl bg-slate-50 border border-slate-200 p-1 shrink-0 flex items-center justify-center overflow-hidden">
                    <img src={bid.lotImage} alt={bid.lotTitle} className="w-full h-full object-contain" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-slate-400">{bid.auctionId}</span>
                      {bid.status === 'LEADING' && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                          <Crown className="w-3 h-3 text-emerald-600" /> Leading Bidder
                        </span>
                      )}
                      {bid.status === 'OUTBID' && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3 text-amber-600" /> Outbid
                        </span>
                      )}
                      {bid.status === 'WON' && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-[#5b3ee0] border border-indigo-200 flex items-center gap-1">
                          <CheckCircle className="w-3 h-3 text-[#5b3ee0]" /> Won
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 mt-0.5">{bid.lotTitle}</h3>
                    <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5" /> Placed {bid.lastBidTime} · Remaining: {bid.timeRemaining}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-6 border-t sm:border-t-0 pt-3 sm:pt-0">
                  <div className="text-left sm:text-right">
                    <div className="text-[11px] text-slate-400">Your Bid: <strong className="text-slate-800">₹{bid.myAmount.toLocaleString()}</strong></div>
                    <div className="text-base font-extrabold text-[#5b3ee0]">
                      Current: ₹{bid.currentHighest.toLocaleString()}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectAuction(bid.auctionId)}
                    className={`px-4 py-2 rounded-xl text-white font-bold text-xs transition cursor-pointer flex items-center gap-1.5 ${
                      bid.status === 'OUTBID'
                        ? 'bg-amber-600 hover:bg-amber-700'
                        : 'bg-[#5b3ee0] hover:bg-[#4d32c4]'
                    }`}
                  >
                    <span>{bid.status === 'OUTBID' ? 'Increase Bid' : 'View Auction'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
