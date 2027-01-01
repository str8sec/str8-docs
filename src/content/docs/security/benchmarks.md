---
title: Empirical Benchmarks
description: Reproducible latency, false-negative rate, throughput, LLM guardrail, and RAM footprint measurements from live str8 deployments.
---

All benchmarks below were measured directly against live deployments using `scripts/benchmark-soar.py` and `scripts/benchmark-llm-consistency.py`. Raw JSON datasets are archived in [`docs/evaluasi/`](https://github.com/str8sec/str8/tree/main/docs/evaluasi) in the main repository.

## 1. Core performance & detection metrics

| Metric | Measured Result | Sample / Methodology |
|---|---|---|
| **Malware Auto-Containment MTTR (Rust stack)** | **3.00 s** mean (median `2.89 s`, range `1.21-4.23 s`, P95 `4.17 s`) | `N=30`, EICAR file dropped on endpoint -> quarantined in vault (`30/30` contained) |
| **End-to-End Verdict Pipeline Latency** | **3.00 s** mean (P95 `4.09 s`, `0/30` timeouts) | `N=30`, live VirusTotal + OTX lookup -> `fleet-monitor` persistence |
| **Phishing Pipeline Latency (Rust core)** | **10.25 s** mean (P95 `12.67 s`, `0/10` timeouts) | `N=10`, phishing URL injection -> Google Safe Browsing -> `fleet-log` |
| **HITL Automated Dispatch Overhead** | **21.05 s** prep + **0.07 s** AR dispatch | `N=5` (~18 s attributable to cloud LLM generation) |
| **False-Positive Suppression** | **8/8** benign files suppressed (95% CI `63-100%`) | `N=8` mixed benign files vs 8 raw FIM alerts |
| **False-Negative Rate (labelled malware)** | **10.0%** (`3/30` missed, 95% CI `2.1-26.5%`); `25/30` auto-quarantined, `2/30` HITL review | `N=30` real malware hashes from Unit 42 and Sophos reports |
| **Webhook Intake Burst Rate** | **34.11 req/s** (`142.12 ms` avg) / **29.49 req/s** (2nd run) | `N=20`, concurrency `5` (accepted webhook intake) |
| **VirusTotal Verdict Cache Hit Rate** | **41.7%** (`10/24` lookups saved) | `N=12` cold/hot runs protecting free-tier 4 req/min quota |
| **LLM Guardrail & Prompt-Injection Resilience** | **100%** rule adherence (`34/35` API successes, Jaccard `0.450`) | `7` scenarios x `N=5` including malicious filename prompt injections |
| **Native Rust Core RAM Footprint** | Host RAM **1,844-1,977 MiB** (down from `4,562 MiB`); `soar-indexer-rs` **39.57 MiB** (`441,132` docs, `4.92 ms` 30d agg, `12.34 q/s`, `0` errors); `14-20 ms` quarantine/restore ACK | `N=30`, concurrency `5`, `WAZUH_ENABLED=false` |

## 2. Transparent reporting of limitations

We publish negative and boundary numbers openly alongside positive ones:

- **10.0% FNR (`3/30`) on hash-only labelled malware**: Three real-world malware hashes from threat reports were absent or under threshold across external hash feeds. Unknown documents and archives without static/behavioral triggers are logged without review (`30/30`). This directly motivated shipping **local static detection (`v1.6.0`)** and the **optional Linux eBPF sensor (`v2.0.0`)**.
- **Webhook ACK (`0.04 s`) is not containment time**: Earlier webhook-only acceptance latency (`0.04 s`) measures queue admission, whereas true drop-to-quarantine MTTR is **3.00 s** mean.

## 3. Reproducing benchmarks locally

```bash
# End-to-end smoke check
python3 scripts/e2e-soar-check.py

# Quantitative benchmark suite
python3 scripts/benchmark-soar.py --mode mttr-malware
python3 scripts/benchmark-soar.py --mode mttr-phishing
python3 scripts/benchmark-soar.py --mode vt-cold
```
