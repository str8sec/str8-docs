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

### Custom YARA (`.yar`/`.yara`) and JSON static rules (`--static-rules`)

`--static-rules` (or `SOAR_STATIC_RULES`) accepts a single `.yar`/`.yara` file, a `.json` file, or a **directory** containing multiple rule files. The pure-Rust YARA subset parser supports `meta`, `strings` (ASCII, `nocase`, `wide` UTF-16LE, and `{ hex }` byte sequences), and `condition` (`all of them`, `any of them`, `<N> of them`) with zero C dependencies:

```txt title="yara-rules.example.yar"
rule Suspicious_PHP_Webshell_Eval
{
    meta:
        description = "Detects PHP webshell combining eval with base64_decode or system input"
        severity = "high"
        mitre_id = "T1505.003"
        rule_id = "100027"
        extensions = ".php,.phtml,.php5"
    strings:
        $a = "eval(" nocase
        $b = "base64_decode(" nocase
        $c = "$_POST[" nocase
    condition:
        2 of them
}
```

JSON rules remain fully supported (`docs/examples/static-rules.example.json`), alongside community YARA examples (`docs/examples/yara-rules.example.yar`).

## 2. Behavioral process-chain & Sigma YAML rules (`process_chain.rs` + `sigma_rules.rs`)

`soar-agent` inspects Windows Sysmon Event ID 1 telemetry and native Linux `/proc` process deltas without requiring kernel drivers:

- **Windows Sysmon chains (`110001-110044`)**: Encoded PowerShell (`T1059.001`), LOLBin abuse (`mshta`, `regsvr32`, `rundll32`, `certutil`, `bitsadmin` -> `T1218.*`, `T1105`, `T1140`, `T1197`), shadow-copy deletion (`vssadmin`, `wbadmin` -> `T1490`), and persistence (`T1547.001`, `T1053.005`).
- **Linux `/proc` chains (`110051-110055`)**: Reverse shells (`110051`, tightened to avoid false positives on ordinary interactive `-i` shells), `curl|sh` / `wget|bash` pipe-to-shell cradles (`110053`), cron staging, and `/dev/shm` execution.
- **Community Sigma YAML rules (`--sigma-rules` / `SOAR_SIGMA_RULES`, rule `110100`)**: Load a single `.yml`/`.yaml` file or directory of `category: process_creation` Sigma rules (`Image`, `ParentImage`, `CommandLine`, `ParentCommandLine`, `User`, `Hashes` with `|contains`, `|contains|all`, `|endswith`, `|startswith`, `selection*`/`filter*`, and MITRE `attack.t*` tag extraction). Example: `docs/examples/sigma-process.example.yml`.

For sub-second short-lived processes and fileless memory execution on Linux, see the [Optional Linux eBPF Sensor](/agent/ebpf-sensor/).
