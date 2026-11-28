import React, { useState } from 'react';
import { UserCheck, Shield, CheckCircle, ArrowRight } from 'lucide-react';

export default function Step1Auth({ userProfile, onLogin, onNextStep }) {
  const [role, setRole] = useState(userProfile?.role || 'buyer');
  const [name, setName] = useState(userProfile?.name || 'C. Whitlow');
  const [email, setEmail] = useState('c.whitlow@auction.com');
  const [deposit, setDeposit] = useState('2500000');
  const [savedMsg, setSavedMsg] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    const updated = {
      id: role === 'seller' ? 'seller_geneva_vault' : 'usr_paddle_4419',
      name: name,
      role: role,
      paddle: role === 'seller' ? 'SELLER #10' : '#4419',
      balance: Number(deposit) || 2500000,
      authenticated: true
    };
    onLogin(updated);
    setSavedMsg(`Account authenticated successfully as ${role.toUpperCase()}`);
    setTimeout(() => setSavedMsg(null), 3000);
  };

  return (
    <div className="max-w-2xl mx-auto py-6">
      {/* Step Title */}
      <div className="mb-6 text-center">
        <span className="text-xs font-mono font-bold text-red-600 bg-red-50 border border-red-200 px-3 py-1 rounded-full uppercase">
          Step 1 of 6
        </span>
        <h1 className="text-2xl font-bold text-slate-900 mt-2">1. User Registration & Login</h1>
        <p className="text-sm text-slate-500 mt-1">Buyer and seller accounts are authenticated</p>
      </div>

      {/* Main Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        {/* Role Toggle */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          <button
            type="button"
            onClick={() => {
              setRole('buyer');
              setName('C. Whitlow');
              setDeposit('2500000');
            }}
            className={`p-3 rounded-xl border text-center transition cursor-pointer ${
              role === 'buyer'
                ? 'bg-red-600 text-white border-red-600 font-bold shadow-xs'
                : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
            }`}
          >
            <div className="text-sm">Buyer Account</div>
            <div className={`text-xs mt-0.5 ${role === 'buyer' ? 'text-red-100' : 'text-slate-400'}`}>
              Paddle #4419 · Ready to Bid
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setRole('seller');
              setName('Geneva Vaults Ltd');
              setDeposit('8500000');
            }}
            className={`p-3 rounded-xl border text-center transition cursor-pointer ${
              role === 'seller'
                ? 'bg-red-600 text-white border-red-600 font-bold shadow-xs'
                : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
            }`}
          >
            <div className="text-sm">Seller Account</div>
            <div className={`text-xs mt-0.5 ${role === 'seller' ? 'text-red-100' : 'text-slate-400'}`}>
              Consignor · Create Auctions
            </div>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="font-semibold text-slate-700 block mb-1">Full Name / Company:</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-medium focus:outline-none focus:border-red-600 focus:bg-white"
            />
          </div>

          <div>
            <label className="font-semibold text-slate-700 block mb-1">Email Address:</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-medium focus:outline-none focus:border-red-600 focus:bg-white"
            />
          </div>

          <div>
            <label className="font-semibold text-slate-700 block mb-1">Escrow Deposit ($ USD):</label>
            <input
              type="number"
              value={deposit}
              onChange={(e) => setDeposit(e.target.value)}
              required
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-mono font-bold focus:outline-none focus:border-red-600 focus:bg-white"
            />
          </div>

          {savedMsg && (
            <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2 font-medium">
              <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>{savedMsg}</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm transition cursor-pointer shadow-sm"
          >
            Authenticate & Save Account
          </button>
        </form>

        {/* Current Auth Status Card */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            <span className="text-slate-600">Active User: <strong className="text-slate-900">{userProfile?.name}</strong> ({userProfile?.role})</span>
          </div>
          <span className="font-mono text-red-600 font-bold">${userProfile?.balance?.toLocaleString()} Escrow</span>
        </div>
      </div>

      {/* Navigation to Next Step */}
      <div className="mt-6 flex justify-end">
        <button
          onClick={() => onNextStep(role === 'seller' ? 2 : 3)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition cursor-pointer"
        >
          <span>{role === 'seller' ? 'Next: Step 2 (Auction Creation)' : 'Next: Step 3 (Real-Time Bidding)'}</span>
          <ArrowRight className="w-4 h-4 text-red-400" />
        </button>
      </div>
    </div>
  );
}
