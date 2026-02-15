# Hono × Pay.jp サブスクリプション デモアプリ

[Hono](https://hono.dev/) と [Pay.jp](https://pay.jp/) を使って、**定期課金（サブスクリプション）** を作成するデモアプリです。  
バックエンドは [Cloudflare Workers](https://workers.cloudflare.com/) 上で動きます。

---

## このアプリでできること

1. **カード入力フォーム**（Pay.jp Elements）でカード情報を入力する
2. **トークン作成**ボタンで、カード情報をトークン化する（カード番号をサーバーに送らない安全な方式）
3. サーバー側で **顧客（Customer）** と **サブスクリプション** を Pay.jp API で作成する
4. 作成結果を画面に表示する

つまり「フロントでカードを入力 → バックエンドで顧客＋定期課金を作成」という一連の流れを体験できるデモです。

---

## 技術スタック

| 役割 | 技術 |
|------|------|
| Web フレームワーク | Hono |
| 実行環境 | Cloudflare Workers |
| 決済・定期課金 | Pay.jp（payjp npm パッケージ） |
| フロント | Hono JSX + Pay.jp Elements（v2） |
| ビルド・開発 | Vite + Wrangler |

---

## 事前準備

- [Node.js](https://nodejs.org/)（推奨: v18 以上）
- [Pay.jp](https://pay.jp/) のアカウント（テスト用の API キーとプラン ID）
- （デプロイする場合）Cloudflare アカウント

---

## セットアップ

### 1. 依存関係のインストール

```bash
npm install
```

### 2. 環境変数の設定

`.dev.vars.example` をコピーして `.dev.vars` を作成し、Pay.jp の値を設定します。

```bash
cp .dev.vars.example .dev.vars
```

**.dev.vars** に次の 3 つを設定してください。

| 変数名 | 説明 |
|--------|------|
| `PAYJP_TEST_SECRET_API_KEY` | Pay.jp の **シークレット API キー**（`sk_test_xxxx` 形式）。管理画面の「API キー」から取得。 |
| `PAYJP_TEST_PUBLISHABLE_API_KEY` | Pay.jp の **公開可能 API キー**（`pk_test_xxxx` 形式）。フロントの Pay.jp.js で使用。 |
| `PAYJP_PRICE_ID` | 定期課金に使う **プラン（Price）ID**（`pln_xxxx` 形式）。Pay.jp でプランを作成して取得。 |

※ `.dev.vars` は git に含めず、ローカル専用にしてください。

---

## 開発サーバーの起動

```bash
npm run dev
```

ブラウザで表示された URL（例: `http://localhost:5173`）にアクセスすると、カード入力フォームのページが開きます。  
テスト用カード番号は [Pay.jp のテストカード](https://pay.jp/docs/testcard) を参照してください。

---

## 本番デプロイ（Cloudflare Workers）

ビルドとデプロイをまとめて実行します。

```bash
npm run deploy
```

本番用の環境変数は、Wrangler の `[vars]` または Cloudflare ダッシュボードの「設定 → 変数」で設定してください。  
（シークレットは `wrangler secret put PAYJP_TEST_SECRET_API_KEY` などで設定できます。）

---

## その他のコマンド

- **ビルドのみ**: `npm run build`
- **ビルド後のプレビュー**: `npm run preview`
- **Cloudflare 用型定義の生成**: `npm run cf-typegen`  
  （Worker の Bindings に合わせて型を更新したいときに実行。Hono では `CloudflareBindings` をジェネリックで渡して使用します。）

---

## ディレクトリ構成（主要部分）

```
src/
├── index.tsx    # ルート・サブスク作成 API・Pay.jp 連携
├── renderer.tsx # HTML レイアウト（Pay.jp.js の読み込み含む）
└── style.css    # スタイル
```

- **GET /**  
  カード入力フォーム付きのトップページ。Pay.jp Elements でカードを入力し、「トークン作成」でトークン化 → `/create-subscription` に送信します。
- **POST /create-subscription**  
  `token_id` を受け取り、Pay.jp で顧客作成 → その顧客でサブスクリプションを作成し、結果を JSON で返します。

---

## 注意事項

- このプロジェクトは **デモ・学習用** です。本番利用する場合は、エラーハンドリング・認証・ログ・プラン ID の管理などを適切に実装してください。
- テスト時は必ず **テスト用 API キー**（`sk_test_` / `pk_test_`）と Pay.jp の **テストカード** を使用してください。

---

## 参考リンク

- [Pay.jp ドキュメント](https://pay.jp/docs/)
- [Pay.jp テストカード](https://pay.jp/docs/testcard)
- [Hono 公式](https://hono.dev/)
- [Cloudflare Workers](https://workers.cloudflare.com/)
