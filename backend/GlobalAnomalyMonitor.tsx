// GlobalAnomalyMonitor.tsx — Next.js 14 React Dashboard Component
// Designed with Tailwind CSS & Lucide icons for Sovereign Noir UI aesthetics

"use client";

import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  Activity, 
  Database, 
  Cpu, 
  Globe, 
  Radio, 
  FileCheck, 
  Terminal, 
  AlertTriangle,
  RefreshCw,
  Copy,
  Check
} from 'lucide-react';

// ── TYPES & SCHEMAS ──────────────────────────────────────────────────────────

interface AnomalyEvent {
  event_id: string;
  timestamp: string;
  latitude: number;
  longitude: number;
  altitude: number;
  confidence: number;
  classification: string;
  alert_level: 'NONE' | 'ELEVATED' | 'CRITICAL' | 'SOVEREIGN';
  upi: number;
  intentionality: number;
  ipfs_cid: string;
}

const MOCK_EVENTS: AnomalyEvent[] = [
  {
    event_id: "AEO-7f41d9a2",
    timestamp: new Date().toISOString(),
    latitude: 36.2114,
    longitude: -117.8239,
    altitude: 14200,
    confidence: 0.94,
    classification: "PHYSICS_DEFYING_CONFIRMED",
    alert_level: "CRITICAL",
    upi: 9.2,
    intentionality: 0.89,
    ipfs_cid: "bafybeig4x7v2zgq9a1f3ka"
  },
  {
    event_id: "AEO-0b23e8c1",
    timestamp: new Date(Date.now() - 600000).toISOString(),
    latitude: 12.5192,
    longitude: 143.0811,
    altitude: 28400,
    confidence: 0.98,
    classification: "SOVEREIGN_TIER_EVENT",
    alert_level: "SOVEREIGN",
    upi: 10.0,
    intentionality: 0.95,
    ipfs_cid: "bafybeicgq9a1f3ka7x7v2z"
  },
  {
    event_id: "AEO-4f91ba32",
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    latitude: -22.9068,
    longitude: -43.1729,
    altitude: 8700,
    confidence: 0.74,
    classification: "ANOMALOUS_UNRESOLVED",
    alert_level: "ELEVATED",
    upi: 5.4,
    intentionality: 0.62,
    ipfs_cid: "bafybeid9a1f3ka7x7v2zgq4"
  }
];

