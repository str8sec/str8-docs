---
title: MITRE ATT&CK & D3FEND
description: Mapping of str8 detection rules to MITRE ATT&CK v15.1 and defensive countermeasures to MITRE D3FEND.
---

**str8** strictly separates attacker behavior classification (**MITRE ATT&CK**) from defensive response actions (**MITRE D3FEND**) so telemetry matrices stay accurate during incident investigations.

## MITRE ATT&CK detections

| Tactic | Technique ID | Rule Coverage |
|---|---|---|
| **Initial Access** | `T1566.001`, `T1566.002`, `T1189` | Weaponized OOXML/OLE2/ZIP macro attachments (`100022`), phishing URL analysis via GSB + URLScan.io |
| **Execution** | `T1204.002`, `T1059`, `T1059.001`, `T1059.006` | Malicious files, PowerShell/Shell/VBS heuristics (`100023`), Sysmon & Linux `/proc` process chains (`110001-110055`), short-lived eBPF shells (`110061`) |
| **Defense Evasion** | `T1036.007`, `T1027.002`, `T1218.005/.010/.011`, `T1140`, `T1197`, `T1620` | Double extensions (`100003`), magic-byte masquerading (`100021`), high-entropy packed binaries (`100024`), LOLBin abuse, fileless `memfd_create` eBPF execution (`110060`) |
| **Persistence** | `T1547.001`, `T1053.005` | Registry run keys, scheduled tasks, Linux cron staging |
| **Command & Control** | `T1105`, `T1071.004` | Ingress tool transfer cradles (`curl|sh`, `certutil`, `bitsadmin`) and high-entropy eBPF DNS tunneling (`110062`) |
| **Impact** | `T1486`, `T1490` | Ransomware canary modification/deletion (`100004`) and shadow-copy deletion (`vssadmin`, `wbadmin`) |

## MITRE D3FEND defensive actions

Defensive controls executed by `soar-agent` and `fleet-monitor` map to **MITRE D3FEND** rather than polluting ATT&CK attacker hit counts:

| D3FEND ID | Defensive Technique | str8 Implementation |
|---|---|---|
| `D3-CQ` | Quarantine | Locking malicious artifacts inside `~/.soar-quarantine/` (`chmod 0000` / Windows ACLs) |
| `D3-RF` | Restore File | Manifest-verified file restoration from Quarantine Vault |
| `D3-DNSDL` | DNS Denylisting | Reversible host-level phishing domain sinkhole (`0.0.0.0`) |
| `D3-FIM` | File Integrity Monitoring | Real-time `notify` watchers + streaming SHA-256 hashing |
| `D3-SDM` | Software Inventory / Static Detection | On-demand recursive scanning and pure-Rust static inspection |
