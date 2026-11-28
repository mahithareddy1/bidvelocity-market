# BidVelocity Marketplace — Real-Time Distributed Bidding & Auction Clearance Engine

A high-performance, real-time distributed bidding and auction clearance engine engineered for mission-critical digital, compute, and physical asset marketplaces.

---

## ⚡ The 7 Core Algorithms

| # | Algorithm Name | Telugu Purpose / Mechanism | Mathematical / Operational Implementation |
|---|----------------|----------------------------|---------------------------------------------|
| **1** | **Adaptive Bid Update Algorithm** | *Incoming bid events ni intelligently process chesi dashboard lo current price, bidder and status update chesthundi.* | Monotonic sequence validation (`seq_k > seq_{k-1}`), dynamic price boundaries (`P_new >= P_curr + BaseIncrement`), soft anti-snipe clock extension (`+30s` if `t_rem < 30s`), and atomic state machine transitions (`ACTIVE` ➔ `EXTENDED` ➔ `CLEARING` ➔ `CLEARED`). |
| **2** | **Priority-Based Event Rendering Algorithm** | *Highest bid, auction closure, and bid rejection lanti critical updates ki UI priority isthundi.* | Multi-tier priority queue (`P0` = Auction Clearance / Settlement, `P1` = Highest Bid / Conflict Rejection, `P2` = Anomaly Alert, `P3` = Routine Stream, `P4` = Telemetry). High-priority events (`P0`/`P1`) bypass buffering for instantaneous zero-latency DOM render. |
| **3** | **Auction Activity Anomaly Visualization Algorithm** | *Unusual bidding patterns ni graph and activity indicators dwara highlight chesthundi.* | 15-second sliding window velocity analyzer (`V = Δbids / Δt`). Real-time detection of cyclic shill collusion between alternating accounts, sniper collision storms in final seconds, and abnormal price step-jumps (`>100%`). Rendered via an interactive HTML5 Canvas sparkline. |
| **4** | **Dynamic Bid Increment Suggestion Algorithm** | *Current price, configured bid increment and user-selected amount base chesi next valid bid suggestions chupisthundi.* | Tiered price brackets (`<$1k` = $25, `<$25k` = $250, `<$100k` = $1,000, `≥$500k` = $10,000) scaled by auction velocity multiplier (`1.5x` to `2.0x`). Generates 4 dynamic chips: *Min Valid (+1x)*, *Power Step (+2x)*, *Market Buster (+5x)*, and *Psychological Target (Clean Round)*. |
| **5** | **Auction Ranking Algorithm** | *Active auctions ni closing time, activity, user filters and current status base chesi sort chesthundi.* | Multi-factor composite clearance scoring:$$\text{Score} = 0.40 \cdot U(t) + 0.35 \cdot V_{bids} + 0.25 \cdot L_{reserve} - \text{AnomalyPenalty}$$Urgency decay $U(t) = \frac{1000}{\log_{10}(t + 10) \cdot 100}$ prioritizes auctions nearing clearance. |
| **6** | **Optimistic UI with Rollback Algorithm** | *User bid submit chesinappudu temporary response chupinchi, server rejection vachinappudu previous UI state restore chesthundi.* | Captures atomic snapshot `{price, highestBidder, sequence, balance}`. Applies speculative UI update immediately. Upon cluster consensus (HTTP 200 / WS ACK), commits permanently; upon conflict (HTTP 409 / Outbid), rolls back state atomically with a visual card shake and explanatory rejection banner. |
| **7** | **Bid Stream Buffering Algorithm** | *Rapid bid updates ni buffer chesi UI rendering overload avvakunda controlled updates ga display chesthundi.* | High-throughput ring buffer with 80ms micro-batch flushing tied to `requestAnimationFrame` (RAF). Prevents React/DOM thread lock during high-frequency trading bot floods (50+ bids/sec) while strictly preserving complete authoritative ledger history. |

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    subgraph Distributed Marketplace Clients
        A1[React 19 Frontend Terminal]
        A2[Simulated HFT Trading Bots]
        A3[Whale & Sniper Bidders]
    end

    subgraph Clearance Gateway & Ingestion
        GW[WebSocket / REST Ingestion Gateway]
        ALG7[Alg-7: Bid Stream Buffer 80ms]
        ALG2[Alg-2: Priority Classifier P0-P4]
    end

    subgraph Authoritative Clearance Engine
        ALG1[Alg-1: Adaptive Bid Update State Machine]
        ALG4[Alg-4: Dynamic Increment Calculator]
        ALG3[Alg-3: Anomaly & Shill Detector]
        ALG5[Alg-5: Multi-Factor Auction Ranker]
        LEDGER[(Cryptographic Clearance Ledger)]
    end

    subgraph Client State & Rollback Engine
        ALG6[Alg-6: Optimistic UI & Snapshot Rollback]
    end

    A1 -->|Optimistic Bid Dispatch| ALG6
    ALG6 -->|Network Bid| GW
    A2 -->|High-Frequency Ticks| GW
    A3 -->|Sniper Flood / Injections| GW

    GW --> ALG2
    ALG2 -->|P0/P1 Instant Bypass| ALG1
    ALG2 -->|P2/P3/P4 Buffered| ALG7
    ALG7 --> ALG1

    ALG1 --> ALG4
    ALG1 --> ALG3
    ALG1 --> ALG5
    ALG1 --> LEDGER

    ALG1 -->|Cluster ACK / Rejection| ALG6
    ALG1 -->|Real-Time Broadcast| A1
```

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- Node.js (v18+)
- npm (v9+)

### 2. Start the Distributed Clearance Engine

To start the full-stack server (serving both the REST/WebSocket Engine and the production React client):
```bash
npm start
```
The server will boot on:
- **Web Terminal**: [http://localhost:5001](http://localhost:5001)
- **WebSocket Gateway**: `ws://localhost:5001/ws`

### 3. Development Mode (Optional)
To run client with Vite Hot-Module Replacement (HMR):
```bash
# Terminal 1: Backend
npm run server

# Terminal 2: Frontend
npm run client
```
- Vite Dev Server: [http://localhost:3000](http://localhost:3000) (Proxied to backend port 5001)

---

## 🎮 Interactive Demonstration Features

1. **Test Optimistic UI & Rollback (Algorithm 6)**:
   - Check the **"Simulate Network Conflict (Test Alg-6 Rollback)"** checkbox.
   - Click any bid suggestion or place a custom bid.
   - Watch the UI speculatively update, receive the HTTP 409 rejection from the clearance engine, shake the card, and cleanly restore the exact previous snapshot with a detailed error toast.
2. **Test Anomaly Visualizer (Algorithm 3)**:
   - Click **"Shill Collusion"** to trigger a real-time alternating bid flood between colluding bot accounts.
   - Click **"Sniper Storm"** to trigger last-second sniper bots.
   - Observe the live Canvas sparkline, anomaly score gauge, and pattern recognition alerts.
3. **Test Dynamic Increments (Algorithm 4)**:
   - Notice the 4 suggestion chips recalculate based on the current price tier and real-time velocity multiplier.
4. **Test Auction Ranking (Algorithm 5)**:
   - Watch auctions shift rank in real time as urgency decays ($t \to 0$) and liquidity targets are cleared.
5. **Inspect the 7 Algorithms Blueprint**:
   - Click the **"7 Core Algorithms"** button in the top navigation bar to open the full modal detailing each algorithm's Telugu specification and technical mechanics.
