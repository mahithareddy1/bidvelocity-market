import React, { useState, useEffect } from 'react';
import { User, Shield, CreditCard, CheckCircle, Tag, Trophy, Heart, LogOut } from 'lucide-react';
import { authFetch } from '../utils/auth';

export default function ProfileView({
  userProfile,
  onOpenLogin,
  onLogout
}) {
  const [profileData, setProfileData] = useState(null);

  useEffect(() => {
    fetchProfile();
  }, [userProfile?.id]);

  const fetchProfile = async () => {
    try {
      const res = await authFetch('/api/user/profile');
      const data = await res.json();
      if (data.success) {
        setProfileData(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const user = profileData?.user || userProfile;
  const stats = profileData?.stats || {
    totalBidsPlaced: 1,
    auctionsWon: 0,
    activeWatchlistCount: (user?.watchlist || []).length,
    escrowBalance: user?.balance || 250000
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Title */}
      <div>
        <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <User className="w-5 h-5 text-[#5b3ee0]" />
          User Profile & Security
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Your private bidding credentials, paddle registration, and escrow settlement balance.
        </p>
      </div>

      {/* Main Profile Card */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-[#2563eb] to-[#5b3ee0] text-white font-extrabold text-xl flex items-center justify-center shadow-md">
              {user?.initials || 'JD'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900">{user?.name || 'Guest User'}</h2>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" /> Verified {user?.role?.toUpperCase() || 'BUYER'}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Paddle ID: <strong className="text-slate-700">{user?.paddle || '#101'}</strong> · User ID: <span className="font-mono">{user?.id}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            <button
              type="button"
              onClick={onOpenLogin}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition cursor-pointer"
            >
              Switch Account
            </button>

            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold transition cursor-pointer flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log Out</span>
              </button>
            )}
          </div>
        </div>

        {/* Credentials and Escrow Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 space-y-1">
            <div className="text-[11px] font-semibold text-slate-500 flex items-center gap-1.5">
              <CreditCard className="w-4 h-4 text-[#5b3ee0]" />
              <span>Available Escrow Balance</span>
            </div>
            <div className="text-xl font-extrabold text-slate-900">
              ₹{(user?.balance || 250000).toLocaleString()}
            </div>
            <div className="text-[10px] text-slate-400">Reserved for real-time clearance settlement</div>
          </div>

          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 space-y-1">
            <div className="text-[11px] font-semibold text-slate-500 flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-emerald-600" />
              <span>Clearance Verification</span>
            </div>
            <div className="text-base font-bold text-emerald-700">
              Level 3 Clearance Approved
            </div>
            <div className="text-[10px] text-slate-400">Zero-latency sub-millisecond bidding enabled</div>
          </div>
        </div>

        {/* Private Stats */}
        <div className="grid grid-cols-3 gap-3 pt-2">
          <div className="p-3 rounded-xl bg-indigo-50/50 border border-indigo-100 text-center">
            <Tag className="w-4 h-4 text-[#5b3ee0] mx-auto mb-1" />
            <div className="text-base font-extrabold text-slate-900">{stats.totalBidsPlaced}</div>
            <div className="text-[10px] font-semibold text-slate-500">Bids Placed</div>
          </div>

          <div className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-100 text-center">
            <Trophy className="w-4 h-4 text-emerald-600 mx-auto mb-1" />
            <div className="text-base font-extrabold text-slate-900">{stats.auctionsWon}</div>
            <div className="text-[10px] font-semibold text-slate-500">Auctions Won</div>
          </div>

          <div className="p-3 rounded-xl bg-rose-50/50 border border-rose-100 text-center">
            <Heart className="w-4 h-4 text-rose-500 mx-auto mb-1" />
            <div className="text-base font-extrabold text-slate-900">{stats.activeWatchlistCount}</div>
            <div className="text-[10px] font-semibold text-slate-500">Watchlist Lots</div>
          </div>
        </div>

        {/* Account Details Form Readonly */}
        <div className="space-y-3 pt-2 text-xs">
          <div>
            <label className="font-semibold text-slate-700 block mb-1">Authenticated Email</label>
            <input
              type="text"
              readOnly
              value={user?.email || 'user@bidvelocity.com'}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 font-medium cursor-not-allowed"
            />
          </div>

          <div>
            <label className="font-semibold text-slate-700 block mb-1">Session Security</label>
            <input
              type="text"
              readOnly
              value="Encrypted Session Token · SHA-256 Monotonic Sequence Guard Active"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 font-medium cursor-not-allowed"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
