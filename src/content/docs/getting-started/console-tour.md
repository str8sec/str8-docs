---
title: Web Console Tour
description: Visual walkthrough of the str8 Next.js 16.5 SOC Web User Interface (WUI).
---

The **str8 Web User Interface (WUI)** separates investigation workflows cleanly so analysts do not juggle overlapping tables.

## Core investigation views

| Module | Perspective | Operational Goal |
|---|---|---|
| **Security events** | Alert timeline & fleet aggregation | Track daily alert trends, top active agents, server-side search (`q`, `severity`, `agent_id`, `24h`-`90d`), CSV export, triage status lifecycle, and quick Active Response. |
| **Threat Intel** | IoC reputation & AI reasoning | Inspect verdicts (`MALICIOUS`, `SUSPICIOUS`, `BENIGN`), active LLM reasoning, MITRE ATT&CK mapping, OSINT pivots, and quarantine controls. |
| **Integrity monitoring (FIM)** | Per-file inventory & host forensics | Audit monitored files by path with `User`, `Group`, `Size`, `Inode`, `MD5`, `SHA1`, `SHA256`, permissions, and change history. |

## Security events

![str8 Security Events console](/images/str8-events.webp)

## Integrity monitoring (FIM)

![str8 Integrity Monitoring view](/images/str8-fim.webp)

## Threat intelligence and AI reasoning

![str8 Threat Intel and AI reasoning](/images/str8-threat-intel.webp)

## MITRE ATT&CK Matrix

Live 30-day rule telemetry backed by `soar-indexer-rs`:

![str8 MITRE ATT&CK Matrix](/images/str8-mitre.webp)

## Network map and fleet topology

Host risk indicators (`High`, `Medium`, `Low`) computed per endpoint across active alerts:

![str8 Network Map](/images/str8-network-map.webp)

## Fleet agents, Quarantine Vault, and enrollment

Inspect heartbeat status, per-agent **Command Execution ACK History**, **Quarantine Vault** manifest sync with one-click restore, and **Poll Token Rotation / Revocation**:

![str8 Fleet Agents view](/images/str8-agents.webp)

## Additional administrative modules

- **Deploy agent (`/install`)**: Public zero-config installer portal with SHA-256 verification and one-time `claim_secret` pickup.
- **HITL Approval Queue**: Resolve `HIGH` and ambiguous incidents directly from the browser alongside Telegram and Slack Block Kit.
- **Users (RBAC)**: Manage `admin`, `analyst`, and `viewer` accounts with PBKDF2-SHA256 passwords, TOTP MFA, and `token_version` session revocation.
- **Settings**: Runtime AI Engine (Primary + Fallback providers, auto-persisted Saved API Keys, live model discovery), Alert Channels (Telegram, Slack, Discord, Teams, PagerDuty, Webhooks), Threat Intel Policy, Persistent Command Queue, and SHA-256 Hash-Chained Audit Trail.
