# Supabase セットアップ

アプリはローカルの `profileStorage` に保存したすべてのデータを Supabase の `profile_documents` テーブルへ同期します。  
テーブル未作成／RLS 設定なしだと同期が失敗し、端末ごとにデータがばらついてしまうため、以下の手順で有効化してください。

## 1. 環境変数

`VITE_SUPABASE_URL` と `VITE_SUPABASE_ANON_KEY` を `.env` に設定します。

```bash
VITE_SUPABASE_URL=https://<your-project>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon-public-api-key>
```

開発／本番どちらも同じキーを参照するので、Vercel の環境変数にも同値を入れてください。

## 2. `profile_documents` テーブル作成

Supabase ダッシュボードの SQL Editor で [`supabase/profile_documents.sql`](../supabase/profile_documents.sql) の内容をそのまま実行します。  
このスクリプトで以下を行います。

1. `profile_documents` テーブル作成（主キー: `user_id`, `profile_id`, `storage_key`）
2. RLS 有効化
3. ログインしているユーザーのみが自分のレコードを参照／更新できるポリシー

## 3. テーブル作成の確認

SQL Editor で次を実行し、空配列が返れば準備完了です。

```sql
select * from profile_documents limit 5;
```

## 4. 同期フロー

1. ユーザーがログインすると `ProfileStorageGate` が `hydrateProfileStorage` を実行し、テーブル内の最新データで `localStorage` を上書きします。
2. アプリ内でトランザクション／口座／設定などに変更が入ると `persistProfileJson` が呼ばれ、同じ内容が Supabase に `upsert` されます。
3. 端末 B が同じアカウントでログインすると、Supabase 上の値を取得してローカルへ復元します。

> **注意**: ログインしていない（匿名）状態では Supabase へ書き込めません。必ずサインインした状態で利用してください。

## 5. トラブルシュート

- Supabase 側にレコードが生成されない  
  - SQL を再実行してテーブルとポリシーが存在するか確認  
  - ブラウザのコンソールに `profile_documents` 関連のエラーが出ていないか確認
- 端末 A の変更が端末 B に届かない  
  - 両端末で同じメールアドレスでログインしているか  
  - A 側で変更後にアプリを閉じずに一定時間（数秒）待つか、`Settings > Log Out`→再ログインで即座に同期可能

以上で Supabase 上に常に最新のバックアップが残り、万一端末の `localStorage` を消してしまってもログインすれば復元できます。
