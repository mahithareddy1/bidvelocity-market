import React from 'react';
import {
  Home,
  Layers,
  Tag,
  Heart,
  Bell,
  User,
  PlusCircle,
  Rocket,
  LogIn,
  LogOut
} from 'lucide-react';

export default function BidVelocitySidebar({
  activeNav,
  onNavChange,
  onCreateAuctionClick,
  onOpenLogin,
  onLogout,
  userProfile
}) {
  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'my-auctions', label: 'My Auctions', icon: Layers },
    { id: 'my-bids', label: 'My Bids', icon: Tag },
    { id: 'watchlist', label: 'Watchlist', icon: Heart },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'profile', label: 'Profile', icon: User }
  ];

  return (
    <aside className="w-56 bg-[#0E131F] text-slate-300 min-h-[calc(100vh-53px)] flex flex-col justify-between p-4 border-r border-[#1B2233] shrink-0 select-none">
      {/* Navigation Links */}
      <div className="space-y-5">
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavChange(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  isActive
                    ? 'bg-[#5b3ee0] text-white shadow-md shadow-indigo-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-[#151c2d]'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Create Auction Button */}
        <button
          type="button"
          onClick={onCreateAuctionClick}
          className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#5b3ee0] to-[#7952f5] hover:from-[#5135cb] hover:to-[#6a44eb] text-white font-bold text-xs shadow-md shadow-indigo-600/30 transition cursor-pointer flex items-center justify-center gap-2"
        >
          <span>Create Auction</span>
        </button>

        {/* Account Status Pill */}
        <div className="pt-2 border-t border-[#1b2233] space-y-2">
          <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider px-1">
            Active Account
          </div>
          <button
            type="button"
            onClick={onOpenLogin}
            className="w-full py-2 px-3 rounded-xl bg-[#151c2d] hover:bg-[#1c263c] border border-[#232d42] text-slate-200 text-xs font-medium transition cursor-pointer flex items-center justify-between"
            title="Switch Account"
          >
            <div className="flex items-center gap-2 truncate">
              <User className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <span className="truncate">{userProfile?.name || 'Guest'}</span>
            </div>
            <span className="text-[10px] text-indigo-400 font-mono shrink-0">{userProfile?.paddle}</span>
          </button>

          {/* Prominent Visible Logout Button */}
          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="w-full py-2 px-3 rounded-xl bg-rose-950/40 hover:bg-rose-900/60 border border-rose-800/40 text-rose-300 hover:text-white text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-2"
              title="Terminate session and return to Login page"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-400" />
              <span>Log Out</span>
            </button>
          )}
        </div>
      </div>

      {/* Bottom Promo Card with Rocket */}
      <div className="mt-6 pt-4">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-[#161d30] to-[#0f1422] border border-[#252f46] p-4 text-center">
          <div className="w-9 h-9 mx-auto rounded-full bg-gradient-to-tr from-[#5b3ee0] to-[#ff5b79] flex items-center justify-center text-white shadow-md shadow-pink-500/20 mb-2.5">
            <Rocket className="w-5 h-5 text-white animate-pulse" />
          </div>
          <div className="text-xs font-bold text-white tracking-wide">
            Bid Smarter.
          </div>
          <div className="text-xs font-bold text-indigo-300">
            Win Bigger!
          </div>
        </div>
      </div>
    </aside>
  );
}
