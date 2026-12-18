"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { X } from "lucide-react";
import type { GalleryItem } from "@/types/database";

const CATEGORIES = [
  "All",
  "Islands",
  "Lagoons & Beaches",
  "Water Sports",
  "Resorts",
  "Culture & Marine Life",
];

export function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const [category, setCategory] = useState("All");
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  const filtered = useMemo(() => {
    if (category === "All") return items;
    return items.filter((item) => item.category === category);
  }, [items, category]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? "bg-[#173F46] text-[#FCF8EE]"
                  : "bg-[#FCF8EE] text-[#173F46] border border-[#D8E0DD] hover:border-[#173F46] hover:bg-[#E3F3F8]"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setLightboxItem(item)}
            className="group text-left overflow-hidden rounded-2xl border border-[#D8E0DD] bg-[#FCF8EE] shadow-xs transition-all hover:-translate-y-1 hover:border-[#8CCCE2] hover:shadow-xl cursor-pointer"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#E3F3F8]">
              <Image
                src={item.image_url}
                alt={item.title}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#173F46]/75">
                {item.category}
              </p>
              <h3 className="font-serif text-lg font-bold text-[#173F46] mt-0.5">
                {item.title}
              </h3>
              {item.description && (
                <p className="text-xs text-[#252C2D]/75 mt-1 line-clamp-2">
                  {item.description}
                </p>
              )}
            </div>
          </button>
        ))}
      </div>

      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2C31]/85 p-4 backdrop-blur-xs"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="relative max-w-4xl w-full overflow-hidden rounded-3xl bg-[#FAF8F0] border border-[#D9DED5] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              className="absolute right-4 top-4 z-10 rounded-full bg-[#FAF8F0]/90 p-2 text-[#173F46] shadow-md hover:bg-[#FFF2C7] cursor-pointer"
              aria-label="Close image preview"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="relative aspect-[16/9] w-full bg-[#173F46]">
              <Image
                src={lightboxItem.image_url}
                alt={lightboxItem.title}
                fill
                sizes="100vw"
                className="object-cover"
              />
            </div>
            <div className="p-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#173F46]/75">
                {lightboxItem.category}
              </p>
              <h3 className="font-serif text-2xl font-bold text-[#173F46] mt-1">
                {lightboxItem.title}
              </h3>
              {lightboxItem.description && (
                <p className="text-sm text-[#252C2D]/80 mt-1.5">
                  {lightboxItem.description}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
