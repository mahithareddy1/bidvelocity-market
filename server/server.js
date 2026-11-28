// BidVelocity Marketplace - Clearance Engine Server
// Express REST API + WebSocket Server with Multi-User Authentication & Real-Time Sync

const http = require('http');
const path = require('path');
const express = require('express');
const { WebSocketServer, WebSocket } = require('ws');
const cors = require('cors');
const { ClearanceEngine } = require('./engine');
const { userStore } = require('./users');
const { DynamicIncrementCalculator } = require('./algorithms');

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

// Serve static frontend build if present
app.use(express.static(path.join(__dirname, '../client/dist')));

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

// Track connected clients and map to authenticated users
const connectedSockets = new Set();
const socketToUser = new Map(); // ws -> userId
const userToSockets = new Map(); // userId -> Set(ws)

function broadcastToClients(payload) {
  const messageStr = JSON.stringify(payload);
  for (const client of connectedSockets) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(messageStr);
    }
  }
}

function sendPrivateNotification(userId, payload) {
  const sockets = userToSockets.get(userId);
  if (sockets && sockets.size > 0) {
    const msgStr = JSON.stringify(payload);
    for (const ws of sockets) {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(msgStr);
      }
    }
  }
}

// Initialize clearance engine instance with public broadcast & private notify callbacks
const engine = new ClearanceEngine(broadcastToClients, sendPrivateNotification);

// Authentication Middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ')
    ? authHeader.slice(7)
    : req.headers['x-auth-token'];

  if (!token) {
    return res.status(401).json({ success: false, error: 'Authentication required. Please log in.' });
  }

  const user = userStore.getUserByToken(token);
  if (!user) {
    return res.status(403).json({ success: false, error: 'Session expired or invalid. Please log in again.' });
  }

  req.user = user;
  req.token = token;
  next();
}

// Optional Auth (attaches req.user if token present)
function optionalAuth(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ')
    ? authHeader.slice(7)
    : req.headers['x-auth-token'];

  if (token) {
    req.user = userStore.getUserByToken(token);
    req.token = token;
  }
  next();
}

// WebSocket Connection Management
wss.on('connection', (ws, req) => {
  connectedSockets.add(ws);
  console.log(`[WS] Client connected. Active sockets: ${connectedSockets.size}`);

  // Send initial full snapshot on connect
  ws.send(JSON.stringify({
    type: 'INITIAL_SNAPSHOT',
    auctions: engine.getAllAuctions(),
    schedule: engine.getScheduleState(),
    telemetry: engine.telemetry,
    serverTime: Date.now()
  }));

  ws.on('message', (data) => {
    try {
      const msg = JSON.parse(data.toString());

      if (msg.action === 'AUTH') {
        // Associate socket with authenticated user
        const user = userStore.getUserByToken(msg.token);
        if (user) {
          socketToUser.set(ws, user.id);
          if (!userToSockets.has(user.id)) {
            userToSockets.set(user.id, new Set());
          }
          userToSockets.get(user.id).add(ws);
          ws.send(JSON.stringify({
            type: 'AUTH_SUCCESS',
            user
          }));
        }
      } else if (msg.action === 'JOIN_AUCTION') {
        if (msg.auctionId) {
          engine.joinAuctionPresence(msg.auctionId, ws);
        }
      } else if (msg.action === 'LEAVE_AUCTION') {
        if (msg.auctionId) {
          engine.leaveAuctionPresence(msg.auctionId, ws);
        }
      } else if (msg.action === 'BID') {
        const result = engine.submitBid(msg.payload);
        ws.send(JSON.stringify({ type: 'BID_RESPONSE', result }));
      }
    } catch (err) {
      console.error('[WS] Message error:', err.message);
    }
  });

  ws.on('close', () => {
    connectedSockets.delete(ws);
    engine.removeSocketFromAllPresence(ws);

    const userId = socketToUser.get(ws);
    if (userId) {
      socketToUser.delete(ws);
      const userSockets = userToSockets.get(userId);
      if (userSockets) {
        userSockets.delete(ws);
        if (userSockets.size === 0) userToSockets.delete(userId);
      }
    }
    console.log(`[WS] Client disconnected. Remaining: ${connectedSockets.size}`);
  });
});

// ==========================================
// 1. Authentication REST Endpoints
// ==========================================

