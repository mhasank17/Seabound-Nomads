"use client";

import Image from "next/image";
import { useState } from "react";

export function PackageGallery({
  images,
  title,
}: {
  images: Array<{ url: string; alt: string }>;
  title: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = images[activeIndex] ?? images[0];

  if (!active) return null;

  return (
    <div className="space-y-3">
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-3xl border border-[#D9DED5] bg-[#D9DED5]/30 shadow-sm">
        <Image
          src={active.url}
          alt={active.alt || title}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 65vw"
          className="object-cover"
        />
      </div>
      {images.length > 1 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
          {images.map((img, idx) => (
            <button
              key={`${img.url}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`relative aspect-[16/10] overflow-hidden rounded-xl border-2 transition-all cursor-pointer ${
                idx === activeIndex
                  ? "border-[#173F46] ring-2 ring-[#91BFA9]/50"
                  : "border-transparent opacity-75 hover:opacity-100"
              }`}
            >
              <Image
                src={img.url}
                alt={img.alt || `${title} photo ${idx + 1}`}
                fill
                sizes="160px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
