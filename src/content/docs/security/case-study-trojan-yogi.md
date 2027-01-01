---
title: "Case Study: Trojan.Yogi"
description: Real-world production incident where str8 caught and quarantined a 4-layer Windows trojan (trojan.yogi/gencirc) on a Linux workstation.
---

On **22 November 2026 at 22:43:51 WITA**, a real Windows trojan disguised as a PNG image (`image_2026-11-01_11-39-51.png.exe`, `24,377,496` bytes) landed in `/home/ravi/Downloads/Telegram Desktop/` on workstation `nixbox` (Agent `009`). This was **not a simulation or EICAR test**.

## 1. Real-time SOAR response timeline

| Time (WITA) | Component | Observed Action |
|---|---|---|
| `22:43:51.948` | Endpoint (`nixbox`) | `image_2026-11-01_11-39-51.png.exe` written to `Downloads/Telegram Desktop/` (`mode 0644`). |
| `22:43:52.402` | `soar-agent` (Rust) | FIM watcher triggered **Rule `100003`** (`T1036.007` deceptive double extension). |
| `22:43:52.459` | `soar-agent` -> Orchestrator | Computed streaming SHA-256 (`60a6237462...`) and posted metadata payload (`200 OK`, ~369 ms). |
| `22:43:55.551` | Orchestrator | Threat Intel consensus returned **VirusTotal `16/71`** (`trojan.yogi/gencirc`); policy queued `quarantine` command `cmd_226acfa8087a` and logged audit entry. |
| `22:44:03.431` | AI Engine + Telegram | Generated contextual AI triage summary and delivered alert to Telegram. |
| `22:44:52.736` | `soar-agent` (Rust) | Moved binary into `~/.soar-quarantine/...quarantined` (`chmod 0000`) and recorded `manifest.json` (~60 s after drop). |

Host inspection confirmed `nixbox` runs Linux without `wine` or `mono`, so the PE32 payload never executed.

## 2. Threat Intelligence indicators

- **SHA-256**: `60a6237462a6a2896e3937e1d225ec1dd636afd34b0ca3374d94b077744d9333`
- **MD5**: `385642e09279b81ae509e5b9d23aaf62`
- **VirusTotal Ratio**: `16/71` (`Gen:Variant.Yogi.114767`, `Trojan.Yogi`, `Malware.Win32.Gencirc`)
- **MalwareBazaar / Local MISP**: `hash_not_found` (highlighting why multi-source consensus + local heuristic rule `100003` mattered)
- **Sandbox Behaviors (VT Sigma)**: Drops loader to `%LOCALAPPDATA%\assembly\dl3\5hRecy\sTTvb\F4sy\`, adds Windows Defender exclusion (`Add-MpPreference -ExclusionPath`, `T1562.001`), and escalates privileges via UAC bypass (`ComputerDefaults.exe`, `T1548.002`).

## 3. 4-layer static reverse engineering summary

Static dissection was performed on an isolated read-only (`0400`) copy without execution:

```text
[Layer 1] image_2026-11-01_11-39-51.png.exe (Inno Setup 6.6.1 Dropper + IFPS PascalScript)
    |
    +--> extracts to %LOCALAPPDATA%\assembly\dl3\5hRecy\sTTvb\F4sy\
    |      |-- [Layer 2] Xx5vGQSK3.exe  (Trojanized NetEase nshm_updater.exe, IAT -> D2oCrKBp.Ul4)
    |      |-- [Layer 3] D2oCrKBp.Ul4   (Obfuscated x64 Loader DLL, .pEf section)
    |      '-- [Layer 4] 3IC82T.Xto     (Valid 139x180 PNG + 11.55 MB encrypted payload in 1,411 IDAT chunks)
    |
    '--> [Run] executes Xx5vGQSK3.exe -> loads D2oCrKBp.Ul4!DllMain -> decrypts 3IC82T.Xto in memory
```

1. **Layer 1 (`Ger4.exe`)**: Inno Setup 6.6.1 PE32 dropper containing 20.6 MB of LZMA2 streams and compiled PascalScript (`IFPS`) automating silent extraction into a decoy `.NET` assembly cache path.
2. **Layer 2 (`Xx5vGQSK3.exe`)**: Trojanized NetEase `nshm_updater.exe` (`4.32 MB`) with an encrypted `.text` section (entropy `8.000`) and a rewritten Import Table forcing Windows Loader to invoke `D2oCrKBp.Ul4`.
3. **Layer 3 (`D2oCrKBp.Ul4`)**: `7.55 MB` x64 DLL with forged `Fabrikam Labs` metadata, mutated `.pEf` section (`1.86 MB`), and `1,268` randomized exports.
4. **Layer 4 (`3IC82T.Xto`)**: Valid `139x180` PNG carrying `1,411` appended `IDAT` chunks (`11.55 MB`, entropy `7.98`) holding the encrypted final payload.

## 4. Engineering improvements driven by this incident

This real-world catch directly uncovered two observability gaps that were subsequently fixed in `v1.4.0+`:
- Enforced verified `succeeded` + `completed_at` ACK recording from `soar-agent` back to the `commands` table before marking alerts `contained`.
- Fixed event logging so `ai` reasoning and `verdict` fields persist cleanly in `events.db` alongside Telegram alerts.
