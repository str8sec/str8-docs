---
title: Quarantine Vault & Sinkhole
description: How soar-agent executes reversible active response commands with strict safety guards and 14-20 ms execution ACKs.
---

Every Active Response action in **str8** is queued durably in SQLite (`commands` table), polled by `soar-agent`, executed locally with strict safety checks, and acknowledged back (`queued -> delivered -> succeeded / failed / expired`) in **14-20 ms** once polled.

## Supported commands

| Command | Action | MITRE D3FEND |
|---|---|---|
| `quarantine` | Moves malicious file into `~/.soar-quarantine/`, strips permissions (`chmod 0000` on Unix / `icacls` deny ACLs on Windows), records original path and hash in `manifest.json` | `D3-CQ` (Quarantine) |
| `restore` | Restores a quarantined artifact strictly from `manifest.json` back to its verified original path | Reversible recovery |
| `sinkhole` | Appends `0.0.0.0 <domain> # soar-sinkhole` (and `www.<domain>`) to the OS hosts file | `D3-DNSDL` (DNS Denylisting) |
| `unsinkhole` | Removes a previously sinkholed domain entry cleanly | Reversible recovery |
| `scan` | Runs an on-demand recursive static + hash scan on a target directory | `D3-FIM` / `D3-SDM` |

## Built-in safety guardrails

Active Response cannot be weaponized to break the host operating system:

- **Symlink rejection**: `quarantine` and `restore` reject symlinks and path traversal (`..`).
- **Watch-root containment**: `quarantine` only operates inside configured watch roots and canonicalized non-system paths.
- **Manifest-bound restoration**: `restore` refuses arbitrary destination paths; it only restores files tracked in `agent_quarantine_manifest` / `manifest.json`.
- **Windows cross-drive safety**: Handles cross-volume moves (`ERROR_NOT_SAME_DEVICE=17`) cleanly and enforces NTFS ACL locks via `icacls`.
- **Protected infrastructure allowlist**: `sinkhole` refuses to block critical domains (`localhost`, `tailscale.com`, `cloudflare.com`, `virustotal.com`, `abuse.ch`, `telegram.org`, OS update domains, and the control plane host itself).
- **Verified containment status**: Alerts are marked `contained` in triage only after the agent sends a `succeeded` ACK confirming the lock succeeded.

## Quarantine Vault synchronization

On every heartbeat, `soar-agent` synchronizes its local `manifest.json` with the control plane's `agent_quarantine_manifest` table. Analysts can inspect all locked files per host in **Agents -> Quarantine Vault** and trigger one-click restoration whenever a false positive occurs.
