---
title: Tiered Autonomy & HITL
description: How str8 balances fast autonomous containment against Human-in-the-Loop analyst governance.
---

Pure rule-only alerting floods small teams with false positives, while unconditional auto-blocking risks breaking legitimate workflows. **str8** resolves this with a deterministic **Confidence-to-Autonomy** policy evaluated before any destructive endpoint action runs.

## Response tiers

| Tier | Trigger Criteria | Automated Action | Analyst Interaction |
|---|---|---|---|
| **CRITICAL (Autonomous Containment)** | High-confidence consensus (for example VirusTotal >= 20 detections, confirmed EICAR/static high-certainty malware, ransomware canary tamper `100004`, or confirmed GSB/URLhaus phishing) | Immediate `quarantine` or host DNS `sinkhole` queued and executed by `soar-agent` | Real-time alert delivered to configured channels (Telegram, Slack, Discord, Teams, PagerDuty, Webhook) and logged in WUI |
| **HIGH / AMBIGUOUS (HITL Gated)** | Moderate detections (1-19 VT hits), MalwareBazaar/MISP hit with low VT count, suspicious LOLBin/process chains (`110001-110062`), or unverified executables | AI reasoning and MITRE mapping prepared; **no destructive action** executed yet | Analyst approves (`Quarantine` / `Block`), acknowledges, or marks `False Positive` via Web Console HITL Queue, Telegram inline buttons, or Slack Block Kit |
| **INFO / BENIGN (Suppressed)** | Verified clean baseline files, benign chat-export media, 0-byte or temporary browser download artifacts | Suppressed from outbound chat alerts and HITL queues | Recorded silently in control-plane event store for baseline auditability |

## SLA escalation and auditability

- Pending HITL decisions are tracked per file copy (distinct paths get independent decision records rather than collapsing under one hash).
- Unresolved `HIGH` items trigger automatic **15-minute SLA escalation** (`POST /decision/escalate`) so critical prompts do not silently expire.
- Every analyst click (approve, restore, false positive) records actor identity, source channel, timestamp, and command ACK outcome into the **SHA-256 hash-chained `audit_logs` table**.

## Why LLM output is never trusted blindly

LLMs are used strictly for **triage synthesis, MITRE ATT&CK explanation, and analyst summaries**. The decision to execute autonomous containment is enforced deterministically by the orchestration policy based on multi-source threat intelligence and static/behavioral evidence. In empirical prompt-injection testing (7 scenarios x `N=5`, including malicious filenames attempting instruction override), guardrail adherence remained **100%** (`34/35` API successes).
