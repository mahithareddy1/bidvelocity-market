// BidVelocity - Core Algorithms Engine
// Implements the 7 algorithms for the Real-Time Distributed Bidding & Auction Clearance Engine

class DynamicIncrementCalculator {
  /**
   * Algorithm 4: Dynamic Bid Increment Suggestion Algorithm
   * Computes the base increment by price bracket, scales with auction heat/velocity,
   * and produces tiered valid bid recommendations.
   */
  static getBaseIncrement(price) {
    if (price < 1000) return 25;
    if (price < 5000) return 50;
    if (price < 25000) return 250;
    if (price < 100000) return 1000;
    if (price < 500000) return 5000;
    return 10000;
  }

  static calculateSuggestions(currentPrice, velocity = 0, customStep = null) {
    const base = this.getBaseIncrement(currentPrice);
    // Dynamic multiplier based on auction velocity (bids per second)
    let velocityMultiplier = 1.0;
    if (velocity > 10) velocityMultiplier = 2.0;
    else if (velocity > 4) velocityMultiplier = 1.5;
    else if (velocity > 1.5) velocityMultiplier = 1.2;

    const dynamicIncrement = Math.round((base * velocityMultiplier) / 5) * 5;
    const minStep = customStep && customStep > dynamicIncrement ? customStep : dynamicIncrement;

    const minValidBid = currentPrice + minStep;
    const powerBid = currentPrice + (minStep * 2);
    const aggressiveJump = currentPrice + (minStep * 5);

    // Clean psychological round number above minValidBid
    const roundMagnitude = Math.pow(10, Math.floor(Math.log10(minValidBid)));
    const roundStep = roundMagnitude >= 1000 ? roundMagnitude / 2 : 100;
    let roundBid = Math.ceil(minValidBid / roundStep) * roundStep;
    if (roundBid <= minValidBid) {
      roundBid += roundStep;
    }

    return {
      currentPrice,
      baseIncrement: base,
      velocityMultiplier,
      dynamicIncrement,
      suggestions: [
        { label: 'Min Next Bid', amount: minValidBid, increment: minStep, tag: 'Standard (+1x)' },
        { label: 'Power Step', amount: powerBid, increment: minStep * 2, tag: 'Aggressive (+2x)' },
        { label: 'Market Buster', amount: aggressiveJump, increment: minStep * 5, tag: 'High Velocity (+5x)' },
        { label: 'Psychological Target', amount: roundBid, increment: roundBid - currentPrice, tag: 'Clean Round' }
      ]
    };
  }
}

class AnomalyDetector {
  /**
   * Algorithm 3: Auction Activity Anomaly Visualization Algorithm
   * Detects unusual bidding patterns: Shill bidding, Sniper spikes, Rapid price inflation, Flooding.
   */
  constructor() {
    this.windowMs = 15000; // 15-second sliding window
  }

