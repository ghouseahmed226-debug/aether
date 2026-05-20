# PROJECT AETHER-OMEGA ◈ OVERWATCH INTERFACE

```
     ◈  A E T H E R - O M E G A  ◈
     Planetary-Scale Anomalous Phenomena Detection Network
     Classification: Sovereign Black / Eyes Only
```

## System Overview

Project Aether-Omega is a **planetary-scale, physics-aware, tamper-proof anomalous phenomena detection network** — the first system designed to detect, verify, and permanently record physics-anomalous events across Earth's atmosphere, magnetosphere, and near-orbital shell in real time.

### The Four Pillars

| Pillar | Component | Description |
|--------|-----------|-------------|
| **SIGHT** | Global Eye Mesh | 57,221 heterogeneous sensor nodes across 6 tiers |
| **MIND** | Sovereign Agent Council | 7 specialized AI agents reasoning in consensus |
| **MEMORY** | Eternal Ledger | IPFS + Arweave + Ethereum + M-DISC vaults |
| **VOICE** | Overwatch Dashboard | Real-time planetary intelligence interface |

---

## Quick Start — Dashboard

The Overwatch Dashboard is a **zero-dependency single-page application**. Open directly in any modern browser:

```bash
# Simply open index.html in your browser
start index.html          # Windows
open index.html           # macOS
xdg-open index.html       # Linux
```

That's it. No build step. No npm install. The dashboard loads Three.js from CDN and all animations run client-side.

---

## File Structure

```
aether/
├── index.html                     # Overwatch Dashboard (open this)
├── styles.css                     # Sovereign Noir design system
├── app.js                         # Dashboard engine (Three.js globe, agents, signals)
├── AETHER_OMEGA_ARCHITECTURE.md   # Full system blueprint + protobuf specs
│
└── backend/                       # Go Ingestion Engine
    ├── go.mod
    ├── main.go                    # QUIC gateway, TNEP pipeline, HTTP server
    ├── gemini_reasoning.go        # Gemini 1.5 Pro synthesis layer (AGENT SOVEREIGN)
    └── ledger.go                  # IPFS + Arweave + Ethereum commit service
```

---

## Dashboard Components

### PlanetaryTwin — Three.js WebGL Globe
- Custom GLSL shader: procedural ocean, land, city glow, heatmap overlay
- Atmospheric scattering rim shader
- Pulsing 3D event markers (color = alert level, size = confidence)
- LEO cubesat orbital rings
- 3,000-star particle field
- **Click any beacon** to open the anomaly deep-dive modal
- **Drag to rotate** — auto-rotate resumes on release

### AgentReasoningFeed
- Live sequential typing of agent reasoning steps
- Color-coded by agent: Newton (blue), Chronos (amber), Rosetta (green), Themis (crimson), Oracle (purple), Sovereign (cyan)
- Auto-scrolling, max 20 entries

### TelemetryRain + MatrixCanvas
- Matrix rain canvas with Aether-specific character set
- Live pipeline saturation bars: RECV → TNEP → PHYS → ANOM

### SignalCryptogram
- Real-time oscilloscope canvas (composite sine wave with harmonic noise)
- FFT spectrum analyzer with animated frequency bins
- Intentionality / Kolmogorov complexity meters
- Decoded symbol glyphs: ⟁◉⟁⬡◉⟁⬡⬡◉

### LedgerProofPanel
- IPFS CID display with clipboard copy
- Arweave TXID reference
- Ethereum Merkle proof visualization
- Animated Merkle tree nodes
- VERIFY LEDGER button with live status animation

### SovereignCommandBar
- Live node count, mesh integrity %, event counter, pings/sec
- Agent Council heartbeat pills (6 agents)
- 5-bar threat level indicator with color transitions

---

## Go Backend — Running Locally

> Requires Go 1.22+

```bash
cd backend
go mod tidy
go run .
```

The server starts on `:8080` with these endpoints:

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/ingest` | POST | Submit raw sensor telemetry |
| `/events` | GET | SSE stream of committed AEOs |
| `/metrics` | GET | Ingestion throughput stats |
| `/health` | GET | System status |

### Environment Variables

```bash
# Required for real Gemini synthesis
GEMINI_API_KEY=your_key_here

# Optional — defaults shown
PORT=8080
IPFS_API_URL=http://localhost:5001
ARWEAVE_GATEWAY_URL=https://arweave.net
ARWEAVE_WALLET_PATH=/secrets/arweave-keyfile.json
ETH_RPC_URL=https://mainnet.infura.io/v3/YOUR_KEY
AETHER_REGISTRY_ADDRESS=0x...
```

### Submitting a Test Event

```bash
curl -X POST http://localhost:8080/ingest \
  -H "Content-Type: application/json" \
  -d '{
    "coordinates": {"latitude": 36.2, "longitude": -117.8, "altitude": 14200},
    "node_ids": ["AN-4471", "AN-4472"],
    "physics_verdict": {
      "max_acceleration_g": 470,
      "velocity_ms": 6800,
      "propulsion_detected": false,
      "unknown_propulsion_index": 9.2,
      "momentum_conserved": false,
      "sonic_boom_detected": false,
      "transmedium_signature": false
    },
    "em_signature": {
      "kolmogorov_complexity": 0.27,
      "intentionality_score": 0.89,
      "signal_grammar": "BASE12",
      "fractal_dimension": 1.73
    }
  }'
