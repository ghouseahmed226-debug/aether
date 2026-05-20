-- PROJECT AETHER-OMEGA ◈ TIMESCALEDB DATABASE SCHEMA
-- Designed for high-throughput sensor telemetry ingestion (5M pings/sec)
-- REQUIRES: TimescaleDB Extension

CREATE EXTENSION IF NOT EXISTS timescaledb CASCADE;

-- 1. NODES TABLE (Global Eye Swarm Infrastructure)
CREATE TABLE IF NOT EXISTS nodes (
    node_id VARCHAR(64) PRIMARY KEY,
    tier INT NOT NULL CHECK (tier BETWEEN 0 AND 5),
    hardware_spec JSONB NOT NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'ACTIVE',
    last_ping TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. TELEMETRY STREAM HYPERTABLE (TimescaleDB Optimized)
CREATE TABLE IF NOT EXISTS telemetry_stream (
    time TIMESTAMP WITH TIME ZONE NOT NULL,
    node_id VARCHAR(64) NOT NULL REFERENCES nodes(node_id) ON DELETE CASCADE,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    altitude DOUBLE PRECISION NOT NULL, -- meters MSL
    heading REAL,
    velocity REAL, -- meters/sec
    magnetometer_delta REAL, -- picoTesla deviation
    infrasound_pa REAL, -- Pascals pressure
    gravity_gradient REAL, -- micro-g deviation
    rf_intensity REAL, -- dBm
    ambient_lux REAL,
    cpu_utilization SMALLINT, -- percentage
    battery_level SMALLINT -- percentage
);

-- Convert to hypertable partitioned by time (7-day intervals)
SELECT create_hypertable('telemetry_stream', 'time', chunk_time_interval => INTERVAL '7 days', if_not_exists => TRUE);

-- Create composite index for spatial-temporal geospatial queries
CREATE INDEX IF NOT EXISTS idx_telemetry_node_time ON telemetry_stream(node_id, time DESC);
CREATE INDEX IF NOT EXISTS idx_telemetry_spatial ON telemetry_stream(latitude, longitude, time DESC);

-- Enable TimescaleDB data compression for historical partitions
ALTER TABLE telemetry_stream SET (
    timescaledb.compress,
    timescaledb.compress_segmentby = 'node_id',
    timescaledb.compress_orderby = 'time DESC'
);

-- Add compression policy (compress chunks older than 14 days)
SELECT add_compression_policy('telemetry_stream', INTERVAL '14 days', if_not_exists => TRUE);

-- 3. EVENTS TABLE (Verified Anomalies)
CREATE TABLE IF NOT EXISTS events (
    event_id VARCHAR(64) PRIMARY KEY,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    altitude DOUBLE PRECISION NOT NULL,
    confidence_score DOUBLE PRECISION NOT NULL CHECK (confidence_score BETWEEN 0.0 AND 1.0),
    classification VARCHAR(48) NOT NULL,
    public_alert_level VARCHAR(24) NOT NULL DEFAULT 'NONE',
    unknown_propulsion_index REAL DEFAULT 0.0,
    intentionality_score REAL DEFAULT 0.0,
    ipfs_cid VARCHAR(128),
    arweave_txid VARCHAR(128),
    eth_merkle_root VARCHAR(66),
    raw_payload JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_events_time ON events(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_events_spatial ON events(latitude, longitude);

-- 4. AGENT VERDICTS (LangGraph Sovereign Council Reasoning Output)
CREATE TABLE IF NOT EXISTS agent_verdicts (
    verdict_id BIGSERIAL PRIMARY KEY,
    event_id VARCHAR(64) NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
    agent_name VARCHAR(32) NOT NULL,
    confidence_score DOUBLE PRECISION NOT NULL CHECK (confidence_score BETWEEN 0.0 AND 1.0),
    verdict_payload JSONB NOT NULL,
    processing_time_ms BIGINT,
    has_dissented BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_verdicts_event ON agent_verdicts(event_id);

-- 5. PUBLIC SUBMISSIONS (Crowdsourcing Gateway)
CREATE TABLE IF NOT EXISTS public_submissions (
    submission_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    uploader_ip_hash VARCHAR(64) NOT NULL,
    metadata JSONB NOT NULL, -- Device info, file path, original metadata
    deepfake_score REAL CHECK (deepfake_score BETWEEN 0.0 AND 1.0), -- GEMINI Authenticity rating
    pixel_continuity_passes BOOLEAN DEFAULT TRUE,
    compression_anomaly_score REAL,
    is_hoax BOOLEAN DEFAULT FALSE,
    verdict VARCHAR(24) NOT NULL DEFAULT 'PENDING_AUDIT',
    audit_event_id VARCHAR(64) REFERENCES events(event_id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_submissions_status ON public_submissions(verdict);