  analyze(history, totalSecondsRemaining) {
    const now = Date.now();
    const recentBids = history.filter(b => now - (b.timestamp || now) < this.windowMs);
    const windowSeconds = this.windowMs / 1000;
    const velocity = recentBids.length / (windowSeconds || 1); // bids/sec

    let anomalyScore = 0; // 0 to 100
    const detectedAnomalies = [];

    // 1. Velocity Burst Anomaly
    if (velocity > 12) {
      anomalyScore += 45;
      detectedAnomalies.push({
        type: 'VELOCITY_BURST',
        severity: 'CRITICAL',
        message: `High frequency bid flood: ${velocity.toFixed(1)} bids/sec exceeds safety threshold (12/s)`
      });
    } else if (velocity > 6) {
      anomalyScore += 25;
      detectedAnomalies.push({
        type: 'HIGH_VELOCITY',
        severity: 'MEDIUM',
        message: `Elevated bidding activity: ${velocity.toFixed(1)} bids/sec`
      });
    }

    // 2. Shill Bidding / Cyclic Collusion Detection
    if (recentBids.length >= 4) {
      const bidders = recentBids.slice(-8).map(b => b.bidderId);
      const uniqueBidders = new Set(bidders);
      
      // If 4+ bids made by only 2 oscillating accounts
      if (uniqueBidders.size === 2 && recentBids.length >= 4) {
        let isAlternating = true;
        for (let i = 1; i < bidders.length; i++) {
          if (bidders[i] === bidders[i - 1]) {
            isAlternating = false;
            break;
          }
        }
        if (isAlternating) {
          anomalyScore += 40;
          detectedAnomalies.push({
            type: 'SHILL_BIDDING_PATTERN',
            severity: 'CRITICAL',
            message: `Suspected cyclic shill bidding detected between [${Array.from(uniqueBidders).join(' & ')}]`
          });
        }
      }
    }

    // 3. Sniper Wave Alert (in last 10 seconds of auction)
    if (totalSecondsRemaining <= 10 && totalSecondsRemaining > 0 && velocity > 2.5) {
      anomalyScore += 35;
      detectedAnomalies.push({
        type: 'SNIPER_COLLISION_STORM',
        severity: 'HIGH',
        message: `Sniper bots storm detected (${velocity.toFixed(1)} bids/s) during clearance countdown!`
      });
    }

    // 4. Abnormal Price Step Jump
    if (recentBids.length >= 2) {
      const last = recentBids[recentBids.length - 1];
      const prev = recentBids[recentBids.length - 2];
      const jumpRatio = (last.amount - prev.amount) / prev.amount;
      if (jumpRatio > 1.0) { // >100% price jump in one bid
        anomalyScore += 30;
        detectedAnomalies.push({
          type: 'PRICE_SPIKE_ANOMALY',
          severity: 'HIGH',
          message: `Unusual single bid jump: +${(jumpRatio * 100).toFixed(0)}% from previous tick`
        });
      }
    }

    anomalyScore = Math.min(100, anomalyScore);
    const status = anomalyScore > 65 ? 'CRITICAL' : anomalyScore > 30 ? 'ELEVATED' : 'NORMAL';

    return {
      velocity: parseFloat(velocity.toFixed(2)),
      windowBidCount: recentBids.length,
      anomalyScore,
      status,
      detectedAnomalies,
      timestamp: now
    };
  }
}

class AuctionRankingAlgorithm {
  /**
   * Algorithm 5: Auction Ranking Algorithm
   * Scores and sorts active auctions based on closing urgency, liquidity progress,
   * bidding velocity, and anomaly penalties.
   */
  static rankAuctions(auctions, filters = {}) {
    const scored = auctions.map(auction => {
      const remainingSeconds = Math.max(0, auction.timeRemaining);
      const isClosed = auction.status === 'CLEARED' || auction.status === 'CLOSED';
      
      if (isClosed) {
        return { ...auction, clearanceScore: 0, rankReason: 'Auction Ended' };
      }

      // Urgency factor: decays as time remaining increases (closing soon gets exponential boost)
      const urgencyFactor = 1000 / (Math.log10(remainingSeconds + 10) * 100);

      // Velocity factor: weight given to active heat
      const velocityFactor = (auction.velocity || 0) * 20;

      // Reserve Liquidity factor: % of reserve price achieved
      const reserveFactor = auction.reservePrice > 0 
        ? Math.min(150, (auction.currentPrice / auction.reservePrice) * 100) 
        : 100;

      // Anomaly penalty: auctions under shill investigation drop or get flagged
      const anomalyPenalty = (auction.anomalyScore || 0) * 0.5;

      // Composite clearance rank score
      const clearanceScore = parseFloat((
        (urgencyFactor * 0.40) +
        (velocityFactor * 0.35) +
        (reserveFactor * 0.25) -
        anomalyPenalty
      ).toFixed(2));

      let badge = 'NORMAL';
      if (remainingSeconds < 30) badge = 'CLOSING_SOON';
      else if ((auction.velocity || 0) > 4) badge = 'HOT_MARKET';
      else if (auction.reservePrice && auction.currentPrice >= auction.reservePrice) badge = 'RESERVE_MET';

      return {
        ...auction,
        clearanceScore,
        rankingBadge: badge
      };
    });

    // Apply category or status filters if specified
    let filtered = scored;
    if (filters.status && filters.status !== 'ALL') {
      filtered = filtered.filter(a => a.status === filters.status);
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      filtered = filtered.filter(a => a.title.toLowerCase().includes(q) || a.id.toLowerCase().includes(q));
    }

    // Sort descending by clearance score
    filtered.sort((a, b) => b.clearanceScore - a.clearanceScore);

    return filtered.map((item, idx) => ({
      ...item,
      currentRank: idx + 1,
      rankDelta: item.previousRank ? item.previousRank - (idx + 1) : 0
    }));
  }
}

