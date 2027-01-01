---
title: 2-Minute Sandbox Demo
description: Evaluate str8 immediately without VirusTotal, Telegram, or LLM API keys using scripts/demo-sandbox.py.
---

You do not need external API keys to evaluate the str8 Web Console, MITRE ATT&CK matrix, Quarantine Vault, or HITL approval queue.

The repository includes `scripts/demo-sandbox.py`, which seeds two synthetic endpoints (`sandbox-linux-01` and `sandbox-win-01`) and five end-to-end threat scenarios into a fresh self-host stack.

## Scenarios seeded by the sandbox

| Scenario | Simulated Event | Expected Console State |
|---|---|---|
| 1. **EICAR Autonomous Quarantine** (`eicar`) | Known EICAR test signature dropped on `sandbox-linux-01` | `CRITICAL` alert, auto-quarantined into Quarantine Vault with one-click restore (`T1204.002`, `D3-CQ`) |
| 2. **Unknown Executable HITL** (`unknown-exec`) | Unverified `.elf` binary with no external threat-feed reputation | `MEDIUM` alert paused in Web Console HITL Approval Queue (`tier-3-hitl`) for analyst decision |
| 3. **LOLBin Process Chain** (`process-chain`) | `cmd.exe` spawning hidden encoded PowerShell on `sandbox-win-01` (`110002`) | `HIGH` process-chain alert queued for HITL review (`tier-2-hitl`), mapped to `T1059.001` |
| 4. **Phishing Domain Sinkhole** (`phishing`) | Malicious URL shortcut (`urgent-payroll.url`) detected on `sandbox-win-01` (`100002`) | `HIGH` phishing alert sinkholed with reversible `unsinkhole` action (`T1566.002`, `D3-DNSDL`) |
| 5. **Suricata C2 Ingest & IP Block** (`suricata-block`) | External Suricata EVE JSON C2 beacon alert sent to `POST /api/ingest/suricata` for `203.0.113.77` | `HIGH` external alert ingested with reversible `block_ip` firewall containment (`120002`, `T1071.001`) |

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

To run a specific subset of scenarios, pass `--scenarios`:

```bash
python3 scripts/demo-sandbox.py --env-file ./str8/.env --scenarios eicar,suricata-block
```

## What to test in the Web Console

1. Open **Overview** to confirm the 2 sandbox agents appear online with risk indicators.
2. Open **Security events** to filter by severity, search IoCs (including the Suricata C2 beacon ingested via `/api/ingest/suricata` and `block_ip` containment), and update alert triage status (`investigating`, `contained`, `false_positive`, `resolved`).
3. Open **HITL Queue** to approve or dismiss the pending `.elf` and PowerShell process-chain decisions.
4. Open **Agents -> Quarantine Vault** to inspect quarantined artifact metadata and test one-click restore command queueing.
5. Open **MITRE ATT&CK Matrix** and **Settings -> Audit Trail** to inspect mapped techniques and verify the SHA-256 hash chain (`GET /api/audit?verify=1`).
