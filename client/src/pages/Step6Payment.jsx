import React, { useState } from 'react';
import { CreditCard, CheckCircle, Shield, ArrowLeft, RefreshCw, FileText } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function Step6Payment({
  auction,
  allAuctions = [],
  onSelectAuction,
  userProfile,
  onAuctionPaid,
  onPrevStep,
  onRestart
}) {
  const [paying, setPaying] = useState(false);
  const [paymentDone, setPaymentDone] = useState(auction?.status === 'completed' || auction?.paid);
  const [method, setMethod] = useState('escrow');

  if (!auction) return null;

  const hammerPrice = auction.currentPrice || 0;
  const buyersPremium = Math.round(hammerPrice * 0.10); // 10% standard auction house premium
  const platformFee = 0; // Waived
  const totalDue = hammerPrice + buyersPremium + platformFee;

  const handlePay = async () => {
    setPaying(true);
    try {
      const res = await fetch(`/api/auctions/${auction.id}/pay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          payerId: userProfile?.id || 'usr_paddle_4419',
          amount: totalDue,
          method
        })
      });
      const data = await res.json();
      if (data.success && data.auction) {
        onAuctionPaid(data.auction);
        setPaymentDone(true);
        confetti({
          particleCount: 60,
          spread: 80,
          origin: { y: 0.5 },
          colors: ['#dc2626', '#10b981', '#3b82f6', '#ffffff']
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-6">
      {/* Step Header */}
      <div className="mb-6 text-center">
        <span className="text-xs font-mono font-bold text-red-600 bg-red-50 border border-red-200 px-3 py-1 rounded-full uppercase">
          Step 6 of 6
        </span>
        <h1 className="text-2xl font-bold text-slate-900 mt-2">6. Payment & Completion</h1>
        <p className="text-sm text-slate-500 mt-1">The winner completes payment and the auction is marked completed</p>
      </div>

      {/* Lot Selector */}
      <div className="flex gap-2 overflow-x-auto pb-3 mb-5">
        {allAuctions.map((auc) => (
          <button
            key={auc.id}
            type="button"
            onClick={() => {
              onSelectAuction(auc.id);
              setPaymentDone(auc.status === 'completed' || auc.paid);
            }}
            className={`px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap border cursor-pointer transition ${
              auc.id === auction.id
                ? 'bg-red-600 text-white border-red-600 shadow-xs'
                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
            }`}
          >
            {auc.id} · {auc.status === 'completed' || auc.paid ? 'COMPLETED' : 'PENDING'}
          </button>
        ))}
      </div>

      {/* Payment Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
        {/* Item Header */}
        <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
          {auction.imageUrl && (
            <img
              src={auction.imageUrl}
              alt={auction.title}
              className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
            />
          )}
          <div>
            <span className="text-xs font-mono text-slate-400">{auction.id}</span>
            <h2 className="text-base font-bold text-slate-900">{auction.title}</h2>
            <p className="text-xs text-slate-500">
              Winning Bidder: <strong className="text-slate-700">{auction.highestBidder?.name || userProfile?.name || 'C. Whitlow'}</strong>
            </p>
          </div>
        </div>

        {/* Invoice Breakdown */}
        <div className="py-4 space-y-2.5 text-xs border-b border-slate-100">
          <div className="flex justify-between text-slate-600">
            <span>Hammer Price (Clearing Bid):</span>
            <span className="font-semibold text-slate-900">${hammerPrice.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Buyer's Premium (10%):</span>
            <span className="font-semibold text-slate-900">${buyersPremium.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Escrow & Custody Insurance:</span>
            <span className="font-semibold text-emerald-600">$0.00 (Waived)</span>
          </div>
          <div className="pt-2 border-t border-slate-100 flex justify-between text-sm font-bold text-slate-900">
            <span>Total Settlement Due:</span>
            <span className="text-xl font-extrabold text-red-600">${totalDue.toLocaleString()}</span>
          </div>
        </div>

        {/* Payment Methods / Status */}
        {paymentDone ? (
          <div className="mt-5 p-5 bg-emerald-50 border border-emerald-200 rounded-2xl">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-6 h-6 text-emerald-600 shrink-0" />
              <div>
                <h3 className="text-sm font-bold text-emerald-900">Payment Completed & Settlement Released</h3>
                <p className="text-xs text-emerald-700 mt-0.5">
                  The funds are confirmed in escrow and the lot has been officially transferred. Auction marked completed.
                </p>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-emerald-200/60 grid grid-cols-2 gap-2 text-[11px] font-mono text-emerald-800">
              <div>
                <span className="text-emerald-600 block text-[10px]">PAYMENT REF</span>
                TX-{auction.id.replace(/\s+/g, '')}-8829
              </div>
              <div>
                <span className="text-emerald-600 block text-[10px]">SETTLEMENT TIME</span>
                {new Date().toLocaleDateString()} {new Date().toLocaleTimeString()}
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-2">Select Payment Method:</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setMethod('escrow')}
                  className={`p-3 rounded-xl border text-left cursor-pointer transition ${
                    method === 'escrow'
                      ? 'border-red-600 bg-red-50/50'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="text-xs font-bold text-slate-900">Buyer Account Balance</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Avail: ${(userProfile?.balance || 2500000).toLocaleString()}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setMethod('wire')}
                  className={`p-3 rounded-xl border text-left cursor-pointer transition ${
                    method === 'wire'
                      ? 'border-red-600 bg-red-50/50'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="text-xs font-bold text-slate-900">Wire / Escrow Transfer</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">Instant Clearing API</div>
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={handlePay}
              disabled={paying}
              className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-2 shadow-sm"
            >
              {paying ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Processing Escrow Payment...
                </>
              ) : (
                <>
                  <CreditCard className="w-4 h-4" />
                  Pay ${totalDue.toLocaleString()} & Complete Auction
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Step Navigation */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-200">
        <button
          type="button"
          onClick={onPrevStep}
          className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer flex items-center gap-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Step 5: Auction Clearance
        </button>

        <button
          type="button"
          onClick={onRestart}
          className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
        >
          Return to Step 1
        </button>
      </div>
    </div>
  );
}
