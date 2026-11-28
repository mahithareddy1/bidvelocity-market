import React, { useState } from 'react';
import { Zap, ShieldAlert, Award, AlertCircle, Radio, Clock, CheckCircle2 } from 'lucide-react';

export default function PriorityFeed({ events = [] }) {
  const [filterPriority, setFilterPriority] = useState('ALL');

  const filteredEvents = events.filter((ev) => {
    if (filterPriority === 'ALL') return true;
    if (filterPriority === 'P0' && ev.priorityMeta?.priority === 0) return true;
    if (filterPriority === 'P1' && ev.priorityMeta?.priority === 1) return true;
    if (filterPriority === 'P2' && ev.priorityMeta?.priority === 2) return true;
    return false;
  });

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col h-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-amber-400" />
          <h3 className="text-sm font-bold text-white m-0">
            Alg-2: Priority-Based Event Rendering Stream
          </h3>
        </div>

        {/* Priority Filter */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs font-mono">
          {['ALL', 'P0', 'P1', 'P2'].map((p) => (
            <button
              key={p}
              onClick={() => setFilterPriority(p)}
              className={`px-2 py-0.5 rounded text-[11px] font-bold transition cursor-pointer ${
                filterPriority === p
                  ? p === 'P0' 
                    ? 'bg-rose-600 text-white shadow'
                    : p === 'P1'
                    ? 'bg-orange-500 text-slate-950 shadow'
                    : p === 'P2'
                    ? 'bg-amber-400 text-slate-950 shadow'
                    : 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {p === 'ALL' ? 'All Tiers' : p}
            </button>
          ))}
        </div>
      </div>

      {/* Events Stream */}
      <div className="mt-3 flex-1 overflow-y-auto space-y-2 max-h-[380px] pr-1">
        {filteredEvents.length === 0 ? (
          <div className="text-center py-8 text-xs text-slate-500 font-mono">
            Awaiting real-time distributed stream events...
          </div>
        ) : (
          filteredEvents.map((ev, idx) => {
            const p = ev.priorityMeta?.priority ?? 3;
            const levelName = ev.priorityMeta?.levelName || 'P3 - NORMAL';
            const isP0 = p === 0;
            const isP1 = p === 1;

            return (
              <div
                key={idx}
                className={`p-2.5 rounded-xl border text-xs transition-all ${
                  isP0
                    ? 'bg-rose-950/40 border-rose-500/80 shadow-lg shadow-rose-950/30 animate-critical-flash'
                    : isP1
                    ? 'bg-orange-950/20 border-orange-500/50'
                    : 'bg-slate-950/60 border-slate-800/80'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1.5">
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider ${
                      isP0
                        ? 'bg-rose-500 text-white font-extrabold animate-pulse'
                        : isP1
                        ? 'bg-orange-500 text-slate-950 font-bold'
                        : p === 2
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-slate-800 text-slate-300'
                    }`}>
                      {levelName}
                    </span>
                    <span className="text-[10px] font-mono text-cyan-400">
                      {ev.auctionId || 'CLUSTER'}
                    </span>
                  </div>

                  <span className="text-[10px] text-slate-500 font-mono">
                    {new Date(ev.timestamp || Date.now()).toLocaleTimeString()}
                  </span>
                </div>

                <div className="text-slate-200 mt-1">
                  {ev.type === 'NEW_HIGHEST_BID' && (
                    <div className="flex items-center justify-between">
                      <span>
                        New High Bid: <strong className="text-emerald-400 font-mono">${ev.currentPrice?.toLocaleString()}</strong> by {ev.highestBidder?.name}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">Seq #{ev.sequenceNumber}</span>
                    </div>
                  )}

                  {ev.type === 'AUCTION_CLEARED' && (
                    <div className="text-rose-200 font-semibold flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5 text-amber-400" />
                      <span>
                        AUCTION CLEARED! Sold for <strong>${ev.clearanceReceipt?.finalClearingPrice?.toLocaleString()}</strong> to {ev.clearanceReceipt?.clearingWinner?.name}
                      </span>
                    </div>
                  )}

                  {ev.type === 'RESERVE_MET' && (
                    <div className="text-emerald-300 font-semibold flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Reserve Price Met! Binding clearance unlocked at ${ev.amount?.toLocaleString()}</span>
                    </div>
                  )}

                  {ev.type === 'AUCTION_EXTENDED' && (
                    <div className="text-amber-300 font-medium flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-amber-400" />
                      <span>Anti-Snipe +{ev.secondsAdded}s soft extension triggered. Remaining: {ev.newTimeRemaining}s</span>
                    </div>
                  )}

                  {ev.type === 'BID_REJECTED' && (
                    <div className="text-rose-300 font-medium flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
                      <span>Rejected: {ev.reason}</span>
                    </div>
                  )}

                  {ev.type === 'ANOMALY_ALERT' && (
                    <div className="text-amber-300">
                      <span className="font-bold text-rose-400">[{ev.anomaly?.type}]</span> {ev.anomaly?.message}
                    </div>
                  )}

                  {ev.type === 'MARKET_CLOCK_TICK' && (
                    <span className="text-slate-400 text-[11px]">Heartbeat telemetry synchronized</span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="mt-3 pt-2 border-t border-slate-800/80 text-[10px] text-slate-500 flex justify-between font-mono">
        <span>P0/P1 Bypass Stream Buffers with 0ms Delay</span>
        <span>Priority Queue Active</span>
      </div>
    </div>
  );
}
