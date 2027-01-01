---
title: Rust Core & Legacy Policy
description: Why str8 migrated from Wazuh and n8n to a Native Rust Core and how legacy artifacts are isolated in v2.0.0.
---

Since **v1.2.0**, the **Native Rust SOAR Core** (`soar-agent` + `soar-indexer-rs` + `str8-flow`, joined by `control-plane-rs` in **v2.0.0**) is the default runtime (`WAZUH_ENABLED=false`).

## Memory reduction vs legacy stack

Empirical cutover measurements (`bench-native-core-20261203.json`) show a **~57-59% reduction** in total host RAM:

| Runtime Component | Legacy Stack (`WAZUH_ENABLED=true`) | Native Rust Core (`WAZUH_ENABLED=false`) |
|---|---|---|
| **Indexer** | Wazuh Indexer (JVM OpenSearch, ~2+ GiB) | `soar-indexer-rs` (**39.57 MiB** RSS on 441,132 docs) |
| **Workflow Engine** | `n8n` (Node.js, ~370-455 MiB) | `str8-flow` (**5.49 MiB** idle RAM) |
| **Endpoint Agent** | Wazuh Agent (~80-150 MB RSS) | `soar-agent` (**7-10 MB** RSS, ~5.4 MB Linux binary) |
| **Total Host RAM** | **4,562 MiB** | **1,844-1,977 MiB** |

## Legacy separation in `v2.0.0`

In **v2.0.0**, frozen legacy baseline files were moved into [`legacy/`](https://github.com/str8sec/str8/tree/main/legacy) strictly for comparative evaluation and backwards-compatibility regression tests:

| Path | Status | Purpose |
|---|---|---|
| `agent-rs/`, `soar-indexer-rs/`, `control-plane-rs/`, `soar-flow-workflows/`, `soar-tui/` | **Active Default** | All new detection rules, control-plane endpoints, and operational features target these crates |
| `legacy/n8n-workflows/` | **Archived Baseline** | Retained for JSON CI validation and comparative baseline benchmarks (`n8n 2.48.8` vs `str8-flow`) |
| `legacy/config/wazuh/` & `wazuh-docker/` | **Optional Legacy Profile** | Disabled by default (`WAZUH_ENABLED=false`) |
| `legacy/scripts/` (`custom-n8n.py`, `patch-n8n-*.py`, `sync-wazuh-config.sh`) | **Frozen Archive** | No new features added |

## Migrating an older Wazuh/n8n deployment

1. Set `WAZUH_ENABLED=false`, `SOAR_INDEXER_SYNC=true`, and `WAZUH_INDEXER_URL=http://soar-indexer:9200` in `.env`.
2. Start the native core stack (`docker compose up -d`).
3. Enroll endpoints with `soar-agent` via `/install` so FIM, static detection, and process-chain alerts flow directly into the control plane and `soar-indexer-rs`.
4. Apply `scripts/firewall-soar.sh` to drop unused legacy Wazuh ingress ports (`1514`, `1515`, `514`, `55000`) from non-loopback interfaces.