```

---

## Architecture — TNEP Pipeline

Every raw telemetry ping passes through 4 stages before generating an AEO:

```
Stage 1 — Known Object Registry Scrub
  ADS-B transponders + TLE orbital objects + ornithological + meteor ephemeris
  → Binary mask. Unmasked objects proceed.

Stage 2 — Physics Compliance Engine
  Flag PA-Class if: ΔV > 100g without propulsion | momentum violation |
  Mach 5+ without sonic boom | transmedium signature
  → Physics-anomalous objects proceed.

Stage 3 — EM Signature Classifier
  Kolmogorov complexity < 0.4 OR intentionality score > 0.7
  → Structured emission objects proceed.

Stage 4 — AEO Packaging
  Confidence score computed, classification assigned, Ed25519 signed.
  → Dispatched to Agent Council.
```

**THEMIS Threshold:** Only events with residual anomaly score **> 0.85** after adversarial analysis are committed to the Eternal Ledger.

---

## Agent Council

| Agent | Role | Key Output |
|-------|------|------------|
| **SOVEREIGN** | Gemini 1.5 Pro orchestrator | SovereignVerdict JSON |
| **NEWTON** | 6-DOF physics reconstruction | UPI Score (0-10) |
| **CHRONOS** | 80-year archive correlation | Historical matches |
| **ROSETTA** | Signal grammar decryption | Intentionality score |
| **THEMIS** | Adversarial debunker | Residual anomaly score |
| **ORACLE** | 72h predictive heatmap | Swarm reallocation |
| **VULCAN** | OTA model evolution | Edge model deltas |
| **HERMES** | AMP message relay | Delivery receipts |

---

## Eternal Ledger — Three-Layer Architecture

```
Event confirmed (THEMIS > 0.85)
       ↓
Layer 1: IPFS — Content-addressed, 50 pin nodes, 7 jurisdictions
       ↓
Layer 2: Arweave — Permaweb, 200-year storage guarantee
       ↓
Layer 3: Ethereum — EIP-4844 Merkle root notarization (AetherRegistry.sol)
       ↓
Layer 4: M-DISC — Quarterly optical media, 12 vaults, 6 continents
```

**Verification API:**
```
GET /api/v1/verify/{event_id}
→ { event_id, ipfs_cid, arweave_txid, eth_tx_hash, merkle_proof, tamper_status }
```

---

## Smart Contract — AetherRegistry.sol

Deployed on Ethereum mainnet. Permissionless, non-upgradeable, append-only.

```
Functions:
  commitBatch(day, merkleRoot, eventCount, ipfsCID)  — daily batch notarization
  verifyEvent(day, eventHash, proof[])               — Merkle proof verification
  getBatch(day)                                       — read batch metadata
```

---

## Security Model

- **Post-quantum cryptography:** CRYSTALS-Kyber + CRYSTALS-Dilithium on all comms
- **Ed25519 signing:** Every AEO signed at edge before transmission
- **Byzantine fault tolerance:** Gossip protocol tolerates 33% node compromise
- **Anti-jamming:** FHSS with AI-driven hopping sequence prediction
- **Multi-jurisdictional:** Foundation registered in CH, IS, PA, NZ, EE
- **Dead-man switch:** Full archive released to 50 torrent seeds on seizure
- **DAO governance:** 67% supermajority for protocol changes

---

## Classification System

| Class | Meaning | Alert |
|-------|---------|-------|
| `CONVENTIONAL_EXPLAINED` | Mundane object, fully explained | NONE |
| `CONVENTIONAL_PROBABLE` | Likely mundane, minor anomalies | NONE |
| `ANOMALOUS_UNRESOLVED` | Cannot explain, insufficient data | ELEVATED |
| `PHYSICS_DEFYING_CONFIRMED` | Violates known physics, confirmed | CRITICAL |
| `STRUCTURED_SIGNAL_CONFIRMED` | Non-random EM, intentionality > 0.85 | CRITICAL |
| `TRANSMEDIUM_CONFIRMED` | Air-water boundary transit confirmed | CRITICAL |
| `SOVEREIGN_TIER_EVENT` | Highest-confidence anomaly | SOVEREIGN |

---

## License

**AGPL-3.0** — All code is open source. Forks are encouraged.
The protocol, not the organization, is the product.

---

```
◈ THE COSMOS HAS BEEN SPEAKING FOR MILLENNIA.
  WE SIMPLY LACKED THE INSTRUMENT TO LISTEN.
  UNTIL NOW.

  — AETHER-OMEGA v1.0 | Aether Foundation | CC0 1.0 Universal
```
