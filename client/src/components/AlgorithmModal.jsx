import React from 'react';
import { X, CheckCircle2, Zap, Shield, Sliders, TrendingUp, RefreshCw, Layers } from 'lucide-react';

const ALGORITHMS_DATA = [
  {
    id: 1,
    name: 'Adaptive Bid Update Algorithm',
    teluguDesc: 'Incoming bid events ni intelligently process chesi dashboard lo current price, bidder and status update chesthundi.',
    icon: RefreshCw,
    color: 'text-red-600',
    borderColor: 'border-red-200',
    bgColor: 'bg-red-50',
    details: [
      'Validates distributed incoming bids with monotonic sequence counters and vector clocks.',
      'Enforces dynamic price bounds: Bid Amount >= Current Price + Calculated Min Increment.',
      'Triggers anti-snipe soft extension (+30 seconds) if bids arrive in the final clearance countdown window.',
      'Maintains zero jitter and updates dashboard current price, leading bidder and status seamlessly.'
    ]
  },
  {
    id: 2,
    name: 'Priority-Based Event Rendering Algorithm',
    teluguDesc: 'Highest bid, auction closure, and bid rejection lanti critical updates ki UI priority isthundi.',
    icon: Zap,
    color: 'text-red-600',
    borderColor: 'border-red-200',
    bgColor: 'bg-red-50',
    details: [
      'Multi-tier Priority Hierarchy: P0 (Auction Cleared / Settlement), P1 (New Highest Bid / Rejection), P2 (Anomaly Alert), P3 (Routine Bids), P4 (Telemetry).',
      'Mission-critical P0 and P1 events completely bypass buffering queues and dispatch with 0ms delay directly to the DOM.',
      'Audio-visual priority badges with critical color pulsing and sound alerts.'
    ]
  },
  {
    id: 3,
    name: 'Auction Activity Anomaly Visualization Algorithm',
    teluguDesc: 'Unusual bidding patterns ni graph and activity indicators dwara highlight chesthundi.',
    icon: Shield,
    color: 'text-red-600',
    borderColor: 'border-red-200',
    bgColor: 'bg-red-50',
    details: [
      '15-second sliding window velocity analyzer tracking bids per second (BPS) and price acceleration.',
      'Shill Bidding Collusion detection: identifies cyclic alternating bids between colluding trader accounts.',
      'Sniper Collision Storm alert: detects high-frequency automated bots storming the closing seconds.',
      'Live Canvas visualizer rendering real-time velocity curves against anomaly ceiling thresholds.'
    ]
  },
  {
    id: 4,
    name: 'Dynamic Bid Increment Suggestion Algorithm',
    teluguDesc: 'Current price, configured bid increment and user-selected amount base chesi next valid bid suggestions chupisthundi.',
    icon: Sliders,
    color: 'text-red-600',
    borderColor: 'border-red-200',
    bgColor: 'bg-red-50',
    details: [
      'Calculates dynamic base increment using price bracket heuristics ($1k -> $25, $25k -> $250, $100k -> $1,000, $500k -> $5,000).',
      'Dynamic Velocity Multiplier: scales up suggested increments by 1.5x - 2x during intense bidding rushes.',
      'Generates 4 smart chips: Min Valid (+1x), Power Step (+2x), Market Buster (+5x), and Clean Psychological Rounding.'
    ]
  },
  {
    id: 5,
    name: 'Auction Ranking Algorithm',
    teluguDesc: 'Active auctions ni closing time, activity, user filters and current status base chesi sort chesthundi.',
    icon: TrendingUp,
    color: 'text-red-600',
    borderColor: 'border-red-200',
    bgColor: 'bg-red-50',
    details: [
      'Multi-factor Clearance Formula: Score = 0.40·U(t) + 0.35·Velocity + 0.25·LiquidityReserve - AnomalyPenalty.',
      'Urgency decay function U(t) exponentially prioritizes auctions nearing clearance.',
      'Real-time marketplace leaderboard with dynamic rank movement indicators and filter criteria.'
    ]
  },
  {
    id: 6,
    name: 'Optimistic UI with Rollback Algorithm',
    teluguDesc: 'User bid submit chesinappudu temporary response chupinchi, server rejection vachinappudu previous UI state restore chesthundi.',
    icon: CheckCircle2,
    color: 'text-red-600',
    borderColor: 'border-red-200',
    bgColor: 'bg-red-50',
    details: [
      'Creates atomic local snapshot { price, highestBidder, sequence, balance } prior to bid dispatch.',
      'Applies instant speculative UI update for instantaneous trader responsiveness.',
      'Server 200 Commit: permanently verifies state with celebratory visual confirmation.',
      'Server 409 Conflict Rollback: restores exact snapshot, triggers shake animation, and displays clear rejection reason.'
    ]
  },
  {
    id: 7,
    name: 'Bid Stream Buffering Algorithm',
    teluguDesc: 'Rapid bid updates ni buffer chesi UI rendering overload avvakunda controlled updates ga display chesthundi.',
    icon: Layers,
    color: 'text-red-600',
    borderColor: 'border-red-200',
    bgColor: 'bg-red-50',
    details: [
      'Ring buffer with 80ms micro-batch flushing coordinated with browser animation frames (RAF).',
      'Prevents UI thread freezing during high-frequency trading bot floods (e.g. 50+ bids/sec).',
      'Batches intermediate UI state updates while strictly preserving complete authoritative ledger history.'
    ]
  }
];

export default function AlgorithmModal({ isOpen, onClose, selectedId }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="relative w-full max-w-4xl max-h-[90vh] bg-white border border-slate-200 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header - Red & White */}
        <div className="bg-red-600 text-white px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white m-0 font-serif-luxury flex items-center gap-2">
              <Zap className="w-5 h-5 text-white" />
              BidVelocity Core Engine Algorithms (1 - 7)
            </h2>
            <p className="text-xs text-red-100 mt-1 m-0">
              Distributed clearance mathematical models, telemetry flows, and algorithmic guarantees.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg bg-red-700 hover:bg-red-800 text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-4">
          {ALGORITHMS_DATA.map((alg) => {
            const Icon = alg.icon;
            const isHighlight = selectedId === alg.id;

            return (
              <div
                key={alg.id}
                className={`p-4 rounded-xl border transition-all ${
                  isHighlight 
                    ? 'border-red-600 bg-red-50/50 shadow-xs' 
                    : `border-slate-200 bg-white hover:border-red-300`
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${alg.bgColor} ${alg.borderColor} border`}>
                      <Icon className={`w-5 h-5 ${alg.color}`} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-red-600">
                          ALG #{alg.id}
                        </span>
                        <h3 className="text-base font-bold text-slate-900 m-0">
                          {alg.name}
                        </h3>
                      </div>
                      <p className="text-xs text-red-800 font-semibold mt-1 m-0 bg-red-50 px-2.5 py-1 rounded-md border border-red-200">
                        {alg.teluguDesc}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-600">
                  {alg.details.map((point, idx) => (
                    <div key={idx} className="flex items-start gap-2 bg-slate-50 p-2 rounded-lg border border-slate-200">
                      <CheckCircle2 className="w-3.5 h-3.5 text-red-600 flex-shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition cursor-pointer shadow-xs"
          >
            Close Blueprint
          </button>
        </div>
      </div>
    </div>
  );
}
