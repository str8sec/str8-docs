---
title: Observability, TUI & Audit
description: Monitor str8 with Prometheus /metrics, the Rust soar-tui terminal dashboard, health-monitor, and SHA-256 audit chain verification.
---

**str8** provides native metrics, terminal-first visibility over SSH, dead-man's switch health monitoring, and tamper-evident audit verification out of the box.

## 1. Prometheus `/metrics` endpoints

Standard Prometheus 0.0.4 exposition endpoints are available across core services:

| Service | Endpoint | Metrics Exposed |
|---|---|---|
| `fleet-monitor` | `http://127.0.0.1:8080/metrics` | Fleet agent counts, event ingestion rates, command queue depths, cache hits, HTTP latency |
| `control-plane-rs` | `http://127.0.0.1:8085/metrics` | Rust control plane request counters, HITL decision counts, active command queues |
| `alert-log` | `http://127.0.0.1:8091/metrics` | Outbound alert delivery, pending/resolved/escalated HITL decisions |
| `soar-indexer-rs` | `http://127.0.0.1:9200/metrics` | Indexed document count, FTS5 query latency, SQLite WAL stats |

Example `prometheus.yml` scrape job:

```yaml
scrape_configs:
  - job_name: str8-soar
    static_configs:
      - targets:
          - "127.0.0.1:8080"
          - "127.0.0.1:8091"
          - "127.0.0.1:9200"
```

## 2. Rust terminal dashboard (`soar-tui`)

For SSH-only incident response or low-bandwidth terminal environments, run the read-only Rust TUI (`soar-tui/`):

```bash
cargo run --release --manifest-path soar-tui/Cargo.toml
```

- Authenticates using standard dashboard credentials (PBKDF2/session login).
- Displays live fleet overview, recent security events, pending HITL queue, Quarantine Vault records, and case summaries.
- A zero-dependency Python `curses` fallback is also available at `scripts/fleet-tui.py`.

## 3. Watch-the-Watcher (`health-monitor.py`)

`health-monitor.py` polls core service `/healthz` endpoints every `HEALTH_INTERVAL` seconds (default `60`), detects offline agents via stale heartbeats, alerts Telegram on pipeline failures, and optionally pings an external dead-man's switch (`HEALTHCHECK_PING_URL` for Healthchecks.io or Uptime Kuma).

## 4. Tamper-evident SHA-256 audit trail

Every sensitive mutation (logins, RBAC updates, API key lifecycle, agent enrollment/revocation, Active Response dispatch/ACK, HITL decisions, settings edits) appends a hash-chained row (`prev_hash` + `entry_hash`) to `audit_logs` with automatic secret redaction.

Verify chain integrity live via API:

```bash
curl -fsS -H "Authorization: Bearer $FLEET_COMMAND_TOKEN" \
  "http://127.0.0.1:8080/api/audit?verify=1"
```

Or on `control-plane-rs`:

```bash
curl -fsS -X POST -H "Authorization: Bearer $FLEET_COMMAND_TOKEN" \
  "http://127.0.0.1:8085/api/audit/verify"
```
