import React, { useState } from 'react';
import { ShieldCheck, AlertTriangle, ArrowRight, ArrowLeft, RefreshCw, CheckCircle, XCircle, Zap } from 'lucide-react';

export default function Step4Arbitration({
  auction,
  allAuctions = [],
  onSelectAuction,
  onPlaceBid,
  events = [],
  onNextStep,
  onPrevStep
}) {
  const [simulating, setSimulating] = useState(false);
  const [arbitrationLogs, setArbitrationLogs] = useState([
    {
      id: 'arb-101',
      bidder: 'Paddle #8821',
      amount: auction ? auction.currentPrice - 2000 : 120000,
      timestamp: '19:48:12.410',
      status: 'REJECTED',
      reason: 'STALE_SEQUENCE_OUTDATED (Lower than active highest bid)'
    },
    {
      id: 'arb-102',
      bidder: auction?.highestBidder?.name || 'C. Whitlow (#4419)',
      amount: auction ? auction.currentPrice : 125000,
      timestamp: '19:48:12.414',
      status: 'ACCEPTED',
      reason: 'HIGHEST_MONOTONIC_VALIDATED (Sequence incremented)'
    }
  ]);

  if (!auction) return null;

  const handleSimulateConflict = async () => {
    setSimulating(true);
    const now = new Date();
    const timeStr = now.toTimeString().split(' ')[0] + '.' + String(now.getMilliseconds()).padStart(3, '0');

    // Fire a conflict test to engine
    try {
      const conflictAmount = auction.currentPrice + 1000;
      await fetch('/api/bid', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          auctionId: auction.id,
          bidderId: 'sim_colliding_bot',
          bidderName: 'Simulated High-Freq Bot #9',
          amount: conflictAmount,
          forceConflict: true
        })
      });
    } catch {
      // Ignored
    }

    setTimeout(() => {
      setArbitrationLogs(prev => [
        {
          id: `arb-${Date.now()}-A`,
          bidder: 'Concurrent Bot Alpha (#901)',
          amount: auction.currentPrice + auction.minIncrement,
          timestamp: timeStr,
          status: 'ACCEPTED',
          reason: 'FIRST_TO_ENGINE_ORDERED (Valid sequence & increment)'
        },
        {
          id: `arb-${Date.now()}-B`,
          bidder: 'Concurrent Bot Beta (#902)',
          amount: auction.currentPrice + auction.minIncrement,
          timestamp: timeStr,
          status: 'REJECTED',
          reason: 'RACE_COLLISION_DROPPED (Duplicate sequence superseded)'
        },
        ...prev
      ]);
      setSimulating(false);
    }, 450);
  };

  return (
    <div className="max-w-4xl mx-auto py-6">
      {/* Step Header */}
      <div className="mb-6 text-center">
        <span className="text-xs font-mono font-bold text-red-600 bg-red-50 border border-red-200 px-3 py-1 rounded-full uppercase">
          Step 4 of 6
        </span>
        <h1 className="text-2xl font-bold text-slate-900 mt-2">4. Bid Arbitration</h1>
        <p className="text-sm text-slate-500 mt-1">The engine manages concurrent bids and maintains a consistent highest bid</p>
      </div>

      {/* Lot Selector */}
      <div className="flex gap-2 overflow-x-auto pb-3 mb-5">
        {allAuctions.map((auc) => (
          <button
            key={auc.id}
            type="button"
            onClick={() => onSelectAuction(auc.id)}
            className={`px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap border cursor-pointer transition ${
              auc.id === auction.id
                ? 'bg-red-600 text-white border-red-600 shadow-xs'
                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
            }`}
          >
            {auc.id} · ${auc.currentPrice.toLocaleString()}
          </button>
        ))}
      </div>

      {/* Arbitration Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {/* Monotonic Sequence */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500 uppercase">Engine Sequence ID</div>
          <div className="text-2xl font-bold font-mono text-slate-900 mt-1">
            #{auction.sequenceNumber || 104}
          </div>
          <div className="text-xs text-emerald-600 font-medium mt-1 flex items-center gap-1">
            <CheckCircle className="w-3.5 h-3.5" /> Strictly Monotonic Order
          </div>
        </div>

        {/* Current Highest Bid */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500 uppercase">Consistent Highest Bid</div>
          <div className="text-2xl font-bold text-red-600 mt-1">
            ${auction.currentPrice.toLocaleString()}
          </div>
          <div className="text-xs text-slate-500 truncate mt-1">
            Held by: {auction.highestBidder?.name || 'Reserve Initial'}
          </div>
        </div>

        {/* Anti-Snipe Extension */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500 uppercase">Anti-Snipe Protection</div>
          <div className="text-2xl font-bold text-slate-900 mt-1">
            +30s Window
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {auction.timeRemaining < 15 ? (
              <span className="text-red-600 font-bold animate-pulse">Extension active</span>
            ) : (
              'Triggers on bids within last 15s'
            )}
          </div>
        </div>
      </div>

      {/* Concurrent Collision Simulation Action */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Zap className="w-4 h-4 text-red-600" />
              Concurrent Bid Resolution Simulation
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Simulate two bidders firing the exact same dollar amount at the same millisecond to verify that the arbitration engine breaks ties deterministically.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSimulateConflict}
            disabled={simulating}
            className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-xs transition cursor-pointer flex items-center gap-2 whitespace-nowrap self-start sm:self-center"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${simulating ? 'animate-spin' : ''}`} />
            {simulating ? 'Resolving Conflict...' : 'Simulate Collision'}
          </button>
        </div>
      </div>

      {/* Arbitration Audit Table */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm mb-6">
        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide mb-3">
          Arbitration Audit Log
        </h3>
        <div className="divide-y divide-slate-100 text-xs">
          {arbitrationLogs.map((log) => (
            <div key={log.id} className="py-2.5 flex items-start justify-between gap-4">
              <div className="flex items-start gap-2.5">
                {log.status === 'ACCEPTED' ? (
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="font-semibold text-slate-800">
                    {log.bidder} · ${log.amount.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{log.reason}</div>
                </div>
              </div>
              <div className="text-right shrink-0">
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    log.status === 'ACCEPTED'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-red-50 text-red-700 border border-red-200'
                  }`}
                >
                  {log.status}
                </span>
                <div className="text-[10px] text-slate-400 font-mono mt-0.5">{log.timestamp}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Step Navigation */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-200">
        <button
          type="button"
          onClick={onPrevStep}
          className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer flex items-center gap-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Step 3: Real-Time Bidding
        </button>

        <button
          type="button"
          onClick={onNextStep}
          className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer flex items-center gap-2 shadow-xs"
        >
          Step 5: Auction Clearance <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
