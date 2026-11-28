import React, { useState } from 'react';
import { PlusCircle, Clock, DollarSign, ArrowRight, ArrowLeft, CheckCircle } from 'lucide-react';

export default function Step2Create({
  userProfile,
  auctions = [],
  onAuctionCreated,
  onNextStep,
  onPrevStep
}) {
  const [title, setTitle] = useState('Rolex Daytona "Paul Newman" Ref. 6239');
  const [category, setCategory] = useState('Horology');
  const [startingPrice, setStartingPrice] = useState('180000');
  const [reservePrice, setReservePrice] = useState('220000');
  const [timeRemaining, setTimeRemaining] = useState('180');
  const [minIncrement, setMinIncrement] = useState('5000');
  const [imageUrl, setImageUrl] = useState('https://images.unsplash.com/photo-1547996160-71dfa4708ddf?auto=format&fit=crop&w=1000&q=85');
  const [description, setDescription] = useState('Stainless steel chronograph with exotic tricolor dial, Valjoux 722 movement.');
  const [successMsg, setSuccessMsg] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/auctions/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          category,
          startingPrice: Number(startingPrice),
          reservePrice: Number(reservePrice),
          timeRemaining: Number(timeRemaining),
          minIncrement: Number(minIncrement),
          imageUrl,
          description,
          seller: userProfile?.name || 'Geneva Vaults Ltd'
        })
      });

      const data = await res.json();
      if (data.success && data.auction) {
        onAuctionCreated(data.auction);
        setSuccessMsg(`Auction ${data.auction.id} created successfully! Published to floor.`);
        setTimeout(() => setSuccessMsg(null), 4000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-6">
      {/* Step Title */}
      <div className="mb-6 text-center">
        <span className="text-xs font-mono font-bold text-red-600 bg-red-50 border border-red-200 px-3 py-1 rounded-full uppercase">
          Step 2 of 6
        </span>
        <h1 className="text-2xl font-bold text-slate-900 mt-2">2. Auction Creation</h1>
        <p className="text-sm text-slate-500 mt-1">Seller uploads an item, starting price and deadline</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Creation Form (7 Cols) */}
        <div className="md:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Item Title / Model:</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-medium text-slate-900 focus:outline-none focus:border-red-600 focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Category:</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-medium text-slate-900 focus:outline-none focus:border-red-600 cursor-pointer"
                >
                  <option value="Horology">Horology (Watches)</option>
                  <option value="Post-War & Contemporary Art">Fine Art</option>
                  <option value="Finest & Rarest Spirits">Rare Spirits</option>
                  <option value="Enterprise Infrastructure">Compute / AI</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Deadline:</label>
                <select
                  value={timeRemaining}
                  onChange={(e) => setTimeRemaining(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-mono text-slate-900 focus:outline-none focus:border-red-600 cursor-pointer"
                >
                  <option value="60">1 Minute</option>
                  <option value="120">2 Minutes</option>
                  <option value="180">3 Minutes</option>
                  <option value="300">5 Minutes</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Start Price ($):</label>
                <input
                  type="number"
                  value={startingPrice}
                  onChange={(e) => setStartingPrice(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-mono font-bold text-slate-900 focus:outline-none focus:border-red-600"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Reserve ($):</label>
                <input
                  type="number"
                  value={reservePrice}
                  onChange={(e) => setReservePrice(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-mono font-bold text-slate-900 focus:outline-none focus:border-red-600"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Min Step ($):</label>
                <input
                  type="number"
                  value={minIncrement}
                  onChange={(e) => setMinIncrement(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-mono font-bold text-slate-900 focus:outline-none focus:border-red-600"
                />
              </div>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">Image URL:</label>
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-mono text-[11px] focus:outline-none focus:border-red-600"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">Description:</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-red-600"
              />
            </div>

            {successMsg && (
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2 font-medium">
                <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm transition cursor-pointer shadow-sm disabled:opacity-50"
            >
              {isSubmitting ? 'Publishing to Engine...' : 'Publish Auction Item'}
            </button>
          </form>
        </div>

        {/* Current Active Items List (5 Cols) */}
        <div className="md:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3 m-0">
            Current Auctions on Floor ({auctions.length})
          </h2>

          <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
            {auctions.map((auc) => (
              <div
                key={auc.id}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
              >
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-mono font-bold text-red-600 bg-red-50 border border-red-200 px-1.5 rounded">
                      {auc.id}
                    </span>
                    <span className="text-xs font-bold text-slate-900 line-clamp-1">{auc.title}</span>
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 mt-1">
                    Start: ${auc.startingPrice?.toLocaleString()} · Current: <strong className="text-red-600">${auc.currentPrice?.toLocaleString()}</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="mt-6 flex justify-between">
        <button
          onClick={() => onPrevStep(1)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-slate-400" />
          <span>Back to Step 1 (Login)</span>
        </button>

        <button
          onClick={() => onNextStep(3)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition cursor-pointer"
        >
          <span>Next: Step 3 (Real-Time Bidding)</span>
          <ArrowRight className="w-4 h-4 text-red-400" />
        </button>
      </div>
    </div>
  );
}
