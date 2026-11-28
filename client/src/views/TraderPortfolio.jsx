import React, { useState } from 'react';
import { Wallet, Shield, CheckCircle, TrendingUp, AlertTriangle, ArrowUpRight, DollarSign } from 'lucide-react';

export default function TraderPortfolio({
  userProfile,
  auctions = [],
  onSelectAuction
}) {
  const [depositAmount, setDepositAmount] = useState('');
  const [balance, setBalance] = useState(userProfile?.balance || 2500000);
  const [successMsg, setSuccessMsg] = useState(null);

  const myLeadingAuctions = auctions.filter((a) => a.highestBidder?.id === userProfile?.id);
  const lockedEscrow = myLeadingAuctions.reduce((acc, curr) => acc + (curr.currentPrice || 0), 0);
  const availableLiquidity = Math.max(0, balance - lockedEscrow);

  const handleDeposit = (e) => {
    e.preventDefault();
    const val = Number(depositAmount);
    if (!val || val <= 0) return;
    setBalance((prev) => prev + val);
    setDepositAmount('');
    setSuccessMsg(`Deposited $${val.toLocaleString()} to Escrow Account.`);
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header - Red & White */}
      <div className="bg-gradient-to-r from-red-600 via-red-700 to-rose-700 border border-red-500 rounded-2xl p-6 sm:p-8 relative overflow-hidden shadow-sm text-white">
        <div className="flex items-center gap-2 mb-2">
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-white text-red-600 font-mono shadow-xs">
            TRADER ESCROW & POSITION MATRIX
          </span>
          <span className="text-xs text-red-100 font-semibold">• Institutional Custody</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-serif-luxury font-bold text-white tracking-tight m-0">
          Escrow Balance & Risk Portfolio
        </h1>
        <p className="text-sm text-red-100 mt-2 max-w-3xl mb-0">
          Real-time visibility into locked clearance collateral, bidding power, active market exposures, and verified settlement transfers.
        </p>
      </div>

      {/* Escrow Balance Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Escrow */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">TOTAL ESCROW DEPOSIT</span>
            <div className="p-2 rounded-lg bg-red-50 border border-red-200 text-red-600">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold font-mono text-slate-900 mt-2">
            ${balance.toLocaleString()}
          </div>
          <div className="text-xs text-slate-400 mt-2 font-mono">
            Custodian: NY4 Prime Trust Vault
          </div>
        </div>

        {/* Locked in Active Bids */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">LOCKED IN LEADING BIDS</span>
            <div className="p-2 rounded-lg bg-red-50 border border-red-200 text-red-600">
              <Shield className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold font-mono text-red-600 mt-2">
            ${lockedEscrow.toLocaleString()}
          </div>
          <div className="text-xs text-slate-400 mt-2 font-mono">
            {myLeadingAuctions.length} Active Positions
          </div>
        </div>

        {/* Available Liquidity */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">AVAILABLE BIDDING POWER</span>
            <div className="p-2 rounded-lg bg-red-50 border border-red-200 text-red-600">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold font-mono text-red-600 mt-2">
            ${availableLiquidity.toLocaleString()}
          </div>
          <div className="text-xs text-slate-400 mt-2 font-mono">
            Ready for Instant Clearance
          </div>
        </div>
      </div>

      {/* Deposit Simulation & Active Positions Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Deposit Form */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 m-0">Instant Liquidity Top-Up</h3>
            <p className="text-xs text-slate-500 mt-1">
              Deposit institutional collateral into the clearinghouse smart contract.
            </p>

            <form onSubmit={handleDeposit} className="mt-4 space-y-3">
              <div>
                <label className="text-xs text-slate-600 font-semibold block mb-1">
                  Deposit Amount (USD)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-slate-400 font-mono font-bold">$</span>
                  <input
                    type="number"
                    placeholder="e.g. 500000"
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    className="w-full pl-8 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-red-600 focus:outline-none text-slate-900 font-mono text-sm focus:bg-white"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                {[100000, 250000, 500000].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setDepositAmount(val)}
                    className="flex-1 py-1.5 rounded-lg bg-slate-50 hover:bg-red-50 border border-slate-200 hover:border-red-300 text-[11px] font-mono font-bold text-slate-700 hover:text-red-600 transition cursor-pointer"
                  >
                    +${(val / 1000)}k
                  </button>
                ))}
              </div>

              <button
                type="submit"
                disabled={!depositAmount}
                className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-xs disabled:opacity-50 transition cursor-pointer"
              >
                Confirm Wire Deposit
              </button>

              {successMsg && (
                <div className="p-2 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs text-center font-mono font-semibold animate-pulse">
                  {successMsg}
                </div>
              )}
            </form>
          </div>

          <div className="mt-6 pt-3 border-t border-slate-100 text-[11px] text-slate-400 font-mono">
            Zero gas fee clearance network. Settlement backed 1:1 in USDC Escrow.
          </div>
        </div>

        {/* Active Bids Table */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900 m-0">My Active Market Positions</h3>
              <span className="text-xs font-mono font-bold text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">
                {myLeadingAuctions.length} Leading
              </span>
            </div>

            <div className="mt-4 space-y-3 max-h-[280px] overflow-y-auto pr-1">
              {myLeadingAuctions.length === 0 ? (
                <div className="text-center py-10 text-xs text-slate-400">
                  You are not currently leading any auctions. Go to <strong className="text-red-600">The Floor</strong> to place a competitive bid!
                </div>
              ) : (
                myLeadingAuctions.map((auc) => (
                  <div
                    key={auc.id}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-red-50 text-red-700 border border-red-200">
                          {auc.id}
                        </span>
                        <h4 className="text-xs font-bold text-slate-900 m-0 line-clamp-1">{auc.title}</h4>
                      </div>
                      <div className="text-[11px] text-red-600 mt-1 font-mono font-bold">
                        ★ Leading Bid: ${auc.currentPrice?.toLocaleString()}
                      </div>
                    </div>

                    <div className="text-right flex items-center gap-3">
                      <div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          Time Left: {Math.floor(auc.timeRemaining / 60)}m {auc.timeRemaining % 60}s
                        </div>
                        <div className="text-[10px] text-slate-400">Status: {auc.status}</div>
                      </div>
                      <button
                        onClick={() => onSelectAuction(auc.id)}
                        className="p-2 rounded-lg bg-white hover:bg-red-50 text-red-600 border border-slate-200 hover:border-red-300 cursor-pointer shadow-2xs"
                      >
                        <ArrowUpRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-400 flex justify-between font-mono">
            <span>Escrow lock auto-releases immediately if outbid</span>
            <span className="text-red-600 font-bold">Alg-6 Rollback Protected</span>
          </div>
        </div>
      </div>
    </div>
  );
}
