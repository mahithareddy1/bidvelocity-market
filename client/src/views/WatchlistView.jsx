import React, { useState, useEffect } from 'react';
import { Heart, Clock, ArrowRight, Trash2 } from 'lucide-react';
import { authFetch } from '../utils/auth';

export default function WatchlistView({
  userProfile,
  onSelectAuction
}) {
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWatchlist();
  }, [userProfile?.id]);

  const fetchWatchlist = async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/user/watchlist');
      const data = await res.json();
      if (data.success && data.auctions) {
        setWatchlist(data.auctions);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (auctionId, e) => {
    e.stopPropagation();
    try {
      await authFetch('/api/user/watchlist/toggle', {
        method: 'POST',
        body: JSON.stringify({ auctionId })
      });
      setWatchlist(prev => prev.filter(item => item.id !== auctionId));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
            Watchlist
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Private monitored lots for {userProfile?.name}. You receive real-time alerts when bids land on these items.
          </p>
        </div>
        <div className="text-xs font-semibold text-slate-500 bg-white border border-slate-200 px-3 py-1.5 rounded-xl">
          {watchlist.length} Lots Monitored
        </div>
      </div>

      {/* Watchlist Cards Grid */}
      {loading ? (
        <div className="p-12 text-center text-xs text-slate-400">Loading your watchlist...</div>
      ) : watchlist.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-400 space-y-3">
          <Heart className="w-8 h-8 mx-auto text-slate-300" />
          <div className="text-sm font-bold text-slate-600">Your Watchlist is empty</div>
          <div className="text-xs">Explore the live floor and click the heart icon on any lot to monitor it here.</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {watchlist.map((item) => {
            const totalSecs = Math.max(0, item.timeRemaining);
            const mins = Math.floor(totalSecs / 60);
            const secs = totalSecs % 60;
            const timeStr = `${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;

            return (
              <div
                key={item.id}
                className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-sm hover:shadow-md transition flex flex-col justify-between"
              >
                {/* Image & Remove Action */}
                <div className="relative aspect-4/3 w-full bg-slate-50 rounded-xl overflow-hidden mb-3.5 flex items-center justify-center">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-contain p-2 hover:scale-105 transition-transform duration-300"
                  />

                  {/* Remove Button */}
                  <button
                    type="button"
                    onClick={(e) => handleRemove(item.id, e)}
                    className="w-7 h-7 rounded-full bg-white/90 border border-slate-200 text-rose-500 hover:bg-rose-50 flex items-center justify-center absolute top-2.5 right-2.5 cursor-pointer shadow-xs transition"
                    title="Remove from Watchlist"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Details */}
                <div className="space-y-1 mb-4">
                  <div className="text-[10px] font-mono font-bold text-slate-400">{item.id}</div>
                  <h3 className="text-sm font-bold text-slate-900 tracking-tight">
                    {item.title}
                  </h3>
                  <div className="text-base font-extrabold text-[#5b3ee0]">
                    ₹{item.currentPrice?.toLocaleString() || item.startingPrice?.toLocaleString()}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium pt-0.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>Ends In: {timeStr}</span>
                  </div>
                </div>

                {/* Action */}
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
      )}
    </div>
  );
}