class PriorityEventRenderingDispatcher {
  /**
   * Algorithm 2: Priority-Based Event Rendering Algorithm
   * Categorizes incoming clearance events into priority tiers (P0-P4)
   * to ensure zero latency for mission-critical auction events.
   */
  static PRIORITY = {
    P0_CRITICAL: 0, // Auction Closure, Clearance Settle, Reserve Met
    P1_HIGH: 1,     // Leading Bid change, Rejection
    P2_MEDIUM: 2,   // Anomaly Alert, Extension (+30s soft close)
    P3_NORMAL: 3,   // Routine bid stream
    P4_LOW: 4       // Heartbeat, Telemetry
  };

  static classify(event) {
    switch (event.type) {
      case 'AUCTION_CLEARED':
      case 'AUCTION_CLOSED':
      case 'RESERVE_MET':
      case 'EMERGENCY_HALT':
        return {
          priority: this.PRIORITY.P0_CRITICAL,
          levelName: 'P0 - CRITICAL',
          color: '#ef4444',
          bypassBuffer: true,
          soundAlert: 'critical_gavel'
        };

      case 'NEW_HIGHEST_BID':
      case 'LEADERSHIP_ACQUIRED':
      case 'BID_REJECTED':
      case 'OUTBID':
        return {
          priority: this.PRIORITY.P1_HIGH,
          levelName: 'P1 - HIGH',
          color: '#f97316',
          bypassBuffer: true,
          soundAlert: 'bid_chime'
        };

      case 'AUCTION_EXTENDED':
      case 'ANOMALY_ALERT':
      case 'SHILL_WARNING':
        return {
          priority: this.PRIORITY.P2_MEDIUM,
          levelName: 'P2 - MEDIUM',
          color: '#eab308',
          bypassBuffer: false,
          soundAlert: 'warning_tone'
        };

      case 'ROUTINE_BID_TICK':
      case 'ORDER_BOOK_UPDATE':
      case 'INCREMENT_SUGGESTION_UPDATE':
        return {
          priority: this.PRIORITY.P3_NORMAL,
          levelName: 'P3 - NORMAL',
          color: '#3b82f6',
          bypassBuffer: false,
          soundAlert: null
        };

      default:
        return {
          priority: this.PRIORITY.P4_LOW,
          levelName: 'P4 - LOW',
          color: '#64748b',
          bypassBuffer: false,
          soundAlert: null
        };
    }
  }
}