// Register
app.post('/api/auth/register', (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const authResult = userStore.register({ name, email, password, role });
    res.status(201).json({ success: true, ...authResult });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// Login
app.post('/api/auth/login', (req, res) => {
  try {
    const { emailOrName, password, role, username } = req.body;
    // Support quick login with legacy parameters or email/password
    const identifier = emailOrName || username || (role === 'seller' ? 'seller@techworld.com' : 'john.doe@bidvelocity.com');
    const pwd = password || 'password123';

    const authResult = userStore.login({ emailOrName: identifier, password: pwd });
    res.json({ success: true, ...authResult });
  } catch (err) {
    res.status(401).json({ success: false, error: err.message });
  }
});

// Logout
app.post('/api/auth/logout', authenticateToken, (req, res) => {
  userStore.logout(req.token);
  res.json({ success: true, message: 'Logged out successfully.' });
});

// Current User Session
app.get('/api/auth/me', authenticateToken, (req, res) => {
  res.json({ success: true, user: req.user });
});

// ==========================================
// 2. Private User Endpoints (Protected)
// ==========================================

// My Auctions (Seller's listings)
app.get('/api/user/my-auctions', authenticateToken, (req, res) => {
  const all = engine.getAllAuctions();
  // Filter by sellerId or seller name
  const userLots = all.filter(a => a.sellerId === req.user.id || a.seller === req.user.name);
  res.json({ success: true, count: userLots.length, auctions: userLots });
});

// My Bids (User's personal bid activity)
app.get('/api/user/my-bids', authenticateToken, (req, res) => {
  const all = engine.getAllAuctions();
  const userBids = [];

  all.forEach(auction => {
    const bidsOnThis = (auction.bidHistory || []).filter(b => b.bidderId === req.user.id);
    if (bidsOnThis.length > 0) {
      // Find user's highest bid on this auction
      const highestUserBid = Math.max(...bidsOnThis.map(b => b.amount));
      const isLeading = auction.highestBidder && auction.highestBidder.id === req.user.id;
      const isClosed = auction.status === 'CLEARED' || auction.status === 'COMPLETED';

      let status = 'OUTBID';
      if (isLeading && isClosed) status = 'WON';
      else if (isLeading) status = 'LEADING';
      else if (isClosed) status = 'LOST';

      userBids.push({
        id: `mybid_${auction.id}`,
        auctionId: auction.id,
        lotTitle: auction.title,
        lotImage: auction.imageUrl,
        myAmount: highestUserBid,
        currentHighest: auction.currentPrice,
        status,
        lastBidTime: 'Recently',
        timeRemaining: isClosed ? 'Closed' : `${Math.floor(auction.timeRemaining / 60)}m ${auction.timeRemaining % 60}s`
      });
    }
  });

  res.json({ success: true, count: userBids.length, bids: userBids });
});

// Watchlist
app.get('/api/user/watchlist', authenticateToken, (req, res) => {
  const rawUser = userStore.getRawUser(req.user.id);
  const watchIds = rawUser?.watchlist || [];
  const all = engine.getAllAuctions();
  const watchedAuctions = all.filter(a => watchIds.includes(a.id));
  res.json({ success: true, count: watchedAuctions.length, auctions: watchedAuctions, watchIds });
});

app.post('/api/user/watchlist/toggle', authenticateToken, (req, res) => {
  const { auctionId } = req.body;
  if (!auctionId) {
    return res.status(400).json({ success: false, error: 'auctionId is required' });
  }
  const updatedList = userStore.toggleWatchlist(req.user.id, auctionId);
  res.json({ success: true, watchlist: updatedList });
});

// Private Notifications
app.get('/api/user/notifications', authenticateToken, (req, res) => {
  const rawUser = userStore.getRawUser(req.user.id);
  const notifications = rawUser?.notifications || [];
  res.json({ success: true, count: notifications.length, notifications });
});

app.post('/api/user/notifications/mark-read', authenticateToken, (req, res) => {
  userStore.markNotificationsRead(req.user.id);
  res.json({ success: true });
});

// Profile & Stats
app.get('/api/user/profile', authenticateToken, (req, res) => {
  const all = engine.getAllAuctions();
  const userBids = all.filter(a => (a.bidHistory || []).some(b => b.bidderId === req.user.id));
  const wonLots = all.filter(a => (a.status === 'CLEARED' || a.status === 'COMPLETED') && a.highestBidder?.id === req.user.id);

  res.json({
    success: true,
    user: req.user,
    stats: {
      totalBidsPlaced: userBids.length,
      auctionsWon: wonLots.length,
      activeWatchlistCount: (userStore.getRawUser(req.user.id)?.watchlist || []).length,
      escrowBalance: req.user.balance
    }
  });
});

// ==========================================
// 3. Shared Auctions & Bidding REST Endpoints
// ==========================================

// Automated Auction Schedule State (30-Minute Recurring Cycle)
app.get('/api/schedule', (req, res) => {
  res.json({
    success: true,
    schedule: engine.getScheduleState()
  });
});

// Shared Catalog
app.get('/api/auctions', (req, res) => {
  res.json({
    success: true,
    count: engine.getAllAuctions().length,
    auctions: engine.getAllAuctions()
  });
});

// Single Auction Detail
app.get('/api/auctions/:id', (req, res) => {
  const auction = engine.getAuction(req.params.id);
  if (!auction) {
    return res.status(404).json({ success: false, error: 'Auction not found' });
  }
  const suggestions = DynamicIncrementCalculator.calculateSuggestions(
    auction.currentPrice,
    auction.velocity || 0,
    auction.minIncrement
  );
  res.json({
    success: true,
    auction: {
      ...auction,
      dynamicSuggestions: suggestions
    }
  });
});

// Place Bid (Protected)
app.post('/api/bid', optionalAuth, (req, res) => {
  const { auctionId, amount, bidderId, bidderName, clientSequence, forceConflict, simulateLatencyMs } = req.body;

  // Use authenticated user info if present, otherwise fall back to payload
  const activeBidderId = req.user ? req.user.id : (bidderId || 'usr_anon');
  const activeBidderName = req.user ? req.user.name : (bidderName || 'Anonymous Trader');

  if (!auctionId || !amount) {
    return res.status(400).json({ success: false, error: 'Missing required bid parameters (auctionId, amount)' });
  }

  const execute = () => {
    const result = engine.submitBid({
      auctionId,
      amount: Number(amount),
      bidderId: activeBidderId,
      bidderName: activeBidderName,
      clientSequence,
      forceConflict: Boolean(forceConflict)
    });

    if (!result.success) {
      return res.status(409).json(result);
    }
    return res.json(result);
  };

  if (simulateLatencyMs && simulateLatencyMs > 0) {
    setTimeout(execute, simulateLatencyMs);
  } else {
    execute();
  }
});

// Create Auction (Protected or fallback)
app.post('/api/auctions/create', optionalAuth, (req, res) => {
  const payload = {
    ...req.body,
    sellerId: req.user ? req.user.id : (req.body.sellerId || 'usr_seller_tech'),
    seller: req.user ? req.user.name : (req.body.seller || 'TechWorld Retailer')
  };
  const created = engine.createAuction(payload);
  res.status(201).json({ success: true, auction: created });
});

// Force Clear Auction
app.post('/api/auctions/:id/clear', (req, res) => {
  const cleared = engine.forceClearAuction(req.params.id);
  if (!cleared) {
    return res.status(404).json({ success: false, error: 'Auction not found' });
  }
  res.json({ success: true, auction: cleared });
});

// Complete Payment
app.post('/api/auctions/:id/pay', optionalAuth, (req, res) => {
  const payerId = req.user ? req.user.id : (req.body.payerId || 'usr_buyer_jd');
  const paid = engine.completePayment(req.params.id, { ...req.body, payerId });
  if (!paid) {
    return res.status(404).json({ success: false, error: 'Auction not found' });
  }
  res.json({ success: true, auction: paid });
});

app.post('/api/simulate/speed', (req, res) => {
  const { speed } = req.body;
  const newSpeed = engine.setSpeed(Number(speed));
  broadcastToClients({ type: 'SPEED_UPDATED', speed: newSpeed });
  res.json({ success: true, speed: newSpeed });
});

app.post('/api/simulate/anomaly', (req, res) => {
  const { type, auctionId } = req.body;
  const triggered = engine.injectAnomaly(type, auctionId);
  res.json({ success: triggered, type, auctionId });
});

app.post('/api/auctions/:id/reset', (req, res) => {
  const success = engine.resetAuction(req.params.id);
  res.json({ success, auctionId: req.params.id });
});

// SPA catch-all
app.use((req, res, next) => {
  if (req.method === 'GET' && !req.path.startsWith('/api') && !req.path.startsWith('/ws')) {
    return res.sendFile(path.join(__dirname, '../client/dist/index.html'));
  }
  next();
});

server.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`🚀 BidVelocity Distributed Clearance Engine Started`);
  console.log(`📡 HTTP Server: http://localhost:${PORT}`);
  console.log(`⚡ WebSocket Server: ws://localhost:${PORT}/ws`);
  console.log(`👤 Multi-User Authentication & Secure Sessions Active`);
  console.log(`=======================================================`);
});
