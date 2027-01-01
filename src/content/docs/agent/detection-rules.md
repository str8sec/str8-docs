---
title: Static & Process-Chain Rules
description: Pure-Rust local static inspection rules (100020-100026) and cross-platform behavioral process-chain rules (110001-110055).
---

Starting in **v1.6.0+**, `soar-agent` performs local static inspection directly on the endpoint alongside cross-platform process-chain behavioral detection.

## 1. Local static detection (`agent-rs/src/static_detect.rs`)

Zero-dependency Rust inspection runs during both real-time FIM events and on-demand scans, enriching alerts even before cloud threat intel is queried:

| Rule ID | Detection | MITRE ATT&CK |
|---|---|---|
| `100003` | Deceptive double extension (for example `invoice.png.exe`) | `T1036.007` |
| `100004` | Ransomware canary file modified or deleted | `T1486` |
| `100020` | EICAR standard antivirus test signature | Test / Validation |
| `100021` | Magic-byte vs file extension masquerading | `T1036.007` |
| `100022` | OOXML/OLE2 macro and weaponized ZIP archive inspection | `T1566.001`, `T1204.002` |
| `100023` | High-signal PowerShell, Shell, and VBS dropper heuristics | `T1059.*` |
| `100024` | High-entropy packed executable advisory | `T1027.002` |

### Custom JSON static rules (`--static-rules`)

Operators can supply custom signature rules via `--static-rules /path/to/rules.json` or `SOAR_STATIC_RULES`:

```json
{
  "rules": [
    {
      "id": "example_suspicious_cobalt_marker",
      "name": "Example Reflective Loader Marker",
      "rule_id": "100025",
      "severity": "high",
      "mitre_id": "T1055",
      "extensions": [".exe", ".dll", ".bin"],
      "all_strings": ["ReflectiveLoader"],
      "any_strings": ["sleeptime", "beacon.dll"],
      "hex_patterns": ["4d5a"]
    },
    {
      "id": "example_credential_dumper_script",
      "name": "Example Credential Harvester Script",
      "rule_id": "100026",
      "severity": "critical",
      "mitre_id": "T1003",
      "extensions": [".ps1", ".py", ".sh"],
      "all_strings": ["sekurlsa::logonpasswords"]
    }
  ]
}
```

## 2. Behavioral process-chain rules (`process_chain.rs`)

`soar-agent` inspects Windows Sysmon Event ID 1 telemetry and native Linux `/proc` process deltas without requiring kernel drivers:

- **Windows Sysmon chains (`110001-110044`)**: Encoded PowerShell (`T1059.001`), LOLBin abuse (`mshta`, `regsvr32`, `rundll32`, `certutil`, `bitsadmin` -> `T1218.*`, `T1105`, `T1140`, `T1197`), shadow-copy deletion (`vssadmin`, `wbadmin` -> `T1490`), and persistence (`T1547.001`, `T1053.005`).
- **Linux `/proc` chains (`110051-110055`)**: Reverse shells (`110051`, tightened to avoid false positives on ordinary interactive `-i` shells), `curl|sh` / `wget|bash` pipe-to-shell cradles (`110053`), cron staging, and `/dev/shm` execution.

For sub-second short-lived processes and fileless memory execution on Linux, see the [Optional Linux eBPF Sensor](/agent/ebpf-sensor/).