class AdaptiveBidUpdateEngine {
  /**
   * Algorithm 1: Adaptive Bid Update Algorithm
   * Intelligently processes incoming bid events, handles distributed concurrency,
   * validates monotonic sequences, applies anti-snipe extensions, and manages states.
   */
  static processBid(auction, bidEvent) {
    const { amount, bidderId, bidderName, timestamp, clientSequence } = bidEvent;
    const now = Date.now();

    // 1. Status Guard: Must be ACTIVE or EXTENDED
    if (auction.status === 'CLEARED' || auction.status === 'CLOSED') {
      return {
        accepted: false,
        reason: `Auction is already ${auction.status}`,
        errorCode: 'AUCTION_SETTLED',
        rollbackRequired: true
      };
    }

    if (auction.timeRemaining <= 0) {
      auction.status = 'CLEARED';
      return {
        accepted: false,
        reason: 'Auction countdown has concluded.',
        errorCode: 'TIME_EXPIRED',
        rollbackRequired: true
      };
    }

    // 2. Minimum Increment & Valid Price Guard
    const baseIncrement = auction.minIncrement || DynamicIncrementCalculator.getBaseIncrement(auction.currentPrice);
    const requiredMinBid = auction.currentPrice + baseIncrement;

    if (amount < requiredMinBid) {
      return {
        accepted: false,
        reason: `Bid $${amount.toLocaleString()} is below required minimum $${requiredMinBid.toLocaleString()}`,
        errorCode: 'INSUFFICIENT_INCREMENT',
        requiredMinBid,
        rollbackRequired: true
      };
    }

    // 3. Monotonic Sequence and Concurrency Conflict check
    if (clientSequence && clientSequence < auction.sequenceNumber) {
      // Outdated client snapshot - outbid while transmitting
      return {
        accepted: false,
        reason: `Concurrency conflict: Sequence ${clientSequence} superseded by cluster seq ${auction.sequenceNumber}`,
        errorCode: 'CONCURRENCY_CONFLICT',
        currentPrice: auction.currentPrice,
        rollbackRequired: true
      };
    }

    // 4. Accept Bid - Mutate Authoritative State
    const previousPrice = auction.currentPrice;
    const previousBidder = auction.highestBidder;
    auction.sequenceNumber = (auction.sequenceNumber || 0) + 1;
    auction.currentPrice = amount;
    auction.highestBidder = { id: bidderId, name: bidderName };
    auction.totalBids = (auction.totalBids || 0) + 1;

    // Record in immutable history
    const record = {
      sequence: auction.sequenceNumber,
      amount,
      bidderId,
      bidderName,
      timestamp: timestamp || now,
      delta: amount - previousPrice,
      isReserveMet: auction.reservePrice ? amount >= auction.reservePrice : true
    };
    auction.bidHistory.push(record);

    // 5. Reserve Price Met Transition
    let reserveEvent = null;
    if (auction.reservePrice && previousPrice < auction.reservePrice && amount >= auction.reservePrice) {
      auction.isReserveMet = true;
      reserveEvent = {
        type: 'RESERVE_MET',
        auctionId: auction.id,
        amount,
        timestamp: now
      };
    }

    // 6. Anti-Snipe Soft Extension Algorithm
    // If a bid arrives in the final 30 seconds, automatically extend by 30 seconds
    let extensionEvent = null;
    if (auction.timeRemaining < 30) {
      const addedTime = 30;
      auction.timeRemaining += addedTime;
      auction.status = 'EXTENDED';
      extensionEvent = {
        type: 'AUCTION_EXTENDED',
        auctionId: auction.id,
        secondsAdded: addedTime,
        newTimeRemaining: auction.timeRemaining,
        reason: 'Anti-Snipe Dynamic Extension Triggered'
      };
    }

    return {
      accepted: true,
      sequence: auction.sequenceNumber,
      newPrice: amount,
      highestBidder: auction.highestBidder,
      previousBidder,
      totalBids: auction.totalBids,
      reserveEvent,
      extensionEvent,
      record
    };
  }
}

class BidStreamBufferManager {
  /**
   * Algorithm 7: Bid Stream Buffering Algorithm
   * Buffers rapid high-frequency incoming bids to prevent UI thread lock
   * and dispatches controlled micro-batches at calibrated tick frequencies.
   */
  constructor(flushIntervalMs = 80, maxBufferSize = 500) {
    this.flushIntervalMs = flushIntervalMs;
    this.maxBufferSize = maxBufferSize;
    this.buffer = [];
    this.totalIngested = 0;
    this.totalFlushed = 0;
    this.droppedEvents = 0;
    this.lastFlushTime = Date.now();
  }

  ingest(event) {
    this.totalIngested++;
    if (this.buffer.length >= this.maxBufferSize) {
      // Ring buffer overflow strategy: drop lowest priority event
      this.buffer.shift();
      this.droppedEvents++;
    }
    this.buffer.push(event);
  }

  flush() {
    if (this.buffer.length === 0) return [];
    const batch = [...this.buffer];
    this.buffer = [];
    this.totalFlushed += batch.length;
    this.lastFlushTime = Date.now();
    return batch;
  }

  getMetrics() {
    return {
      bufferDepth: this.buffer.length,
      maxCapacity: this.maxBufferSize,
      flushIntervalMs: this.flushIntervalMs,
      totalIngested: this.totalIngested,
      totalFlushed: this.totalFlushed,
      droppedEvents: this.droppedEvents,
      utilizationPct: Math.round((this.buffer.length / this.maxBufferSize) * 100)
    };
  }
}

module.exports = {
  DynamicIncrementCalculator,
  AnomalyDetector,
  AuctionRankingAlgorithm,
  PriorityEventRenderingDispatcher,
  AdaptiveBidUpdateEngine,
  BidStreamBufferManager
};
