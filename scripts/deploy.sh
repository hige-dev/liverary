#!/usr/bin/env bash
set -euo pipefail

# --- 設定 ---
S3_BUCKET="${S3_BUCKET:-s3://liverary}"
CLOUDFRONT_DISTRIBUTION_ID="${CLOUDFRONT_DISTRIBUTION_ID:-E3DE03LHG5U6KR}"
OUT_DIR="out"

# --- ビルド ---
echo "==> ビルド中..."
npm run build

if [ ! -d "$OUT_DIR" ]; then
  echo "エラー: $OUT_DIR ディレクトリが見つかりません" >&2
  exit 1
fi

# --- S3 同期 ---
echo "==> S3 にアップロード中... ($S3_BUCKET)"

# HTML: キャッシュ短め
aws s3 sync "$OUT_DIR" "$S3_BUCKET" \
  --delete \
  --exclude "*" \
  --include "*.html" \
  --cache-control "public, max-age=60, s-maxage=300"

# 静的アセット (_next/, icons/): 長期キャッシュ
aws s3 sync "$OUT_DIR" "$S3_BUCKET" \
  --delete \
  --exclude "*.html" \
  --exclude "libraries.json" \
  --cache-control "public, max-age=31536000, immutable"

# libraries.json: 1時間キャッシュ（データ更新に対応）
aws s3 cp "$OUT_DIR/libraries.json" "$S3_BUCKET/libraries.json" \
  --cache-control "public, max-age=3600, s-maxage=86400"

# --- CloudFront キャッシュ無効化（任意） ---
if [ -n "$CLOUDFRONT_DISTRIBUTION_ID" ]; then
  echo "==> CloudFront キャッシュ無効化中..."
  aws cloudfront create-invalidation \
    --distribution-id "$CLOUDFRONT_DISTRIBUTION_ID" \
    --paths "/*.html" "/libraries.json"
fi

echo "==> デプロイ完了"
