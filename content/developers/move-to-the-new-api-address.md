---
id: move-to-the-new-api-address
title: "Move to the new API address"
sidebar_label: "New API address"
description: "The Empora API is now at api.emporacommerce.com. The old address still answers. What to change on your stores, in your scripts and for your assistants, and when."
sidebar_position: 8
keywords:
  - empora api address
  - empora-api.aoneahsan.com
  - api.emporacommerce.com
last_update:
  date: 2026-12-24
---

# Move to the new API address

**On 24 December 2026 the Empora API moved to `https://api.emporacommerce.com`.** The address before it, `https://empora-api.aoneahsan.com`, still answers every request, so a store you set up last month keeps its licence and its updates today.

We intend to switch the old address off one day. That happens only after a full month in which nobody has used it. Until then your dashboard tells you if something of yours still does.

## What changes {#what-changes}

| Where you use it | Old address | New address |
|---|---|---|
| The API | `https://empora-api.aoneahsan.com/api/v1` | `https://api.emporacommerce.com/api/v1` |
| Assistants (MCP) | `https://empora-api.aoneahsan.com/mcp` | `https://api.emporacommerce.com/mcp` |
| The plugin’s licence and update checks | `https://empora-api.aoneahsan.com/api` | `https://api.emporacommerce.com/api` |

Licence keys, access keys and webhook secrets stay as they are. Webhooks do not change either: Empora calls you, and signs each message the same way.

## Your stores {#stores}

Update the Empora plugin. The version after 1.0.0 uses the new address on its own, and there is nothing to type. If your `wp-config.php` sets `AIOWC_LICENSE_API_URL`, change it to `https://api.emporacommerce.com/api`.

A firewall that lists allowed addresses needs `api.emporacommerce.com` added. Keep the old one in the list until every store is updated.

## Your scripts {#scripts}

Change the address and keep the key:

```bash
curl https://api.emporacommerce.com/api/v1/licences \
  -H "Authorization: Bearer $EMPORA_KEY"
```

## Your assistants {#assistants}

Disconnect Empora in Claude, ChatGPT, Claude Code or Cursor, then connect it again with `https://api.emporacommerce.com/mcp`. [Assistants](./assistants.md#connecting) has the steps for each.

## How do I know it worked? {#check}

Every answer from the old address carries a `Deprecation` header, and a `Link` header with the same path at the new one. The new address sends neither. The notice in your dashboard goes away 30 days after the last request to the old address.
