import React, { useState, useEffect, useRef, useCallback } from 'react';
import BidVelocityHeader from './components/BidVelocityHeader';
import BidVelocitySidebar from './components/BidVelocitySidebar';
import HomeDashboard from './views/HomeDashboard';
import AuctionDetailView from './views/AuctionDetailView';
import AuctionClosedView from './views/AuctionClosedView';
import CreateAuctionView from './views/CreateAuctionView';
import MyAuctionsView from './views/MyAuctionsView';
import MyBidsView from './views/MyBidsView';
import WatchlistView from './views/WatchlistView';
import NotificationsView from './views/NotificationsView';
import ProfileView from './views/ProfileView';
import LoginModal from './components/LoginModal';
import LoginPage from './pages/LoginPage';
import AuctionScheduleBanner from './components/AuctionScheduleBanner';
import WinnerAnnouncementModal from './components/WinnerAnnouncementModal';
import { soundFx } from './utils/soundFx';
import { authStorage, authFetch } from './utils/auth';
import { AlertTriangle, CheckCircle, Bell, X, Loader2 } from 'lucide-react';

export default function App() {
  // Navigation View: 'home' | 'detail' | 'closed' | 'create' | 'my-auctions' | 'my-bids' | 'watchlist' | 'notifications' | 'profile'
  const [currentView, setCurrentView] = useState('home');
  const [activeNav, setActiveNav] = useState('home');
  const [activeAuctionId, setActiveAuctionId] = useState('LOT-LAPTOP');
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  // Authentication & Session Guard
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(authStorage.getToken()));
  const [userProfile, setUserProfile] = useState(() => authStorage.getUser() || null);

  // Automated 30-min Schedule State
  const [schedule, setSchedule] = useState(null);

  // Winner Announcement Poster Modal State
  const [activeWinnerAnnouncement, setActiveWinnerAnnouncement] = useState(null);
  const [dismissedAnnouncementIds, setDismissedAnnouncementIds] = useState(new Set());

  // Active Real-Time Presence (auctionId -> viewerCount)
  const [viewerCounts, setViewerCounts] = useState({});

  // User's Watchlist IDs
  const [watchlistIds, setWatchlistIds] = useState(new Set());

  // Real-time floating private notification toast
  const [activeToast, setActiveToast] = useState(null);
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);

  // Auctions shared catalog
  const [auctions, setAuctions] = useState([]);

  const wsRef = useRef(null);

  useEffect(() => {
    verifySession();
    fetchSchedule();
    fetchAuctions();
    connectWebSocket();

    return () => {
      if (wsRef.current) wsRef.current.close();
    };
  }, []);

  // Verify active user session from token
  const verifySession = async () => {
    const existingToken = authStorage.getToken();
    if (existingToken) {
      try {
        const res = await authFetch('/api/auth/me');
        const data = await res.json();
        if (data.success && data.user) {
          const authedUser = { ...data.user, authenticated: true };
          setUserProfile(authedUser);
          authStorage.setUser(authedUser);
          setIsAuthenticated(true);
          fetchWatchlist();
          fetchUnreadCount();
          setIsCheckingAuth(false);
          return;
        }
      } catch (err) {
        console.warn('Session check failed:', err.message);
      }
    }

    // No valid token - prompt user to login
    authStorage.clear();
    setIsAuthenticated(false);
    setUserProfile(null);
    setIsCheckingAuth(false);
  };

  const fetchSchedule = async () => {
    try {
      const res = await fetch('/api/schedule');
      const data = await res.json();
      if (data.success && data.schedule) {
        setSchedule(data.schedule);
      }
    } catch (err) {
      console.warn('Schedule fetch error:', err.message);
    }
  };

  const fetchWatchlist = async () => {
    try {
      const res = await authFetch('/api/user/watchlist');
      const data = await res.json();
      if (data.success && data.watchIds) {
        setWatchlistIds(new Set(data.watchIds));
      }
    } catch {
      // Ignored
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const res = await authFetch('/api/user/notifications');
      const data = await res.json();
      if (data.success && data.notifications) {
        const unread = data.notifications.filter(n => !n.read).length;
        setUnreadNotifCount(unread);
      }
    } catch {
      // Ignored
    }
  };

  const fetchAuctions = async () => {
    try {
      const res = await fetch('/api/auctions');
      const data = await res.json();
      if (data.success && data.auctions && data.auctions.length > 0) {
        setAuctions(data.auctions);
        if (!activeAuctionId && data.auctions[0]) {
          setActiveAuctionId(data.auctions[0].id);
        }
      }
    } catch (err) {
      console.warn('Initial auctions fetch:', err.message);
    }
  };

  const connectWebSocket = () => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;

    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      const token = authStorage.getToken();
      if (token) {
        ws.send(JSON.stringify({ action: 'AUTH', token }));
      }
    };

    ws.onmessage = (msgEvent) => {
      try {
        const payload = JSON.parse(msgEvent.data);
        handleServerPayload(payload);
      } catch (err) {
        console.error('WS Parse error:', err);
      }
    };

    ws.onclose = () => {
      setTimeout(connectWebSocket, 2000);
    };
  };

  const handleServerPayload = useCallback((payload) => {
    // 1. Initial Snapshot
    if (payload.type === 'INITIAL_SNAPSHOT') {
      if (payload.auctions) setAuctions(payload.auctions);
      if (payload.schedule) setSchedule(payload.schedule);
      return;
    }

    // 2. Automated Schedule Tick (Every 30 Minutes: 15m Live + 15m Interval)
    if (payload.type === 'SCHEDULE_TICK') {
      setSchedule(payload.schedule);
      return;
    }

    // 3. Winner Announcement Poster Event
    if (payload.type === 'WINNER_ANNOUNCEMENT') {
      soundFx.playGavelSettled();
      setActiveWinnerAnnouncement(payload.announcement);
      return;
    }

    // 4. Presence Viewer Count
    if (payload.type === 'VIEWER_COUNT_UPDATED') {
      setViewerCounts(prev => ({
        ...prev,
        [payload.auctionId]: payload.viewers
      }));
      return;
    }

    // 5. Private User Notification
    if (payload.type === 'PRIVATE_NOTIFICATION') {
      const notif = payload.notification;
      setUnreadNotifCount(prev => prev + 1);
      if (notif.type === 'OUTBID') {
        soundFx.playConflictRollback();
      } else {
        soundFx.playBidSuccess();
      }
      setActiveToast(notif);
      setTimeout(() => {
        setActiveToast(prev => (prev?.id === notif.id ? null : prev));
      }, 7000);
      return;
    }

    // 6. Marketplace Broadcast Events
    const incomingEvents = payload.events || (payload.type ? [payload] : []);
    incomingEvents.forEach((ev) => {
      if (ev.type === 'MARKET_CLOCK_TICK') {
        setAuctions((prev) =>
          prev.map((a) => {
            if (a.status === 'CLEARED' || a.status === 'CLOSED' || a.status === 'COMPLETED') return a;
            const newTime = Math.max(0, a.timeRemaining - 1);
            return {
              ...a,
              timeRemaining: newTime,
              status: newTime === 0 ? 'CLEARED' : a.status
            };
          })
        );
      } else if (ev.type === 'NEW_HIGHEST_BID') {
        soundFx.playBidSuccess();
        setAuctions((prev) =>
          prev.map((a) => {
            if (a.id === ev.auctionId) {
              const newEntry = {
                sequence: ev.sequenceNumber,
                bidderId: ev.highestBidder?.id,
                bidderName: ev.highestBidder?.name || 'Bidder',
                amount: ev.currentPrice,
                timeAgo: 'Just now'
              };
              return {
                ...a,
                currentPrice: ev.currentPrice,
                highestBidder: ev.highestBidder,
                totalBids: ev.totalBids,
                sequenceNumber: ev.sequenceNumber,
                activityData: ev.activityData || a.activityData,
                bidHistory: [newEntry, ...(a.bidHistory || [])].slice(0, 15)
              };
            }
            return a;
          })
        );
      } else if (ev.type === 'AUCTION_CREATED') {
        setAuctions((prev) => [ev.auction, ...prev]);
      } else if (ev.type === 'AUCTION_CLEARED') {
        soundFx.playGavelSettled();
        setAuctions((prev) =>
          prev.map((a) => (a.id === ev.auctionId ? { ...a, status: 'CLEARED', timeRemaining: 0 } : a))
        );
        if (ev.winnerAnnouncement) {
          setActiveWinnerAnnouncement(ev.winnerAnnouncement);
        }
      }
    });
  }, []);

  // Multi-User Bidding Handler (Authenticated & Broadcasted)
  const handlePlaceBid = async ({ auctionId, amount, clientSequence }) => {
    const target = auctions.find((a) => a.id === auctionId);
    if (!target) return;

    soundFx.playBidSuccess();

    try {
      const res = await authFetch('/api/bid', {
        method: 'POST',
        body: JSON.stringify({
          auctionId,
          amount,
          bidderId: userProfile?.id,
          bidderName: userProfile?.name,
          clientSequence
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        soundFx.playConflictRollback();
        alert(data.error || 'Bid rejected by clearance engine');
      }
    } catch (err) {
      soundFx.playConflictRollback();
      console.error(err);
    }
  };

  // Watchlist Toggle
  const handleToggleWatchlist = async (auctionId) => {
    try {
      const res = await authFetch('/api/user/watchlist/toggle', {
        method: 'POST',
        body: JSON.stringify({ auctionId })
      });
      const data = await res.json();
      if (data.success && data.watchlist) {
        setWatchlistIds(new Set(data.watchlist));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Presence Handlers
  const handleJoinPresence = (auctionId) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ action: 'JOIN_AUCTION', auctionId }));
    }
  };

  const handleLeavePresence = (auctionId) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ action: 'LEAVE_AUCTION', auctionId }));
    }
  };

  // Nav Switcher (Dedicated Pages with Fixed Sidebar)
  const handleNavChange = (navId) => {
    setActiveNav(navId);
    setCurrentView(navId);
    if (navId === 'notifications') {
      setUnreadNotifCount(0);
    }
  };

  const handleSelectAuction = (auctionId) => {
    setActiveAuctionId(auctionId);
    setCurrentView('detail');
  };

  const handleLoginSuccess = (user, token) => {
    const authedUser = { ...user, authenticated: true };
    setUserProfile(authedUser);
    setIsAuthenticated(true);
    authStorage.setToken(token, true);
    authStorage.setUser(authedUser, true);
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN && token) {
      wsRef.current.send(JSON.stringify({ action: 'AUTH', token }));
    }
    fetchWatchlist();
    fetchUnreadCount();
  };

  // Logout Option - Properly terminates session and redirects to separate Login Page
  const handleLogout = async () => {
    try {
      await authFetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Ignored
    }
    authStorage.clear();
    setIsAuthenticated(false);
    setUserProfile(null);
    setCurrentView('home');
    setActiveNav('home');
  };

  // 1. Initial Auth Loading Screen
  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-[#070A11] flex flex-col items-center justify-center text-white">
        <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mb-4" />
        <div className="text-sm font-semibold tracking-wide text-slate-300">
          Loading BidVelocity Marketplace...
        </div>
      </div>
    );
  }

  // 2. Mandatory Login Page Guard (Appears first before accessing main website)
  if (!isAuthenticated || !userProfile) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  const activeAuction = auctions.find((a) => a.id === activeAuctionId) || auctions[0];

  const filteredAuctions = searchTerm
    ? auctions.filter((a) =>
        a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.category?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : auctions;

  return (
    <div className="min-h-screen bg-[#F4F6FB] text-slate-800 flex flex-col font-sans selection:bg-[#5b3ee0] selection:text-white relative">
      {/* 1. Header with Search, Notifications, Profile & Visible Logout */}
      <BidVelocityHeader
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        userProfile={userProfile}
        unreadCount={unreadNotifCount}
        onOpenLogin={() => setIsLoginOpen(true)}
        onLogout={handleLogout}
        onOpenNotifications={() => handleNavChange('notifications')}
        onLogoClick={() => {
          setCurrentView('home');
          setActiveNav('home');
        }}
      />

      {/* Real-time Floating Private Notification Banner */}
      {activeToast && (
        <div className="fixed top-14 right-6 z-50 max-w-sm bg-[#0e1320] border border-amber-400/60 text-white rounded-2xl p-4 shadow-2xl animate-slide-up flex items-start gap-3">
          <div className="mt-0.5">
            {activeToast.type === 'OUTBID' ? (
              <div className="w-8 h-8 rounded-full bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-amber-400">
                <AlertTriangle className="w-4 h-4 animate-bounce" />
              </div>
            ) : (
              <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center text-emerald-400">
                <CheckCircle className="w-4 h-4" />
              </div>
            )}
          </div>
          <div className="flex-1 text-xs">
            <div className="font-bold text-amber-300">{activeToast.title}</div>
            <div className="text-slate-300 mt-0.5 leading-relaxed">{activeToast.message}</div>
            {activeToast.auctionId && (
              <button
                type="button"
                onClick={() => {
                  handleSelectAuction(activeToast.auctionId);
                  setActiveToast(null);
                }}
                className="mt-2 px-2.5 py-1 rounded-lg bg-[#5b3ee0] text-white font-bold text-[10px] hover:bg-[#4d32c4] cursor-pointer"
              >
                Go to Auction →
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setActiveToast(null)}
            className="text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Body: Fixed Left Sidebar + Swappable Main Canvas */}
      <div className="flex-1 flex max-w-[1600px] w-full mx-auto">
        {/* 2. Left Sidebar (Fixed and unchanged with Logout option) */}
        <BidVelocitySidebar
          activeNav={activeNav}
          onNavChange={handleNavChange}
          onCreateAuctionClick={() => {
            setCurrentView('create');
            setActiveNav('create');
          }}
          onOpenLogin={() => setIsLoginOpen(true)}
          onLogout={handleLogout}
          userProfile={userProfile}
        />

        {/* 3. Main Content Views (Switches cleanly per page) */}
        <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
          {/* Automated 30-Minute Recurring Auction Schedule Banner (15m Live + 15m Interval) */}
          <AuctionScheduleBanner
            schedule={schedule}
            onGoToLiveAuction={handleSelectAuction}
          />

          {/* VIEW 1: Home Dashboard */}
          {currentView === 'home' && (
            <HomeDashboard
              auctions={filteredAuctions}
              onSelectAuction={handleSelectAuction}
              onExploreClick={() => handleSelectAuction(activeAuctionId)}
            />
          )}

          {/* VIEW 2: My Auctions (Private Dedicated Page) */}
          {currentView === 'my-auctions' && (
            <MyAuctionsView
              userProfile={userProfile}
              onSelectAuction={handleSelectAuction}
              onCreateClick={() => {
                setCurrentView('create');
                setActiveNav('create');
              }}
            />
          )}

          {/* VIEW 3: My Bids (Private Dedicated Page) */}
          {currentView === 'my-bids' && (
            <MyBidsView
              userProfile={userProfile}
              onSelectAuction={handleSelectAuction}
            />
          )}

          {/* VIEW 4: Watchlist (Private Dedicated Page) */}
          {currentView === 'watchlist' && (
            <WatchlistView
              userProfile={userProfile}
              onSelectAuction={handleSelectAuction}
            />
          )}

          {/* VIEW 5: Notifications (Private Dedicated Page) */}
          {currentView === 'notifications' && (
            <NotificationsView
              userProfile={userProfile}
              onSelectAuction={handleSelectAuction}
            />
          )}

          {/* VIEW 6: Profile (Private Dedicated Page) */}
          {currentView === 'profile' && (
            <ProfileView
              userProfile={userProfile}
              onOpenLogin={() => setIsLoginOpen(true)}
              onLogout={handleLogout}
            />
          )}

          {/* VIEW 7: Single Auction Bidding Page (Shared Real-Time Multi-User) */}
          {currentView === 'detail' && (
            <AuctionDetailView
              auction={activeAuction}
              onBack={() => {
                setCurrentView('home');
                setActiveNav('home');
              }}
              onPlaceBid={handlePlaceBid}
              userProfile={userProfile}
              isWatchlisted={watchlistIds.has(activeAuction?.id)}
              onToggleWatchlist={handleToggleWatchlist}
              viewerCount={viewerCounts[activeAuction?.id] || 1}
              onJoinPresence={handleJoinPresence}
              onLeavePresence={handleLeavePresence}
              onTriggerClosedView={() => setCurrentView('closed')}
            />
          )}

          {/* VIEW 8: Auction Closed Celebration View */}
          {currentView === 'closed' && (
            <AuctionClosedView
              auction={activeAuction}
              onViewDetails={() => setCurrentView('detail')}
            />
          )}

          {/* VIEW 9: Create Auction Page */}
          {currentView === 'create' && (
            <CreateAuctionView
              userProfile={userProfile}
              onCancel={() => {
                setCurrentView('home');
                setActiveNav('home');
              }}
              onAuctionCreated={(newAuction) => {
                setAuctions((prev) => [newAuction, ...prev]);
                setActiveAuctionId(newAuction.id);
                setTimeout(() => {
                  setCurrentView('detail');
                }, 1200);
              }}
            />
          )}
        </main>
      </div>

      {/* Winner Announcement Poster Modal (Appears automatically upon session clearance) */}
      <WinnerAnnouncementModal
        winner={activeWinnerAnnouncement}
        isOpen={Boolean(
          activeWinnerAnnouncement &&
          !dismissedAnnouncementIds.has(activeWinnerAnnouncement.announcementId)
        )}
        onClose={() => {
          if (activeWinnerAnnouncement?.announcementId) {
            setDismissedAnnouncementIds(prev => new Set(prev).add(activeWinnerAnnouncement.announcementId));
          }
        }}
        onViewLot={handleSelectAuction}
      />

      {/* Multi-User Login & Registration Modal */}
      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        currentUser={userProfile}
        onLoginSuccess={handleLoginSuccess}
      />
    </div>
  );
}
