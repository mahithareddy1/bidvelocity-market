import React, { useState, useRef, useEffect } from 'react';
import { Gavel, Search, Bell, LogOut, User, Shield, ChevronDown } from 'lucide-react';

export default function BidVelocityHeader({
  searchTerm,
  onSearchChange,
  userProfile,
  unreadCount = 0,
  onOpenLogin,
  onLogout,
  onLogoClick,
  onOpenNotifications
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const initials = userProfile?.initials || (userProfile?.name ? userProfile.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'JD');

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="bg-[#0B0E14] text-white border-b border-[#1b2230] sticky top-0 z-40 px-4 lg:px-6 py-2.5">
      <div className="max-w-[1600px] mx-auto flex items-center justify-between gap-4">
        {/* Logo */}
        <button
          type="button"
          onClick={onLogoClick}
          className="flex items-center gap-2.5 text-left cursor-pointer group"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#6366f1] to-[#8b5cf6] flex items-center justify-center text-amber-300 shadow-md shadow-indigo-500/20 group-hover:scale-105 transition">
            <Gavel className="w-5 h-5 -rotate-45" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white">
            BidVelocity
          </span>
        </button>

        {/* Center Search Bar */}
        <div className="flex-1 max-w-md hidden sm:block">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search for auctions..."
              className="w-full bg-[#151b27] border border-[#232d42] rounded-full pl-9 pr-4 py-1.5 text-xs text-slate-200 placeholder-slate-400 focus:outline-none focus:border-[#6366f1] transition"
            />
          </div>
        </div>

        {/* Right Actions: Notifications & User Avatar */}
        <div className="flex items-center gap-3">
          {/* Notification Bell */}
          <button
            type="button"
            onClick={onOpenNotifications}
            className="w-8 h-8 rounded-full bg-[#151c2d] border border-[#232d42] flex items-center justify-center text-slate-300 hover:text-white relative cursor-pointer hover:border-slate-500 transition"
            title="View Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="w-2 h-2 rounded-full bg-red-500 absolute top-1.5 right-1.5 border border-[#0B0E14] animate-pulse" />
            )}
          </button>

          {/* User Profile Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2 bg-[#151c2d] hover:bg-[#1a2336] border border-[#232d42] rounded-full pl-1 pr-2.5 py-1 transition cursor-pointer"
            >
              <div className="w-7 h-7 rounded-full bg-[#2563eb] text-white font-bold text-xs flex items-center justify-center border border-blue-400/30 shadow-xs">
                {initials}
              </div>
              <div className="hidden md:block text-left text-xs leading-tight">
                <div className="font-bold text-slate-200 truncate max-w-[110px]">
                  {userProfile?.name || 'Guest'}
                </div>
                <div className="text-[10px] text-indigo-400">
                  {userProfile?.paddle || 'Not verified'}
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-0.5" />
            </button>

            {/* Dropdown Menu */}
            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-[#0e1320] border border-[#232b40] rounded-xl shadow-2xl p-2 text-xs space-y-1 z-50 animate-fade-in">
                <div className="px-3 py-2 border-b border-[#1b2233]">
                  <div className="font-bold text-white text-xs">{userProfile?.name || 'Guest'}</div>
                  <div className="text-[11px] text-slate-400 truncate">{userProfile?.email}</div>
                  <div className="mt-1 flex items-center gap-1.5">
                    <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#5b3ee0]/30 text-indigo-300 border border-[#5b3ee0]/50 uppercase">
                      {userProfile?.role || 'BUYER'}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {userProfile?.paddle}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setDropdownOpen(false);
                    onOpenLogin();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-[#151c2d] text-left transition cursor-pointer"
                >
                  <User className="w-4 h-4 text-indigo-400" />
                  <span>Switch Account / Login</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setDropdownOpen(false);
                    onLogout();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 text-left transition cursor-pointer border-t border-[#1b2233]"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log Out</span>
                </button>
              </div>
            )}
          </div>

          {/* Direct Visible Logout Button */}
          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="px-2.5 py-1.5 rounded-full bg-[#151c2d] hover:bg-rose-950/50 border border-[#232d42] hover:border-rose-500/50 text-slate-400 hover:text-rose-300 transition cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
              title="Log Out of BidVelocity"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-400" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
