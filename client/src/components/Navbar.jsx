import React from 'react';
import { 
  Zap, Cpu, Wifi, BookOpen, RefreshCw, Volume2, VolumeX, 
  LayoutDashboard, ShoppingBag, Cpu as CpuIcon, FileText, Wallet, Shield 
} from 'lucide-react';

export default function Navbar({
  activeTab,
  onTabChange,
  isConnected,
  simulationSpeed,
  onSpeedChange,
  onOpenAlgorithms,
  onResetActiveAuction,
  activeAuctionId,
  isMuted,
  onToggleSound,
  userBalance = 2500000
}) {
  const NAV_TABS = [
    { id: 'terminal', label: 'Clearance Floor', icon: LayoutDashboard },
    { id: 'marketplace', label: 'Asset Marketplace', icon: ShoppingBag },
    { id: 'algorithms', label: 'Algorithm Operations', icon: CpuIcon },
    { id: 'ledger', label: 'Settlement Ledger', icon: FileText },
    { id: 'portfolio', label: 'Trader Escrow', icon: Wallet }
  ];

  return (
    <header className="bg-slate-950/90 backdrop-blur-md border-b border-slate-800 sticky top-0 z-50 px-4 lg:px-8 py-2.5">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Brand Logo & Tagline */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 via-blue-600 to-indigo-600 shadow-lg shadow-cyan-500/20 border border-cyan-400/30">
            <Zap className="w-5 h-5 text-white" />
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500"></span>
            </span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-black tracking-wider text-white">BIDVELOCITY</span>
              <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 rounded-full tracking-wider uppercase">
                CLEARANCE v2.4
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium m-0">
              Institutional Distributed Auction & Clearing Matrix
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1 bg-slate-900/90 border border-slate-800/90 p-1 rounded-xl">
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-md shadow-cyan-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Global Controls & Escrow Balance */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* Escrow Balance Pill */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-950/30 border border-emerald-500/30 text-emerald-400 font-mono">
            <Shield className="w-3.5 h-3.5 text-emerald-400" />
            <span>Escrow: <strong>${userBalance.toLocaleString()}</strong></span>
          </div>

          {/* Sound Toggle */}
          <button
            onClick={onToggleSound}
            title={isMuted ? 'Unmute trading floor audio' : 'Mute trading floor audio'}
            className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white transition cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5 text-slate-500" /> : <Volume2 className="w-3.5 h-3.5 text-cyan-400" />}
          </button>

          {/* Simulation Speed */}
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-1">
            <span className="text-[10px] text-slate-500 px-1.5 font-mono">Speed:</span>
            {[0, 1, 5, 20].map((spd) => (
              <button
                key={spd}
                onClick={() => onSpeedChange(spd)}
                className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold transition ${
                  simulationSpeed === spd
                    ? 'bg-cyan-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>

          {/* Reset Current Auction */}
          <button
            onClick={() => onResetActiveAuction(activeAuctionId)}
            title="Reset active auction"
            className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-amber-400 hover:text-amber-300 transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>

          {/* WebSocket Status */}
          <div className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-mono font-medium ${
            isConnected 
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
              : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
          }`}>
            <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'}`}></span>
            <span className="hidden xl:inline">{isConnected ? 'WS LIVE' : 'WS RECONNECTING'}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
