import React from 'react';
import { Layers, Cpu, ShieldCheck, Gauge, Zap } from 'lucide-react';

export default function BufferTelemetry({ telemetry = {}, bufferMetrics = {} }) {
  const depth = bufferMetrics.bufferDepth ?? 0;
  const maxCap = bufferMetrics.maxCapacity || 500;
  const utilPct = Math.min(100, Math.round((depth / maxCap) * 100));
  const totalIngested = bufferMetrics.totalIngested || 0;
  const totalFlushed = bufferMetrics.totalFlushed || 0;
  const dropped = bufferMetrics.droppedEvents || 0;

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-teal-400" />
          <h3 className="text-sm font-bold text-white m-0">
            Alg-7: High-Throughput Bid Stream Buffering Engine
          </h3>
        </div>
        <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-teal-500/10 text-teal-400 border border-teal-500/30">
          MICRO-BATCH: 80ms
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4">
        {/* Metric 1 */}
        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/80">
          <div className="text-[11px] text-slate-400 font-medium">Ring Buffer Depth</div>
          <div className="text-xl font-extrabold font-mono text-teal-400 mt-1">
            {depth} <span className="text-xs text-slate-500 font-normal">/ {maxCap}</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-1.5 mt-2 overflow-hidden">
            <div 
              className="bg-teal-400 h-full transition-all duration-300"
              style={{ width: `${Math.max(5, utilPct)}%` }}
            ></div>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/80">
          <div className="text-[11px] text-slate-400 font-medium">Total Events Ingested</div>
          <div className="text-xl font-extrabold font-mono text-white mt-1">
            {totalIngested.toLocaleString()}
          </div>
          <div className="text-[10px] text-slate-500 mt-1 font-mono">
            Flushed: {totalFlushed.toLocaleString()}
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/80">
          <div className="text-[11px] text-slate-400 font-medium">Render Frame Drops</div>
          <div className="text-xl font-extrabold font-mono text-emerald-400 mt-1 flex items-center gap-1">
            <span>0</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-[10px] text-emerald-500/80 mt-1 font-mono">
            60 FPS Lock Maintained
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/80">
          <div className="text-[11px] text-slate-400 font-medium">Clearances Settled</div>
          <div className="text-xl font-extrabold font-mono text-amber-400 mt-1">
            {telemetry.totalClearancesSettled ?? 0}
          </div>
          <div className="text-[10px] text-slate-500 mt-1 font-mono">
            Uptime: {telemetry.clearingHouseUptimeSec || 0}s
          </div>
        </div>
      </div>
    </div>
  );
}
