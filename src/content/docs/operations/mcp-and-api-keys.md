---
title: MCP Server & API Keys
description: Connect Antigravity (agy), Claude Code, Codex, Cursor, or OpenCode to str8 via JSON-RPC 2.0 MCP and scoped M2M API keys.
---

**str8** ships a zero-dependency pure Python stdlib **Model Context Protocol (MCP) Server** (`scripts/soar_mcp_server.py`) implementing JSON-RPC 2.0 over `stdio`, allowing external AI coding or SOC assistants to inspect fleet status, query IoC reputation, and trigger gated containment actions safely.

## 1. Create a scoped M2M API key

1. Open **Settings -> API Keys & Agent Access** in the Web Console.
2. Complete the dual-channel **Step-Up 2FA** check (Email + Telegram verification).
3. Generate a key (`soar_live_*`) with least-privilege scopes:

| Scope | Permitted Operations |
|---|---|
| `read:fleet` | List agents, heartbeats, health status, and Quarantine Vault inventory |
| `read:intel` | Query events, MITRE hits, threat intel cache, and AI triage verdicts |
| `write:investigations` | Update alert triage lifecycle, save analyst notes, and ingest external alerts via `POST /api/ingest/{falco,suricata,generic}` |
| `write:actions` | Queue Active Response commands (`quarantine`, `restore`, `sinkhole`, `unsinkhole`, `block_ip`, `unblock_ip`, `scan`) |

Keys are stored solely as SHA-256 hashes in SQLite and can be rotated or revoked instantaneously.

## 2. Register the MCP server

Add `scripts/soar_mcp_server.py` to your MCP client configuration (Antigravity `agy`, Claude Code, Codex, Cursor, or OpenCode):

```json
{
  "mcpServers": {
    "str8-soar": {
      "command": "python3",
      "args": ["/path/to/str8/scripts/soar_mcp_server.py"],
      "env": {
        "SOAR_API_URL": "https://str8.yourcompany.com",
        "SOAR_API_KEY": "soar_live_your_scoped_key"
      }
    }
  }
}
```

The Web Console also generates a ready-to-paste **AI Agent Setup Prompt** and cURL examples right beside your newly issued key.

### Exposed MCP tools

- `soar_get_fleet_status`, `soar_list_agents`, `soar_get_stats` (`read:fleet`)
- `soar_get_threat_events`, `soar_lookup_hash`, `soar_list_investigations` (`read:intel`)
- `soar_save_investigation` (`write:investigations`)
- `soar_execute_command` supporting `quarantine`, `restore`, `sinkhole`, `unsinkhole`, `block_ip`, `unblock_ip`, and `scan` (`write:actions`)

## 3. Governance for AI-triggered actions

- Every MCP call authenticates with the scoped `soar_live_*` token; a key with only `read:fleet` and `read:intel` receives HTTP `403` on any containment endpoint.
- All write actions initiated via MCP are tagged with the API key ID in the **SHA-256 hash-chained `audit_logs` table**.
