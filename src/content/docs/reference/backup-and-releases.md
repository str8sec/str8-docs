---
title: Backup, Restore & Releases
description: Volume backup and restore procedures for self-hosted str8 stacks, test verification, and release provenance.
---

## 1. Backing up a self-host stack

All persistent state in a default `/opt/str8` deployment resides in `.env` and three Docker named volumes (`str8_state`, `str8_indexer_data`, `str8_flow_data`).

Stop containers briefly to capture a clean SQLite WAL snapshot:

```bash
cd /opt/str8
docker compose down
mkdir -p /opt/str8-backups && cp .env /opt/str8-backups/.env

PROJECT="$(basename "$PWD")"
for vol in str8_state str8_indexer_data str8_flow_data; do
  docker run --rm \
    -v "${PROJECT}_${vol}:/src:ro" \
    -v /opt/str8-backups:/dst alpine \
    tar -czf "/dst/${vol}.tar.gz" -C /src .
done

docker compose up -d
```

## 2. Restoring onto a fresh host

```bash
# 1. Generate compose files without starting services
curl -fsSL https://raw.githubusercontent.com/str8sec/str8/main/deploy/selfhost/install.sh \
  | sudo bash -s -- --no-start --version 2.1.0

# 2. Restore .env and named volumes
cp /opt/str8-backups/.env /opt/str8/.env && chmod 600 /opt/str8/.env
cd /opt/str8 && docker compose create

PROJECT="$(basename "$PWD")"
for vol in str8_state str8_indexer_data str8_flow_data; do
  docker run --rm \
    -v "${PROJECT}_${vol}:/dst" \
    -v /opt/str8-backups:/src alpine \
    tar -xzf "/src/${vol}.tar.gz" -C /dst
done

docker compose up -d
```

## 3. Release history highlights

- **`v2.1.0`**: Pure-Rust YARA (`.yar`/`.yara`) and Sigma YAML (`process_creation`, `110100`) rule loaders in `soar-agent`, reversible host firewall IP blocking (`block_ip` / `unblock_ip`), and universal external alert ingestion (`POST /api/ingest/{falco,suricata,generic}`).
- **`v2.0.0`**: Unified Rust control plane (`control-plane-rs`, SQLite + PostgreSQL), optional Linux `aya` eBPF sensor (`110060-110062`), and `legacy/` separation for frozen n8n/Wazuh baselines.
- **`v1.6.0`**: Pure-Rust local static detection (`100020-100026`), multi-channel HITL (Slack Block Kit, Discord, Teams, PagerDuty, HMAC Webhooks), Prometheus `/metrics`, zero-key `demo-sandbox.py`, `SHA256SUMS.txt` + GitHub build provenance attestations, and `.deb`/Homebrew/Winget packaging.
- **`v1.5.0`**: Complete English localization across the Next.js WUI, `/install`, and AI summaries.
- **`v1.4.0`**: Rust `soar-tui` terminal dashboard, MTTR (`3.00 s`) and FNR (`10.0%`) empirical benchmarks, and MITRE D3FEND alignment.
- **`v1.2.0` - `v1.3.0`**: 1-command self-host stack, multi-arch GHCR images, First-Run Admin Setup, Linux `/proc` process-chain rules (`110051-110055`), and `soar-indexer-rs` keyset pagination.

Full changelog: [`CHANGELOG.md`](https://github.com/str8sec/str8/blob/main/CHANGELOG.md).

## 4. Contributing & local test suites

Pull requests are welcome under **GNU GPL v2.0** (see [`CONTRIBUTING.md`](https://github.com/str8sec/str8/blob/main/CONTRIBUTING.md)):

```bash
# Next.js Dashboard checks (unit tests, ESLint, TypeScript, production build)
npm --prefix dashboard run check

# Python backend, SOC ops, MCP, and deploy suites
python3 -m unittest discover -s scripts -p 'test_*.py'
python3 -m unittest discover -s deploy -p 'test_*.py'

# Rust workspaces
cargo test --manifest-path agent-rs/Cargo.toml
cargo test --manifest-path soar-indexer-rs/Cargo.toml
cargo test --manifest-path control-plane-rs/Cargo.toml
```
