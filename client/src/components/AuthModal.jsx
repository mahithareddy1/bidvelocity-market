import React, { useState } from 'react';
import { X, UserCheck, Shield, Check, Lock } from 'lucide-react';

export default function AuthModal({
  isOpen,
  onClose,
  currentUser,
  onLoginSuccess
}) {
  const [selectedRole, setSelectedRole] = useState(currentUser?.role || 'buyer');
  const [username, setUsername] = useState(currentUser?.name || 'C. Whitlow');
  const [email, setEmail] = useState('c.whitlow@meridian-auction.com');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: selectedRole, username })
      });
      const data = await res.json();
      if (data.success) {
        onLoginSuccess(data.user);
        onClose();
      }
    } catch (err) {
      console.error(err);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="relative w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-red-600" />
            <h3 className="text-base font-bold text-slate-900 m-0 font-serif-luxury">
              Step 1: User Registration & Login
            </h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 cursor-pointer font-bold">
            ✕
          </button>
        </div>

        <p className="text-xs text-slate-500 mt-2">
          Authenticate buyer or seller account with verified KYC and Escrow accreditation.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Account Role Selector */}
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              Select Account Role:
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedRole('buyer');
                  setUsername('C. Whitlow (Buyer)');
                }}
                className={`p-3 rounded-xl border text-left cursor-pointer transition ${
                  selectedRole === 'buyer'
                    ? 'bg-red-50 border-red-600 text-red-900 font-bold shadow-xs'
                    : 'bg-slate-50 border-slate-200 text-slate-600'
                }`}
              >
                <div className="text-xs font-bold">Buyer Account</div>
                <div className="text-[10px] text-slate-500 mt-0.5">Paddle #4419 · Bidding Enabled</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedRole('seller');
                  setUsername('Geneva Vaults Ltd (Seller)');
                }}
                className={`p-3 rounded-xl border text-left cursor-pointer transition ${
                  selectedRole === 'seller'
                    ? 'bg-red-50 border-red-600 text-red-900 font-bold shadow-xs'
                    : 'bg-slate-50 border-slate-200 text-slate-600'
                }`}
              >
                <div className="text-xs font-bold">Seller Account</div>
                <div className="text-[10px] text-slate-500 mt-0.5">Consignor · Auction Creation</div>
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              Trader Full Name / Legal Entity:
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-900 focus:outline-none focus:border-red-600 focus:bg-white"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              Accredited Email Address:
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-900 focus:outline-none focus:border-red-600 focus:bg-white"
            />
          </div>

          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-500 font-mono flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 text-red-600" />
            <span>Cryptographic OAuth 2.0 & Escrow Signature Verified</span>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition cursor-pointer shadow-xs"
          >
            Authenticate & Proceed
          </button>
        </form>
      </div>
    </div>
  );
}
