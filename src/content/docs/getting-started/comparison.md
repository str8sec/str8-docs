---
title: How str8 Compares
description: Honest comparison of str8 against Wazuh, Shuffle SOAR, Tracecat, Rustinel, Falco, and CrowdSec, including when not to choose str8.
---

Open-source security tooling is usually split into separate layers: endpoint sensors/SIEMs on one side, and workflow/SOAR orchestrators on the other. **str8** combines a lightweight Rust endpoint sensor, a low-RAM indexer, a Rust workflow orchestrator, and reversible Human-in-the-Loop (HITL) containment into a single self-hosted stack.

## Feature comparison

| Platform | Category | Typical Server RAM | Endpoint Agent & Containment | Orchestration & HITL | Best Fit |
|---|---|---|---|---|---|
| **str8** (GPL-2.0) | All-in-one Rust SOAR + endpoint containment | ~1.9 GiB total (`39.57 MiB` indexer + `5.49 MiB` flow) | Rust agent (`7-10 MB` RSS): FIM, canaries, YARA/Sigma, optional eBPF, Quarantine Vault (1-click restore), DNS sinkhole, firewall `block_ip` | Built-in `str8-flow` + Web/Telegram/Slack Block Kit HITL + MCP server + Falco/Suricata ingest | SMEs, small security teams, and homelabs wanting 1-command malware/phishing containment |
| **Wazuh** (GPLv2) | Monolithic SIEM / XDR | 4.5-16 GiB (JVM OpenSearch + Manager) | C/C++ agent (`~80-150 MB` RSS) with thousands of compliance/SIEM rules and basic AR scripts | No built-in visual SOAR, no interactive chat HITL, no manifest-bound Quarantine Vault | Enterprises needing broad compliance reporting (PCI-DSS, HIPAA, cloud audit) |
| **Shuffle SOAR** (AGPL-3.0) | Visual SOAR workflow builder | ~800 MiB+ (plus external SIEM) | None (must be paired with Wazuh/EDR) | Drag-and-drop playbooks with hundreds of SaaS/firewall connectors | Teams already running a SIEM who need broad third-party SaaS orchestration |
| **Tracecat** (AGPL-3.0) | Agentic security automation | Multi-container stack | None (workflow layer only) | Modern developer-first AI workflows and BYOL LLM automation | Engineering-led teams replacing Tines or Splunk SOAR |
| **Rustinel** (Rust) | Lightweight Rust EDR agent | Agent-only (ships to external SIEM) | Rust agent with eBPF (Linux), ETW (Windows), Sigma, and YARA | None (detection & telemetry shipper) | Teams wanting a fast Rust EDR sensor feeding an existing SIEM/ClickHouse |
| **Falco / Tetragon** (Apache-2.0) | Cloud-native eBPF runtime security | DaemonSet per Linux node | Deep Linux kernel/container eBPF monitoring (and enforcement in Tetragon) | External webhook/consumer required (can feed directly into `str8` via `/api/ingest/falco`) | Kubernetes and container runtime security |
| **CrowdSec** (MIT) | Crowdsourced IPS / WAF | Lightweight (~100-300 MiB) | Log-parsing agent + network/WAF bouncers (IP blocking) | Community blocklists and IP bouncers | Blocking brute-force, web scanners, and malicious IPs at the network edge |

## Where str8 wins

1. **Single lightweight stack instead of gluing 3-4 tools together**: Rather than operating Wazuh (12 GB RAM) + Shuffle + TheHive + custom scripts, `str8` ships detection, indexing, multi-source Threat Intel caching, AI triage, and reversible containment in one Compose deployment.
2. **Confidence-gated reversible containment**: High-confidence threats are locked automatically (`quarantine`, `sinkhole`, `block_ip`) with 1-click restoration and SHA-256 hash-chained audit verification; ambiguous alerts pause for analyst approval in Web UI, Telegram, or Slack Block Kit.
3. **Composable with existing sensors**: Already running Falco, Suricata, OPNsense, or CrowdSec? Send their alerts directly to `POST /api/ingest/{falco,suricata,generic}` so `str8` acts as your lightweight SOAR triage and HITL layer.
4. **2-minute zero-API-key evaluation**: Test the complete console and containment flow via `scripts/demo-sandbox.py` before provisioning external VirusTotal or LLM keys.

## When NOT to choose str8

We prefer clear engineering boundaries over hype:

- **Need enterprise compliance SIEM (PCI-DSS, HIPAA, SOC 2 log archiving across hundreds of firewalls and cloud accounts)?** Use **Wazuh** or a dedicated SIEM, and optionally forward high-priority alerts to `str8`.
- **Need 300+ prebuilt enterprise SaaS/IAM connectors (Okta, Workday, CrowdStrike, ServiceNow)?** Use **Shuffle SOAR** or **Tracecat**.
- **Need full Kubernetes pod-level kernel enforcement?** Run **Falco** or **Cilium Tetragon** (and optionally pipe Falco alerts into `str8` for HITL triage).
- **Need full Windows kernel-driver EDR with native ETW memory scanning?** `soar-agent` runs in user space on Windows (consuming Sysmon Event ID 1 plus local FIM, static/YARA, and Sigma rules) and keeps eBPF opt-in on Linux 5.8+.
