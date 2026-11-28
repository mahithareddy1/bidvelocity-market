import React, { useState } from 'react';
import { UploadCloud, CheckCircle, X, Image as ImageIcon } from 'lucide-react';
import { authFetch } from '../utils/auth';

export default function CreateAuctionView({
  userProfile,
  onCancel,
  onAuctionCreated
}) {
  const [productName, setProductName] = useState('Gaming Laptop');
  const [startingPrice, setStartingPrice] = useState('10000');
  const [minIncrement, setMinIncrement] = useState('500');
  const [duration, setDuration] = useState('10 Minutes');
  const [description, setDescription] = useState('High performance gaming laptop with RTX graphics, 16GB RAM, 1TB SSD, 144Hz high refresh display.');
  const [imageUrl, setImageUrl] = useState('https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=1000&q=80');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showToast, setShowToast] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const res = await authFetch('/api/auctions/create', {
        method: 'POST',
        body: JSON.stringify({
          title: productName,
          subtitle: description.slice(0, 50),
          category: 'Electronics',
          startingPrice: Number(startingPrice),
          reservePrice: Number(startingPrice),
          minIncrement: Number(minIncrement),
          timeRemaining: duration === '10 Minutes' ? 600 : 900,
          imageUrl: imageUrl,
          description: description,
          sellerId: userProfile?.id || 'usr_seller_tech',
          seller: userProfile?.name || 'TechWorld Retailer'
        })
      });

      const data = await res.json();
      if (data.success && data.auction) {
        setShowToast(true);
        if (onAuctionCreated) {
          onAuctionCreated(data.auction);
        }
        setTimeout(() => {
          setShowToast(false);
        }, 5000);
      }
    } catch (err) {
      console.error(err);
      setShowToast(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative space-y-6">
      {/* Title */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">
          Create Auction
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Form (8 Cols) */}
        <div className="lg:col-span-8 bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            {/* Upload Product Image Container */}
            <div>
              <label className="font-semibold text-slate-700 block mb-1.5">
                Product Image
              </label>
              <div className="border-2 border-dashed border-slate-200 hover:border-[#5b3ee0] rounded-2xl p-6 text-center cursor-pointer transition bg-slate-50/50 flex flex-col items-center justify-center space-y-2">
                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                  <ImageIcon className="w-5 h-5 text-indigo-500" />
                </div>
                <div className="text-slate-600 font-medium">
                  <span className="font-bold text-[#5b3ee0]">Upload Product Image</span>
                </div>
                <div className="text-slate-400 text-[11px]">
                  Drag & drop or click
                </div>
              </div>
            </div>

            {/* Product Name */}
            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Product Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-medium focus:outline-none focus:border-[#5b3ee0] focus:bg-white transition"
              />
            </div>

            {/* Starting Price & Min Increment */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Starting Price (₹) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={startingPrice}
                  onChange={(e) => setStartingPrice(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-medium focus:outline-none focus:border-[#5b3ee0] focus:bg-white transition"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Min Bid Increment (₹) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={minIncrement}
                  onChange={(e) => setMinIncrement(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-medium focus:outline-none focus:border-[#5b3ee0] focus:bg-white transition"
                />
              </div>
            </div>

            {/* Auction Duration */}
            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Auction Duration <span className="text-red-500">*</span>
              </label>
              <select
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-medium focus:outline-none focus:border-[#5b3ee0] focus:bg-white transition"
              >
                <option value="10 Minutes">10 Minutes</option>
                <option value="15 Minutes">15 Minutes</option>
                <option value="30 Minutes">30 Minutes</option>
                <option value="1 Hour">1 Hour</option>
              </select>
            </div>

            {/* Description */}
            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-medium focus:outline-none focus:border-[#5b3ee0] focus:bg-white transition resize-none"
              />
            </div>

            {/* Buttons */}
            <div className="pt-2 flex items-center gap-3">
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 font-bold transition cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2.5 rounded-xl bg-[#5b3ee0] hover:bg-[#4d32c4] text-white font-bold transition cursor-pointer shadow-md shadow-indigo-600/20"
              >
                {isSubmitting ? 'Creating...' : 'Create Auction'}
              </button>
            </div>
          </form>
        </div>

        {/* Right Preview Card (Auction Summary, 4 Cols) matching image */}
        <div className="lg:col-span-4 bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-900 tracking-tight">
            Auction Summary
          </h2>

          <div className="aspect-4/3 w-full bg-slate-50 rounded-xl overflow-hidden flex items-center justify-center p-3 border border-slate-200">
            <img
              src={imageUrl}
              alt={productName}
              className="w-full h-full object-contain"
            />
          </div>

          <div className="space-y-1.5 pt-1">
            <h3 className="text-sm font-bold text-slate-900">
              {productName || 'Gaming Laptop'}
            </h3>
            <div className="text-base font-extrabold text-[#5b3ee0]">
              ₹{Number(startingPrice || 10000).toLocaleString()}
            </div>
            <div className="text-xs text-slate-500">
              Min Increment: <span className="font-semibold text-slate-700">₹{minIncrement || 500}</span>
            </div>
            <div className="text-xs text-slate-500">
              Duration: <span className="font-semibold text-slate-700">{duration}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Toast Notification matching image at bottom right */}
      {showToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#ecfdf5] border border-[#a7f3d0] text-emerald-800 rounded-xl px-4 py-3 shadow-xl flex items-center gap-3 animate-slide-up">
          <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
          <div className="text-xs font-semibold">
            Auction created successfully! Your auction is now live.
          </div>
          <button
            type="button"
            onClick={() => setShowToast(false)}
            className="text-slate-400 hover:text-slate-600 cursor-pointer ml-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
