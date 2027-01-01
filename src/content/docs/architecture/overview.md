---
title: System Architecture
description: Four-layer technical architecture of str8 v2.1.0 across endpoint telemetry, Rust orchestration, control plane, and governance interfaces.
---

**str8** decouples endpoint sensing, workflow orchestration, durable control-plane state, and analyst interfaces into four independent layers.

![str8 SOAR Architecture Diagram](/images/arsitektur-soar.png)

## 1. Four architectural layers

| Layer | Components | Responsibilities |
|---|---|---|
| **Endpoint Fleet** | `soar-agent` (Rust `agent-rs/`), optional legacy Wazuh Agent | FIM (`~/Downloads`, `~/Desktop`, USB), ransomware canaries, local static & YARA detection (`100020-100026`), Sigma YAML (`110100`) + Windows Sysmon & Linux `/proc` process-chain rules (`110001-110055`), optional Linux `aya` eBPF sensor (`110060-110062`), streaming SHA-256 hashing, Quarantine Vault + manifest sync, DNS sinkhole, firewall `block_ip`, `14-20 ms` command ACKs. |
| **Orchestration & AI** | `str8-flow` (`:7700`), Multi-Provider AI Engine, `soar_mcp_server.py` | Native Rust workflow execution (`5.49 MiB` idle RAM) over declarative `soar-flow-workflows/`, dynamic Primary + Fallback LLM routing, and JSON-RPC 2.0 MCP exposure for external AI agents. |
| **Control Plane & Indexer** | `control-plane-rs` (`str8-control-plane`), `fleet-monitor` (`:8080`), `soar-indexer-rs` (`:9200`), `misp-index` (`:8090`), `alert-log` (`:8091`) | SQLite WAL (or PostgreSQL in `control-plane-rs`) event store, differential-TTL verdict cache, persistent Active Response command queue, OpenSearch-compatible FTS5 indexer (`39.57 MiB` RAM), CIRCL MISP OSINT sync, RBAC, M2M keys, and SHA-256 hash-chained audit logs. |
| **Dashboard & HITL** | Next.js 16.5 WUI (`:3000`), `soar-tui` (Rust), Telegram/Slack/Discord/Teams/PagerDuty adapters | SOC Console, `/install` portal, read-only SSH terminal dashboard, and interactive bidirectional HITL approvals with 15-minute SLA escalation. |

## 2. End-to-end incident pipeline

1. **Endpoint Detection**: `soar-agent` detects a new or modified file, suspicious static artifact, or malicious process chain. It computes a streaming SHA-256 hash locally and posts a lightweight 1-2 KB metadata payload to `str8-flow`.
2. **Noise Filtering & Deduplication**: Temporary browser staging files (`*.part`, `*.crdownload`), 0-byte files, post-quarantine deletes, and 5-minute duplicates are dropped before touching external API quotas.
3. **Multi-Source Threat Intel Consensus**: Hashes and URLs hit the SQLite differential-TTL verdict cache first (7 days malicious, 24 hours clean, 6 hours unknown), then query VirusTotal, MalwareBazaar, local MISP OSINT, AlienVault OTX, Google Safe Browsing, and URLScan.io.
4. **Contextual AI Triage**: The active LLM synthesizes structured reasoning, MITRE ATT&CK technique IDs, and containment advice. If the primary provider fails or times out, routing automatically fails over to the configured fallback model.
5. **Tiered Containment**: `CRITICAL` high-confidence detections trigger autonomous `quarantine` or `sinkhole` commands; `HIGH` or ambiguous events enter the HITL queue; `INFO`/`BENIGN` artifacts log silently.
6. **Observability & Forensics**: Telemetry persists to SQLite (`events.db`), mirrors asynchronously to `soar-indexer-rs`, exposes Prometheus `/metrics`, and reconciles Quarantine Vault state on every heartbeat.

## 3. Unified Rust Control Plane (`v2.0+`)

Introduced in `v2.0.0` and extended in `v2.1.0` with universal external alert ingestion (`/api/ingest/{falco,suricata,generic}`), [`control-plane-rs/`](https://github.com/str8sec/str8/tree/main/control-plane-rs) (`str8-control-plane`, default `127.0.0.1:8085`) consolidates the hot-path endpoints of `fleet-monitor.py` and 100% of `alert-log.py` into a single Axum binary with pluggable storage:

- **SQLite WAL (`sqlite:///...`)**: Default zero-dependency backend for single-node self-hosting.
- **PostgreSQL (`--features postgres`)**: Multi-node HA and `str8-cloud` backend with SQL migrations (`migrations/postgres/001_init.sql`).
- **Strangler-fig proxy (`STR8_CP_LEGACY_UPSTREAM`)**: Forwards unmigrated WUI/SSO routes transparently to `fleet-monitor.py` during staged cutovers.
