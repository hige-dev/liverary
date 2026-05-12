# Liverary
![img](./liverary.png)

公開URL: <https://hige-dev.github.io/liverary/>

図書館の近くに住みたい人のための賃貸検索アプリ。
全国約3,700件の図書館を地図上に表示し、気になる図書館からSUUMOの賃貸検索へワンクリックで飛べます。

## 機能

- 地図上に図書館をマーカー表示（Leaflet）
- 表示範囲に応じた自動フィルタリング
- 図書館名・地域名でのテキスト検索
- SUUMOの賃貸地図検索へのリンク生成

## 技術スタック

- Next.js（静的エクスポート）
- React / TypeScript
- Leaflet + react-leaflet
- Tailwind CSS
- デプロイ: GitHub Pages（プロジェクトサイト）

## 開発

```bash
npm install
npm run dev
```

http://localhost:3000 で確認できます。

## 図書館データの更新

Overpass API から最新の図書館データを取得します。

```bash
npm run fetch-libraries
```

`public/libraries.json` が更新されます。

## デプロイ

GitHub Pages へ自動デプロイされます。

- 公開 URL: https://hige-dev.github.io/liverary/
- ワークフロー: `.github/workflows/pages.yml`
- トリガー: `main` ブランチへの push、もしくは Actions タブから手動実行

初回のみ、リポジトリの **Settings → Pages → Build and deployment → Source** を `GitHub Actions` に切り替えてください。

ローカルでプロジェクトサイトと同じパス（`/liverary` 配下）で動作確認したい場合は、basePath を環境変数で指定してください。

```bash
NEXT_PUBLIC_BASE_PATH=/liverary npm run build
npx serve out
```
