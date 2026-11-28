import React, { useState } from 'react';
import { X, CheckCircle2, ShieldCheck, Award, CreditCard, DollarSign } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function PaymentModal({
  isOpen,
  onClose,
  auction,
  userProfile,
  onPaymentSuccess
}) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentReceipt, setPaymentReceipt] = useState(null);

  if (!isOpen) return null;

  const hammerPrice = auction?.currentPrice || 359500;
  const buyersPremium = Math.round(hammerPrice * 0.26);
  const totalDue = hammerPrice + buyersPremium;

  const handleExecutePayment = async () => {
    setIsProcessing(true);
    try {
      const res = await fetch(`/api/auctions/${auction.id}/pay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          payer: userProfile?.name || 'C. Whitlow',
          amount: totalDue
        })
      });

      const data = await res.json();
      if (data.success && data.auction) {
        setPaymentReceipt(data.auction.paymentReceipt || {
          amount: totalDue,
          completedAt: new Date().toISOString(),
          txHash: 'tx_0x9f8b7a6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a'
        });
        onPaymentSuccess(data.auction);
        confetti({
          particleCount: 50,
          spread: 80,
          origin: { y: 0.7 },
          colors: ['#dc2626', '#ffffff', '#16a34a']
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="relative w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <h3 className="text-base font-bold text-slate-900 m-0 font-serif-luxury">
              Step 6: Payment & Completion
            </h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 cursor-pointer font-bold">
            ✕
          </button>
        </div>

        {!paymentReceipt ? (
          <div>
            <p className="text-xs text-slate-500 mt-2">
              The winner completes payment and the auction is marked completed with custody clearance.
            </p>

            <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs font-mono">
              <div className="flex justify-between text-slate-600">
                <span>Lot:</span>
                <span className="font-bold text-slate-900">{auction?.id} ({auction?.title})</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Winning Hammer Bid:</span>
                <span className="font-bold text-slate-900">${hammerPrice.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Buyer's Premium (26%):</span>
                <span>${buyersPremium.toLocaleString()}</span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between text-sm font-bold text-red-600">
                <span>Total Settlement Due:</span>
                <span>${totalDue.toLocaleString()}</span>
              </div>
            </div>

            <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 font-mono flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-red-600 flex-shrink-0" />
              <span>Funds debited securely from Escrow Collateral Vault.</span>
            </div>

            <button
              onClick={handleExecutePayment}
              disabled={isProcessing}
              className="w-full mt-4 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition cursor-pointer shadow-xs disabled:opacity-50"
            >
              {isProcessing ? 'Settling Escrow Transfer...' : `Confirm Payment ($${totalDue.toLocaleString()}) & Mark Completed`}
            </button>
          </div>
        ) : (
          <div className="text-center py-4 space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-xs">
              <CheckCircle2 className="w-6 h-6" />
            </div>

            <h4 className="text-lg font-serif-luxury font-bold text-slate-900 m-0">
              Auction Successfully Completed!
            </h4>
            <p className="text-xs text-slate-500 m-0">
              Escrow payment settled. Legal title & insured custody transferred to winner.
            </p>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-left text-xs font-mono space-y-1">
              <div className="text-slate-500 text-[10px]">PAYMENT RECEIPT HASH</div>
              <div className="text-[11px] text-red-700 font-bold break-all">
                {paymentReceipt.txHash}
              </div>
              <div className="text-[10px] text-slate-500 pt-1">
                Settled: {new Date(paymentReceipt.completedAt).toLocaleString()}
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer shadow-xs"
            >
              Close Receipt & Return to Floor
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
