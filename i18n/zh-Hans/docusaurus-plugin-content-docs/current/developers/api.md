---
id: api
title: "Empora API：路由与示例"
sidebar_label: "Empora API"
description: "Empora API 的每条路由都附有 curl 示例和真实响应：读取许可证、网站、套餐和商店连接，停用网站，或重命名连接。"
sidebar_position: 3
keywords:
  - empora api
  - empora rest api
  - woocommerce licence api
  - empora openapi
  - deactivate licence site api
last_update:
  date: 2026-11-21
---

# Empora API

**Empora API 可以读取您自己的许可证、许可证激活的网站、您的套餐和商店连接，并能做两项修改：停用网站和重命名连接**。断开商店连接可以申请，但要等您在 Empora 上同意。API 的地址是：

```text
https://empora-api.aoneahsan.com/api/v1
```

下面的每个路由都返回 JSON，并且只能访问密钥所属的账户。属于其他任何人账户的记录会返回 `404`，绝不会返回 `403`，因此密钥甚至无法得知它的存在。

机器可读的描述是 [`/api/v1/openapi.json`](https://empora-api.aoneahsan.com/api/v1/openapi.json)（OpenAPI 3.1，也提供 [Markdown](https://empora-api.aoneahsan.com/api/v1/openapi.md) 版本）。读取它不需要密钥，而且它与路由出自同一份清单，所以如果本页的某个路由在那里找不到，就是本页写错了。

## 请求的身份验证 {#signing-requests}

以 Bearer 令牌的形式发送[访问密钥](./access-keys.md)：

```bash
export EMPORA_KEY='em_pat_…'

curl -s https://empora-api.aoneahsan.com/api/v1/licences \
  -H "Authorization: Bearer $EMPORA_KEY"
```

缺少密钥，或者密钥已移除、已过期、输错，都会返回 `401`：

```json
{
  "success": false,
  "error": {
    "code": "UNAUTHENTICATED",
    "message": "Send an access key as a bearer token: Authorization: Bearer em_pat_…"
  }
}
```

API 只接受访问密钥。您在浏览器中登录控制面板的会话在这里无效，许可证密钥也不行。

## 返回的内容 {#what-comes-back}

单个对象放在 `data` 中返回：

```json
{ "success": true, "data": { "id": 4182, "plan": "professional" } }
```

列表以数组形式放在 `data` 中返回，下一页的游标放在 `meta` 中：

```json
{ "success": true, "data": [ { "id": 4182 } ], "meta": { "next_cursor": null } }
```

日期采用带时区偏移的 ISO 8601 格式，例如 `2026-11-21T09:14:03+00:00`。没有值的字段为 `null`，而不会缺失：同一部分的每个响应都带有相同的字段。

## 错误 {#errors}

每个错误的结构都相同：

```json
{
  "success": false,
  "error": {
    "code": "SCOPE_REQUIRED",
    "message": "This key was not given that. Make a new key and tick it.",
    "details": { "scope": "stores:write" }
  }
}
```

| 状态码 | `code` | 何时出现 |
|---|---|---|
| 401 | `UNAUTHENTICATED` | 没有密钥，或者密钥已移除、已过期，或不是真正的密钥 |
| 403 | `SCOPE_REQUIRED` | 密钥没有获得此路由所需的勾选项。`details.scope` 会指明是哪一项 |
| 404 | `NOT_FOUND` | 您的账户中没有该 id 对应的内容 |
| 422 | `VALIDATION_FAILED` | 某个参数或请求正文有误。`details` 会指明是哪一个 |
| 422 | `INVALID_CURSOR` | 该游标不是 Empora 为此列表提供的，或者已超过 15 分钟 |
| 429 | `DAILY_REQUEST_LIMIT` | 您的套餐今天的请求数已用完 |
| 429 | `TOO_MANY_REQUESTS` | 同一地址在一分钟内发出了超过 120 个请求 |

请读取 `code`，而不是 `message`。错误码保持不变；消息是写给人看的，措辞可能会调整。

## 结果分页 {#pages-of-results}

列表按从新到旧排列，每页 20 条。用 `limit` 最多可以请求 50 条。当 `meta.next_cursor` 是字符串时，把它作为 `cursor` 传回即可获取下一页；当它为 `null` 时，说明这已是最后一页。

```bash
curl -s "https://empora-api.aoneahsan.com/api/v1/sites?limit=50&cursor=$NEXT" \
  -H "Authorization: Bearer $EMPORA_KEY"
```

游标的有效期为 15 分钟，并且只属于一个列表。它不能用于其他列表，也无法从中读出内容。

## 速率限制 {#rate-limits}

使用有效密钥发出的每个调用都会计入您套餐的**每日请求数**，包括因缺少勾选项而被拒绝的调用。计数在 UTC 零点重新开始。每个响应都带有：

| 响应头 | 内容 |
|---|---|
| `RateLimit-Limit` | 您套餐的每日请求数 |
| `RateLimit-Remaining` | 今天还剩多少 |
| `RateLimit-Reset` | 距 UTC 零点的秒数 |

超出限额后，响应为 `429`，并带有以秒为单位的 `Retry-After` 以及 `details.resets_at`。不会产生任何费用，也不会排队：请在重置后再调用。各套餐的数值见[各套餐的限额](./index.md#limits-on-each-plan)。

## 您的账户 {#your-account}

### `GET /account` {#get-account}

您的姓名、您的套餐、这个密钥可以做什么，以及您的套餐各项限额今天的用量。任何密钥都可以调用它。响应示例见[查看密钥能做什么](./access-keys.md#checking-what-a-key-can-do)。

## 许可证 {#licences}

需要**许可证 · 读取**（`licences:read`）。

### `GET /licences` {#get-licences}

您的许可证，按从新到旧排列。

```bash
curl -s https://empora-api.aoneahsan.com/api/v1/licences \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": [
    {
      "id": 4182,
      "plan": "professional",
      "status": "active",
      "expires_at": "2027-11-21T09:14:03+00:00",
      "max_sites": 1,
      "active_sites": 1,
      "created_at": "2025-11-21T09:12:40+00:00"
    }
  ],
  "meta": { "next_cursor": null }
}
```

`status` 取值为 `active`、`expired`、`suspended` 或 `revoked` 之一。对于不会过期的许可证，`expires_at` 为 `null`。`active_sites` 统计当前在该许可证上激活的网站数。许可证密钥本身绝不会出现在响应中。

### `GET /licences/{id}` {#get-licence}

单个许可证，结构相同。

## 网站 {#sites}

读取需要**网站 · 读取**（`sites:read`）。

### `GET /sites` {#get-sites}

您的许可证在哪些网站上激活，按从新到旧排列。加上 `licence_id` 可以只获取某一个许可证的网站。

```bash
curl -s "https://empora-api.aoneahsan.com/api/v1/sites?licence_id=4182" \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": [
    {
      "id": 9031,
      "licence_id": 4182,
      "site_url": "https://shop.example.com",
      "site_name": "Harbour Tea Co.",
      "wp_version": "6.8.3",
      "wc_version": "10.3.0",
      "plugin_version": "1.0.0",
      "is_active": true,
      "activated_at": "2026-02-03T11:20:15+00:00",
      "last_validated_at": "2026-11-21T06:00:02+00:00"
    }
  ],
  "meta": { "next_cursor": null }
}
```

版本号是插件上次连接服务器时报告的，因此可能比您商店的实际情况晚一天。

### `POST /sites/{id}/deactivate` {#deactivate-site}

需要**网站 · 停用网站**（`sites:write`）。释放该网站在其许可证上的名额，效果与控制面板中的**停用**相同。在重新激活之前，该网站上的插件不再通过此许可证进行验证。商店自身的数据不受影响。

```bash
curl -s -X POST https://empora-api.aoneahsan.com/api/v1/sites/9031/deactivate \
  -H "Authorization: Bearer $EMPORA_KEY"
```

响应为该网站的数据，其中 `"is_active": false`。停用一个已经停用的网站不会有任何变化，响应也相同。

## 套餐与账单 {#plan}

### `GET /plan` {#get-plan}

需要**套餐与账单 · 读取**（`plan:read`）。

```bash
curl -s https://empora-api.aoneahsan.com/api/v1/plan \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": {
    "plan": "professional",
    "status": "active",
    "current_period_end": "2026-12-21T09:14:03+00:00",
    "cancel_at_period_end": false,
    "pending_plan": null
  }
}
```

没有付费套餐的账户会返回 `"status": "none"` 及其套餐，通常为 `free`。`pending_plan` 表示已安排在稍后生效的套餐变更，没有时为 `null`。这里绝不会出现银行卡信息，这些信息由 Polar 保存。

## 商店连接 {#stores}

读取需要**商店连接 · 读取**（`stores:read`）。

### `GET /stores` {#get-stores}

连接到您控制面板的商店，按从新到旧排列。

```bash
curl -s https://empora-api.aoneahsan.com/api/v1/stores \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": [
    {
      "id": 311,
      "name": "Harbour Tea Co.",
      "url": "https://shop.example.com",
      "status": "connected",
      "last_sync_at": "2026-11-21T08:00:11+00:00",
      "last_sync_status": "ok",
      "totals": { "orders": 12, "revenue": 340.5 },
      "created_at": "2026-03-14T16:41:09+00:00"
    }
  ],
  "meta": { "next_cursor": null }
}
```

`totals` 存放您的“概览”为该商店显示的汇总数字，只包含数字，最多 20 个，首次同步之前为 `null`。会出现哪些数字，取决于商店报告了什么。顾客的姓名、邮箱或其他任何信息都无法通过这个字段传递：任何不是数字的内容都会被丢弃。Empora 为该连接保存的 WooCommerce 密钥绝不会出现在响应中。

### `GET /stores/{id}` {#get-store}

单个商店连接，结构相同。

### `PATCH /stores/{id}` {#rename-store}

需要**商店连接 · 重命名连接**（`stores:write`）。只会更改 Empora 上的名称，商店本身不受影响。

```bash
curl -s -X PATCH https://empora-api.aoneahsan.com/api/v1/stores/311 \
  -H "Authorization: Bearer $EMPORA_KEY" \
  -H "Content-Type: application/json" \
  -d '{"name": "Harbour Tea, wholesale"}'
```

名称长度为 1 到 120 个字符，其中的任何 HTML 都会被去除。响应为改名后的连接。

### `DELETE /stores/{id}` {#disconnect-store}

需要**商店连接 · 断开商店连接**（`stores:delete`）。这个调用不会断开任何连接。它只会提出申请，并返回 `202` 以及一个给您的链接：

```bash
curl -s -X DELETE https://empora-api.aoneahsan.com/api/v1/stores/311 \
  -H "Authorization: Bearer $EMPORA_KEY"
```

```json
{
  "success": true,
  "data": {
    "ref": "rq_4hx9t2mk7qv3bn8wz6pc1jfd",
    "status": "waiting",
    "kind": "store",
    "asked_by": "Monthly sales sheet",
    "preview": {
      "store": "Harbour Tea Co.",
      "url": "https://shop.example.com",
      "connected_at": "2026-03-14T16:41:09+00:00"
    },
    "confirm_url": "https://empora.aoneahsan.com/dashboard/confirm/rq_4hx9t2mk7qv3bn8wz6pc1jfd",
    "expires_at": "2026-11-21T09:24:03+00:00",
    "note": "Nothing happens unless you say yes here."
  }
}
```

## 删除操作要等您同意 {#removals-wait-for-you}

由密钥或助手提出的删除只是一个请求。您在登录 Empora 的状态下打开 `confirm_url`，查看哪些内容会被移除、哪些会保留：

- **将移除的内容**：该商店与您控制面板之间的连接、Empora 为它保存的 WooCommerce 密钥（将被永久删除），以及它在“概览”中的合计数据。
- **将保留的内容**：您的商店，以及它的订单、顾客和商品；商店上的 Empora 插件；以及您的许可证。

然后由您选择**断开连接**或**保持连接**。密钥和助手都不能替您作答。请求的有效期为 10 分钟，过期后不会有任何变化。仍在等待的请求也会显示在“其他应用”的顶部。

### `GET /removals/{ref}` {#get-removal}

查询此账户提出的某个请求是否已得到答复。任何密钥都可以调用它。

| `status` | 含义 |
|---|---|
| `waiting` | 还没有人答复，10 分钟也还没到 |
| `done` | 您已同意，商店已断开连接 |
| `kept` | 您已拒绝。没有任何变化 |
| `gone` | 您已同意，但该连接早已不存在 |
| `expired` | 10 分钟内无人答复。没有任何变化 |

## API 永远不会提供的内容 {#what-the-api-never-serves}

- 许可证密钥，以及商店连接背后的 WooCommerce 密钥。
- 任何关于您的顾客或订单的信息。它们保存在您的商店中，API 没有通往它们的路由。
- 银行卡信息或您的 Google 登录。
- 其他任何人的许可证、网站或商店。
- 本页三项操作之外的账户更改：不能新建许可证，不能更改套餐，也不能删除账户。
