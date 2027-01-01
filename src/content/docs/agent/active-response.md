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
| `block_ip` | Blocks inbound and outbound traffic to a C2 IPv4/IPv6 address via native OS firewall (`iptables`/`ip6tables` `STR8_BLOCK` chain, Windows `netsh advfirewall`, macOS `pfctl`) and records `~/.soar-quarantine/blocked-ips.json` | `D3-OTF` (Outbound Traffic Filtering) |
| `unblock_ip` | Removes a previously blocked IP rule cleanly from the OS firewall and manifest | Reversible recovery |
| `scan` | Runs an on-demand recursive static + hash scan on a target directory | `D3-FIM` / `D3-SDM` |

## Built-in safety guardrails

Active Response cannot be weaponized to break the host operating system:

- **Symlink rejection**: `quarantine` and `restore` reject symlinks and path traversal (`..`).
- **Watch-root containment**: `quarantine` only operates inside configured watch roots and canonicalized non-system paths.
- **Manifest-bound restoration**: `restore` refuses arbitrary destination paths; it only restores files tracked in `agent_quarantine_manifest` / `manifest.json`.
- **Windows cross-drive safety**: Handles cross-volume moves (`ERROR_NOT_SAME_DEVICE=17`) cleanly and enforces NTFS ACL locks via `icacls`.
- **Protected infrastructure allowlist**: `sinkhole` refuses to block critical domains (`localhost`, `tailscale.com`, `cloudflare.com`, `virustotal.com`, `abuse.ch`, `telegram.org`, OS update domains, and the control plane host itself).
- **Protected IP allowlist (`block_ip`)**: Strictly parses `IpAddr` (zero shell interpolation) and rejects loopback (`127.0.0.0/8`, `::1`), link-local (`169.254.0.0/16`, `fe80::/10`), Tailscale/CGNAT (`100.64.0.0/10`), public DNS resolvers (`1.1.1.1`, `8.8.8.8`, `9.9.9.9`), and RFC1918 private LAN ranges by default unless `SOAR_ALLOW_PRIVATE_IP_BLOCK=1`.
- **Verified containment status**: Alerts are marked `contained` in triage only after the agent sends a `succeeded` ACK confirming the lock succeeded.

## Quarantine Vault synchronization

On every heartbeat, `soar-agent` synchronizes its local `manifest.json` with the control plane's `agent_quarantine_manifest` table. Analysts can inspect all locked files per host in **Agents -> Quarantine Vault** and trigger one-click restoration whenever a false positive occurs.
