---
title: Alert Channels & HITL
description: Configure Telegram, Slack Block Kit interactive HITL, Discord, Microsoft Teams, PagerDuty, and HMAC-signed webhooks.
---

Starting in **v1.6.0+**, **str8** supports multi-channel alerting and interactive Human-in-the-Loop (HITL) approvals alongside the built-in Web Console HITL Queue.

Configure channels at runtime in **Settings -> Alert Channels** (`POST /api/settings/notifications`), send test deliveries (`POST /api/notifications/test`), and fan out alerts across multiple targets simultaneously (`POST /api/notifications/dispatch`).

## Supported channels

| Channel | Format | Interactive HITL | Security Controls |
|---|---|---|---|
| **Telegram** | HTML alert summary + inline keyboard | Yes (`Quarantine`, `Block`, `False Positive`) via outbound-only `tg-callback-poller.py` | Fail-closed `TELEGRAM_ALLOWED_CHAT_IDS` / `TELEGRAM_ALLOWED_USER_IDS`, token log redaction |
| **Slack** | Incoming Webhook + Block Kit cards | Yes (`Approve`, `Acknowledge`, `False Positive`) via `/api/integrations/slack/interact` | Fail-closed **HMAC-SHA256** Slack signing secret verification + replay timestamp check |
| **Discord** | Rich Embeds (severity-colored) | Alert notifications | SSRF-guarded webhook URL validation |
| **Microsoft Teams** | Adaptive Cards | Alert notifications | SSRF-guarded webhook URL validation |
| **PagerDuty** | Events API v2 (`trigger` / `resolve`) | Incident paging for `CRITICAL`/`HIGH` | Routing key encrypted at rest |
| **Generic Webhook** | JSON event payload | Custom downstream automation | **HMAC-SHA256** request signature header + SSRF private-IP guard |

## Setting up Telegram HITL

1. Create a bot with `@BotFather` and get your chat ID via `@get_id_bot`.
2. Deploy with `--with-telegram` (or configure the bot token and allowed chat IDs in **Settings -> Telegram**).
3. `tg-callback-poller.py` uses outbound long-polling (`getUpdates`), so you never have to expose internal orchestrator webhooks to the public internet.

## Setting up Slack interactive HITL

1. Create a Slack App with an Incoming Webhook and enable **Interactivity**.
2. Set the Slack Request URL to `https://str8.yourcompany.com/api/integrations/slack/interact`.
3. Paste the Webhook URL and **Signing Secret** into **Settings -> Alert Channels -> Slack**, then click **Test**.
4. Analysts can approve or dismiss `HIGH` alerts directly from Slack threads; every click is verified with HMAC-SHA256 and logged to the SHA-256 audit chain.
