import React from 'react';
import { CheckCircle2, Sliders, Shield, Zap, TrendingUp, RefreshCw, Layers } from 'lucide-react';

const ALGORITHM_PILLS = [
  { id: 1, name: 'Adaptive Bid Update', code: 'ALG-1', icon: RefreshCw, color: 'text-cyan-400', border: 'border-cyan-500/30' },
  { id: 2, name: 'Priority Event Rendering', code: 'ALG-2', icon: Zap, color: 'text-amber-400', border: 'border-amber-500/30' },
  { id: 3, name: 'Anomaly Activity Viz', code: 'ALG-3', icon: Shield, color: 'text-rose-400', border: 'border-rose-500/30' },
  { id: 4, name: 'Dynamic Bid Increments', code: 'ALG-4', icon: Sliders, color: 'text-emerald-400', border: 'border-emerald-500/30' },
  { id: 5, name: 'Auction Ranking', code: 'ALG-5', icon: TrendingUp, color: 'text-purple-400', border: 'border-purple-500/30' },
  { id: 6, name: 'Optimistic UI & Rollback', code: 'ALG-6', icon: CheckCircle2, color: 'text-blue-400', border: 'border-blue-500/30' },
  { id: 7, name: 'Bid Stream Buffering', code: 'ALG-7', icon: Layers, color: 'text-teal-400', border: 'border-teal-500/30' },
];

export default function AlgorithmBanner({ onSelectAlgorithm }) {
  return (
    <div className="bg-slate-900/60 border-b border-slate-800/80 px-4 py-2 overflow-x-auto scrollbar-none">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 min-w-[960px]">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
          Active Engine Algorithms:
        </div>

        <div className="flex items-center gap-2">
          {ALGORITHM_PILLS.map((alg) => {
            const Icon = alg.icon;
            return (
              <button
                key={alg.id}
                onClick={() => onSelectAlgorithm(alg.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-950/80 border ${alg.border} hover:bg-slate-800 transition text-[11px] font-medium text-slate-300 group cursor-pointer`}
              >
                <Icon className={`w-3 h-3 ${alg.color} group-hover:scale-110 transition-transform`} />
                <span className="text-slate-500 font-mono text-[10px]">{alg.code}</span>
                <span className="font-medium text-slate-200">{alg.name}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
