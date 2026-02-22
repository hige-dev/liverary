"use client";

import { MapContainer, TileLayer, useMap, useMapEvents } from "react-leaflet";
import type { Library } from "@/lib/types";
import LibraryMarker from "./LibraryMarker";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useCallback } from "react";

/** 東京中心の初期座標 */
const TOKYO_CENTER = { lat: 35.6812, lng: 139.7671 } as const;
const DEFAULT_ZOOM = 12;

/** bounds の型 */
export interface Bounds {
  swLat: number;
  swLng: number;
  neLat: number;
  neLng: number;
}

interface MapProps {
  libraries: Library[];
  selectedLibrary?: Library | null;
  onSelectLibrary?: (library: Library) => void;
  onBoundsChange?: (bounds: Bounds) => void;
  boundsWatchEnabled?: boolean;
}

/** 選択された図書館にパンするヘルパーコンポーネント */
function PanTo({ library }: { library: Library | null | undefined }) {
  const map = useMap();
  useEffect(() => {
    if (library) {
      map.flyTo([library.lat, library.lng], 15, { duration: 0.8 });
    }
  }, [map, library]);
  return null;
}

/** 各辺30%マージンを加えた bounds を計算 */
function expandBounds(bounds: L.LatLngBounds): Bounds {
  const sw = bounds.getSouthWest();
  const ne = bounds.getNorthEast();
  const latMargin = (ne.lat - sw.lat) * 0.3;
  const lngMargin = (ne.lng - sw.lng) * 0.3;
  return {
    swLat: sw.lat - latMargin,
    swLng: sw.lng - lngMargin,
    neLat: ne.lat + latMargin,
    neLng: ne.lng + lngMargin,
  };
}

/** 地図の移動を監視して bounds を通知する */
function BoundsWatcher({
  onChange,
  enabled,
}: {
  onChange: (bounds: Bounds) => void;
  enabled: boolean;
}) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const notify = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      const map = mapRef.current;
      if (!map) return;
      const expanded = expandBounds(map.getBounds());
      onChangeRef.current(expanded);
    }, 300);
  }, []);

  const mapRef = useRef<L.Map | null>(null);
  const map = useMapEvents({
    moveend: () => {
      if (enabled) notify();
    },
  });
  mapRef.current = map;

  // マウント時に初回 bounds を通知
  useEffect(() => {
    if (enabled) {
      const expanded = expandBounds(map.getBounds());
      onChangeRef.current(expanded);
    }
  }, [map, enabled]);

  return null;
}

export default function Map({
  libraries,
  selectedLibrary,
  onSelectLibrary,
  onBoundsChange,
  boundsWatchEnabled = true,
}: MapProps) {
  return (
    <MapContainer
      center={[TOKYO_CENTER.lat, TOKYO_CENTER.lng]}
      zoom={DEFAULT_ZOOM}
      className="h-full w-full"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {libraries.map((lib) => (
        <LibraryMarker
          key={lib.id}
          library={lib}
          onSelect={onSelectLibrary}
        />
      ))}
      <PanTo library={selectedLibrary} />
      {onBoundsChange && (
        <BoundsWatcher
          onChange={onBoundsChange}
          enabled={boundsWatchEnabled}
        />
      )}
    </MapContainer>
  );
}
