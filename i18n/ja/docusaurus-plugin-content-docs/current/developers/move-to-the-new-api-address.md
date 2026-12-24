---
id: move-to-the-new-api-address
title: "新しい API アドレスへの移行"
sidebar_label: "新しい API アドレス"
description: "Empora API は api.emporacommerce.com に移りました。以前のアドレスも引き続き応答します。ストア、スクリプト、アシスタントで何をいつ変更するかを説明します。"
sidebar_position: 8
keywords:
  - empora api address
  - empora-api.aoneahsan.com
  - api.emporacommerce.com
last_update:
  date: 2026-12-24
---

# 新しい API アドレスへの移行

**2026年12月24日、Empora API は `https://api.emporacommerce.com` に移りました。** 以前のアドレス `https://empora-api.aoneahsan.com` は今もすべてのリクエストに応答します。先月設定したストアのライセンスも更新も、そのまま使えます。

以前のアドレスは、いずれ停止する予定です。ただし、丸1か月間だれも使わなかった場合に限ります。それまでは、まだ使っているものがあればダッシュボードでお知らせします。

## 変わること {#what-changes}

| 使う場所 | 以前のアドレス | 新しいアドレス |
|---|---|---|
| API | `https://empora-api.aoneahsan.com/api/v1` | `https://api.emporacommerce.com/api/v1` |
| アシスタント（MCP） | `https://empora-api.aoneahsan.com/mcp` | `https://api.emporacommerce.com/mcp` |
| プラグインのライセンス確認と更新確認 | `https://empora-api.aoneahsan.com/api` | `https://api.emporacommerce.com/api` |

ライセンスキー、アクセスキー、Webhook のシークレットはそのままです。Webhook も変わりません。Empora がお客様を呼び出し、これまでと同じ方法で各メッセージに署名します。

## ストア {#stores}

Empora プラグインを更新してください。1.0.0 より後のバージョンは自動で新しいアドレスを使うため、入力するものはありません。`wp-config.php` で `AIOWC_LICENSE_API_URL` を設定している場合は、`https://api.emporacommerce.com/api` に変更してください。

ファイアウォールで許可するアドレスを指定している場合は、`api.emporacommerce.com` を追加してください。すべてのストアを更新し終えるまで、以前のアドレスも残しておいてください。

## スクリプト {#scripts}

アドレスだけを変更し、キーはそのまま使います。

```bash
curl https://api.emporacommerce.com/api/v1/licences \
  -H "Authorization: Bearer $EMPORA_KEY"
```

## アシスタント {#assistants}

Claude、ChatGPT、Claude Code、Cursor で Empora の接続を解除し、`https://api.emporacommerce.com/mcp` で接続し直してください。それぞれの手順は[アシスタント](./assistants.md#connecting)にあります。

## 切り替わったことを確かめるには？ {#check}

以前のアドレスからの応答には必ず `Deprecation` ヘッダーと、新しいアドレスの同じパスを示す `Link` ヘッダーが付きます。新しいアドレスはどちらも送りません。ダッシュボードのお知らせは、以前のアドレスへの最後のリクエストから30日後に消えます。
