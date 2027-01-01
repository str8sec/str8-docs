---
title: Optional Linux eBPF Sensor
description: Opt-in kernel telemetry in soar-agent v2.0.0 using Rust aya eBPF probes with automatic user-space fallback.
---

In **v2.0.0**, `soar-agent` introduces an opt-in Linux eBPF kernel telemetry sensor built with **Rust `aya`** (`agent-rs/src/ebpf_sensor.rs` and standalone `no_std` probe crate `agent-rs/ebpf-probes/`).

## Why it is opt-in

The default user-space `soar-agent` runs anywhere with zero kernel dependencies. The eBPF sensor is feature-gated (`--features ebpf`) and runtime opt-in (`--ebpf` or `SOAR_EBPF_ENABLED=1`) so hosts without kernel BTF or `CAP_BPF` privileges automatically fall back to standard user-space mode without failing startup.

## Detections covered (`110060-110062`)

| Rule ID | Telemetry Signal | MITRE ATT&CK |
|---|---|---|
| `110060` | Fileless `memfd_create` and `/proc/self/fd/*` execution | `T1620` (Reflective Code Loading) |
| `110061` | Short-lived server-to-shell and download-cradle process chains that exit faster than `/proc` polling | `T1059` (Command and Scripting Interpreter) |
| `110062` | High-entropy egress DNS tunneling queries | `T1071.004` (Application Layer Protocol: DNS) |

## Building and enabling

### Requirements

- Linux kernel 5.8+ with BTF enabled (`/sys/kernel/btf/vmlinux`)
- `CAP_BPF` and `CAP_PERFMON` (or root) on the target Linux host

### Build with eBPF support

```bash
cargo build --release --manifest-path agent-rs/Cargo.toml --features ebpf
```

### Enable at runtime

```bash
# Via CLI flag
sudo ./soar-agent --ebpf

# Or via environment variable
SOAR_EBPF_ENABLED=1 sudo ./soar-agent
```

If probe loading fails due to missing permissions, unsupported kernel, or container restrictions, `soar-agent` logs a clear diagnostic warning and continues operating with its user-space FIM, static detection, and `/proc` process-chain sensors.
