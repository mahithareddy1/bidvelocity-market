import React, { useState } from 'react';
import { X, PlusCircle, Clock, DollarSign, Image as ImageIcon } from 'lucide-react';

export default function CreateAuctionModal({
  isOpen,
  onClose,
  sellerName,
  onAuctionCreated
}) {
  const [title, setTitle] = useState('Rolex Daytona "Paul Newman" Ref. 6239');
  const [category, setCategory] = useState('Horology');
  const [startingPrice, setStartingPrice] = useState('180000');
  const [reservePrice, setReservePrice] = useState('220000');
  const [timeRemaining, setTimeRemaining] = useState('180'); // 3 minutes
  const [minIncrement, setMinIncrement] = useState('5000');
  const [imageUrl, setImageUrl] = useState('https://images.unsplash.com/photo-1547996160-71dfa4708ddf?auto=format&fit=crop&w=1000&q=85');
  const [description, setDescription] = useState('Circa 1968. Stainless steel chronograph with exotic dial, Valjoux 722 movement, documented collector provenance.');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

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
          seller: sellerName || 'Geneva Vaults Ltd (Seller)'
        })
      });

      const data = await res.json();
      if (data.success && data.auction) {
        onAuctionCreated(data.auction);
        onClose();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="relative w-full max-w-lg bg-white border border-slate-200 rounded-2xl p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-red-600" />
            <h3 className="text-base font-bold text-slate-900 m-0 font-serif-luxury">
              Step 2: Auction Creation
            </h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 cursor-pointer font-bold">
            ✕
          </button>
        </div>

        <p className="text-xs text-slate-500 mt-2">
          Seller uploads an item, starting price, reserve target, and countdown deadline.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3 text-xs">
          <div>
            <label className="font-semibold text-slate-700 block mb-1">Item Title / Reference:</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900 focus:outline-none focus:border-red-600 focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Category:</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900 focus:outline-none focus:border-red-600 cursor-pointer"
              >
                <option value="Horology">Horology (Luxury Watches)</option>
                <option value="Post-War & Contemporary Art">Fine Art & Contemporary</option>
                <option value="Finest & Rarest Spirits">Rare Spirits & Whiskey</option>
                <option value="Enterprise Infrastructure">Enterprise Compute / AI</option>
              </select>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">Auction Deadline:</label>
              <select
                value={timeRemaining}
                onChange={(e) => setTimeRemaining(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900 focus:outline-none focus:border-red-600 cursor-pointer font-mono"
              >
                <option value="60">1 Minute (Quick Clearance)</option>
                <option value="120">2 Minutes</option>
                <option value="180">3 Minutes (Standard)</option>
                <option value="300">5 Minutes</option>
                <option value="600">10 Minutes</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Starting Price ($):</label>
              <input
                type="number"
                value={startingPrice}
                onChange={(e) => setStartingPrice(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-red-600"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Reserve Price ($):</label>
              <input
                type="number"
                value={reservePrice}
                onChange={(e) => setReservePrice(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-red-600"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Min Increment ($):</label>
              <input
                type="number"
                value={minIncrement}
                onChange={(e) => setMinIncrement(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-red-600"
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
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 font-mono focus:outline-none focus:border-red-600"
            />
          </div>

          <div>
            <label className="font-semibold text-slate-700 block mb-1">Item Description:</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-red-600"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition cursor-pointer shadow-xs disabled:opacity-50 mt-2"
          >
            {isSubmitting ? 'Registering on Clearance Engine...' : 'Publish Lot to Live Floor'}
          </button>
        </form>
      </div>
    </div>
  );
}
