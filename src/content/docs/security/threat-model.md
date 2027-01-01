---
title: Threat Model & Boundaries
description: System trust boundaries, user-space vs eBPF agent limitations, control plane authentication, and residual risks in str8.
---

This document defines the security model, trust boundaries, adversary assumptions, and explicit technical limitations of **str8**.

## 1. System trust boundaries

```text
+-------------------------------------------------------------------------+
| Endpoint Host (Workstation / Server)                                    |
|                                                                         |
|  [Untrusted Files / Downloads / USB / Phishing URLs / Process Events]   |
|                 |                                                       |
|                 v                                                       |
|  [soar-agent (user-space binary + optional Linux aya eBPF probes)]      |
|    - Reads poll token from 0600 / NTFS ACL-restricted file              |
|    - Listens ONLY on 127.0.0.1:8787 (Bearer-authenticated)              |
|    - Outbound-only HTTPS/TLS to Control Plane                           |
+-------------------------------------------------------------------------+
                  |
                  | HTTPS (TLS 1.3 / Caddy / optional Cloudflare Access)
                  v
+-------------------------------------------------------------------------+
| Control Plane & Orchestrator (str8-net Docker Bridge)                   |
|                                                                         |
|  [Caddy / Reverse Proxy] ---> [Next.js Dashboard (:3000)]               |
|                                 - HMAC-SHA256 session cookies           |
|                                 - CF Access RS256 JWKS verification     |
|                                 - PBKDF2-SHA256 (600k) + TOTP MFA       |
|                                 - Origin CSRF guard + RBAC enforcement  |
|                                        |                                |
|                                        | FLEET_COMMAND_TOKEN (Bearer)   |
|                                        v                                |
|                    [fleet-monitor (:8080) / control-plane-rs]           |
|                      - SQLite WAL / PostgreSQL state                    |
|                      - Encrypted provider API keys                      |
|                      - SHA-256 hash-chained audit trail                 |
|                                        |                                |
|              +-------------------------+-------------------------+      |
|              v                         v                         v      |
|   [soar-indexer (:9200)]     [str8-flow (:7700)]      [alert-log/misp]  |
+-------------------------------------------------------------------------+
```

## 2. Endpoint agent boundaries (`soar-agent`)

`soar-agent` prioritizes cross-platform portability and low overhead (~7-10 MB RSS) by running in user space by default, with optional Linux `aya` eBPF kernel probes (`--features ebpf --ebpf`).

### DNS sinkhole evasion (`0.0.0.0` via hosts file)

- **Mechanism**: Appends `0.0.0.0 <domain> # soar-sinkhole` (and `www.<domain>`) to `/etc/hosts` or `C:\Windows\System32\drivers\etc\hosts`.
- **Limitations**: Browsers/malware using DNS-over-HTTPS (DoH), DNS-over-TLS (DoT), custom resolvers, or hardcoded C2 IP literals bypass OS hosts resolution. Cached sockets remain active until TTL expiry.
- **Mitigation**: Pair `str8` with gateway egress firewalling (`scripts/firewall-soar.sh`, router DNS interception, or corporate proxy blocking DoH).

### Local privilege & memory-only execution

- **Local Root / SYSTEM adversary**: An attacker who already holds `root` or `SYSTEM` can stop the service, modify the binary, or reverse quarantine permissions. Mitigate via `health-monitor` heartbeat staleness alerts and off-host audit log forwarding.
- **Short-lived & fileless execution**: In default user-space mode, purely in-memory injection (`ptrace`, `CreateRemoteThread`) or sub-second processes spawning between `/proc` polls can evade detection. Enable the [Optional Linux eBPF Sensor](/agent/ebpf-sensor/) (`110060-110062`) on Linux 5.8+ hosts or pair with `auditd`/Sysmon.

## 3. Control plane & dashboard security

- **Authentication**:
  - **Local Accounts + TOTP MFA**: PBKDF2-SHA256 (`600,000` iterations), RFC 6238 TOTP with encrypted secrets and recovery codes, signed HMAC session cookies revalidated against `active=1` and `token_version`.
  - **Cloudflare Access SSO**: Cryptographic RS256 JWKS verification (`CF_ACCESS_TEAM_DOMAIN` + `CF_ACCESS_AUD`); raw identity headers are rejected when unverified.
  - **Optional Cloud SSO Handoff**: Fail-closed (`404` when `STR8_CLOUD_HANDOFF_SECRET` is unset); validates HMAC-SHA256, `<= 120 s` TTL, host binding, and single-use `jti` replay protection.
- **First-Run Setup**: Enabled only when `FLEET_WEB_FIRST_RUN_SETUP=true` and `users` is empty, guarded by SQLite `BEGIN IMMEDIATE`, CSRF `Origin` checks, and server-side `FLEET_COMMAND_TOKEN`; permanently returns `409 Conflict` after first admin creation.
- **Container & Egress Isolation**: Services run with `no-new-privileges:true`, `cap_drop: [ALL]`, bounded memory limits, loopback bindings, and `str8-flow` strict egress allowlists (`Z8_EGRESS_POLICY=strict`).

## 4. Residual risks and recommended mitigations

| Area | Residual Risk | Recommended Mitigation |
|---|---|---|
| **DoH / Direct-IP C2** | Bypasses `/etc/hosts` sinkhole | Block unauthorized outbound DNS (`53/853`) and DoH at edge firewall |
| **Compromised Root/SYSTEM** | Can disable user-space agent | Alert on missed heartbeats via `health-monitor` and stream audit logs off-host |
| **Exposed Control Plane** | Direct `:8080` / `:9200` access | Use `deploy/selfhost` private bridge or apply `scripts/firewall-soar.sh` |
| **Plaintext HTTP on LAN** | Session cookie interception | Deploy with `--domain <fqdn>` (Caddy TLS) or terminate TLS at a trusted proxy |
