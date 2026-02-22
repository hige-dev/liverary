/** 図書館データの型定義（アプリ内で使用する統一形式） */
export interface Library {
  /** 図書館の一意識別子（例: osm_node_12345） */
  id: string;
  /** 図書館名 */
  name: string;
  /** 住所（OSMの addr:* タグから組み立て。空の場合あり） */
  address: string;
  /** 緯度 */
  lat: number;
  /** 経度 */
  lng: number;
  /** 都道府県名（SUUMOのURL生成に使用） */
  pref: string;
  /** 市区町村名 */
  city: string;
}

/** API レスポンス型（フィルタ/検索結果） */
export interface LibrariesResponse {
  /** フィルタ/検索後の図書館リスト */
  libraries: Library[];
  /** フィルタ前の該当件数 */
  total: number;
  /** 上限で打ち切ったか */
  truncated: boolean;
}
