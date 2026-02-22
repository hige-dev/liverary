import type { Library } from "./types";

/** 都道府県名からSUUMOのURLパス用スラッグへの変換マップ */
const PREF_SLUG_MAP: Record<string, string> = {
  北海道: "hokkaido",
  青森県: "aomori",
  岩手県: "iwate",
  宮城県: "miyagi",
  秋田県: "akita",
  山形県: "yamagata",
  福島県: "fukushima",
  茨城県: "ibaraki",
  栃木県: "tochigi",
  群馬県: "gunma",
  埼玉県: "saitama",
  千葉県: "chiba",
  東京都: "tokyo",
  神奈川県: "kanagawa",
  新潟県: "niigata",
  富山県: "toyama",
  石川県: "ishikawa",
  福井県: "fukui",
  山梨県: "yamanashi",
  長野県: "nagano",
  岐阜県: "gifu",
  静岡県: "shizuoka",
  愛知県: "aichi",
  三重県: "mie",
  滋賀県: "shiga",
  京都府: "kyoto",
  大阪府: "osaka",
  兵庫県: "hyogo",
  奈良県: "nara",
  和歌山県: "wakayama",
  鳥取県: "tottori",
  島根県: "shimane",
  岡山県: "okayama",
  広島県: "hiroshima",
  山口県: "yamaguchi",
  徳島県: "tokushima",
  香川県: "kagawa",
  愛媛県: "ehime",
  高知県: "kochi",
  福岡県: "fukuoka",
  佐賀県: "saga",
  長崎県: "nagasaki",
  熊本県: "kumamoto",
  大分県: "oita",
  宮崎県: "miyazaki",
  鹿児島県: "kagoshima",
  沖縄県: "okinawa",
};

/**
 * 東京23区の区名 → SUUMO SP版 数字エリアコード
 * https://suumo.jp/sp/chintai/tokyo/map/ ページのリンクから取得
 */
const TOKYO_WARD_CODE_MAP: Record<string, string> = {
  千代田区: "101",
  中央区: "102",
  港区: "103",
  新宿区: "104",
  文京区: "105",
  台東区: "106",
  墨田区: "107",
  江東区: "108",
  品川区: "109",
  目黒区: "110",
  大田区: "111",
  世田谷区: "112",
  渋谷区: "113",
  中野区: "114",
  杉並区: "115",
  豊島区: "116",
  北区: "117",
  荒川区: "118",
  板橋区: "119",
  練馬区: "120",
  足立区: "121",
  葛飾区: "122",
  江戸川区: "123",
};

/**
 * 住所から区市郡名を抽出する
 * 例: "東京都千代田区九段南1-2-1" → "千代田区"
 */
function extractWard(address: string): string | null {
  const match = address.match(/[^\s都道府県]+[区市郡]/);
  return match ? match[0] : null;
}

/**
 * 図書館の位置情報からSUUMO賃貸地図検索URLを生成する
 *
 * 東京23区の場合は区コード＋座標で地図検索ページにリンク。
 * URL形式は https://suumo.jp/sp/chintai/tokyo/map/ のリンク構造に準拠。
 * それ以外は都道府県レベルの賃貸ページにフォールバック。
 *
 * @param library - 図書館データ
 * @returns SUUMO賃貸検索のURL
 */
export function buildSuumoUrl(library: Library): string {
  const prefSlug = PREF_SLUG_MAP[library.pref] ?? "tokyo";
  const lt = library.lat;
  const lg = library.lng;

  if (library.pref === "東京都") {
    const ward = extractWard(library.address);
    const areaCode = ward ? TOKYO_WARD_CODE_MAP[ward] : null;
    if (areaCode) {
      return `https://suumo.jp/sp/chintai/tokyo/sc_${areaCode}/map.html?lt=${lt}&lg=${lg}`;
    }
  }

  return `https://suumo.jp/sp/chintai/${prefSlug}/map.html?lt=${lt}&lg=${lg}`;
}
