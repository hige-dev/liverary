"use client";

import { Marker, Popup } from "react-leaflet";
import L from "leaflet";
import type { Library } from "@/lib/types";
import { buildSuumoUrl } from "@/lib/suumo";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const libraryIcon = L.icon({
  iconUrl: `${basePath}/icons/library-marker.svg`,
  iconSize: [32, 42],
  iconAnchor: [16, 42],
  popupAnchor: [0, -42],
});

interface LibraryMarkerProps {
  library: Library;
  onSelect?: (library: Library) => void;
}

export default function LibraryMarker({
  library,
  onSelect,
}: LibraryMarkerProps) {
  return (
    <Marker
      position={[library.lat, library.lng]}
      icon={libraryIcon}
      eventHandlers={{
        click: () => onSelect?.(library),
      }}
    >
      <Popup>
        <div className="min-w-48">
          <h3 className="font-bold text-sm mb-1">{library.name}</h3>
          <p className="text-xs text-gray-600 mb-2">{library.address}</p>
          <a
            href={buildSuumoUrl(library)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block bg-[#2D6A4F] text-white text-xs
              px-3 py-1.5 rounded hover:bg-[#1B4332] transition-colors"
          >
            周辺の賃貸を探す
          </a>
        </div>
      </Popup>
    </Marker>
  );
}
