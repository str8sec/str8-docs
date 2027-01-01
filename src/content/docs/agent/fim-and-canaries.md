---
title: FIM, USB & Canaries
description: File Integrity Monitoring, removable USB detection, and ransomware decoy canary files in soar-agent.
---

`soar-agent` monitors high-risk user-space staging directories in real time without uploading raw file contents off the endpoint.

## Watched locations

By default, `soar-agent` monitors:

- `~/Downloads` (including browser and messaging client subdirectories such as `Telegram Desktop`)
- `~/Desktop`
- Removable USB storage mounts (Linux `/media`, `/run/media`, `/mnt`; Windows removable drives; macOS `/Volumes`)
- Custom directories configured at startup or targeted by on-demand / scheduled folder scans

## Streaming SHA-256 & noise suppression

When a file lands or changes:

1. `soar-agent` drops staging artifacts (`*.part`, `*.crdownload`, `.tmp`), 0-byte placeholders, and benign exported chat media before dispatching alerts.
2. It computes streaming `MD5`, `SHA1`, and `SHA256` hashes alongside host metadata (`user`, `group`, `size`, `inode`, `permissions`, `mtime`).
3. Only the lightweight JSON metadata payload (1-2 KB) is sent to the orchestrator webhook; raw file bytes never leave the host.
4. If the control plane is temporarily unreachable, events buffer locally in `event-spool.jsonl` (bounded to 200 items) and replay automatically on reconnect.

## Ransomware decoy canaries (`rule 100004`)

To catch rapid mass-encryption behavior early, `soar-agent` deploys and watches hidden canary decoy files (for example `.soar-canary.docx`):

- Any unexpected `EventKind::Modify` or `EventKind::Remove` on a canary file immediately emits **Rule `100004` (`CRITICAL`)**.
- Because normal users and applications never touch canary files, this provides a high-signal early warning even against unknown zero-day ransomware whose hash is not yet in VirusTotal or MalwareBazaar.
