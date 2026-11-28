// Real-Time Distributed Bidding & Auction Clearance Engine
// Implements 30-minute automated recurring schedule (15m live bidding + 15m interval),
// multi-user state validation, and synchronized winner announcements.

const crypto = require('crypto');
const { INITIAL_AUCTIONS } = require('./auctionData');
const { userStore } = require('./users');
const {
  DynamicIncrementCalculator,
  AnomalyDetector,
  AuctionRankingAlgorithm,
  PriorityEventRenderingDispatcher,
  AdaptiveBidUpdateEngine,
  BidStreamBufferManager
} = require('./algorithms');

const BOT_BIDDERS = [
  { id: 'bot_quantum', name: 'QuantumStrike Arbitrage' },
  { id: 'bot_vortex', name: 'Vortex Liquidity Fund' },
  { id: 'bot_alpha', name: 'AlphaPulse Algorithms' },
  { id: 'bot_nexus', name: 'Nexus Distributed HFT' },
  { id: 'bot_solaris', name: 'Solaris Autonomous Capital' }
];

class ClearanceEngine {
  constructor(broadcastCallback, privateNotifyCallback) {
    this.broadcast = broadcastCallback || (() => {});
    this.privateNotify = privateNotifyCallback || (() => {});
    this.auctions = JSON.parse(JSON.stringify(INITIAL_AUCTIONS));
    this.anomalyDetectors = new Map();
    this.streamBuffer = new BidStreamBufferManager(80, 500); // 80ms micro-batches
    this.activeViewers = new Map(); // auctionId -> Set of socket references or socketIds
    
    // 30-Minute Recurring Cycle Configuration
    // 15 Minutes (900 seconds) Live Bidding + 15 Minutes (900 seconds) Interval
    this.scheduleConfig = {
      cycleTotalSeconds: 1800, // 30 minutes
      liveDurationSeconds: 900, // 15 minutes
      intervalDurationSeconds: 900 // 15 minutes
    };

    this.scheduledLotIndex = 0;
    this.scheduleStartTime = Date.now();
    this.latestAnnouncedWinner = null;
    this.hasFinalizedCurrentCycle = false;

    // Simulation Controls
    this.simulationSpeed = 0; // Paused by default to maintain pristine multi-user values
    this.isBotSimulationActive = false;
    this.telemetry = {
      totalBidsProcessed: 0,
      totalClearancesSettled: 0,
      totalAnomaliesDetected: 0,
      clearingHouseUptimeSec: 0,
      peakBps: 0
    };

    // Initialize anomaly detectors per auction
    this.auctions.forEach(a => {
      this.anomalyDetectors.set(a.id, new AnomalyDetector());
    });

    this.startTimers();
  }

  startTimers() {
    // 1. Clock countdown timer (1 Hz)
    this.clockInterval = setInterval(() => {
      this.tickClock();
    }, 1000);

    // 2. High-speed Bot Bidder simulator loop (adaptive interval)
    this.simulationLoop();

    // 3. Bid Stream Buffer Flush loop (80ms micro-batch equivalent)
    this.bufferFlushInterval = setInterval(() => {
      this.flushBufferedStream();
    }, 80);
  }

  simulationLoop() {
    const runNext = () => {
      if (this.isBotSimulationActive && this.simulationSpeed > 0) {
        this.triggerSimulatedBotBid();
      }
      const baseDelay = 1200;
      const delay = Math.max(40, Math.floor(baseDelay / (this.simulationSpeed || 1)));
      setTimeout(runNext, delay);
    };
    runNext();
  }

