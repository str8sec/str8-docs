---
title: Installation & Enrollment
description: Install soar-agent across Linux, Windows, and macOS with zero-config enrollment, native packages, and signed release verification.
---

`soar-agent` is a single static Rust binary (~5.4 MB on Linux, ~12 MB on Windows, ~7-10 MB RSS) supporting **Linux (`x86_64`, `arm64`)**, **Windows (`x86_64`)**, and **macOS (`arm64`, `x86_64`)**.

## 1. Zero-config web installer (`/install`)

Open `https://str8.yourcompany.com/install` (or **Deploy agent** inside the dashboard) to generate a platform-specific one-liner with built-in SHA-256 verification and one-time `claim_secret` pickup.

### Linux (systemd)

```bash
curl -sSL https://str8.yourcompany.com/api/enroll/script/linux | sudo bash
```

### Windows (PowerShell Administrator)

Run the generated PowerShell command from `/install`, or invoke `deploy/install-agent-windows.ps1` directly. The installer registers `soar-agent` as a `SYSTEM` Scheduled Task with NTFS ACL hardening (`icacls`).

### macOS (launchd)

Run the Darwin installer script served from `/install` to register the `launchd` daemon and store the agent poll token with `0600` permissions.

## 2. Admin approval workflow

Enrollment uses a fail-closed two-step handshake:

1. The endpoint submits an enrollment request with a one-time `claim_secret` (rate-limited, bounded pending queue).
2. The host appears under **Agents -> Pending Approvals** in the Web Console.
3. An `admin` or `analyst` approves the host.
4. The agent retrieves its unique `poll_token` exactly once via `claim_secret` and starts sending heartbeats and telemetry.

Operators can rotate or revoke any agent's `poll_token` at any time from **Agents Management**.

## 3. Native packages and fleet automation

### Debian / Ubuntu (`.deb`)

Build a local `.deb` package from a release binary using `packaging/deb/build-deb.sh`:

```bash
./packaging/deb/build-deb.sh \
  --binary agent-rs/target/x86_64-unknown-linux-musl/release/soar-agent \
  --version 2.0.0 \
  --arch amd64 \
  --out dist/

sudo apt install ./dist/soar-agent_2.0.0_amd64.deb
```

### Homebrew, Winget, NixOS, and Ansible

- **Homebrew (macOS/Linux)**: Formula template in `packaging/homebrew/soar-agent.rb`.
- **Winget (Windows)**: Portable manifest template in `packaging/winget/str8sec.SoarAgent.yaml`.
- **NixOS**: Declarative module in `deploy/nixos/`.
- **Ansible**: Multi-host fleet rollout playbooks in `deploy/ansible/`.

## 4. Verifying official release binaries

Every tagged release publishes `SHA256SUMS.txt` and GitHub build provenance attestations (`actions/attest-build-provenance`):

```bash
# 1. Verify SHA-256 checksum
sha256sum -c SHA256SUMS.txt --ignore-missing

# 2. Verify GitHub build provenance attestation
gh attestation verify soar-agent --repo str8sec/str8
```
