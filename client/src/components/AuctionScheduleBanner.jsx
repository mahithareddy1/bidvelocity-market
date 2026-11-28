import React from 'react';
import { Clock, Calendar, ArrowRight, Zap, Award, Sparkles } from 'lucide-react';

export default function AuctionScheduleBanner({
  schedule,
  onGoToLiveAuction
}) {
  if (!schedule) return null;

  const isLive = schedule.isLive;
  const totalSecs = Math.max(0, schedule.secondsRemainingInPhase || 0);
  const mins = Math.floor(totalSecs / 60);
  const secs = totalSecs % 60;
  const countdownStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  return (
    <div className={`rounded-2xl p-4 sm:p-5 border transition-all mb-6 ${
      isLive
        ? 'bg-gradient-to-r from-[#0c1624] via-[#102038] to-[#0d182b] border-emerald-500/40 text-white shadow-lg shadow-emerald-950/20'
        : 'bg-gradient-to-r from-[#141226] via-[#1c1538] to-[#120f26] border-amber-500/40 text-white shadow-lg shadow-amber-950/20'
    }`}>
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        {/* Left Status Info */}
        <div className="flex items-start sm:items-center gap-3.5">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
            isLive
              ? 'bg-emerald-500/20 border border-emerald-500/50 text-emerald-400'
              : 'bg-amber-500/20 border border-amber-500/50 text-amber-400'
          }`}>
            {isLive ? <Zap className="w-5 h-5 animate-pulse" /> : <Clock className="w-5 h-5" />}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                isLive
                  ? 'bg-emerald-500 text-emerald-950'
                  : 'bg-amber-400 text-amber-950'
              }`}>
                {isLive ? '● Live Bidding Session' : '⏳ Interval Before Next Session'}
              </span>

              <span className="text-[11px] text-slate-300 font-mono hidden sm:inline">
                {isLive ? '15-Min Live Window Active' : 'Upcoming Session in Queue'}
              </span>
            </div>

            <h3 className="text-sm font-bold text-white mt-1">
              {isLive
                ? `Active Lot: ${schedule.activeAuctionTitle || 'Live Auction Item'}`
                : `Next Scheduled Auction: ${schedule.activeAuctionTitle || 'Upcoming Lot'}`}
            </h3>
          </div>
        </div>

        {/* Center Countdown Clock */}
        <div className="flex items-center gap-6 self-stretch md:self-auto justify-between md:justify-end border-t md:border-t-0 pt-3 md:pt-0 border-white/10">
          <div className="text-left md:text-right">
            <div className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
              {isLive ? 'Live Bidding Closes In' : 'Next Session Starts In'}
            </div>
            <div className="font-mono text-xl sm:text-2xl font-black text-white tracking-widest mt-0.5">
              <span className={isLive ? 'text-emerald-400' : 'text-amber-400'}>{countdownStr}</span>
            </div>
            <div className="text-[10px] text-slate-400">
              Next Live Start: <strong className="text-slate-200">{schedule.nextSessionStartTime}</strong>
            </div>
          </div>

          {/* Action Button */}
          {schedule.activeAuctionId && (
            <button
              type="button"
              onClick={() => onGoToLiveAuction(schedule.activeAuctionId)}
              className={`px-4 py-2.5 rounded-xl font-extrabold text-xs transition cursor-pointer flex items-center gap-1.5 shrink-0 ${
                isLive
                  ? 'bg-emerald-500 hover:bg-emerald-400 text-emerald-950 shadow-md shadow-emerald-500/20'
                  : 'bg-[#5b3ee0] hover:bg-[#4d32c4] text-white shadow-md shadow-indigo-600/20'
              }`}
            >
              <span>{isLive ? 'Bid Live Now' : 'View Scheduled Lot'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
