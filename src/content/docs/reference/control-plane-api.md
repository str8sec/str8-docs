---
title: Control Plane API (v2.0)
description: HTTP API reference for str8-control-plane (control-plane-rs) and fleet-monitor covering fleet telemetry, HITL decisions, Active Response, and audit verification.
---

All control-plane routes enforce constant-time **Bearer token** validation (`FLEET_COMMAND_TOKEN` / `STR8_CP_TOKEN` / `ALERT_LOG_TOKEN` for service calls, or per-agent `poll_token` for endpoint callbacks) and scoped `soar_live_*` keys for M2M / MCP clients.

## 1. Fleet & endpoint telemetry

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/healthz` | Service liveness check |
| `GET` | `/metrics` | Prometheus 0.0.4 metrics exposition |
| `GET` | `/api/fleet` | List enrolled agents, online status, risk indicators, and Quarantine Vault summaries |
| `POST` | `/api/heartbeat` | Endpoint heartbeat + Quarantine Vault `manifest.json` sync (alias: `/api/agents/heartbeat`) |
| `POST` | `/api/events` | Ingest normalized security event into SQLite/PostgreSQL and mirror to `soar-indexer-rs` |
| `GET` | `/api/events` | Paginated server-side search (`q`, `severity`, `agent_id`, time window, triage status) |
| `POST` | `/api/ingest/falco` | Normalize and ingest Falco JSON runtime alerts (extracts priority, hostname, `proc.cmdline`, MITRE tags) |
| `POST` | `/api/ingest/suricata` | Normalize and ingest Suricata EVE JSON alerts (`alert.signature`, `signature_id`, severity, src/dest flow) |
| `POST` | `/api/ingest/generic` | Normalize and ingest generic external security webhooks (CrowdSec, OPNsense, custom detectors) |

## 2. Active Response command queue

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/api/commands` | Queue a containment or scan command (`quarantine`, `restore`, `sinkhole`, `unsinkhole`, `block_ip`, `unblock_ip`, `scan`) |
| `GET` | `/api/agents/commands` | Agent long-poll endpoint fetching queued commands for its `agent_id` |
| `POST` | `/api/agents/ack` | Agent execution acknowledgement (`succeeded` / `failed`) updating command and triage state |

## 3. HITL decision registry (`alert-log` & `control-plane-rs`)

| Method | Path | Purpose |
|---|---|---|
| `GET` / `POST` | `/log` | Read or record outbound alert delivery observability entries |
| `GET` | `/stats` | Aggregate alert and decision delivery statistics |
| `GET` / `POST` | `/decision/pending` | List or register pending `HIGH` / ambiguous HITL decisions |
| `POST` | `/decision/resolve` | Resolve a pending decision (`approve`, `acknowledge`, `false_positive`) |
| `POST` | `/decision/escalate` | Escalate overdue HITL decisions past the 15-minute SLA window |
| `GET` | `/decision/audit` | Query historical HITL resolution records |

## 4. Notifications, integrations & audit chain

| Method | Path | Purpose |
|---|---|---|
| `GET` / `POST` | `/api/settings/notifications` | Read (masked) or persist encrypted Slack, Discord, Teams, PagerDuty, and Webhook configs |
| `POST` | `/api/notifications/test` | Send a live connectivity test payload to a configured channel |
| `POST` | `/api/notifications/dispatch` | Fan out a security alert across enabled notification channels |
| `POST` | `/api/integrations/slack/interact` | Fail-closed HMAC-SHA256 receiver for Slack Block Kit interactive HITL clicks |
| `GET` | `/api/audit?verify=1` | Query audit log entries and verify SHA-256 hash chain integrity |
| `POST` | `/api/audit/verify` | Dedicated SHA-256 audit chain verifier (`control-plane-rs`) |

## Building `control-plane-rs` from source

```bash
# Default SQLite WAL backend
cargo test --manifest-path control-plane-rs/Cargo.toml

# PostgreSQL multi-node backend
cargo build --release --manifest-path control-plane-rs/Cargo.toml --features postgres
```
