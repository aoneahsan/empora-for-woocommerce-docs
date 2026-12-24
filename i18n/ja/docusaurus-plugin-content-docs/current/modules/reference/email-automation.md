---
id: email-automation
title: "メールと自動化"
description: "取引メールのテンプレートをカスタマイズし、注文、お客様、カート、在庫のイベントに反応するワークフローを、ルール、待ち時間、アクションを組み合わせて実行します。"
keywords:
  - woocommerce email templates
  - marketing automation
  - order email workflow
  - email branding
format: md
---
## 目的 {#goal}

カスタマイズできるメールテンプレートと、お客様との関係づくりのための自動化ワークフローを、AutomateWoo と同じような形でストアオーナーに提供します。

## 利用権キー {#entitlement-key}

`email_automation`

## 利用できるプラン {#available-plans}

- Business
- Enterprise

## 機能 {#features}

### メールテンプレートの仕組み {#email-template-system}

- ブランド設定のカスタマイズ：
  - ロゴ、色（メイン、サブ、文字、背景）
  - 文字の設定（フォント、フッターのテキスト）
  - ソーシャルリンク（Facebook、Twitter、Instagram、LinkedIn、YouTube、Pinterest）
  - カスタム CSS
- テンプレートエディター：
  - 件名、見出し、本文（HTML とプレーンテキスト）
  - ライブプレビュー付きの動的プレースホルダー
  - テストメールの送信
- WooCommerce のメールの置き換え：
  - 取引メールにカスタムテンプレートを使うかどうかの切り替え
  - 注文、お客様、システムの各メールに対応

### ワークフローエンジン {#workflow-engine}

- ビジュアルワークフロービルダー
- トリガー：
  - 注文のイベント（作成、処理中、完了、キャンセル、返金、保留）
  - お客様のイベント（登録、初めての注文）
  - かご落ち
  - 再入荷
- 条件/ルール：
  - お客様の権限グループ、注文の合計、カートの小計
  - 注文に含まれる商品/カテゴリー/タグ
  - 通貨、配送先/請求先の国
  - 初めてのお客様、注文回数、累計の購入額
  - 一致の種類：すべて、またはいずれか
- アクション：
  - メールの送信（お客様、管理者、または指定した宛先）
  - お客様のタグの追加/削除
  - お客様/注文へのメモの追加
  - クーポンの作成（割合、カートの固定額、商品の固定額）
  - 待ち時間（分、時間、日）
  - 注文の状態の変更

### かご落ちの回復 {#abandoned-cart-recovery}

- カートの自動検出（60分以上操作がない場合）
- セッション、ユーザー、メールアドレスによるカートの追跡
- 回復ワークフローのトリガー
- 回復の状態の追跡

### バックグラウンドジョブ {#background-jobs}

- `aiowc_ea_detect_abandoned_carts`：15分ごと
- `aiowc_ea_run_workflow_action`：待ち時間の後のアクションの実行
- `aiowc_ea_cleanup_logs`：毎日のログのクリーンアップ（保存期間30日）

## データベースのテーブル {#database-tables}

| テーブル | 用途 |
| --- | --- |
| `aiowc_email_brand_profile` | ブランドのスタイル設定 |
| `aiowc_email_templates` | メールテンプレートの内容 |
| `aiowc_workflows` | ワークフローの定義 |
| `aiowc_workflow_logs` | 実行履歴 |
| `aiowc_abandoned_carts` | カートの追跡 |
| `aiowc_workflow_executions` | 重複実行を防ぐための記録 |

## 管理画面 {#admin-ui}

### タブ {#tabs}

1. **テンプレート**：ブランド設定のエディター、テンプレートの一覧/エディター、プレビュー
2. **ワークフロー**：ワークフローの一覧、ビジュアルビルダー（トリガー、ルール、アクション）
3. **ログ**：絞り込みと詳細表示に対応した実行履歴
4. **診断**：システムのヘルスチェック、クリーンアップツール

## REST API エンドポイント {#rest-api-endpoints}

| メソッド | エンドポイント | 説明 |
| --- | --- | --- |
| GET | `/email-automation/overview` | ダッシュボードの統計 |
| GET/PUT | `/email-automation/brand-profile` | ブランド設定 |
| GET | `/email-automation/templates` | テンプレートの一覧 |
| GET/PUT | `/email-automation/templates/:id` | 1つのテンプレート |
| POST | `/email-automation/templates/:id/reset` | 既定値に戻す |
| GET/POST | `/email-automation/workflows` | ワークフローの一覧/作成 |
| GET/PUT/DELETE | `/email-automation/workflows/:id` | 1つのワークフロー |
| POST | `/email-automation/workflows/:id/toggle` | 有効化/無効化 |
| POST | `/email-automation/workflows/:id/duplicate` | ワークフローの複製 |
| GET | `/email-automation/logs` | ページ分割されたログ |
| GET | `/email-automation/logs/:id` | 1件のログの詳細 |
| POST | `/email-automation/preview` | メールの HTML のプレビュー |
| POST | `/email-automation/send-test` | テストメールの送信 |
| GET | `/email-automation/diagnostics` | ヘルスチェック |
| POST | `/email-automation/cleanup` | 手動クリーンアップ |

## ファイル構成 {#file-structure}

```
includes/Modules/EmailAutomation/
├── EmailAutomationModule.php
├── Schema/DatabaseSchema.php
├── DTO/
│   ├── BrandProfile.php
│   ├── EmailTemplate.php
│   ├── Workflow.php
│   ├── WorkflowAction.php
│   ├── WorkflowRule.php
│   └── WorkflowLog.php
├── Repository/
│   ├── BrandProfileRepository.php
│   ├── EmailTemplateRepository.php
│   ├── WorkflowRepository.php
│   ├── WorkflowLogRepository.php
│   └── AbandonedCartRepository.php
├── Service/
│   ├── EmailRenderer.php
│   ├── TemplateOverrideService.php
│   ├── PlaceholderResolver.php
│   ├── TriggerRegistry.php
│   ├── RuleEvaluator.php
│   ├── ActionExecutor.php
│   ├── WorkflowEngine.php
│   ├── IdempotencyService.php
│   ├── AbandonedCartDetector.php
│   └── DiagnosticsService.php
├── Rest/EmailAutomationRest.php
├── Frontend/EmailPreviewHandler.php
└── Jobs/
    ├── AbandonedCartDetectorJob.php
    ├── WorkflowRunnerJob.php
    └── LogCleanupJob.php
```

## オブザーバビリティのイベント {#observability-events}

| イベント | プロパティ |
| --- | --- |
| `email_template_updated` | templateKey |
| `email_test_sent` | templateKey, recipient |
| `workflow_created` | triggerType, actionsCount |
| `workflow_toggled` | workflowId, enabled |
| `workflow_trigger_fired` | triggerType, workflowId |
| `workflow_action_executed` | actionType, success |
| `abandoned_cart_detected` | cartTotal, hasEmail |
