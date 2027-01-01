---
title: Quick Start (Self-Host)
description: Deploy the str8 Native Rust Core stack in one command with Docker Compose and optional automatic HTTPS via Caddy.
---

Deploy the pre-built **str8 v2.1.0** Native Rust Core stack (`str8-flow`, `soar-indexer-rs`, `fleet-monitor`, `dashboard`) from GitHub Container Registry (`ghcr.io/str8sec`).

## Prerequisites

- **OS**: Linux (Debian 12+, Ubuntu 22.04+, Rocky 9+, Fedora, or NixOS 25.05+)
- **Runtime**: Docker Engine 20.10+ with Docker Compose v2, `curl`, `openssl`
- **Hardware**:
  - **Native Rust Core (`WAZUH_ENABLED=false`, default)**: 4 GB RAM (actual stack usage ~1.9 GiB) and 20 GB disk
  - **Optional Legacy Wazuh Stack (`WAZUH_ENABLED=true`)**: 12-16 GB RAM and 80 GB disk

## 1. Run the 1-command installer

### Local or internal server (HTTP on `http://localhost:3000`)

```bash
curl -fsSL https://raw.githubusercontent.com/str8sec/str8/main/deploy/selfhost/install.sh | bash
```

### Production VPS with automatic HTTPS (Caddy)

Point an `A`/`AAAA` DNS record for your domain to the server first, then run:

```bash
curl -fsSL https://raw.githubusercontent.com/str8sec/str8/main/deploy/selfhost/install.sh \
  | sudo bash -s -- --domain str8.yourcompany.com --version 2.1.0
```

All internal secrets (`FLEET_COMMAND_TOKEN`, `SOAR_SETTINGS_ENCRYPTION_KEY`, `ALERT_LOG_TOKEN`, `SOAR_WEBHOOK_SECRET`) are auto-generated into `.env` (`chmod 600`) and preserved across upgrades.

### Supported installer flags

| Flag | Description |
|---|---|
| `--dir <path>` | Installation directory (default `/opt/str8` as root, `./str8` otherwise) |
| `--domain <fqdn>` | Enables the `caddy` profile (`80`/`443` automatic TLS) and sets `PUBLIC_SOAR_URL=https://<fqdn>` |
| `--port <port>` / `--bind <addr>` | Host port and bind address for HTTP mode (defaults `3000` / `127.0.0.1`) |
| `--email <email>` | Initial admin email suggestion (default `admin@str8.local`) |
| `--version <tag>` | Pin a SemVer image tag such as `--version 2.1.0` (defaults to `latest`) |
| `--registry <url>` | Custom container registry (defaults to `ghcr.io/str8sec`) |
| `--with-telegram` | Enables `tg-callback-poller` and `health-monitor` containers |
| `--no-start` | Generates `docker-compose.yml`, `Caddyfile`, and `.env` without starting services |

Pre-built GHCR images support both `linux/amd64` and `linux/arm64` hosts and bundle `soar-agent` endpoint binaries for Linux, Windows, and macOS.

## 2. Complete First-Run Admin Setup

1. Open `http://localhost:3000` (or `https://str8.yourcompany.com`).
2. When the `users` table is empty and `FLEET_WEB_FIRST_RUN_SETUP=true`, str8 displays the **First-Run Admin Setup** form.
3. Create your initial `admin` account and enroll TOTP MFA. Once the first admin exists, `/api/auth/setup` permanently locks and returns `409 Conflict`.

## 3. Optional: Enable unified Rust Control Plane (source / dev Compose only)

The `--profile rust-control-plane` service (`str8-control-plane`, default `127.0.0.1:8085`) is defined in the repository's development `docker-compose.yml`, not in the pre-built `docker-compose.selfhost.yml`. From a source checkout, start it alongside `fleet-monitor` using:

```bash
docker compose --profile rust-control-plane up -d
```

## 4. Verify service health

Check the public Dashboard readiness endpoint from the host:

```bash
curl -fsS http://127.0.0.1:3000/api/config/public
```

In `docker-compose.selfhost.yml`, internal service ports (`fleet-monitor` `:8080`, `soar-indexer-rs` `:9200`, `str8-flow` `:7700`) stay private on the `str8-net` Docker bridge and are reached through the Dashboard proxy on `:3000`. Verify them via `docker compose ps` or `docker compose exec`:

```bash
docker compose ps
docker compose exec fleet-monitor python3 -c 'import urllib.request; print(urllib.request.urlopen("http://127.0.0.1:8080/healthz").read().decode())'
docker compose exec soar-indexer wget -qO- http://127.0.0.1:9200/healthz
docker compose exec soar-flow curl -fsS http://127.0.0.1:7700/healthz
```

If you are running the source/dev `docker-compose.yml` instead, those ports are bound directly to host loopback (`127.0.0.1:8080`, `:9200`, `:7700`, and `:8085` for `control-plane-rs`).

## 5. Day-2 upgrades

```bash
cd /opt/str8
docker compose pull && docker compose up -d
```

For NixOS hosts, add `networking.firewall.trustedInterfaces = [ "docker0" "br-+" ];` in `/etc/nixos/configuration.nix` so containers can communicate across Compose bridges.
