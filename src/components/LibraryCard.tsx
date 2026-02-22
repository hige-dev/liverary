"use client";

import type { Library } from "@/lib/types";
import { buildSuumoUrl } from "@/lib/suumo";

interface LibraryCardProps {
  library: Library;
  isSelected?: boolean;
  onSelect?: (library: Library) => void;
}

export default function LibraryCard({
  library,
  isSelected,
  onSelect,
}: LibraryCardProps) {
  return (
    <div
      onClick={() => onSelect?.(library)}
      className={`p-4 rounded-lg cursor-pointer transition-all border
        ${
          isSelected
            ? "border-[#2D6A4F] bg-[#2D6A4F]/10 shadow-md"
            : "border-[#e0dcd6] bg-white hover:shadow-md hover:border-[#2D6A4F]/40"
        }`}
    >
      <h3 className="font-bold text-[#1B4332] text-sm mb-1">{library.name}</h3>
      <p className="text-xs text-gray-500 mb-3">{library.address}</p>
      <a
        href={buildSuumoUrl(library)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => e.stopPropagation()}
        className="inline-block bg-[#2D6A4F] text-white text-xs
          px-4 py-2 rounded-md hover:bg-[#1B4332] transition-colors"
      >
        周辺の賃貸を探す
      </a>
    </div>
  );
}
