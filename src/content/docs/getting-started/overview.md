---
title: Overview
description: What str8 does, who it is built for, and how the v2.1.0 Native Rust Core works.
---

**str8** (Security Threat Response) is an open-source, self-hosted Security Orchestration, Automation, and Response (SOAR) platform licensed under **GNU GPL v2.0**.

It monitors endpoints across Linux, Windows, and macOS, correlates suspicious files, process chains, and phishing URLs against local static heuristics and multi-source threat intelligence, adds contextual AI reasoning, and executes reversible containment autonomously or via Human-in-the-Loop (HITL) approval.

## Why str8 exists

Small security teams, homelabs, and SMEs face an awkward gap:

- **Commercial SOAR platforms** (Cortex XSOAR, Splunk SOAR) require heavy enterprise licensing and dedicated infrastructure.
- **Traditional open-source SIEM/SOAR stacks** (Wazuh Indexer on JVM + Manager + Node.js orchestrators) routinely consume **4.5 GiB to 16 GiB of RAM** just to stay idle and still emit raw file-integrity alerts without automated triage.

**str8 v2.1.0** closes that gap with a **Native Rust SOAR Core**:

| Component | Role | Typical Footprint |
|---|---|---|
| `soar-agent` | Cross-platform Rust endpoint sensor (FIM, USB, canaries, YARA/Sigma/static detection, process chains, optional Linux eBPF, quarantine, sinkhole, `block_ip`) | ~5.4 MB Linux binary, ~7-10 MB RSS |
| `soar-indexer-rs` | OpenSearch-compatible Axum + SQLite WAL/FTS5 indexer (`:9200`) | 39.57 MiB RAM (441,132 docs) |
| `str8-flow` | Native Rust workflow orchestrator (`:7700`) | 5.49 MiB idle RAM |
| `control-plane-rs` | Unified Rust Axum control plane (`str8-control-plane`, SQLite or PostgreSQL) | Single low-footprint binary |
| `fleet-monitor` + `dashboard` | Control plane API, RBAC/TOTP, Web Console (Next.js 16.5), MCP server | ~1.8-2.0 GiB total host stack |

## Core design principles

1. **Metadata-only telemetry**: Endpoint file bytes never leave the host. Only file metadata, local static findings, process chains, and SHA-256 hashes are sent to the control plane.
2. **Confidence-based autonomy**: High-confidence confirmed malware is contained immediately; ambiguous or moderate-confidence incidents pause for human approval via Web Console, Telegram, or Slack Block Kit.
3. **Reversible containment**: Files isolated in the Quarantine Vault (`chmod 0000` / Windows ACLs) and sinkholed phishing domains can be restored in one click with full SHA-256 hash-chained audit trails.
4. **Zero-key evaluation**: You can evaluate the full Web Console, MITRE ATT&CK matrix, Quarantine Vault, and HITL workflow locally in two minutes without signing up for VirusTotal or LLM API keys.

## Next steps

- Ready to run it on a VPS or local host? Go to [Quick Start (Self-Host)](/getting-started/quickstart/).
- Want to explore the UI immediately with synthetic alerts? Try the [2-Minute Sandbox Demo](/getting-started/sandbox-demo/).
- Want to inspect the components and trust boundaries first? Read [System Architecture](/architecture/overview/) and [Threat Model](/security/threat-model/).
