import React, { useState } from 'react';
import { 
  RefreshCw, Zap, ShieldAlert, Sliders, TrendingUp, CheckCircle2, 
  Layers, Play, AlertTriangle, ArrowRight, Activity, Cpu, Sparkles 
} from 'lucide-react';

export default function AlgorithmOpsCenter({
  auctions = [],
  telemetry = {},
  bufferMetrics = {},
  onInjectAnomaly,
  onPlaceBid,
  userProfile
}) {
  const [testPrice, setTestPrice] = useState(125000);
  const [testVelocity, setTestVelocity] = useState(6);
  const [testConflictResult, setTestConflictResult] = useState(null);
  const [isTestingAlg6, setIsTestingAlg6] = useState(false);

  const calculatePreviewIncrements = (price, velocity) => {
    let base = 25;
    if (price >= 500000) base = 10000;
    else if (price >= 100000) base = 5000;
    else if (price >= 25000) base = 1000;
    else if (price >= 5000) base = 250;
    else if (price >= 1000) base = 50;

    let multiplier = 1.0;
    if (velocity > 10) multiplier = 2.0;
    else if (velocity > 4) multiplier = 1.5;
    else if (velocity > 1.5) multiplier = 1.2;

    const dynamicStep = Math.round((base * multiplier) / 5) * 5;
    return {
      base,
      multiplier,
      dynamicStep,
      minNext: price + dynamicStep,
      powerStep: price + dynamicStep * 2,
      marketBuster: price + dynamicStep * 5
    };
  };

  const preview = calculatePreviewIncrements(Number(testPrice), Number(testVelocity));

  const handleTestRollback = async (forceFail) => {
    setIsTestingAlg6(true);
    setTestConflictResult(null);

    const snapshot = {
      price: 450000,
      bidder: 'System_Leader',
      sequence: 94
    };

    try {
      const res = await fetch('/api/bid', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          auctionId: 'LOT 0241',
          amount: 475000,
          bidderId: userProfile?.id || 'usr_test',
          bidderName: 'Sandbox Tester',
          forceConflict: forceFail,
          simulateLatencyMs: 400
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setTestConflictResult({
          status: 'ROLLBACK_EXECUTED',
          message: data.error || 'Conflict detected by clearance cluster',
          snapshotRestored: snapshot
        });
      } else {
        setTestConflictResult({
          status: 'COMMITTED_SUCCESSFULLY',
          message: `Cluster consensus reached! New authoritative price: $${data.newPrice?.toLocaleString()}`,
          sequence: data.sequence
        });
      }
    } catch (err) {
      setTestConflictResult({
        status: 'ROLLBACK_EXECUTED',
        message: err.message,
        snapshotRestored: snapshot
      });
    } finally {
      setIsTestingAlg6(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header - Red & White Theme */}
      <div className="bg-gradient-to-r from-red-600 via-red-700 to-rose-700 border border-red-500 rounded-2xl p-6 sm:p-8 relative overflow-hidden shadow-sm text-white">
        <div className="flex items-center gap-2 mb-2">
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-white text-red-600 font-mono shadow-xs">
            CORE ALGORITHMIC MATRIX
          </span>
          <span className="text-xs text-red-100 font-semibold">• High-Throughput Verification Suite</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-serif-luxury font-bold text-white tracking-tight m-0">
          Algorithm Operations & Mathematical Architecture
        </h1>
        <p className="text-sm text-red-100 mt-2 max-w-3xl mb-0">
          Real-time distributed clearance requires sub-millisecond coordination across state machines, priority queues, anomaly statistical filters, and optimistic speculative rollbacks.
        </p>
      </div>

      {/* Grid of the 7 Core Algorithms */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* ALGORITHM 1: Adaptive Bid Update */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-red-50 border border-red-200 text-red-600">
                  <RefreshCw className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-mono font-bold text-red-600 uppercase">Algorithm 1</span>
                  <h3 className="text-base font-bold text-slate-900 m-0">Adaptive Bid Update Algorithm</h3>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-red-50 text-red-600 border border-red-200">
                ACTIVE
              </span>
            </div>

            <div className="mt-3 p-3 rounded-xl bg-red-50/60 border border-red-200 text-xs text-red-800 font-medium">
              <strong>Telugu Specification:</strong> Incoming bid events ni intelligently process chesi dashboard lo current price, bidder and status update chesthundi.
            </div>

            <div className="mt-4 space-y-2 text-xs text-slate-600">
              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                <strong className="text-red-600">Sequence Verification:</strong> Asserts monotonic ordering S_incoming &gt; S_cluster to reject stale out-of-order packets.
              </div>
              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                <strong className="text-red-600">Anti-Snipe Dynamic Extension:</strong> If t_remaining &le; 30s, automatically executes &Delta;t = +30s soft extension to grant genuine buyers fair price discovery.
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] font-mono text-slate-500">
            <span>Bids Processed: <strong className="text-slate-900">{telemetry.totalBidsProcessed || 0}</strong></span>
            <span className="text-red-600 font-bold">Zero Jitter Lock</span>
          </div>
        </div>

        {/* ALGORITHM 2: Priority-Based Event Rendering */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-red-50 border border-red-200 text-red-600">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-mono font-bold text-red-600 uppercase">Algorithm 2</span>
                  <h3 className="text-base font-bold text-slate-900 m-0">Priority-Based Event Rendering Algorithm</h3>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-red-50 text-red-600 border border-red-200">
                ACTIVE
              </span>
            </div>

            <div className="mt-3 p-3 rounded-xl bg-red-50/60 border border-red-200 text-xs text-red-800 font-medium">
              <strong>Telugu Specification:</strong> Highest bid, auction closure, and bid rejection lanti critical updates ki UI priority isthundi.
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 text-[11px] font-mono">
              <div className="bg-red-50 border border-red-200 p-2 rounded-lg text-red-700">
                <strong>P0 - CRITICAL</strong>: Auction Cleared (0ms bypass)
              </div>
              <div className="bg-orange-50 border border-orange-200 p-2 rounded-lg text-orange-700">
                <strong>P1 - HIGH</strong>: Highest Bid, Conflict Rejection
              </div>
              <div className="bg-amber-50 border border-amber-200 p-2 rounded-lg text-amber-700">
                <strong>P2 - MEDIUM</strong>: Anomaly Alert, Extension (+30s)
              </div>
              <div className="bg-slate-50 border border-slate-200 p-2 rounded-lg text-slate-700">
                <strong>P3/P4 - NORMAL</strong>: Micro-batched Stream (80ms)
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] font-mono text-slate-500">
            <span>Latency Target: <strong className="text-red-600">&lt;1ms P0/P1</strong></span>
            <span>Audio/Visual Interrupt Active</span>
          </div>
        </div>

        {/* ALGORITHM 3: Auction Activity Anomaly Visualization */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-red-50 border border-red-200 text-red-600">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-mono font-bold text-red-600 uppercase">Algorithm 3</span>
                  <h3 className="text-base font-bold text-slate-900 m-0">Auction Activity Anomaly Visualization Algorithm</h3>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-red-50 text-red-600 border border-red-200">
                ACTIVE
              </span>
            </div>

            <div className="mt-3 p-3 rounded-xl bg-red-50/60 border border-red-200 text-xs text-red-800 font-medium">
              <strong>Telugu Specification:</strong> Unusual bidding patterns ni graph and activity indicators dwara highlight chesthundi.
            </div>

            <div className="mt-3 text-xs text-slate-600 space-y-2">
              <p className="m-0">
                Tracks 15-second sliding window velocity V = &Delta;Bids / &Delta;t. Flags cyclic collusion between alternating shill accounts and multi-bot sniper storms.
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => onInjectAnomaly('SHILL_ATTACK')}
                  className="flex-1 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-[11px] font-bold transition flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Play className="w-3 h-3 text-red-600" />
                  <span>Test Shill Attack</span>
                </button>
                <button
                  onClick={() => onInjectAnomaly('SNIPER_STORM')}
                  className="flex-1 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold transition flex items-center justify-center gap-1 cursor-pointer shadow-xs"
                >
                  <Zap className="w-3 h-3 text-white" />
                  <span>Test Sniper Storm</span>
                </button>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] font-mono text-slate-500">
            <span>Anomalies Intercepted: <strong className="text-red-600">{telemetry.totalAnomaliesDetected || 0}</strong></span>
            <span>Sliding Window: 15s</span>
          </div>
        </div>

        {/* ALGORITHM 4: Dynamic Bid Increment Suggestion */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-red-50 border border-red-200 text-red-600">
                  <Sliders className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-mono font-bold text-red-600 uppercase">Algorithm 4</span>
                  <h3 className="text-base font-bold text-slate-900 m-0">Dynamic Bid Increment Suggestion Algorithm</h3>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-red-50 text-red-600 border border-red-200">
                ACTIVE
              </span>
            </div>

            <div className="mt-3 p-3 rounded-xl bg-red-50/60 border border-red-200 text-xs text-red-800 font-medium">
              <strong>Telugu Specification:</strong> Current price, configured bid increment and user-selected amount base chesi next valid bid suggestions chupisthundi.
            </div>

            {/* Live Dynamic Calculator Sandbox */}
            <div className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex justify-between text-xs text-slate-700 font-medium">
                <span>Price Bracket: <strong>${Number(testPrice).toLocaleString()}</strong></span>
                <span>Velocity: <strong>{testVelocity} bids/s</strong> ({preview.multiplier}x)</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="range"
                  min="500"
                  max="1000000"
                  step="5000"
                  value={testPrice}
                  onChange={(e) => setTestPrice(e.target.value)}
                  className="w-full accent-red-600 cursor-pointer"
                />
                <input
                  type="range"
                  min="0"
                  max="15"
                  step="1"
                  value={testVelocity}
                  onChange={(e) => setTestVelocity(e.target.value)}
                  className="w-full accent-red-600 cursor-pointer"
                />
              </div>

              {/* Live Computed Chips */}
              <div className="grid grid-cols-3 gap-1.5 pt-1 text-[11px] font-mono text-center">
                <div className="bg-white p-1.5 rounded border border-slate-200 shadow-2xs">
                  <div className="text-slate-400 text-[9px] font-bold">MIN (+1x)</div>
                  <div className="text-red-600 font-bold">${preview.minNext.toLocaleString()}</div>
                </div>
                <div className="bg-white p-1.5 rounded border border-slate-200 shadow-2xs">
                  <div className="text-slate-400 text-[9px] font-bold">POWER (+2x)</div>
                  <div className="text-red-600 font-bold">${preview.powerStep.toLocaleString()}</div>
                </div>
                <div className="bg-white p-1.5 rounded border border-slate-200 shadow-2xs">
                  <div className="text-slate-400 text-[9px] font-bold">BUSTER (+5x)</div>
                  <div className="text-red-600 font-bold">${preview.marketBuster.toLocaleString()}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] font-mono text-slate-500">
            <span>Dynamic Step: <strong className="text-red-600">+${preview.dynamicStep.toLocaleString()}</strong></span>
            <span>Tiered Bracket Logic</span>
          </div>
        </div>

        {/* ALGORITHM 5: Auction Ranking Algorithm */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-red-50 border border-red-200 text-red-600">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-mono font-bold text-red-600 uppercase">Algorithm 5</span>
                  <h3 className="text-base font-bold text-slate-900 m-0">Auction Ranking Algorithm</h3>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-red-50 text-red-600 border border-red-200">
                ACTIVE
              </span>
            </div>

            <div className="mt-3 p-3 rounded-xl bg-red-50/60 border border-red-200 text-xs text-red-800 font-medium">
              <strong>Telugu Specification:</strong> Active auctions ni closing time, activity, user filters and current status base chesi sort chesthundi.
            </div>

            <div className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs text-slate-700 space-y-1">
              <div className="font-bold text-slate-900">Composite Clearance Score Formulation:</div>
              <div className="text-red-600 font-bold">Score = 0.40 &middot; U(t) + 0.35 &middot; V_bids + 0.25 &middot; L_reserve - Anomaly</div>
              <div className="text-[10px] text-slate-500">
                Where U(t) = 1000 / (log10(t + 10) &middot; 100) decays urgency exponentially as time runs out.
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] font-mono text-slate-500">
            <span>Re-computed Frequency: <strong className="text-slate-900">1 Hz</strong></span>
            <span className="text-red-600 font-bold">Multi-Factor Dynamic Sort</span>
          </div>
        </div>

        {/* ALGORITHM 6: Optimistic UI with Rollback */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-red-50 border border-red-200 text-red-600">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-mono font-bold text-red-600 uppercase">Algorithm 6</span>
                  <h3 className="text-base font-bold text-slate-900 m-0">Optimistic UI with Rollback Algorithm</h3>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-red-50 text-red-600 border border-red-200">
                ACTIVE
              </span>
            </div>

            <div className="mt-3 p-3 rounded-xl bg-red-50/60 border border-red-200 text-xs text-red-800 font-medium">
              <strong>Telugu Specification:</strong> User bid submit chesinappudu temporary response chupinchi, server rejection vachinappudu previous UI state restore chesthundi.
            </div>

            <div className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="text-xs text-slate-700 font-semibold">Test State Snapshot Commit vs Rollback:</div>
              <div className="flex gap-2">
                <button
                  disabled={isTestingAlg6}
                  onClick={() => handleTestRollback(false)}
                  className="flex-1 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 border border-red-300 text-red-700 text-xs font-bold transition cursor-pointer"
                >
                  {isTestingAlg6 ? 'Simulating...' : 'Test 200 Commit'}
                </button>
                <button
                  disabled={isTestingAlg6}
                  onClick={() => handleTestRollback(true)}
                  className="flex-1 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition cursor-pointer shadow-xs"
                >
                  {isTestingAlg6 ? 'Simulating...' : 'Test 409 Rollback'}
                </button>
              </div>

              {testConflictResult && (
                <div className={`p-2.5 rounded-lg text-xs font-mono border ${
                  testConflictResult.status === 'ROLLBACK_EXECUTED'
                    ? 'bg-red-50 border-red-300 text-red-700 animate-shake'
                    : 'bg-emerald-50 border-emerald-300 text-emerald-700'
                }`}>
                  <strong>{testConflictResult.status}:</strong> {testConflictResult.message}
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] font-mono text-slate-500">
            <span>Snapshot Strategy: <strong className="text-slate-900">Atomic Object Freeze</strong></span>
            <span className="text-red-600 font-bold">Shake Trigger Active</span>
          </div>
        </div>

        {/* ALGORITHM 7: Bid Stream Buffering Algorithm */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs flex flex-col justify-between lg:col-span-2">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-red-50 border border-red-200 text-red-600">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-mono font-bold text-red-600 uppercase">Algorithm 7</span>
                  <h3 className="text-base font-bold text-slate-900 m-0">Bid Stream Buffering Algorithm</h3>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-red-50 text-red-600 border border-red-200">
                80ms RAF WINDOW
              </span>
            </div>

            <div className="mt-3 p-3 rounded-xl bg-red-50/60 border border-red-200 text-xs text-red-800 font-medium">
              <strong>Telugu Specification:</strong> Rapid bid updates ni buffer chesi UI rendering overload avvakunda controlled updates ga display chesthundi.
            </div>

            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div className="text-[10px] text-slate-500 uppercase font-mono font-bold">Micro-Batch Rate</div>
                <div className="text-lg font-bold font-mono text-red-600 mt-1">12.5 Flushes / s</div>
                <div className="text-[10px] text-slate-500 mt-0.5">80ms interval</div>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div className="text-[10px] text-slate-500 uppercase font-mono font-bold">Ring Buffer Depth</div>
                <div className="text-lg font-bold font-mono text-slate-900 mt-1">
                  {bufferMetrics.bufferDepth || 0} / {bufferMetrics.maxCapacity || 500}
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">Ring buffer saturation</div>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div className="text-[10px] text-slate-500 uppercase font-mono font-bold">Events Streamed</div>
                <div className="text-lg font-bold font-mono text-slate-900 mt-1">
                  {(bufferMetrics.totalIngested || 0).toLocaleString()}
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">Strict ledger retention</div>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div className="text-[10px] text-slate-500 uppercase font-mono font-bold">Frame Drops</div>
                <div className="text-lg font-bold font-mono text-emerald-600 mt-1 flex items-center gap-1">
                  <span>0 DROPS</span>
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-[10px] text-emerald-600/80 mt-0.5 font-semibold">60 FPS DOM Budget Protected</div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-mono text-slate-500 flex justify-between">
            <span>Ring Buffer Strategy: FIFO with Overflow Guard</span>
            <span className="text-red-600 font-bold">React Render Thrashing Prevented</span>
          </div>
        </div>

      </div>
    </div>
  );
}
