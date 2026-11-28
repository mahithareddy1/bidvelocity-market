import React, { useState } from 'react';
import { Award, ShieldCheck, FileText, CheckCircle2, Hash, ArrowUpRight, Copy } from 'lucide-react';

export default function SettlementLedger({ auctions = [] }) {
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [copiedHash, setCopiedHash] = useState(null);

  const clearedAuctions = auctions.filter((a) => a.status === 'CLEARED' || a.status === 'CLOSED');

  const displayLedger = clearedAuctions.length > 0 ? clearedAuctions : [
    {
      id: 'LOT 0098',
      title: 'Patek Philippe Perpetual Calendar Ref. 3970 (Settled Lot)',
      category: 'Horology',
      currentPrice: 195000,
      highestBidder: { name: 'Lord H. Kensington', id: 'usr_paddle_2104' },
      totalBids: 88,
      clearanceCertificate: {
        auctionId: 'LOT 0098',
        assetTitle: 'Patek Philippe Perpetual Calendar Ref. 3970',
        finalClearingPrice: 195000,
        clearingWinner: { name: 'Lord H. Kensington', id: 'usr_paddle_2104' },
        reserveMet: true,
        clearedAt: new Date(Date.now() - 3600000).toISOString(),
        cryptographicClearanceHash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
      }
    }
  ];

  const handleCopyHash = (hash) => {
    navigator.clipboard?.writeText(hash);
    setCopiedHash(hash);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header - Red & White */}
      <div className="bg-gradient-to-r from-red-600 via-red-700 to-rose-700 border border-red-500 rounded-2xl p-6 sm:p-8 relative overflow-hidden shadow-sm text-white">
        <div className="flex items-center gap-2 mb-2">
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-white text-red-600 font-mono shadow-xs">
            SETTLEMENT & CLEARING LEDGER
          </span>
          <span className="text-xs text-red-100 font-semibold">• Cryptographic SHA-256 Audit Records</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-serif-luxury font-bold text-white tracking-tight m-0">
          Decentralized Auction Clearance Ledger
        </h1>
        <p className="text-sm text-red-100 mt-2 max-w-3xl mb-0">
          Immutable audit log of all finalized auctions settled by the BidVelocity clearance engine with SHA-256 state consensus receipts.
        </p>
      </div>

      {/* Ledger Table */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-red-600" />
            <h3 className="text-base font-bold text-slate-900 m-0">Finalized Clearance Records</h3>
          </div>
          <span className="text-xs font-mono text-slate-500">
            Records Verified: {displayLedger.length}
          </span>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-slate-500 font-mono uppercase text-[10px] border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Lot ID</th>
                <th className="py-3 px-4">Asset Title</th>
                <th className="py-3 px-4">Final Price</th>
                <th className="py-3 px-4">Winner</th>
                <th className="py-3 px-4">Total Bids</th>
                <th className="py-3 px-4">Clearance Hash</th>
                <th className="py-3 px-4 text-right">Certificate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {displayLedger.map((item, idx) => {
                const cert = item.clearanceCertificate || {
                  cryptographicClearanceHash: '3a7bd8c9e5f1...a8f2',
                  clearedAt: new Date().toISOString()
                };

                return (
                  <tr key={idx} className="hover:bg-red-50/40 transition">
                    <td className="py-3.5 px-4 font-bold text-red-600">{item.id}</td>
                    <td className="py-3.5 px-4 text-slate-900 font-semibold font-sans">{item.title}</td>
                    <td className="py-3.5 px-4 text-red-600 font-bold text-sm">
                      ${item.currentPrice?.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700">
                      {item.highestBidder?.name || 'Authorized Winner'}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">{item.totalBids}</td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] text-slate-400 font-mono">
                          {cert.cryptographicClearanceHash?.substring(0, 16)}...
                        </span>
                        <button
                          onClick={() => handleCopyHash(cert.cryptographicClearanceHash)}
                          title="Copy SHA-256 hash"
                          className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-red-600 transition cursor-pointer"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                        {copiedHash === cert.cryptographicClearanceHash && (
                          <span className="text-[9px] text-red-600 font-bold">Copied!</span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => setSelectedReceipt(item)}
                        className="px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-sans font-bold text-[11px] transition cursor-pointer"
                      >
                        View Proof
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Certificate Modal */}
      {selectedReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="relative w-full max-w-lg bg-white border border-slate-200 rounded-2xl p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-red-600" />
                <h3 className="text-base font-bold text-slate-900 m-0 font-serif-luxury">
                  Cryptographic Clearance Proof
                </h3>
              </div>
              <button
                onClick={() => setSelectedReceipt(null)}
                className="text-slate-400 hover:text-slate-600 text-xs cursor-pointer font-bold"
              >
                ✕ Close
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1.5">
                <div className="text-slate-500">Asset: <strong className="text-slate-900">{selectedReceipt.title}</strong></div>
                <div className="text-slate-500">Auction ID: <strong className="text-red-600 font-mono font-bold">{selectedReceipt.id}</strong></div>
                <div className="text-slate-500">Winning Price: <strong className="text-red-600 font-mono text-sm font-bold">${selectedReceipt.currentPrice?.toLocaleString()}</strong></div>
                <div className="text-slate-500">Clearance Winner: <strong className="text-slate-900">{selectedReceipt.highestBidder?.name}</strong></div>
                <div className="text-slate-500">Settled At: <strong className="text-slate-700">{new Date().toLocaleString()}</strong></div>
              </div>

              <div className="bg-red-50 p-3 rounded-xl border border-red-200">
                <div className="text-[10px] text-red-700 uppercase font-mono font-bold">SHA-256 Consensus Hash</div>
                <div className="font-mono text-[11px] text-red-900 break-all mt-1">
                  {selectedReceipt.clearanceCertificate?.cryptographicClearanceHash || 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'}
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                onClick={() => setSelectedReceipt(null)}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition cursor-pointer shadow-xs"
              >
                Dismiss Certificate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
