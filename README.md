# Liverary
![img](./liverary.png)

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
- デプロイ: S3 + CloudFront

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

S3 + CloudFront へデプロイします。AWS CLI の設定が必要です。

```bash
npm run deploy
```

環境変数でバケット名・ディストリビューション ID を上書きできます。

```bash
S3_BUCKET=s3://my-bucket CLOUDFRONT_DISTRIBUTION_ID=EXXXXXX npm run deploy
```
