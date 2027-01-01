---
title: Environment Variables
description: Complete reference of .env configuration variables for str8 self-host, authentication, AI/Threat Intel, and control-plane-rs.
---

Runtime secrets live strictly in `.env` (`chmod 600`, gitignored). Generate strong random tokens (minimum 32 characters) with `openssl rand -hex 32`.

## Public URLs & runtime mode

| Variable | Default / Example | Description |
|---|---|---|
| `PUBLIC_SOAR_URL` | `https://str8.yourcompany.com` | Public base URL of the Web Console |
| `PUBLIC_ENROLL_URL` | `https://str8.yourcompany.com` | Public base URL for `/install` and agent callbacks |
| `WAZUH_ENABLED` | `false` | `false` runs the Native Rust Core (`soar-indexer-rs`); `true` enables legacy Wazuh |
| `SOAR_INDEXER_SYNC` | `auto` | Mirrors events into `soar-indexer-rs` (`:9200`) |
| `TRUST_PROXY_IP_HEADERS` | `false` | Set `true` only behind a trusted reverse proxy (such as Caddy) setting `X-Real-IP` / `X-Forwarded-For` |
| `DASHBOARD_ALLOWED_ORIGINS` | `http://localhost:3000,...` | Comma-separated origin allowlist for CSRF checks |

## Security, authentication & encryption

| Variable | Description |
|---|---|
| `FLEET_COMMAND_TOKEN` | Shared Bearer secret between Dashboard/Orchestrator and Control Plane (min 32 chars); also authenticates `POST /api/ingest/{falco,suricata,generic}` alongside scoped M2M keys |
| `SOAR_SETTINGS_ENCRYPTION_KEY` | Encryption-at-rest key for AI/TI/Notification keys stored in SQLite (min 32 chars) |
| `ALERT_LOG_TOKEN` | Fail-closed Bearer token for `alert-log` / `control-plane-rs` HITL decision registry |
| `SOAR_WEBHOOK_SECRET` | Shared webhook secret verifying `soar-agent` and `tg-callback-poller` requests |
| `FLEET_WEB_FIRST_RUN_SETUP` | Enables `/api/auth/setup` strictly when the `users` table is empty |
| `ALLOW_LEGACY_TOKEN_LOGIN` | `false` by default; disables legacy static token login in favor of RBAC + TOTP MFA |
| `CF_ACCESS_TEAM_DOMAIN` / `CF_ACCESS_AUD` | Enables cryptographic Cloudflare Access RS256 JWKS verification |
| `STR8_CLOUD_HANDOFF_SECRET` | Optional fail-closed secret enabling `/api/auth/cloud-handoff` for managed tenants |

## Unified Rust Control Plane (`control-plane-rs`)

| Variable | Description |
|---|---|
| `STR8_CP_BIND` | Bind address and port for `str8-control-plane` (default `127.0.0.1:8085`) |
| `STR8_CP_DATABASE_URL` | `sqlite:///state/control-plane.db` (default) or `postgres://user:pass@host/db` (`--features postgres`) |
| `STR8_CP_TOKEN` | Bearer token (falls back to `FLEET_COMMAND_TOKEN` or `ALERT_LOG_TOKEN`) |
| `STR8_CP_LEGACY_UPSTREAM` | Optional upstream URL (for example `http://127.0.0.1:8080`) for strangler-fig route forwarding |
| `FLEET_AGENT_POLL_TOKENS_JSON` | JSON map of `{"agent_id": "poll_token"}` for authenticated agent polling |

## Endpoint agent (`soar-agent`)

| Variable | Description |
|---|---|
| `SOAR_STATIC_RULES` | Path to custom `.json` or `.yar`/`.yara` static rule file or directory (`--static-rules`) |
| `SOAR_SIGMA_RULES` | Path to Sigma YAML (`.yml`/`.yaml`) `process_creation` rule file or directory (`--sigma-rules`, rule `110100`) |
| `SOAR_EBPF_ENABLED` | Set to `1` to opt into Linux `aya` eBPF kernel probes (`--ebpf`, requires `--features ebpf`) |
| `SOAR_ALLOW_PRIVATE_IP_BLOCK` | `0`/`false` by default; set to `1` only if `block_ip` must be allowed to target RFC1918 private LAN addresses |

## Notifications, Threat Intel & Observability

| Variable | Description |
|---|---|
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | Telegram bot credentials for HITL alerts and health monitoring |
| `TELEGRAM_ALLOWED_CHAT_IDS`, `TELEGRAM_ALLOWED_USER_IDS` | Fail-closed allowlists restricting who can trigger Telegram HITL buttons |
| `GSB_API_KEY`, `URLSCAN_API_KEY`, `MALWAREBAZAAR_API_KEY`, `OTX_API_KEY` | Optional external Threat Intel API keys (also configurable via Dashboard Settings) |
| `GEMINI_API_KEY` | Optional initial LLM key (multi-provider keys can also be added via Dashboard Settings) |
| `HEALTH_INTERVAL`, `HEALTHCHECK_PING_URL` | Health polling interval (default `60` s) and optional external dead-man's switch URL |
| `FLEET_EVENTS_RETENTION_DAYS`, `FLEET_EVENTS_MAX_ROWS` | SQLite retention policy (defaults `90` days, `200000` rows) |
