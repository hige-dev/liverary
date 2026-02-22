/**
 * OpenStreetMap (Overpass API) から日本の図書館データを一括取得し、JSONファイルに保存するスクリプト
 *
 * APIキー不要。1リクエストで全国の図書館を取得する。
 * データソース: OpenStreetMap (© OpenStreetMap contributors, ODbL)
 *
 * 使い方:
 *   npx tsx scripts/fetch-libraries.ts
 */

import { writeFileSync, mkdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/** Overpass API サーバー（メインが落ちている場合に代替を順に試行） */
const OVERPASS_SERVERS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
];
const OUTPUT_DIR = join(__dirname, "..", "src", "data");

/**
 * Overpass QL クエリ
 * 都道府県ごとに area を取得し、is_in 相当の情報を得る代わりに
 * 全国一括で取得後、座標ベースで都道府県を判定する
 */
const QUERY = `
[out:json][timeout:120];
area["ISO3166-1"="JP"]->.japan;
(
  node["amenity"="library"](area.japan);
  way["amenity"="library"](area.japan);
  relation["amenity"="library"](area.japan);
);
out center;
`;

interface OverpassElement {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

interface OverpassResponse {
  elements: OverpassElement[];
}

interface Library {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  pref: string;
  city: string;
}

/**
 * 都道府県の代表座標（県庁所在地ベース）
 * 座標から最寄りの都道府県を判定するために使用
 */
const PREF_COORDS: { name: string; lat: number; lng: number }[] = [
  { name: "北海道", lat: 43.0646, lng: 141.3468 },
  { name: "青森県", lat: 40.8244, lng: 140.74 },
  { name: "岩手県", lat: 39.7036, lng: 141.1527 },
  { name: "宮城県", lat: 38.2688, lng: 140.8721 },
  { name: "秋田県", lat: 39.7186, lng: 140.1024 },
  { name: "山形県", lat: 38.2404, lng: 140.3634 },
  { name: "福島県", lat: 37.75, lng: 140.4678 },
  { name: "茨城県", lat: 36.3418, lng: 140.4468 },
  { name: "栃木県", lat: 36.5657, lng: 139.8836 },
  { name: "群馬県", lat: 36.3912, lng: 139.0608 },
  { name: "埼玉県", lat: 35.8569, lng: 139.6489 },
  { name: "千葉県", lat: 35.6047, lng: 140.1233 },
  { name: "東京都", lat: 35.6895, lng: 139.6917 },
  { name: "神奈川県", lat: 35.4478, lng: 139.6425 },
  { name: "新潟県", lat: 37.9026, lng: 139.0236 },
  { name: "富山県", lat: 36.6953, lng: 137.2114 },
  { name: "石川県", lat: 36.5946, lng: 136.6256 },
  { name: "福井県", lat: 36.0652, lng: 136.2217 },
  { name: "山梨県", lat: 35.6642, lng: 138.5684 },
  { name: "長野県", lat: 36.2333, lng: 138.1813 },
  { name: "岐阜県", lat: 35.3912, lng: 136.7222 },
  { name: "静岡県", lat: 34.9769, lng: 138.3831 },
  { name: "愛知県", lat: 35.1802, lng: 136.9066 },
  { name: "三重県", lat: 34.7303, lng: 136.5086 },
  { name: "滋賀県", lat: 35.0045, lng: 135.8686 },
  { name: "京都府", lat: 35.0214, lng: 135.7556 },
  { name: "大阪府", lat: 34.6864, lng: 135.52 },
  { name: "兵庫県", lat: 34.6913, lng: 135.183 },
  { name: "奈良県", lat: 34.6851, lng: 135.8328 },
  { name: "和歌山県", lat: 34.226, lng: 135.1675 },
  { name: "鳥取県", lat: 35.5036, lng: 134.2383 },
  { name: "島根県", lat: 35.4723, lng: 133.0505 },
  { name: "岡山県", lat: 34.6618, lng: 133.935 },
  { name: "広島県", lat: 34.3966, lng: 132.4596 },
  { name: "山口県", lat: 34.186, lng: 131.4714 },
  { name: "徳島県", lat: 34.0658, lng: 134.5593 },
  { name: "香川県", lat: 34.3401, lng: 134.0434 },
  { name: "愛媛県", lat: 33.8416, lng: 132.7657 },
  { name: "高知県", lat: 33.5597, lng: 133.5311 },
  { name: "福岡県", lat: 33.6064, lng: 130.4183 },
  { name: "佐賀県", lat: 33.2494, lng: 130.2988 },
  { name: "長崎県", lat: 32.7503, lng: 129.8779 },
  { name: "熊本県", lat: 32.7898, lng: 130.7417 },
  { name: "大分県", lat: 33.2382, lng: 131.6126 },
  { name: "宮崎県", lat: 31.9111, lng: 131.4239 },
  { name: "鹿児島県", lat: 31.5602, lng: 130.5581 },
  { name: "沖縄県", lat: 26.2124, lng: 127.6809 },
];

/** 2点間の距離の二乗（簡易計算、比較用なので平方根は不要） */
function distSq(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const dLat = lat1 - lat2;
  const dLng = (lng1 - lng2) * Math.cos((lat1 * Math.PI) / 180);
  return dLat * dLat + dLng * dLng;
}

/** 座標から最寄りの都道府県を推定する */
function guessPref(lat: number, lng: number): string {
  let minDist = Infinity;
  let closest = "";
  for (const p of PREF_COORDS) {
    const d = distSq(lat, lng, p.lat, p.lng);
    if (d < minDist) {
      minDist = d;
      closest = p.name;
    }
  }
  return closest;
}

/**
 * 住所文字列から都道府県名を抽出する
 * 例: "東京都千代田区..." → "東京都"
 */
function extractPref(address: string): string {
  const match = address.match(/^(北海道|東京都|(?:京都|大阪)府|.+?県)/);
  return match ? match[1] : "";
}

/**
 * 住所文字列から市区町村名を抽出する
 * 例: "東京都千代田区..." → "千代田区"
 */
function extractCity(address: string): string {
  const match = address.match(
    /(?:北海道|東京都|(?:京都|大阪)府|.+?県)(.+?[市区町村])/
  );
  return match ? match[1] : "";
}

function toLibrary(el: OverpassElement): Library | null {
  const lat = el.lat ?? el.center?.lat;
  const lon = el.lon ?? el.center?.lon;
  if (lat == null || lon == null) return null;

  const tags = el.tags ?? {};
  const name = tags.name ?? tags["name:ja"] ?? "";
  if (!name) return null;

  // addr:* タグから住所を組み立てる
  const address = [
    tags["addr:province"] ?? tags["addr:state"] ?? "",
    tags["addr:city"] ?? "",
    tags["addr:quarter"] ?? "",
    tags["addr:neighbourhood"] ?? "",
    tags["addr:block_number"] ? `${tags["addr:block_number"]}-` : "",
    tags["addr:housenumber"] ?? "",
  ]
    .join("")
    .trim();

  // 都道府県: タグ → 住所文字列 → 座標から推定
  const prefFromTag = tags["addr:province"] ?? tags["addr:state"] ?? "";
  const pref = prefFromTag || extractPref(address) || guessPref(lat, lon);

  const city = tags["addr:city"] ?? extractCity(address);

  return {
    id: `osm_${el.type}_${el.id}`,
    name,
    address,
    lat,
    lng: lon,
    pref,
    city,
  };
}

async function main() {
  console.log("OpenStreetMap (Overpass API) から図書館データを取得中...");
  console.log("※ 全国一括取得のため、1〜2分かかる場合があります\n");

  let data: OverpassResponse | null = null;

  for (const server of OVERPASS_SERVERS) {
    console.log(`サーバー: ${server}`);
    try {
      const res = await fetch(server, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `data=${encodeURIComponent(QUERY)}`,
        signal: AbortSignal.timeout(120_000),
      });
      if (!res.ok) {
        console.error(
          `  → HTTP ${res.status} ${res.statusText}、次のサーバーを試行`
        );
        continue;
      }
      data = await res.json();
      break;
    } catch (e) {
      console.error(`  → 接続失敗: ${e instanceof Error ? e.message : e}`);
    }
  }

  if (!data) {
    console.error(
      "\nエラー: すべてのOverpass APIサーバーに接続できませんでした"
    );
    process.exit(1);
  }

  console.log(`Overpass API レスポンス: ${data.elements.length}件の要素`);

  const libraries = data.elements
    .map(toLibrary)
    .filter((l): l is Library => l !== null);

  console.log(`有効な図書館データ: ${libraries.length}件`);

  // 都道府県別の件数を表示
  const prefCounts: Record<string, number> = {};
  for (const lib of libraries) {
    const key = lib.pref || "(不明)";
    prefCounts[key] = (prefCounts[key] ?? 0) + 1;
  }
  const sorted = Object.entries(prefCounts).sort((a, b) => b[1] - a[1]);
  console.log("\n都道府県別件数:");
  for (const [pref, count] of sorted) {
    console.log(`  ${pref}: ${count}件`);
  }

  mkdirSync(OUTPUT_DIR, { recursive: true });
  const outputPath = join(OUTPUT_DIR, "libraries.json");
  writeFileSync(outputPath, JSON.stringify(libraries, null, 2), "utf-8");
  console.log(`\n完了: ${libraries.length}件 → ${outputPath}`);
}

main();
