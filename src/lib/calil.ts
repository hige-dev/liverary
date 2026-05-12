import type { Library, LibrariesResponse } from "./types";

const BOUNDS_LIMIT = 500;
const SEARCH_LIMIT = 100;

/**
 * 図書館データを取得する（クライアントサイド）
 * public/libraries.json から全件取得してキャッシュする
 */
let cachedLibraries: Library[] | null = null;

export async function fetchLibraries(): Promise<Library[]> {
  if (cachedLibraries) return cachedLibraries;

  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const res = await fetch(`${basePath}/libraries.json`);
  cachedLibraries = (await res.json()) as Library[];
  return cachedLibraries;
}

/**
 * 指定された矩形範囲内の図書館を返す（上限500件）
 */
export function filterByBounds(
  libraries: Library[],
  swLat: number,
  swLng: number,
  neLat: number,
  neLng: number,
): LibrariesResponse {
  const matched = libraries.filter(
    (lib) =>
      lib.lat >= swLat &&
      lib.lat <= neLat &&
      lib.lng >= swLng &&
      lib.lng <= neLng,
  );
  return {
    libraries: matched.slice(0, BOUNDS_LIMIT),
    total: matched.length,
    truncated: matched.length > BOUNDS_LIMIT,
  };
}

/**
 * name/pref/address/city を部分一致検索（上限100件）
 */
export function searchLibraries(
  libraries: Library[],
  query: string,
): LibrariesResponse {
  const q = query.toLowerCase();
  const matched = libraries.filter(
    (lib) =>
      lib.name.toLowerCase().includes(q) ||
      lib.pref.toLowerCase().includes(q) ||
      lib.address.toLowerCase().includes(q) ||
      lib.city.toLowerCase().includes(q),
  );
  return {
    libraries: matched.slice(0, SEARCH_LIMIT),
    total: matched.length,
    truncated: matched.length > SEARCH_LIMIT,
  };
}
