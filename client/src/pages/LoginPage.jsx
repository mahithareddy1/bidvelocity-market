import React, { useState } from 'react';
import {
  Gavel,
  Lock,
  Mail,
  User,
  ShieldCheck,
  CheckCircle,
  UserPlus,
  LogIn,
  AlertCircle,
  Clock,
  Award,
  Sparkles,
  Zap,
  TrendingUp
} from 'lucide-react';
import { authStorage } from '../utils/auth';

export default function LoginPage({ onLoginSuccess }) {
  const [tab, setTab] = useState('login'); // 'login' | 'register'
  const [role, setRole] = useState('buyer'); // 'buyer' | 'seller'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('alice@bidvelocity.com');
  const [password, setPassword] = useState('password123');
  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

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

        const authedUser = { ...data.user, authenticated: true };
        authStorage.setToken(data.token, true);
        authStorage.setUser(authedUser, true);
        setSuccessMsg(`Welcome to BidVelocity, ${data.user.name}!`);
        onLoginSuccess(authedUser, data.token);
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
          throw new Error(data.error || 'Invalid email or password');
        }

        const authedUser = { ...data.user, authenticated: true };
        authStorage.setToken(data.token, true);
        authStorage.setUser(authedUser, true);
        setSuccessMsg(`Authenticated! Welcome back, ${data.user.name}.`);
        onLoginSuccess(authedUser, data.token);
      }
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickDemo = async (quickEmail) => {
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
        throw new Error(data.error || 'Demo login failed');
      }

      const authedUser = { ...data.user, authenticated: true };
      authStorage.setToken(data.token, true);
      authStorage.setUser(authedUser, true);
      onLoginSuccess(authedUser, data.token);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070A11] text-white flex flex-col justify-between selection:bg-[#5b3ee0] selection:text-white relative overflow-hidden">
      {/* Background Decorative Ambient Glows */}
      <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-[#5b3ee0]/20 blur-[140px] pointer-events-none" />
      <div className="absolute top-1/2 -right-40 w-96 h-96 rounded-full bg-amber-500/15 blur-[140px] pointer-events-none" />
      <div className="absolute -bottom-40 left-1/3 w-[600px] h-80 rounded-full bg-indigo-600/10 blur-[150px] pointer-events-none" />

      {/* Top Navbar Header */}
      <header className="relative z-10 max-w-7xl w-full mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#5b3ee0] to-[#8b5cf6] flex items-center justify-center text-amber-300 shadow-lg shadow-indigo-600/30">
            <Gavel className="w-5 h-5 -rotate-45" />
          </div>
          <div>
            <span className="text-xl font-extrabold tracking-tight text-white">
              BidVelocity
            </span>
            <span className="text-[10px] font-bold text-indigo-400 bg-indigo-950/70 border border-indigo-700/50 px-1.5 py-0.2 rounded ml-2 uppercase">
              Marketplace
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs text-slate-400">
          <div className="hidden sm:flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Automated 30-Minute Engine Live</span>
          </div>
          <button
            type="button"
            onClick={() => handleQuickDemo('alice@bidvelocity.com')}
            className="px-3.5 py-1.5 rounded-xl bg-[#5b3ee0] hover:bg-[#4d32c4] text-white font-bold text-xs shadow-md transition cursor-pointer flex items-center gap-1.5"
          >
            <span>Enter Website Directly</span>
            <LogIn className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Main Content: Split Grid Layout */}
      <main className="relative z-10 max-w-7xl w-full mx-auto px-6 py-8 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Column: Visual Branding & Hero Auction Illustration (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#161c2e] border border-[#2b3754] text-xs font-semibold text-indigo-300">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>Automated Auction Sessions Every 30 Minutes</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-tight">
            Real-Time Distributed{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-indigo-300 to-amber-300">
              Bidding & Clearance
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
            Participate in 15-minute high-frequency live bidding sessions synchronized across all participants. Experience cryptographic clearance validation, instant outbid protection, and real-time winner announcements.
          </p>

          {/* 3D Auction Illustration Card */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#111728] via-[#1a1c3d] to-[#12162a] border border-[#26314f] p-6 shadow-2xl">
            <div className="flex items-center justify-between gap-6">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                  <span className="text-xs font-bold text-emerald-400 uppercase tracking-wide">
                    Live Session Active
                  </span>
                </div>
                <div className="text-xl font-bold text-white">
                  Automated Clearance Cycle
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-2.5 rounded-xl bg-[#0c101d] border border-[#20293d]">
                    <div className="text-slate-400 text-[10px]">Active Bidding Window</div>
                    <div className="text-amber-400 font-extrabold text-sm mt-0.5">15 Minutes</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#0c101d] border border-[#20293d]">
                    <div className="text-slate-400 text-[10px]">Session Frequency</div>
                    <div className="text-indigo-400 font-extrabold text-sm mt-0.5">Every 30 Mins</div>
                  </div>
                </div>
              </div>

              {/* 3D Gavel Graphic on Pedestal */}
              <div className="relative shrink-0 w-36 h-36 flex items-center justify-center">
                <div className="absolute bottom-2 w-28 h-6 rounded-full bg-gradient-to-r from-amber-500/40 via-purple-500/50 to-amber-500/40 blur-xs border border-amber-400/40" />
                <svg className="w-28 h-28 transform -rotate-12 drop-shadow-[0_12px_24px_rgba(245,158,11,0.5)]" viewBox="0 0 120 120" fill="none">
                  <rect x="52" y="16" width="46" height="28" rx="6" fill="#f59e0b" stroke="#fef08a" strokeWidth="2" />
                  <rect x="46" y="22" width="6" height="16" rx="2" fill="#d97706" />
                  <rect x="98" y="22" width="6" height="16" rx="2" fill="#d97706" />
                  <rect x="68" y="42" width="14" height="60" rx="4" transform="rotate(35 68 42)" fill="#92400e" stroke="#78350f" strokeWidth="1.5" />
                  <circle cx="50" cy="18" r="2" fill="#ffffff" />
                  <circle cx="100" cy="38" r="1.5" fill="#fef08a" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Beautiful Login / Register Card (5 Cols) */}
        <div className="lg:col-span-5">
          <div className="bg-[#0e1424]/90 backdrop-blur-md border border-[#232f48] rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5">
            {/* Form Title */}
            <div>
              <h2 className="text-2xl font-bold text-white tracking-tight">
                {tab === 'login' ? 'Sign In to Your Account' : 'Register as a New User'}
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                {tab === 'login'
                  ? 'Enter your registered credentials to access the live marketplace floor.'
                  : 'Create your authenticated buyer or seller bidding profile.'}
              </p>
            </div>

            {/* Quick Demo Switcher */}
            <div className="bg-[#151c2e] border border-[#24314c] rounded-2xl p-3 space-y-2">
              <div className="text-[10px] font-bold text-indigo-300 uppercase tracking-wider px-0.5 flex items-center justify-between">
                <span>1-Click Multi-User Demo Logins:</span>
                <span className="text-slate-400 font-normal">No password needed</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => handleQuickDemo('alice@bidvelocity.com')}
                  className="px-3 py-2 rounded-xl bg-[#1d273d] hover:bg-[#283552] text-slate-200 text-left font-semibold transition cursor-pointer flex items-center justify-between border border-[#2d3a56]"
                >
                  <span className="truncate">👤 Alice</span>
                  <span className="text-[10px] text-indigo-400 font-mono">#101</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemo('bob@bidvelocity.com')}
                  className="px-3 py-2 rounded-xl bg-[#1d273d] hover:bg-[#283552] text-slate-200 text-left font-semibold transition cursor-pointer flex items-center justify-between border border-[#2d3a56]"
                >
                  <span className="truncate">👤 Bob</span>
                  <span className="text-[10px] text-indigo-400 font-mono">#102</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemo('seller@techworld.com')}
                  className="px-3 py-2 rounded-xl bg-[#1d273d] hover:bg-[#283552] text-slate-200 text-left font-semibold transition cursor-pointer flex items-center justify-between border border-[#2d3a56]"
                >
                  <span className="truncate">🏬 TechWorld</span>
                  <span className="text-[10px] text-amber-400 font-mono">Seller</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemo('john.doe@bidvelocity.com')}
                  className="px-3 py-2 rounded-xl bg-[#1d273d] hover:bg-[#283552] text-slate-200 text-left font-semibold transition cursor-pointer flex items-center justify-between border border-[#2d3a56]"
                >
                  <span className="truncate">👤 John Doe</span>
                  <span className="text-[10px] text-indigo-400 font-mono">#4419</span>
                </button>
              </div>
            </div>

            {/* Tab Switcher */}
            <div className="grid grid-cols-2 gap-2 bg-[#151c2e] p-1 rounded-xl border border-[#24314c]">
              <button
                type="button"
                onClick={() => { setTab('login'); setErrorMsg(null); }}
                className={`py-2 rounded-lg text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5 ${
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
                className={`py-2 rounded-lg text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5 ${
                  tab === 'register'
                    ? 'bg-[#5b3ee0] text-white shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Register</span>
              </button>
            </div>

            {/* Error & Success Messages */}
            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/50 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="p-3 rounded-xl bg-emerald-950/70 border border-emerald-500/50 text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* Credentials Form */}
            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              {tab === 'register' && (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setRole('buyer')}
                      className={`py-2 rounded-xl border text-xs font-semibold cursor-pointer transition ${
                        role === 'buyer'
                          ? 'border-[#5b3ee0] bg-[#5b3ee0]/20 text-white font-bold'
                          : 'border-[#24314c] text-slate-400'
                      }`}
                    >
                      Buyer Account
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('seller')}
                      className={`py-2 rounded-xl border text-xs font-semibold cursor-pointer transition ${
                        role === 'seller'
                          ? 'border-[#5b3ee0] bg-[#5b3ee0]/20 text-white font-bold'
                          : 'border-[#24314c] text-slate-400'
                      }`}
                    >
                      Seller Account
                    </button>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-300 block mb-1">
                      Full Name:
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        placeholder="e.g. Maya Patel"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full bg-[#151c2e] border border-[#24314c] rounded-xl pl-9 pr-3.5 py-2.5 text-white font-medium focus:outline-none focus:border-[#5b3ee0]"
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
                    placeholder="user@bidvelocity.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#151c2e] border border-[#24314c] rounded-xl pl-9 pr-3.5 py-2.5 text-white font-medium focus:outline-none focus:border-[#5b3ee0]"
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
                    className="w-full bg-[#151c2e] border border-[#24314c] rounded-xl pl-9 pr-3.5 py-2.5 text-white font-medium focus:outline-none focus:border-[#5b3ee0]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#5b3ee0] to-[#7952f5] hover:from-[#5135cb] hover:to-[#6a44eb] text-white font-extrabold text-xs tracking-wider transition cursor-pointer shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 mt-4"
              >
                {isLoading ? (
                  <span>Authenticating...</span>
                ) : tab === 'register' ? (
                  <>
                    <UserPlus className="w-4 h-4" />
                    <span>Create Account & Enter Floor</span>
                  </>
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>Sign In to BidVelocity</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 max-w-7xl w-full mx-auto px-6 py-4 text-xs text-slate-500 border-t border-[#161c2d] flex flex-col sm:flex-row items-center justify-between gap-2">
        <div>
          © 2026 BidVelocity Marketplace · Real-Time Multi-User Clearance Engine
        </div>
        <div className="flex items-center gap-4 text-[11px] text-slate-400 font-mono">
          <span>Schedule: 15m Live / 30m Cycle</span>
          <span>Colocated: NY4 / LD4</span>
        </div>
      </footer>
    </div>
  );
}