export default function GlobalAnomalyMonitor() {
  const [events, setEvents] = useState<AnomalyEvent[]>(MOCK_EVENTS);
  const [selectedEvent, setSelectedEvent] = useState<AnomalyEvent>(MOCK_EVENTS[0]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [meshStatus, setMeshStatus] = useState({
    activeNodes: 57421,
    meshIntegrity: 99.7,
    pingsPerSec: "2.41M",
    threatLevel: "ELEVATED"
  });

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(field);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const alertColor = (level: string) => {
    switch (level) {
      case 'SOVEREIGN': return 'text-purple-400 border-purple-900 bg-purple-950/20';
      case 'CRITICAL': return 'text-red-400 border-red-950 bg-red-950/20';
      case 'ELEVATED': return 'text-amber-400 border-amber-950 bg-amber-950/20';
      default: return 'text-cyan-400 border-cyan-950 bg-cyan-950/20';
    }
  };

  return (
    <div className="min-h-screen bg-[#030303] text-gray-100 font-mono flex flex-col p-4 gap-4 selection:bg-cyan-500 selection:text-black">
      {/* Sovereign Header */}
      <header className="border border-zinc-800 bg-[#080808]/90 backdrop-blur p-4 rounded flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-cyan-500 animate-pulse" />
          <div>
            <h1 className="text-xl font-bold tracking-widest text-white font-sans uppercase">AETHER-OMEGA</h1>
            <p className="text-xs text-zinc-500 tracking-wider">PLANETARY ANOMALY OVERWATCH MATRIX</p>
          </div>
        </div>

        {/* Global Realtime Metrics */}
        <div className="flex flex-wrap items-center gap-6 text-xs">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-zinc-500" />
            <span className="text-zinc-500">NODES:</span>
            <span className="text-white font-semibold">{meshStatus.activeNodes.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-cyan-400" />
            <span className="text-zinc-500">MESH:</span>
            <span className="text-cyan-400 font-semibold">{meshStatus.meshIntegrity}%</span>
          </div>
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-amber-500" />
            <span className="text-zinc-500">INGESTION:</span>
            <span className="text-amber-500 font-semibold">{meshStatus.pingsPerSec}/S</span>
          </div>
          <div className={`px-2 py-1 border text-[10px] rounded tracking-widest ${alertColor(meshStatus.threatLevel)}`}>
            THREAT: {meshStatus.threatLevel}
          </div>
        </div>
      </header>

      {/* Main Grid Viewport */}
      <main className="grid grid-cols-1 lg:grid-cols-3 gap-4 flex-1">
        {/* Left Column: Live Event Feeds */}
        <section className="border border-zinc-800 bg-[#080808]/80 rounded p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
            <div className="flex items-center gap-2 text-sm text-white font-bold uppercase">
              <ShieldAlert className="w-4 h-4 text-red-500" />
              <span>Anomaly Feed</span>
            </div>
            <span className="text-[10px] text-zinc-500 animate-pulse">● LIVE CONNECTION</span>
          </div>

          <div className="flex-1 flex flex-col gap-2 overflow-y-auto max-h-[600px]">
            {events.map((ev) => (
              <div 
                key={ev.event_id}
                onClick={() => setSelectedEvent(ev)}
                className={`p-3 border rounded cursor-pointer transition-all duration-200 hover:border-cyan-500/50 ${
                  selectedEvent.event_id === ev.event_id 
                    ? 'border-cyan-500 bg-cyan-950/10' 
                    : 'border-zinc-800 bg-zinc-950/40'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-white font-semibold font-mono">{ev.event_id}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded border ${alertColor(ev.alert_level)}`}>
                    {ev.alert_level}
                  </span>
                </div>
                <div className="text-[11px] text-zinc-400 truncate mb-1">
                  {ev.classification}
                </div>
                <div className="flex items-center justify-between text-[10px] text-zinc-500">
                  <span>{ev.latitude.toFixed(4)}°, {ev.longitude.toFixed(4)}°</span>
                  <span>UPI: {ev.upi.toFixed(1)}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Center/Right Column: Live Deep-Dive details */}
        <section className="lg:col-span-2 border border-zinc-800 bg-[#080808]/80 rounded p-4 flex flex-col gap-4">
          <div className="border-b border-zinc-800 pb-2 flex items-center justify-between">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">ANOMALY ANALYTICS DETECTOR</h2>
            <span className="text-xs text-zinc-400 font-semibold">{selectedEvent.event_id}</span>
          </div>

          {/* Diagnostics Panels */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Coordinates & Physics */}
            <div className="border border-zinc-800 bg-zinc-950/40 p-4 rounded space-y-2 text-xs">
              <h3 className="text-zinc-400 font-bold uppercase border-b border-zinc-800 pb-1 mb-2">Kinetic Analysis</h3>
              <div className="flex justify-between"><span className="text-zinc-500">LOCATION:</span> <span className="text-white">{selectedEvent.latitude}°N, {selectedEvent.longitude}°E</span></div>
              <div className="flex justify-between"><span className="text-zinc-500">ALTITUDE:</span> <span className="text-white">{selectedEvent.altitude.toLocaleString()}m MSL</span></div>
              <div className="flex justify-between"><span className="text-zinc-500">CONFIDENCE:</span> <span className="text-cyan-400 font-bold">{(selectedEvent.confidence * 100).toFixed(0)}%</span></div>
              <div className="flex justify-between">
                <span className="text-zinc-500">UPI INDEX:</span>
                <span className="text-amber-500 font-bold">{selectedEvent.upi.toFixed(1)} / 10.0</span>
              </div>
              <div className="w-full bg-zinc-900 h-1.5 rounded overflow-hidden mt-2">
                <div className="bg-amber-500 h-full" style={{ width: `${selectedEvent.upi * 10}%` }} />
              </div>
            </div>

            {/* Signal & EM Integrity */}
            <div className="border border-zinc-800 bg-zinc-950/40 p-4 rounded space-y-2 text-xs">
              <h3 className="text-zinc-400 font-bold uppercase border-b border-zinc-800 pb-1 mb-2">SIGINT Processing</h3>
              <div className="flex justify-between"><span className="text-zinc-500">INTENTIONALITY:</span> <span className="text-white">{(selectedEvent.intentionality * 100).toFixed(0)}%</span></div>
              <div className="flex justify-between"><span className="text-zinc-500">DECRYPT GRAMMAR:</span> <span className="text-cyan-400">BASE-12 / CO-PRIME</span></div>
              <div className="flex justify-between"><span className="text-zinc-500">COMMUNICATION:</span> <span className="text-green-400 font-semibold">STRUCTURED</span></div>
              <div className="flex justify-between"><span className="text-zinc-500">TIME CAPTURED:</span> <span className="text-zinc-400 text-[10px]">{selectedEvent.timestamp}</span></div>
              <div className="w-full bg-zinc-900 h-1.5 rounded overflow-hidden mt-2">
                <div className="bg-cyan-500 h-full" style={{ width: `${selectedEvent.intentionality * 100}%` }} />
              </div>
            </div>
          </div>

          {/* Ledger & Immutability */}
          <div className="border border-zinc-800 bg-zinc-950/40 p-4 rounded space-y-3 text-xs">
            <h3 className="text-zinc-400 font-bold uppercase border-b border-zinc-800 pb-1 flex items-center gap-2">
              <Database className="w-4 h-4 text-zinc-500" />
              <span>Decentralized Ledger Hashes</span>
            </h3>
            <div className="flex items-center justify-between gap-4">
              <span className="text-zinc-500">IPFS CID:</span>
              <div className="flex items-center gap-2 bg-[#0c0c0c] border border-zinc-800 px-2 py-1 rounded max-w-md w-full justify-between">
                <code className="text-cyan-400 text-[10px] truncate">{selectedEvent.ipfs_cid}</code>
                <button 
                  onClick={() => handleCopy(selectedEvent.ipfs_cid, 'ipfs')} 
                  className="text-zinc-500 hover:text-white transition-colors"
                >
                  {copiedId === 'ipfs' ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
            <div className="text-[10px] text-zinc-500 flex items-center gap-2">
              <FileCheck className="w-3.5 h-3.5 text-green-500" />
              <span>Mathematical authenticity timestamped onto public distributed ledger. Data is immutable.</span>
            </div>
          </div>

          {/* Threat Monitor Warnings */}
          {selectedEvent.upi >= 8.0 && (
            <div className="border border-red-950 bg-red-950/15 p-3 rounded text-xs text-red-400 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block uppercase mb-1">OMEGA-RED THREAT PROFILE IN EFFECT</span>
                <span>Active coordinates violates classical Newtonian kinematics. Triggering global synchronization and sensor reallocation directives.</span>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
