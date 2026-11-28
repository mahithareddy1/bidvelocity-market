import React, { useState } from 'react';
import { X, Lock, Mail, User, ShieldCheck, CheckCircle, UserPlus, LogIn, AlertCircle } from 'lucide-react';
import { authStorage } from '../utils/auth';

export default function LoginModal({
  isOpen,
  onClose,
  currentUser,
  onLoginSuccess
}) {
  const [tab, setTab] = useState('login'); // 'login' | 'register'
  const [role, setRole] = useState('buyer'); // 'buyer' | 'seller'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('alice@bidvelocity.com');
  const [password, setPassword] = useState('password123');
  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsLoading(true);

    try {
      if (tab === 'register') {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name,
            email,
            password,
            role
          })
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || 'Registration failed');
        }

        authStorage.setToken(data.token);
        authStorage.setUser(data.user);
        onLoginSuccess(data.user, data.token);
        setSuccessMsg(`Account created! Welcome, ${data.user.name}.`);
        setTimeout(() => {
          onClose();
        }, 800);
      } else {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            emailOrName: email,
            password
          })
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || 'Invalid credentials');
        }

        authStorage.setToken(data.token);
        authStorage.setUser(data.user);
        onLoginSuccess(data.user, data.token);
        setSuccessMsg(`Welcome back, ${data.user.name}!`);
        setTimeout(() => {
          onClose();
        }, 800);
      }
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickLogin = async (quickEmail) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          emailOrName: quickEmail,
          password: 'password123'
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Quick login failed');
      }

      authStorage.setToken(data.token);
      authStorage.setUser(data.user);
      onLoginSuccess(data.user, data.token);
      setSuccessMsg(`Switched account to ${data.user.name} (${data.user.paddle}).`);
      setTimeout(() => {
        onClose();
      }, 700);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-fade-in">
      <div className="relative w-full max-w-md bg-[#0e1320] border border-[#232b40] rounded-2xl p-6 text-white shadow-2xl space-y-4">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center space-y-1">
          <div className="w-11 h-11 mx-auto rounded-xl bg-gradient-to-tr from-[#5b3ee0] to-[#7952f5] flex items-center justify-center text-white shadow-lg shadow-indigo-600/30 mb-2">
            <Lock className="w-5 h-5 text-white" />
          </div>
          <h2 className="text-lg font-extrabold tracking-tight text-white">
            {tab === 'login' ? 'Sign In to BidVelocity' : 'Create New User Account'}
          </h2>
          <p className="text-xs text-slate-400">
            Real-Time Multi-User Auction Marketplace
          </p>
        </div>

        {/* 1-Click Fast Account Switcher for Multi-User Testing */}
        <div className="bg-[#151c2d] border border-[#242f47] rounded-xl p-2.5 space-y-1.5">
          <div className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider px-1">
            Simultaneous Multi-User Demo Logins:
          </div>
          <div className="grid grid-cols-2 gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => handleQuickLogin('alice@bidvelocity.com')}
              className="px-2.5 py-1.5 rounded-lg bg-[#1f283d] hover:bg-[#283552] text-slate-200 text-[11px] font-semibold transition cursor-pointer text-left truncate flex items-center justify-between"
            >
              <span>👤 Alice (Buyer)</span>
              <span className="text-[10px] text-indigo-400">#101</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('bob@bidvelocity.com')}
              className="px-2.5 py-1.5 rounded-lg bg-[#1f283d] hover:bg-[#283552] text-slate-200 text-[11px] font-semibold transition cursor-pointer text-left truncate flex items-center justify-between"
            >
              <span>👤 Bob (Buyer)</span>
              <span className="text-[10px] text-indigo-400">#102</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('seller@techworld.com')}
              className="px-2.5 py-1.5 rounded-lg bg-[#1f283d] hover:bg-[#283552] text-slate-200 text-[11px] font-semibold transition cursor-pointer text-left truncate flex items-center justify-between"
            >
              <span>🏬 TechWorld</span>
              <span className="text-[10px] text-amber-400">Seller</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('john.doe@bidvelocity.com')}
              className="px-2.5 py-1.5 rounded-lg bg-[#1f283d] hover:bg-[#283552] text-slate-200 text-[11px] font-semibold transition cursor-pointer text-left truncate flex items-center justify-between"
            >
              <span>👤 John Doe (JD)</span>
              <span className="text-[10px] text-indigo-400">#4419</span>
            </button>
          </div>
        </div>

        {/* Tab Toggle: Sign In vs Register */}
        <div className="grid grid-cols-2 gap-2 bg-[#151c2d] p-1 rounded-xl border border-[#242f47]">
          <button
            type="button"
            onClick={() => { setTab('login'); setErrorMsg(null); }}
            className={`py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5 ${
              tab === 'login'
                ? 'bg-[#5b3ee0] text-white shadow-xs'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign In</span>
          </button>
          <button
            type="button"
            onClick={() => { setTab('register'); setErrorMsg(null); }}
            className={`py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5 ${
              tab === 'register'
                ? 'bg-[#5b3ee0] text-white shadow-xs'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Register</span>
          </button>
        </div>

        {/* Error / Success Alerts */}
        {errorMsg && (
          <div className="p-2.5 rounded-xl bg-rose-950/70 border border-rose-500/50 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-2.5 rounded-xl bg-emerald-950/70 border border-emerald-500/50 text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          {tab === 'register' && (
            <>
              {/* Role Selector */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRole('buyer')}
                  className={`py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition ${
                    role === 'buyer' ? 'border-[#5b3ee0] bg-[#5b3ee0]/20 text-white' : 'border-[#242f47] text-slate-400'
                  }`}
                >
                  Buyer Account
                </button>
                <button
                  type="button"
                  onClick={() => setRole('seller')}
                  className={`py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition ${
                    role === 'seller' ? 'border-[#5b3ee0] bg-[#5b3ee0]/20 text-white' : 'border-[#242f47] text-slate-400'
                  }`}
                >
                  Seller Account
                </button>
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">
                  Full Name / Display Name:
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Maya Patel"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-[#151c2d] border border-[#242f47] rounded-xl pl-9 pr-3.5 py-2 text-white font-medium focus:outline-none focus:border-[#5b3ee0]"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="font-semibold text-slate-300 block mb-1">
              {tab === 'register' ? 'Email Address:' : 'Email Address or Name:'}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                placeholder="you@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#151c2d] border border-[#242f47] rounded-xl pl-9 pr-3.5 py-2 text-white font-medium focus:outline-none focus:border-[#5b3ee0]"
              />
            </div>
          </div>

          <div>
            <label className="font-semibold text-slate-300 block mb-1">
              Password:
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                placeholder="Minimum 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#151c2d] border border-[#242f47] rounded-xl pl-9 pr-3.5 py-2 text-white font-medium focus:outline-none focus:border-[#5b3ee0]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 rounded-xl bg-[#5b3ee0] hover:bg-[#4d32c4] text-white font-extrabold text-xs tracking-wider transition cursor-pointer shadow-md shadow-indigo-600/30 flex items-center justify-center gap-2 mt-2"
          >
            {isLoading ? (
              <span>Authenticating...</span>
            ) : tab === 'register' ? (
              <>
                <UserPlus className="w-4 h-4" />
                <span>Create Account & Start Bidding</span>
              </>
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                <span>Sign In Securely</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
