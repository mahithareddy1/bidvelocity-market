import React, { useState } from 'react';
import { X, Scale, Shield, CheckCircle2, Zap, ArrowRight, Lock } from 'lucide-react';

export default function ArbitrationModal({
  isOpen,
  onClose,
  auction,
  onSimulateCollision
}) {
  const [simulationLog, setSimulationLog] = useState(null);
  const [isSimulating, setIsSimulating] = useState(false);

  if (!isOpen) return null;

  const handleRunCollision = async () => {
    setIsSimulating(true);
    setSimulationLog(null);

    // Simulate 2 concurrent bids arriving within 10ms of each other
    const bidA = { bidder: 'Bidder A (Paddle #108)', amount: (auction?.currentPrice || 359500) + 5000, clientSeq: auction?.sequenceNumber || 47 };
    const bidB = { bidder: 'Bidder B (Paddle #992)', amount: (auction?.currentPrice || 359500) + 5000, clientSeq: (auction?.sequenceNumber || 47) - 1 };

    setTimeout(() => {
      setSimulationLog({
        incomingA: bidA,
        incomingB: bidB,
        winner: bidA,
        loser: bidB,
        reason: 'Bid A arrived with authoritative sequence lock. Bid B rejected with 409 CONCURRENCY_CONFLICT.',
        arbitrationHash: 'arb_' + Math.random().toString(36).substring(2, 10)
      });
      setIsSimulating(false);
    }, 700);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="relative w-full max-w-lg bg-white border border-slate-200 rounded-2xl p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Scale className="w-5 h-5 text-red-600" />
            <h3 className="text-base font-bold text-slate-900 m-0 font-serif-luxury">
              Step 4: Bid Arbitration Engine
            </h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 cursor-pointer font-bold">
            ✕
          </button>
        </div>

        <p className="text-xs text-slate-500 mt-2">
          The engine manages concurrent bids and maintains a consistent highest bid using distributed monotonic sequence ordering.
        </p>

        {/* Live Arbitration Metrics */}
        <div className="mt-4 grid grid-cols-2 gap-2 text-xs font-mono">
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-[10px] text-slate-400 uppercase">Current Authoritative Price</div>
            <div className="text-base font-bold text-red-600 mt-0.5">
              ${auction?.currentPrice?.toLocaleString()}
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-[10px] text-slate-400 uppercase">Monotonic Sequence</div>
            <div className="text-base font-bold text-slate-900 mt-0.5">
              Seq #{auction?.sequenceNumber || 47}
            </div>
          </div>
        </div>

        {/* Distributed Consensus Principles */}
        <div className="mt-4 space-y-2 text-xs text-slate-600">
          <div className="p-2.5 rounded-xl bg-red-50/50 border border-red-200 flex items-start gap-2">
            <Lock className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="text-red-900 font-semibold">Strict Monotonic Ingestion:</strong>
              <div>Bids with stale client sequence counters are rejected instantly to prevent out-of-order state corruption.</div>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2">
            <Zap className="w-4 h-4 text-slate-700 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-900 font-semibold">Anti-Snipe Dynamic Rule:</strong>
              <div>Late bids arriving in the final countdown automatically trigger +30s extension for equitable clearance.</div>
            </div>
          </div>
        </div>

        {/* Interactive Collision Sandbox */}
        <div className="mt-4 pt-3 border-t border-slate-100">
          <button
            onClick={handleRunCollision}
            disabled={isSimulating}
            className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition cursor-pointer shadow-xs disabled:opacity-50"
          >
            {isSimulating ? 'Arbitrating Concurrent Bids...' : 'Simulate 2 Concurrent Bids Collision'}
          </button>

          {simulationLog && (
            <div className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono space-y-1">
              <div className="text-emerald-700 font-bold">
                ✓ Accepted: {simulationLog.winner.bidder} @ ${simulationLog.winner.amount.toLocaleString()}
              </div>
              <div className="text-red-700 font-bold">
                ✗ Rejected: {simulationLog.loser.bidder} (Stale Seq {simulationLog.loser.clientSeq})
              </div>
              <div className="text-[10px] text-slate-500 mt-1 pt-1 border-t border-slate-200">
                Resolution: {simulationLog.reason}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
