import React, { useEffect, useRef } from 'react';
import { ShieldAlert, AlertTriangle, Activity, Zap, Play, Radio } from 'lucide-react';

export default function AnomalyVisualizer({
  auction,
  onInjectAnomaly,
  activeAlerts = []
}) {
  const canvasRef = useRef(null);
  const velocityHistoryRef = useRef([2, 3, 2.5, 4, 3.8, 5, 4.2, 3, 2.8, 3.5, 4]);

  useEffect(() => {
    if (auction?.velocity !== undefined) {
      const hist = velocityHistoryRef.current;
      hist.push(auction.velocity);
      if (hist.length > 25) {
        hist.shift();
      }
      renderChart();
    }
  }, [auction?.velocity, auction?.anomalyScore]);

  const renderChart = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    const history = velocityHistoryRef.current;

    ctx.clearRect(0, 0, width, height);

    // Draw background grid lines (Light Gray on White)
    ctx.strokeStyle = '#f1f5f9';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let y = 20; y < height; y += 30) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();

    // Draw Anomaly Threshold Ceiling Line (10 bids/s in Red)
    const thresholdY = height - (10 / 20) * (height - 30) - 15;
    ctx.strokeStyle = '#dc2626';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(0, thresholdY);
    ctx.lineTo(width, thresholdY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#dc2626';
    ctx.font = 'bold 10px monospace';
    ctx.fillText('CRITICAL ANOMALY CEILING (10 BIDS/S)', 8, thresholdY - 4);

    if (history.length < 2) return;

    // Plot velocity curve in Crimson Red
    const stepX = width / (history.length - 1);
    ctx.beginPath();
    history.forEach((val, i) => {
      const x = i * stepX;
      const normalized = Math.min(20, val) / 20;
      const y = height - normalized * (height - 35) - 15;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });

    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Gradient fill under curve (Subtle Red Tint)
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, 'rgba(220, 38, 38, 0.2)');
    gradient.addColorStop(1, 'rgba(220, 38, 38, 0.0)');
    ctx.fillStyle = gradient;
    ctx.fill();

    // Draw current head dot
    const lastX = (history.length - 1) * stepX;
    const lastVal = history[history.length - 1];
    const lastY = height - (Math.min(20, lastVal) / 20) * (height - 35) - 15;

    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(lastX - 2, lastY, 4.5, 0, Math.PI * 2);
    ctx.fill();
  };

  const anomalyScore = auction?.anomalyScore || 0;
  const statusColor = anomalyScore > 60 
    ? 'text-red-700 border-red-300 bg-red-50' 
    : anomalyScore > 30 
    ? 'text-amber-700 border-amber-300 bg-amber-50' 
    : 'text-slate-700 border-slate-200 bg-slate-50';

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-red-600" />
            <h3 className="text-sm font-bold text-slate-900 m-0">
              Alg-3: Auction Activity Anomaly Visualization
            </h3>
          </div>
          <div className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-bold border ${statusColor}`}>
            SCORE: {anomalyScore}/100 • {auction?.anomalyStatus || 'NORMAL'}
          </div>
        </div>

        {/* Live Sparkline Canvas */}
        <div className="mt-3 relative bg-slate-50 rounded-xl p-2 border border-slate-200">
          <div className="flex items-center justify-between text-[11px] text-slate-500 px-2 pt-1 font-mono">
            <span className="flex items-center gap-1 font-semibold text-slate-700">
              <Activity className="w-3.5 h-3.5 text-red-600" />
              Sliding Window Velocity (15s)
            </span>
            <span className="text-red-600 font-bold">
              Current: {(auction?.velocity || 0).toFixed(1)} bids/sec
            </span>
          </div>

          <canvas
            ref={canvasRef}
            width={400}
            height={110}
            className="w-full h-28 block mt-1"
          />
        </div>

        {/* Detected Anomaly Feed */}
        <div className="mt-3">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1 flex items-center justify-between">
            <span>Pattern Recognition Log:</span>
            <span className="text-[10px] text-slate-400 font-normal">Real-time Statistical Filter</span>
          </div>

          <div className="space-y-1.5 max-h-24 overflow-y-auto pr-1">
            {activeAlerts.length === 0 ? (
              <div className="text-xs text-slate-500 bg-slate-50 p-2.5 rounded-lg border border-slate-200 flex items-center gap-2">
                <Radio className="w-3.5 h-3.5 text-red-600 animate-pulse" />
                <span>Zero suspicious patterns. Market liquidity is within clean thresholds.</span>
              </div>
            ) : (
              activeAlerts.slice(0, 3).map((alert, idx) => (
                <div
                  key={idx}
                  className="text-xs bg-red-50 border border-red-200 text-red-800 p-2 rounded-lg flex items-start gap-2"
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-red-600 flex-shrink-0 mt-0.5" />
                  <div className="line-clamp-2">
                    <strong className="text-red-900 font-mono text-[10px] bg-red-100 px-1 py-0.5 rounded mr-1">
                      {alert.anomaly?.type || 'ANOMALY'}
                    </strong>
                    {alert.anomaly?.message}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Interactive Simulation Injections */}
      <div className="mt-4 pt-3 border-t border-slate-100">
        <div className="text-[11px] font-bold text-slate-500 mb-2 flex items-center justify-between">
          <span>Inject Test Anomaly Scenarios:</span>
          <span className="text-[10px] text-red-600 font-mono font-bold">Live Ingestion Test</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => onInjectAnomaly('SHILL_ATTACK', auction?.id)}
            className="px-2 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-[11px] font-bold flex items-center justify-center gap-1 transition cursor-pointer"
          >
            <Play className="w-3 h-3 text-red-600" />
            <span>Shill Collusion</span>
          </button>

          <button
            onClick={() => onInjectAnomaly('SNIPER_STORM', auction?.id)}
            className="px-2 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold flex items-center justify-center gap-1 transition cursor-pointer shadow-2xs"
          >
            <Zap className="w-3 h-3 text-white" />
            <span>Sniper Storm</span>
          </button>

          <button
            onClick={() => onInjectAnomaly('PRICE_SPIKE', auction?.id)}
            className="px-2 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-bold flex items-center justify-center gap-1 transition cursor-pointer"
          >
            <Activity className="w-3 h-3 text-red-600" />
            <span>Price Spike</span>
          </button>
        </div>
      </div>
    </div>
  );
}
