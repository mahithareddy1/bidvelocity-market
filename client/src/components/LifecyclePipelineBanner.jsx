import React from 'react';
import { 
  UserCheck, PlusCircle, Gavel, Scale, Award, CheckCircle2, ChevronDown 
} from 'lucide-react';

export const LIFECYCLE_STEPS = [
  {
    step: 1,
    title: '1. User Registration & Login',
    desc: 'Buyer and seller accounts are authenticated',
    icon: UserCheck,
    actionKey: 'auth',
    color: 'bg-blue-50 border-blue-200 text-blue-900',
    activeRing: 'ring-2 ring-blue-500 bg-blue-100',
    pill: 'Step 1'
  },
  {
    step: 2,
    title: '2. Auction Creation',
    desc: 'Seller uploads an item, starting price and deadline',
    icon: PlusCircle,
    actionKey: 'create',
    color: 'bg-blue-50 border-blue-200 text-blue-900',
    activeRing: 'ring-2 ring-blue-500 bg-blue-100',
    pill: 'Step 2'
  },
  {
    step: 3,
    title: '3. Real-Time Bidding',
    desc: 'Buyers place bids and the engine validates each bid',
    icon: Gavel,
    actionKey: 'bid',
    color: 'bg-emerald-50 border-emerald-200 text-emerald-950',
    activeRing: 'ring-2 ring-emerald-500 bg-emerald-100',
    pill: 'Step 3'
  },
  {
    step: 4,
    title: '4. Bid Arbitration',
    desc: 'The engine manages concurrent bids and maintains a consistent highest bid',
    icon: Scale,
    actionKey: 'arbitration',
    color: 'bg-emerald-50 border-emerald-200 text-emerald-950',
    activeRing: 'ring-2 ring-emerald-500 bg-emerald-100',
    pill: 'Step 4'
  },
  {
    step: 5,
    title: '5. Auction Clearance',
    desc: 'The auction closes and the winning bidder is determined',
    icon: Award,
    actionKey: 'clearance',
    color: 'bg-amber-50 border-amber-200 text-amber-950',
    activeRing: 'ring-2 ring-amber-500 bg-amber-100',
    pill: 'Step 5'
  },
  {
    step: 6,
    title: '6. Payment & Completion',
    desc: 'The winner completes payment and the auction is marked completed',
    icon: CheckCircle2,
    actionKey: 'payment',
    color: 'bg-amber-50 border-amber-200 text-amber-950',
    activeRing: 'ring-2 ring-amber-500 bg-amber-100',
    pill: 'Step 6'
  }
];

export default function LifecyclePipelineBanner({
  currentStep = 3,
  onStepClick,
  userProfile,
  auction
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm mb-4">
      {/* Top Banner Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-3 border-b border-slate-100 gap-2">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping"></span>
          <h2 className="text-sm font-bold text-slate-900 m-0 uppercase tracking-wider font-mono">
            AUCTION LIFECYCLE PIPELINE (STEPS 1 - 6)
          </h2>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-500">Authenticated:</span>
          <span className="font-bold text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full font-mono">
            {userProfile?.name} ({userProfile?.role || 'Buyer'})
          </span>
        </div>
      </div>

      {/* 6 Steps Grid Flowchart (Exactly Matching User Uploaded Image Layout & Colors) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2 pt-3">
        {LIFECYCLE_STEPS.map((step, idx) => {
          const Icon = step.icon;
          const isActive = currentStep === step.step;

          return (
            <div key={step.step} className="flex flex-col items-center">
              <button
                onClick={() => onStepClick(step.actionKey, step.step)}
                className={`w-full p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between h-full shadow-2xs hover:shadow-md ${step.color} ${
                  isActive ? step.activeRing : 'opacity-90 hover:opacity-100'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-white/70">
                      {step.pill}
                    </span>
                    <Icon className="w-4 h-4 text-slate-700" />
                  </div>
                  <h3 className="text-xs font-bold leading-tight mt-1 text-slate-900 m-0">
                    {step.title}
                  </h3>
                  <p className="text-[11px] leading-snug mt-1 opacity-80 m-0">
                    {step.desc}
                  </p>
                </div>

                <div className="mt-2.5 pt-1.5 border-t border-black/10 flex items-center justify-between text-[10px] font-bold font-mono">
                  <span>{isActive ? '● CURRENT' : 'CLICK ACTION'}</span>
                  <span>&rarr;</span>
                </div>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
