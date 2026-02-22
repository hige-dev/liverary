"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import type { Library } from "@/lib/types";
import LibraryCard from "./LibraryCard";

interface SearchMeta {
  total: number;
  truncated: boolean;
}

interface SidebarProps {
  libraries: Library[];
  selectedLibrary?: Library | null;
  onSelectLibrary?: (library: Library) => void;
  onSearch?: (query: string) => void;
  searchMeta?: SearchMeta | null;
  isSearchMode?: boolean;
}

export default function Sidebar({
  libraries,
  selectedLibrary,
  onSelectLibrary,
  onSearch,
  searchMeta,
  isSearchMode = false,
}: SidebarProps) {
  const [inputValue, setInputValue] = useState("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const debouncedSearch = useCallback(
    (value: string) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        onSearch?.(value);
      }, 400);
    },
    [onSearch],
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputValue(value);
    debouncedSearch(value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      if (timerRef.current) clearTimeout(timerRef.current);
      onSearch?.(inputValue);
    }
  };

  const handleClear = () => {
    setInputValue("");
    if (timerRef.current) clearTimeout(timerRef.current);
    onSearch?.("");
  };

  return (
    <aside className="bg-[#F5F1EB] p-4 overflow-y-auto h-full flex flex-col">
      {/* 検索ボックス */}
      <div className="relative mb-3">
        <input
          type="text"
          value={inputValue}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="図書館名・地域で検索"
          className="w-full px-3 py-2 pr-8 rounded-lg border border-gray-300
                     bg-white text-sm focus:outline-none focus:ring-2
                     focus:ring-[#2D6A4F] focus:border-transparent"
        />
        {inputValue && (
          <button
            onClick={handleClear}
            className="absolute right-2 top-1/2 -translate-y-1/2
                       text-gray-400 hover:text-gray-600 text-lg leading-none"
            aria-label="検索をクリア"
          >
            &times;
          </button>
        )}
      </div>

      {/* 件数表示 */}
      <h2 className="text-lg font-bold text-[#1B4332] mb-3">
        {isSearchMode ? "検索結果" : "表示範囲内"}
        <span className="text-sm font-normal text-gray-500 ml-2">
          {searchMeta ? `${searchMeta.total}件` : `${libraries.length}件`}
        </span>
      </h2>
      {searchMeta?.truncated && (
        <p className="text-xs text-amber-700 bg-amber-50 rounded px-2 py-1 mb-3">
          {isSearchMode
            ? "キーワードを絞ると全件表示されます"
            : "ズームインすると全件表示されます"}
        </p>
      )}

      {/* 図書館リスト */}
      <div className="flex flex-col gap-3 flex-1 overflow-y-auto">
        {libraries.map((lib) => (
          <LibraryCard
            key={lib.id}
            library={lib}
            isSelected={selectedLibrary?.id === lib.id}
            onSelect={onSelectLibrary}
          />
        ))}
      </div>
    </aside>
  );
}
