---
id: architecture
title: "Empora の仕組み：プラグイン、アプリ、バックエンド"
sidebar_label: アーキテクチャ
description: "Empora の全体像です。モジュールレジストリと React の管理画面を備えた WordPress プラグイン、ダッシュボードの Web アプリ、ライセンスと請求を扱う Laravel のバックエンドを説明します。"
keywords:
  - empora architecture
  - woocommerce plugin architecture
  - module registry
  - laravel license backend
sidebar_position: 2
---

# アーキテクチャ

Empora は小さなエコシステムです。このページでは、開発者や技術に詳しいストアオーナーが、何がどこで動いているのかを把握できるよう、各部分の関係を説明します。

## 3つの構成要素 {#the-three-surfaces}

```mermaid
flowchart LR
  subgraph Store["お客様の WooCommerce サイト"]
    Plugin["Empora プラグイン\n（無料コアとプレミアムモジュール）\nReact の管理画面"]
  end
  subgraph Cloud["Empora がホスティング"]
    Web["製品サイトとダッシュボード\nempora.aoneahsan.com"]
    API["バックエンド API\nLaravel + Nova\nライセンスとお支払い"]
  end
  Plugin -- "ライセンスの有効化・検証（HTTPS）" --> API
  Plugin -- "プレミアム版の更新確認（HTTPS）" --> API
  Web -- "認証、決済、ライセンス管理" --> API
  User["ストアオーナー"] --> Plugin
  User --> Web
```

インストールするのは **プラグイン** だけです。**Web アプリ** と **API** は、ホスティングされたサービスです。

## 1. WordPress プラグイン {#1-the-wordpress-plugin}

プラグイン（`empora-for-woocommerce`）は、**モジュールレジストリ** を中心に構成されています。

- 各機能は、`includes/Modules/` の下にある専用のモジュールディレクトリに置かれています（82個のモジュール）。
- モジュールは共通のインターフェース（`ModuleInterface` / `AbstractModule`）を実装し、`ModuleRegistry` に登録されます。
- モジュールを（モジュールの一覧から）有効にすると、そのフック、REST ルート、ストアフロント側の動作が登録されます。無効にすると、データを削除することなく、きれいに登録が解除されます。
- すべてのモジュールの設定は、1つのオプション（`aiowc_module_settings`）にまとめて保存されます。
- **REST レイヤー**（名前空間 `aiowc/v1`）が、React の管理画面から呼び出す、モジュールごとのエンドポイントを公開します。
- **ダッシュボード** には設定チェックがあり、設定が済んでいない項目を表示します（`ok` / `todo`）。
- **ライセンス** クライアントがバックエンドに対して有効化と検証を行い、利用権に応じてプレミアムモジュールの利用を制御します。
- プレミアム版の **アップデーター** が、プレミアム版のアップデートがないかをバックエンドに確認します。

管理画面の UI は、WordPress の管理画面に組み込まれた **React** アプリケーション（Vite でビルド）で、プラグインの REST エンドポイントと通信します。

## 2. 製品サイトとダッシュボードの Web アプリ {#2-the-marketing--dashboard-web-app}

**React 19 + Vite + TanStack Router** で作られたアプリケーション（`empora.aoneahsan.com`）で、次のものを提供します。

- 製品紹介のページ（ホーム、機能、料金、更新履歴）。
- ドキュメントと、規約・ポリシーのページ。
- ライセンスと接続したストアを管理する、ログイン後の **ダッシュボード**。
- ZTools の無料ツールにリンクするツールページ。

**Capacitor** のラッパーが、この同じ Web ビルドを Android アプリにまとめています（Android のプロジェクトはリポジトリに含まれており、アプリは Web 版をそのまま包んだ薄いラッパーです）。

アプリの中では、当社のパッケージが2つ動いています。[Strata Storage](/ecosystem/strata-storage) は、アプリがブラウザーやスマートフォンに保存するものを扱います。[Capacitor Auth Manager](/ecosystem/capacitor-auth-manager) は、Web でも Android アプリでも、1回の呼び出しで Google ログインのボタンを使えるようにします。

## 3. バックエンド API {#3-the-backend-api}

**Laravel 12 + Nova 5** のアプリケーションで、次の機能を提供します。

- **認証**（Google ログインのみ。Sanctum のセッションまたはトークンとして保持します）。
- **ライセンス** の発行、有効化、検証、無効化。
- **サブスクリプションと利用権** の状態。ライセンスがどのプランにあり、その結果どのモジュールが使えるようになるか。
- プレミアム版プラグインの **アップデート** の確認。
- 監視用の **ヘルスチェック** エンドポイント。

具体的なエンドポイントは、[REST API](/reference/rest-api) と [ライセンス API](/reference/license-api) のリファレンスをご覧ください。

## 共有パッケージ {#shared-packages}

モノレポには、共有の TypeScript パッケージも含まれています。UI の基本部品、認証の補助機能、オブザーバビリティ、ファイルのアップロード、共有の型です。Web アプリとプラグインの管理画面の両方がこれらを再利用するため、コードを重複させずに、2つの画面が同じように動きます。

## モジュールレジストリを採用した理由 {#why-a-module-registry}

レジストリのパターンがあるからこそ、Empora はモノリスにならずに「オールインワン」でいられます。ストアは必要なものだけを有効にでき、各モジュールは個別にテストでき、無料とプレミアムの区別はコードのあちこちではなく1か所（利用権）で適用されます。

## 関連ページ {#related}

- [REST API](/reference/rest-api)
- [ライセンス API](/reference/license-api)
