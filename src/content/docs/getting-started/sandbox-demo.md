---
title: 2-Minute Sandbox Demo
description: Evaluate str8 immediately without VirusTotal, Telegram, or LLM API keys using scripts/demo-sandbox.py.
---

You do not need external API keys to evaluate the str8 Web Console, MITRE ATT&CK matrix, Quarantine Vault, or HITL approval queue.

The repository includes `scripts/demo-sandbox.py`, which seeds realistic synthetic endpoints and four end-to-end threat scenarios into a fresh self-host stack.

## Scenarios seeded by the sandbox

| Scenario | Simulated Event | Expected Console State |
|---|---|---|
| 1. **EICAR Autonomous Quarantine** | Known test signature dropped on Linux workstation | `CRITICAL` alert, auto-quarantined into Quarantine Vault with restore control |
| 2. **Unknown Executable HITL** | Unverified `.elf` binary with moderate suspicion | `HIGH` alert paused in Web Console HITL Approval Queue for analyst decision |
| 3. **LOLBin Process Chain** | Suspicious shell/cradle execution chain (`110051`) | Process-chain alert mapped to MITRE ATT&CK `T1059` |
| 4. **Phishing Domain Sinkhole** | Malicious URL indicator detected on endpoint | Domain sinkholed with reversible `unsinkhole` action and audit entry |

## Run the sandbox demo

### 1. Preview payloads offline (no stack required)

```bash
git clone https://github.com/str8sec/str8.git
cd str8
python3 scripts/demo-sandbox.py --dry-run
```

### 2. Seed a running local stack

Make sure your self-host stack is running (`http://localhost:3000`) and point the script at your `.env` file:

```bash
python3 scripts/demo-sandbox.py --env-file /opt/str8/.env
```

If you deployed in `./str8`:

```bash
python3 scripts/demo-sandbox.py --env-file ./str8/.env
```

## What to test in the Web Console

1. Open **Overview** to confirm the 2 sandbox agents appear online with risk indicators.
2. Open **Security events** to filter by severity, search IoCs, and update alert triage status (`investigating`, `contained`, `false_positive`, `resolved`).
3. Open **HITL Queue** to approve or dismiss the pending `.elf` containment decision.
4. Open **Agents -> Quarantine Vault** to inspect quarantined artifact metadata and test one-click restore command queueing.
5. Open **MITRE ATT&CK Matrix** and **Settings -> Audit Trail** to inspect mapped techniques and verify the SHA-256 hash chain (`GET /api/audit?verify=1`).
