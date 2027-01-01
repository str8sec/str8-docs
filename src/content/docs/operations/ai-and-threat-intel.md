---
title: AI Engine & Threat Intel
description: Configure runtime multi-provider LLM routing, Saved API Keys, differential-TTL verdict caching, and multi-source OSINT feeds.
---

All AI and Threat Intelligence provider keys can be configured at runtime through **Settings -> AI Engine & Threat Intel** in the Web Console without restarting containers. Stored keys are encrypted at rest using `SOAR_SETTINGS_ENCRYPTION_KEY` and masked in API responses.

## 1. Multi-provider AI engine

Configure a **Primary** provider and an automatic **Fallback** provider for incident triage:

- **Google Gemini**
- **OpenAI GPT** (includes `max_completion_tokens` compatibility for reasoning models and automatic HTTP 400 parameter retry)
- **Anthropic Claude**
- **Pollinations** and **Experiential Labs**
- **Custom OpenAI-compatible endpoints**: Local **Ollama**, **vLLM**, **Groq**, or **OpenRouter**

### Saved API Keys & diagnostics

- Store multiple named keys in **Saved API Keys**, run live model discovery (`Load Models`), and test each key inline (`Test`) with full error output before promoting it to Primary or Fallback.
- Switching Primary/Fallback persists immediately to SQLite `system_settings`.

## 2. Multi-source Threat Intelligence consensus

Before calling external APIs, `fleet-monitor` queries its local SQLite **differential-TTL verdict cache**:

| Cached Verdict | TTL | Reason |
|---|---|---|
| `MALICIOUS` | **7 days** | Confirmed malicious hashes rarely become benign; saves free-tier API quota |
| `CLEAN` | **24 hours** | Re-checks daily in case a newly released file is later flagged |
| `UNKNOWN` | **6 hours** | Short TTL so emerging zero-day samples are re-queried quickly |

In empirical evaluation (`bench-vt-cold-vs-cache-20261008.json`), verdict caching achieved a **41.7% cache hit rate**, protecting free-tier VirusTotal (4 req/min) quotas.

### Supported OSINT sources

- **File hashes**: VirusTotal, MalwareBazaar, local CIRCL MISP OSINT feed (`misp-index`, synced every 12h into `state/misp.db` with zero API key required), and AlienVault OTX.
- **Phishing URLs**: Google Safe Browsing (fast path) and URLScan.io.