  /**
   * Get Authoritative Schedule State (Synchronized across all users)
   */
  getScheduleState() {
    const elapsedTotalSeconds = Math.floor((Date.now() - this.scheduleStartTime) / 1000);
    const currentCycleSecond = elapsedTotalSeconds % this.scheduleConfig.cycleTotalSeconds;
    const isLive = currentCycleSecond < this.scheduleConfig.liveDurationSeconds;
    
    const currentLot = this.auctions[this.scheduledLotIndex % this.auctions.length];
    
    const secondsRemainingInPhase = isLive
      ? this.scheduleConfig.liveDurationSeconds - currentCycleSecond
      : this.scheduleConfig.cycleTotalSeconds - currentCycleSecond;
    
    // Calculate exact timestamp when the next live session starts
    const secondsUntilNextLive = isLive
      ? (this.scheduleConfig.cycleTotalSeconds - currentCycleSecond)
      : (this.scheduleConfig.cycleTotalSeconds - currentCycleSecond);
    
    const nextSessionTimestamp = Date.now() + (secondsUntilNextLive * 1000);
    const nextSessionDate = new Date(nextSessionTimestamp);
    const nextSessionStartTime = nextSessionDate.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });

    return {
      phase: isLive ? 'LIVE' : 'UPCOMING',
      isLive,
      activeAuctionId: currentLot ? currentLot.id : null,
      activeAuctionTitle: currentLot ? currentLot.title : 'Scheduled Lot',
      activeAuctionImage: currentLot ? currentLot.imageUrl : null,
      currentCycleSecond,
      secondsRemainingInPhase,
      nextSessionStartTime,
      nextSessionTimestamp,
      liveDurationSeconds: this.scheduleConfig.liveDurationSeconds,
      intervalDurationSeconds: this.scheduleConfig.intervalDurationSeconds,
      cycleTotalSeconds: this.scheduleConfig.cycleTotalSeconds,
      latestWinner: this.latestAnnouncedWinner
    };
  }

  tickClock() {
    this.telemetry.clearingHouseUptimeSec++;

    const schedule = this.getScheduleState();
    const currentLot = this.auctions[this.scheduledLotIndex % this.auctions.length];

    if (schedule.isLive) {
      this.hasFinalizedCurrentCycle = false;

      // Update current live lot clock
      if (currentLot) {
        if (currentLot.status !== 'ACTIVE') {
          currentLot.status = 'ACTIVE';
        }
        currentLot.timeRemaining = schedule.secondsRemainingInPhase;
        currentLot.badge = 'Live';
      }

      // Finalize auction when 15-minute live bidding duration reaches 0
      if (schedule.secondsRemainingInPhase <= 1 && !this.hasFinalizedCurrentCycle) {
        this.finalizeScheduledSession(currentLot);
      }
    } else {
      // 15-minute interval / upcoming phase
      if (currentLot && currentLot.status !== 'CLEARED' && currentLot.status !== 'COMPLETED' && !this.hasFinalizedCurrentCycle) {
        this.finalizeScheduledSession(currentLot);
      }

      // Prepare next scheduled auction 1 second before next cycle begins
      if (schedule.secondsRemainingInPhase <= 1) {
        this.scheduledLotIndex = (this.scheduledLotIndex + 1) % this.auctions.length;
        const nextLot = this.auctions[this.scheduledLotIndex];
        if (nextLot) {
          nextLot.status = 'ACTIVE';
          nextLot.timeRemaining = this.scheduleConfig.liveDurationSeconds;
          nextLot.badge = 'Live';
          this.hasFinalizedCurrentCycle = false;

          this.dispatchAuctionEvent({
            type: 'AUCTION_STARTED',
            auction: nextLot,
            timestamp: Date.now()
          });
        }
      }
    }

    // Broadcast standard clock & schedule tick (P3 Priority)
    this.dispatchAuctionEvent({
      type: 'MARKET_CLOCK_TICK',
      timestamp: Date.now(),
      schedule,
      telemetry: {
        ...this.telemetry,
        bufferMetrics: this.streamBuffer.getMetrics()
      }
    });
  }

  /**
   * Finalize Scheduled Bidding Session and Trigger Winner Announcement Poster
   */
  finalizeScheduledSession(auction) {
    if (!auction || this.hasFinalizedCurrentCycle) return;
    this.hasFinalizedCurrentCycle = true;
    this.settleAuctionClearance(auction);

    const winner = auction.highestBidder || { id: 'none', name: 'Starting Reserve' };
    const winnerData = {
      announcementId: `win_${auction.id}_${Date.now()}`,
      auctionId: auction.id,
      productTitle: auction.title,
      productSubtitle: auction.subtitle || auction.description?.slice(0, 50),
      productImage: auction.imageUrl,
      winningBid: auction.currentPrice,
      winnerName: winner.name,
      winnerId: winner.id,
      winnerPaddle: winner.paddle || '#---',
      totalBids: auction.totalBids || 0,
      clearedAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }),
      clearanceHash: auction.clearanceHash,
      timestamp: Date.now()
    };

    this.latestAnnouncedWinner = winnerData;

    // Critical Event: Broadcast Winner Announcement to all users!
    this.dispatchAuctionEvent({
      type: 'WINNER_ANNOUNCEMENT',
      winner: winnerData,
      timestamp: Date.now()
    });
  }

  /**
   * Settle auction clearance and issue cryptographic settlement certificate
   */
  settleAuctionClearance(auction) {
    if (auction.status === 'CLEARED' || auction.status === 'COMPLETED') return;
    auction.status = 'CLEARED';
    auction.timeRemaining = 0;
    this.telemetry.totalClearancesSettled++;

    const isReserveMet = auction.reservePrice ? auction.currentPrice >= auction.reservePrice : true;
    const winner = auction.highestBidder || { id: 'none', name: 'No Bids' };

    const clearanceReceipt = {
      auctionId: auction.id,
      assetTitle: auction.title,
      finalClearingPrice: auction.currentPrice,
      clearingWinner: winner,
      reserveMet: isReserveMet,
      totalBids: auction.totalBids || 0,
      clearedAt: new Date().toISOString(),
      cryptographicClearanceHash: crypto
        .createHash('sha256')
        .update(`${auction.id}-${auction.currentPrice}-${winner.id}-${Date.now()}`)
        .digest('hex')
    };

    auction.clearanceCertificate = clearanceReceipt;
    auction.clearanceHash = clearanceReceipt.cryptographicClearanceHash;

    // Private Notification to Winner
    if (winner.id && !winner.id.includes('init') && winner.id !== 'none') {
      const winNotif = {
        type: 'WON',
        title: `Congratulations! You won ${auction.title}!`,
        message: `Your bid of ₹${auction.currentPrice.toLocaleString()} won the auction. Proceed to payment & completion.`,
        auctionId: auction.id
      };
      userStore.addNotification(winner.id, winNotif);
      this.privateNotify(winner.id, { type: 'PRIVATE_NOTIFICATION', notification: winNotif });
    }

    // Private Notification to Seller
    if (auction.sellerId) {
      const sellerNotif = {
        type: 'CLEARED',
        title: `Auction Cleared: ${auction.title}`,
        message: `Your item cleared at ₹${auction.currentPrice.toLocaleString()} with winner ${winner.name}. Escrow settlement pending.`,
        auctionId: auction.id
      };
      userStore.addNotification(auction.sellerId, sellerNotif);
      this.privateNotify(auction.sellerId, { type: 'PRIVATE_NOTIFICATION', notification: sellerNotif });
    }

    // Critical Clearance Event (P0 Priority)
    this.dispatchAuctionEvent({
      type: 'AUCTION_CLEARED',
      auctionId: auction.id,
      clearanceReceipt,
      timestamp: Date.now()
    });
  }

  /**
   * Algorithm 1: Adaptive Bid Processing Engine
   */
  submitBid(bidPayload) {
    const { auctionId, amount, bidderId, bidderName, clientSequence, forceConflict } = bidPayload;
    const auction = this.auctions.find(a => a.id === auctionId);

    if (!auction) {
      return {
        success: false,
        error: `Auction ${auctionId} not found`,
        rollbackRequired: true
      };
    }

    // Status Check: Must be ACTIVE
    if (auction.status === 'CLEARED' || auction.status === 'CLOSED' || auction.timeRemaining <= 0) {
      return {
        success: false,
        error: `Bidding is closed for this session. The auction has ended.`,
        errorCode: 'AUCTION_SETTLED',
        rollbackRequired: true
      };
    }

    // Support simulated server rejection for Optimistic UI Rollback testing
    if (forceConflict) {
      return {
        success: false,
        error: `409 Conflict: Cluster lock acquired by concurrent bidder. Bid rejected at clearance gateway.`,
        errorCode: 'CONCURRENT_CLUSTER_CONFLICT',
        rollbackRequired: true,
        currentAuthoritativePrice: auction.currentPrice,
        sequence: auction.sequenceNumber
      };
    }

    const prevLeader = auction.highestBidder ? { ...auction.highestBidder } : null;

    // Process via Adaptive Bid Update Algorithm
    const result = AdaptiveBidUpdateEngine.processBid(auction, {
      amount,
      bidderId,
      bidderName,
      timestamp: Date.now(),
      clientSequence
    });

    if (!result.accepted) {
      this.dispatchAuctionEvent({
        type: 'BID_REJECTED',
        auctionId,
        bidderId,
        amount,
        reason: result.reason,
        errorCode: result.errorCode,
        timestamp: Date.now()
      });

      return {
        success: false,
        error: result.reason,
        errorCode: result.errorCode,
        rollbackRequired: true,
        currentAuthoritativePrice: auction.currentPrice
      };
    }

    this.telemetry.totalBidsProcessed++;

    const suggestions = DynamicIncrementCalculator.calculateSuggestions(
      auction.currentPrice,
      auction.velocity || 0,
      auction.minIncrement
    );
    auction.dynamicSuggestions = suggestions;

    const nowTime = new Date().toLocaleTimeString().split(' ')[0];
    if (!auction.activityData) auction.activityData = [];
    auction.activityData.push({ time: nowTime, price: auction.currentPrice });
    if (auction.activityData.length > 12) {
      auction.activityData = auction.activityData.slice(-12);
    }

    // 1. Private Notification to previous leader (OUTBID ALERT)
    if (prevLeader && prevLeader.id && prevLeader.id !== bidderId && !prevLeader.id.includes('init')) {
      const outbidNotif = {
        type: 'OUTBID',
        title: `Outbid on ${auction.title}!`,
        message: `${bidderName} placed a new highest bid of ₹${amount.toLocaleString()}. Increase your bid to reclaim the lead!`,
        auctionId: auction.id
      };
      userStore.addNotification(prevLeader.id, outbidNotif);
      this.privateNotify(prevLeader.id, { type: 'PRIVATE_NOTIFICATION', notification: outbidNotif });
    }

    // 2. Private Confirmation to the bidder
    if (bidderId && !bidderId.includes('bot')) {
      const confirmNotif = {
        type: 'CONFIRM',
        title: `Bid accepted on ${auction.title}`,
        message: `Your bid of ₹${amount.toLocaleString()} was accepted. You are the highest bidder.`,
        auctionId: auction.id
      };
      userStore.addNotification(bidderId, confirmNotif);
      this.privateNotify(bidderId, { type: 'PRIVATE_NOTIFICATION', notification: confirmNotif });
    }

    // Priority 1 Event: Broadcast New Highest Bid to all connected clients
    this.dispatchAuctionEvent({
      type: 'NEW_HIGHEST_BID',
      auctionId: auction.id,
      currentPrice: auction.currentPrice,
      highestBidder: auction.highestBidder,
      totalBids: auction.totalBids,
      sequenceNumber: auction.sequenceNumber,
      bidRecord: result.record,
      activityData: auction.activityData,
      dynamicSuggestions: suggestions,
      timestamp: Date.now()
    });

    if (result.reserveEvent) {
      this.dispatchAuctionEvent(result.reserveEvent);
    }

    if (result.extensionEvent) {
      this.dispatchAuctionEvent(result.extensionEvent);
    }

    return {
      success: true,
      auctionId: auction.id,
      sequence: auction.sequenceNumber,
      newPrice: auction.currentPrice,
      highestBidder: auction.highestBidder,
      dynamicSuggestions: suggestions
    };
  }

  /**
   * Automated bot bidding simulator
   */
  triggerSimulatedBotBid() {
    const activeAuctions = this.auctions.filter(a => a.status === 'ACTIVE' || a.status === 'EXTENDED');
    if (activeAuctions.length === 0) return;

    const target = activeAuctions[Math.floor(Math.random() * activeAuctions.length)];
    const bot = BOT_BIDDERS[Math.floor(Math.random() * BOT_BIDDERS.length)];

    if (target.highestBidder && target.highestBidder.id === bot.id) {
      return;
    }

    const minStep = target.minIncrement || 500;
    const nextAmount = target.currentPrice + minStep;

    this.submitBid({
      auctionId: target.id,
      amount: nextAmount,
      bidderId: bot.id,
      bidderName: bot.name,
      clientSequence: target.sequenceNumber
    });
  }

  /**
   * Injects specific anomaly scenario for algorithm demonstration
   */
  injectAnomaly(type, targetAuctionId) {
    const target = this.auctions.find(a => a.id === (targetAuctionId || 'LOT-LAPTOP'));
    if (!target) return false;

    if (type === 'SHILL_ATTACK') {
      const botA = { id: 'bot_shill_a', name: 'Shadow Proxy #1' };
      const botB = { id: 'bot_shill_b', name: 'Shadow Proxy #2' };
      let step = 1;

      const interval = setInterval(() => {
        if (step > 6) {
          clearInterval(interval);
          return;
        }
        const b = step % 2 === 0 ? botA : botB;
        this.submitBid({
          auctionId: target.id,
          amount: target.currentPrice + 1000,
          bidderId: b.id,
          bidderName: b.name
        });
        step++;
      }, 300);
      return true;
    }

    if (type === 'SNIPER_FLOOD') {
      for (let i = 0; i < 5; i++) {
        setTimeout(() => {
          this.submitBid({
            auctionId: target.id,
            amount: target.currentPrice + 500,
            bidderId: `sniper_cluster_${i}`,
            bidderName: `HFT Snipe Worker #${i + 1}`
          });
        }, i * 70);
      }
      return true;
    }

    return false;
  }

  /**
   * Algorithm 2 & Algorithm 7: Priority Classification & Stream Buffering
   */
  dispatchAuctionEvent(event) {
    const priorityMeta = PriorityEventRenderingDispatcher.classify(event);
    const enrichedEvent = {
      ...event,
      priorityMeta
    };

    if (priorityMeta.bypassBuffer) {
      this.broadcast({
        mode: 'INSTANT_PRIORITY_DISPATCH',
        events: [enrichedEvent]
      });
    } else {
      this.streamBuffer.ingest(enrichedEvent);
    }
  }

  flushBufferedStream() {
    const batch = this.streamBuffer.flush();
    if (batch.length > 0) {
      this.broadcast({
        mode: 'BUFFERED_STREAM_FLUSH',
        batchSize: batch.length,
        events: batch,
        metrics: this.streamBuffer.getMetrics()
      });
    }
  }

  // Active Viewers Presence Tracking
  joinAuctionPresence(auctionId, socket) {
    if (!this.activeViewers.has(auctionId)) {
      this.activeViewers.set(auctionId, new Set());
    }
    this.activeViewers.get(auctionId).add(socket);
    const count = this.activeViewers.get(auctionId).size;

    this.broadcast({
      type: 'VIEWER_COUNT_UPDATED',
      auctionId,
      viewers: count
    });
    return count;
  }

  leaveAuctionPresence(auctionId, socket) {
    if (this.activeViewers.has(auctionId)) {
      this.activeViewers.get(auctionId).delete(socket);
      const count = this.activeViewers.get(auctionId).size;
      this.broadcast({
        type: 'VIEWER_COUNT_UPDATED',
        auctionId,
        viewers: count
      });
      return count;
    }
    return 0;
  }

  removeSocketFromAllPresence(socket) {
    for (const [auctionId, socketSet] of this.activeViewers.entries()) {
      if (socketSet.has(socket)) {
        socketSet.delete(socket);
        this.broadcast({
          type: 'VIEWER_COUNT_UPDATED',
          auctionId,
          viewers: socketSet.size
        });
      }
    }
  }

  getAllAuctions() {
    return this.auctions;
  }

  getAuction(id) {
    return this.auctions.find(a => a.id === id);
  }

  setSpeed(multiplier) {
    this.simulationSpeed = Math.max(0, Math.min(50, multiplier));
    this.isBotSimulationActive = this.simulationSpeed > 0;
    return this.simulationSpeed;
  }

  /**
   * Step 2: Auction Creation
   */
  createAuction(payload) {
    const lotNum = String(this.auctions.length + 1).padStart(3, '0');
    const newId = `LOT-${payload.category ? payload.category.slice(0, 3).toUpperCase() : 'AUC'}-${lotNum}`;
    const startingPrice = Number(payload.startingPrice) || 10000;

    const newAuction = {
      id: newId,
      lotNumber: lotNum,
      title: payload.title || 'Untitled Consignment',
      subtitle: payload.subtitle || payload.description?.slice(0, 50) || 'Verified Auction Item',
      category: payload.category || 'Electronics',
      startingPrice: startingPrice,
      currentPrice: startingPrice,
      reservePrice: Number(payload.reservePrice) || startingPrice,
      isReserveMet: true,
      minIncrement: Number(payload.minIncrement) || 500,
      timeRemaining: Number(payload.timeRemaining) || 900, // 15 minutes default
      badge: 'Live',
      highestBidder: { id: 'usr_seller_init', name: 'Starting Price' },
      totalBids: 0,
      watchers: 1,
      sellerId: payload.sellerId || 'usr_seller_tech',
      seller: payload.seller || 'TechWorld Retailer',
      description: payload.description || 'Verified item listed on BidVelocity Marketplace.',
      sequenceNumber: 1,
      imageUrl: payload.imageUrl || 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=1000&q=80',
      galleryImages: [
        payload.imageUrl || 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=1000&q=80'
      ],
      bidHistory: [],
      activityData: [
        { time: 'Start', price: startingPrice }
      ]
    };

    this.auctions.unshift(newAuction);
    this.anomalyDetectors.set(newId, new AnomalyDetector());

    this.dispatchAuctionEvent({
      type: 'AUCTION_CREATED',
      auction: newAuction,
      timestamp: Date.now()
    });

    return newAuction;
  }

  /**
   * Force clear an auction
   */
  forceClearAuction(auctionId) {
    const auction = this.auctions.find(a => a.id === auctionId);
    if (!auction) return null;

    this.finalizeScheduledSession(auction);
    return auction;
  }

  /**
   * Step 6: Complete payment
   */
  completePayment(auctionId, paymentPayload) {
    const auction = this.auctions.find(a => a.id === auctionId);
    if (!auction) return null;

    auction.status = 'COMPLETED';
    auction.paid = true;
    auction.paymentStatus = 'SETTLED_IN_ESCROW';
    auction.paymentReceipt = {
      receiptId: `TX-${auction.id.replace(/[^a-zA-Z0-9]/g, '')}-${Date.now().toString().slice(-4)}`,
      payerId: paymentPayload.payerId,
      amount: paymentPayload.amount || auction.currentPrice,
      settledAt: new Date().toISOString(),
      method: paymentPayload.method || 'escrow'
    };

    this.dispatchAuctionEvent({
      type: 'PAYMENT_COMPLETED',
      auctionId: auction.id,
      receipt: auction.paymentReceipt,
      timestamp: Date.now()
    });

    return auction;
  }

  resetAuction(auctionId) {
    const original = INITIAL_AUCTIONS.find(a => a.id === auctionId);
    if (!original) return false;

    const idx = this.auctions.findIndex(a => a.id === auctionId);
    if (idx !== -1) {
      this.auctions[idx] = JSON.parse(JSON.stringify(original));
      this.anomalyDetectors.set(auctionId, new AnomalyDetector());
      this.dispatchAuctionEvent({
        type: 'AUCTION_RESET',
        auctionId,
        auction: this.auctions[idx],
        timestamp: Date.now()
      });
      return true;
    }
    return false;
  }
}

module.exports = { ClearanceEngine };
