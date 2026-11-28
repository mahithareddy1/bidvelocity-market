import React from 'react';
import { X, Activity, Award, AlertTriangle, CheckCircle2, Flame, ShieldAlert } from 'lucide-react';
import AnomalyVisualizer from './AnomalyVisualizer';

export default function LiveBidderActivityModal({
  isOpen,
  onClose,
  events = [],
  auction,
  onInjectAnomaly,
  activeAlerts = []
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="relative w-full max-w-4xl bg-white border border-slate-200 rounded-2xl shadow-2xl flex flex-col max-h-[88vh] overflow-hidden">
        
        {/* Header - Red & White */}
        <div className="p-4 bg-red-600 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-white" />
            <h3 className="text-base font-bold text-white m-0 font-serif-luxury tracking-wide">
              Live Bidder Activity & Real-Time Anomaly Ledger
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white transition cursor-pointer p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-6">
          {/* Anomaly Visualizer (Algorithm 3) */}
          <div>
            <AnomalyVisualizer
              auction={auction}
              onInjectAnomaly={onInjectAnomaly}
              activeAlerts={activeAlerts}
            />
          </div>

          {/* Activity Feed (Replicating Image 4) */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3 text-xs font-mono text-slate-500">
              <span className="font-bold uppercase tracking-wider text-slate-800">
                ACTIVITY FEED (Alg-2 Priority Stream)
              </span>
              <span>Showing last {events.length} events</span>
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {events.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400 font-mono">
                  Awaiting real-time distributed stream events...
                </div>
              ) : (
                events.map((ev, i) => (
                  <div
                    key={i}
                    className="p-2.5 rounded-lg bg-white border border-slate-200 flex items-center justify-between text-xs text-slate-700 font-mono shadow-2xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${
                        ev.priorityMeta?.priority === 0 ? 'bg-red-600 animate-pulse' : 'bg-red-600'
                      }`}></span>
                      <span>
                        {ev.type === 'NEW_HIGHEST_BID' && (
                          <span>
                            Bid <strong className="text-red-600">${ev.currentPrice?.toLocaleString()}</strong> by {ev.highestBidder?.name}
                          </span>
                        )}
                        {ev.type === 'BID_REJECTED' && (
                          <span className="text-red-700 font-semibold">
                            Bid rejected: {ev.reason}
                          </span>
                        )}
                        {ev.type === 'AUCTION_EXTENDED' && (
                          <span className="text-amber-700 font-semibold">
                            Anti-Snipe +{ev.secondsAdded}s extended!
                          </span>
                        )}
                        {ev.type === 'AUCTION_CLEARED' && (
                          <span className="text-red-700 font-bold">
                            AUCTION CLEARED! Sold for ${ev.clearanceReceipt?.finalClearingPrice?.toLocaleString()}
                          </span>
                        )}
                        {ev.type === 'ANOMALY_ALERT' && (
                          <span className="text-amber-800">
                            [{ev.anomaly?.type}] {ev.anomaly?.message}
                          </span>
                        )}
                      </span>
                    </div>

                    <span className="text-[10px] text-slate-400">
                      {new Date(ev.timestamp || Date.now()).toLocaleTimeString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-mono font-bold transition cursor-pointer shadow-xs"
          >
            Close Feed
          </button>
        </div>

      </div>
    </div>
  );
}
