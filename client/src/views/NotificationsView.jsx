import React, { useState, useEffect } from 'react';
import { Bell, CheckCircle, AlertTriangle, ArrowRight, Clock, Zap, Award } from 'lucide-react';
import { authFetch } from '../utils/auth';

export default function NotificationsView({
  userProfile,
  onSelectAuction
}) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, [userProfile?.id]);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/user/notifications');
      const data = await res.json();
      if (data.success && data.notifications) {
        setNotifications(data.notifications);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const markAllRead = async () => {
    try {
      await authFetch('/api/user/notifications/mark-read', { method: 'POST' });
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Bell className="w-5 h-5 text-[#5b3ee0]" />
            Private Notifications
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time auction activity alerts, outbid warnings, and clearance receipts for {userProfile?.name}.
          </p>
        </div>

        <button
          type="button"
          onClick={markAllRead}
          className="text-xs font-semibold text-[#5b3ee0] hover:underline cursor-pointer"
        >
          Mark all as read
        </button>
      </div>

      {/* Notifications List */}
      <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-sm divide-y divide-slate-100">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading notifications...</div>
        ) : notifications.length === 0 ? (
          <div className="p-12 text-center text-slate-400 space-y-2">
            <Bell className="w-8 h-8 mx-auto text-slate-300" />
            <div className="text-sm font-bold text-slate-600">No notifications yet</div>
            <div className="text-xs">When you place bids or receive outbid alerts, they will appear here in real time.</div>
          </div>
        ) : (
          notifications.map((notif) => {
            const timeStr = notif.timestamp ? new Date(notif.timestamp).toLocaleTimeString() : 'Just now';

            return (
              <div
                key={notif.id}
                className={`p-4 sm:p-5 flex items-start justify-between gap-4 transition ${
                  notif.read ? 'bg-white' : 'bg-indigo-50/30'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div className="mt-0.5">
                    {notif.type === 'OUTBID' && (
                      <div className="w-8 h-8 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
                        <AlertTriangle className="w-4 h-4" />
                      </div>
                    )}
                    {notif.type === 'CONFIRM' && (
                      <div className="w-8 h-8 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
                        <CheckCircle className="w-4 h-4" />
                      </div>
                    )}
                    {notif.type === 'WON' && (
                      <div className="w-8 h-8 rounded-full bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-700">
                        <Award className="w-4 h-4" />
                      </div>
                    )}
                    {(notif.type === 'CLEARED' || notif.type === 'SELLER' || notif.type === 'WELCOME') && (
                      <div className="w-8 h-8 rounded-full bg-purple-50 border border-purple-200 flex items-center justify-center text-[#5b3ee0]">
                        <Zap className="w-4 h-4" />
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-xs font-bold text-slate-900">{notif.title}</h3>
                      {!notif.read && (
                        <span className="w-2 h-2 rounded-full bg-[#5b3ee0]" />
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">{notif.message}</p>
                    <div className="text-[10px] text-slate-400 font-medium mt-1">{timeStr}</div>
                  </div>
                </div>

                {notif.auctionId && (
                  <button
                    type="button"
                    onClick={() => onSelectAuction(notif.auctionId)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 hover:border-[#5b3ee0] hover:text-[#5b3ee0] text-xs font-bold text-slate-700 transition cursor-pointer flex items-center gap-1 shrink-0 self-center"
                  >
                    <span>View</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
