"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import dynamic from "next/dynamic";
import Sidebar from "@/components/Sidebar";
import type { Library } from "@/lib/types";
import type { Bounds } from "@/components/Map";
import { fetchLibraries, filterByBounds, searchLibraries } from "@/lib/calil";

const Map = dynamic(() => import("@/components/Map"), { ssr: false });

interface SearchMeta {
  total: number;
  truncated: boolean;
}

export default function Home() {
  const [libraries, setLibraries] = useState<Library[]>([]);
  const [selectedLibrary, setSelectedLibrary] = useState<Library | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchMeta, setSearchMeta] = useState<SearchMeta | null>(null);
  const allLibrariesRef = useRef<Library[]>([]);
  const boundsRef = useRef<Bounds | null>(null);

  // 初回: 全件ロード
  useEffect(() => {
    fetchLibraries().then((all) => {
      allLibrariesRef.current = all;
      // BoundsWatcher が既に bounds を通知済みならフィルタ
      if (boundsRef.current) {
        const b = boundsRef.current;
        const result = filterByBounds(all, b.swLat, b.swLng, b.neLat, b.neLng);
        setLibraries(result.libraries);
        setSearchMeta({ total: result.total, truncated: result.truncated });
      }
    });
  }, []);

  const applyBoundsFilter = useCallback((bounds: Bounds) => {
    const all = allLibrariesRef.current;
    if (all.length === 0) return;
    const result = filterByBounds(
      all,
      bounds.swLat,
      bounds.swLng,
      bounds.neLat,
      bounds.neLng,
    );
    setLibraries(result.libraries);
    setSearchMeta({ total: result.total, truncated: result.truncated });
  }, []);

  const handleBoundsChange = useCallback(
    (bounds: Bounds) => {
      boundsRef.current = bounds;
      if (searchQuery) return;
      applyBoundsFilter(bounds);
    },
    [searchQuery, applyBoundsFilter],
  );

  const handleSearch = useCallback(
    (query: string) => {
      setSearchQuery(query);
      const all = allLibrariesRef.current;
      if (query) {
        const result = searchLibraries(all, query);
        setLibraries(result.libraries);
        setSearchMeta({ total: result.total, truncated: result.truncated });
      } else {
        // 検索クリア → 現在の bounds で再フィルタ
        if (boundsRef.current) {
          applyBoundsFilter(boundsRef.current);
        }
      }
    },
    [applyBoundsFilter],
  );

  const isSearchMode = searchQuery.length > 0;

  return (
    <div className="flex flex-col md:flex-row h-[calc(100vh-52px)]">
      <div className="w-full md:w-80 md:shrink-0 order-2 md:order-1 h-64 md:h-full">
        <Sidebar
          libraries={libraries}
          selectedLibrary={selectedLibrary}
          onSelectLibrary={setSelectedLibrary}
          onSearch={handleSearch}
          searchMeta={searchMeta}
          isSearchMode={isSearchMode}
        />
      </div>
      <div className="flex-1 order-1 md:order-2 h-[50vh] md:h-full">
        <Map
          libraries={libraries}
          selectedLibrary={selectedLibrary}
          onSelectLibrary={setSelectedLibrary}
          onBoundsChange={handleBoundsChange}
          boundsWatchEnabled={!isSearchMode}
        />
      </div>
    </div>
  );
}
