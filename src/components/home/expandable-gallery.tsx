"use client";

import React, { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ChevronLeft, ChevronRight, MapPin, X, ArrowUpRight } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface ExpandableGalleryItem {
  src: string;
  title: string;
  tagline?: string;
  href?: string;
}

interface ExpandableGalleryProps {
  images?: string[];
  items?: ExpandableGalleryItem[];
  className?: string;
}

export function ExpandableGallery({
  images,
  items,
  className = "",
}: ExpandableGalleryProps) {
  const galleryItems: ExpandableGalleryItem[] =
    items && items.length > 0
      ? items
      : (images ?? []).map((src, i) => ({
          src,
          title: `Island ${i + 1}`,
        }));

  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    setMounted(true);
  }, []);

  const openImage = (index: number) => {
    setSelectedIndex(index);
  };

  const closeImage = useCallback(() => {
    setSelectedIndex(null);
  }, []);

  const goToNext = useCallback(
    (e?: React.MouseEvent | KeyboardEvent) => {
      if (e && "stopPropagation" in e) e.stopPropagation();
      setSelectedIndex((prev) =>
        prev !== null ? (prev + 1) % galleryItems.length : null
      );
    },
    [galleryItems.length]
  );

  const goToPrev = useCallback(
    (e?: React.MouseEvent | KeyboardEvent) => {
      if (e && "stopPropagation" in e) e.stopPropagation();
      setSelectedIndex((prev) =>
        prev !== null
          ? (prev - 1 + galleryItems.length) % galleryItems.length
          : null
      );
    },
    [galleryItems.length]
  );

  useEffect(() => {
    if (selectedIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeImage();
      if (event.key === "ArrowRight") goToNext(event);
      if (event.key === "ArrowLeft") goToPrev(event);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedIndex, closeImage, goToNext, goToPrev]);

  const getFlexValue = (index: number) => {
    if (hoveredIndex === null) return 1;
    return hoveredIndex === index ? 2.4 : 0.6;
  };

  const activeItem =
    selectedIndex !== null ? galleryItems[selectedIndex] : null;

  return (
    <div className={cn("w-full", className)}>
      {/* Horizontal Expandable Gallery */}
      <div
        className="flex h-64 sm:h-80 lg:h-[420px] w-full gap-2 sm:gap-3"
        onMouseLeave={() => setHoveredIndex(null)}
      >
        {galleryItems.map((item, index) => {
          const isHovered = hoveredIndex === index;
          return (
            <motion.div
              key={item.src + index}
              role="button"
              tabIndex={0}
              aria-label={`Open ${item.title} in full-screen view`}
              className={cn(
                "group relative h-full min-w-0 cursor-pointer overflow-hidden rounded-2xl border bg-[#173F46] text-left shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#173F46] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FCF8EE]",
                isHovered
                  ? "border-[#173F46] shadow-xl"
                  : "border-[#D8E0DD]"
              )}
              style={{ flex: 1 }}
              animate={{ flex: getFlexValue(index) }}
              transition={{
                duration: prefersReduced ? 0 : 0.5,
                ease: "easeInOut",
              }}
              onMouseEnter={() => setHoveredIndex(index)}
              onFocus={() => setHoveredIndex(index)}
              onBlur={() => setHoveredIndex(null)}
              onClick={() => openImage(index)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openImage(index);
                }
              }}
            >
              <img
                src={item.src}
                alt={item.title}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />

              {/* Subtle ocean-teal wash that lifts on hover */}
              <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[#102E33]"
                initial={{ opacity: 0.22 }}
                animate={{
                  opacity: hoveredIndex === null ? 0.16 : isHovered ? 0 : 0.36,
                }}
                transition={{ duration: prefersReduced ? 0 : 0.3 }}
              />

              {/* Bottom editorial caption gradient */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#102E33]/90 via-[#173F46]/45 to-transparent"
              />

              <div className="absolute inset-x-0 bottom-0 p-3 sm:p-5 flex items-end justify-between gap-2">
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#F7E9C8]/30 bg-[#173F46]/75 backdrop-blur-xs px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#F7E9C8]">
                    <MapPin className="h-2.5 w-2.5 text-[#8CCCE2]" />
                    <span className="hidden sm:inline">Lakshadweep</span>
                  </span>
                  <h3 className="mt-1.5 font-serif text-sm sm:text-xl font-bold text-[#FCF8EE] truncate">
                    {item.title}
                  </h3>
                  {item.tagline && (
                    <p
                      className={cn(
                        "mt-0.5 text-xs text-[#F7E9C8]/90 line-clamp-1 transition-opacity duration-300 hidden md:block",
                        isHovered ? "opacity-100" : "opacity-0"
                      )}
                    >
                      {item.tagline}
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Full-Screen Lightbox Modal rendered in document.body to escape section stacking context */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {selectedIndex !== null && activeItem && (
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label={`${activeItem.title} image preview`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: prefersReduced ? 0 : 0.25 }}
                className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0D262B]/92 backdrop-blur-md p-4 sm:p-8"
                onClick={closeImage}
              >
                {/* Close Button */}
                <button
                  type="button"
                  aria-label="Close full-screen preview"
                  onClick={closeImage}
                  className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#F7E9C8]/30 bg-[#173F46]/90 text-[#FCF8EE] hover:bg-[#F7E9C8] hover:text-[#173F46] transition-colors cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>

                {/* Previous Button */}
                {galleryItems.length > 1 && (
                  <button
                    type="button"
                    aria-label="Previous island image"
                    onClick={goToPrev}
                    className="absolute left-3 sm:left-6 z-20 inline-flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-[#F7E9C8]/30 bg-[#173F46]/90 text-[#FCF8EE] hover:bg-[#F7E9C8] hover:text-[#173F46] transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="h-6 w-6" />
                  </button>
                )}

                {/* Expanded Image */}
                <motion.div
                  className="relative flex max-h-[85vh] max-w-5xl w-full flex-col items-center"
                  onClick={(e) => e.stopPropagation()}
                >
                  <motion.img
                    key={selectedIndex}
                    src={activeItem.src}
                    alt={activeItem.title}
                    className="max-h-[75vh] w-full object-contain rounded-2xl border border-[#F7E9C8]/20 shadow-2xl"
                    initial={
                      prefersReduced
                        ? { opacity: 1 }
                        : { opacity: 0, scale: 0.9 }
                    }
                    animate={{ opacity: 1, scale: 1 }}
                    exit={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.9 }
                    }
                    transition={{ duration: prefersReduced ? 0 : 0.3 }}
                  />

                  <div className="mt-4 flex flex-wrap items-center justify-center gap-3 sm:gap-5 rounded-full border border-[#F7E9C8]/25 bg-[#173F46]/90 px-5 py-2.5 text-sm text-[#FCF8EE] shadow-lg">
                    <span className="font-serif font-bold text-[#F7E9C8]">
                      {activeItem.title}
                    </span>
                    <span className="text-xs text-[#8CCCE2] font-semibold">
                      {selectedIndex + 1} / {galleryItems.length}
                    </span>
                    {activeItem.href && (
                      <Link
                        href={activeItem.href}
                        className="inline-flex items-center gap-1 rounded-full bg-[#F7E9C8] px-3.5 py-1 text-xs font-semibold text-[#173F46] hover:bg-[#8CCCE2] transition-colors"
                      >
                        Explore Island
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    )}
                  </div>
                </motion.div>

                {/* Next Button */}
                {galleryItems.length > 1 && (
                  <button
                    type="button"
                    aria-label="Next island image"
                    onClick={goToNext}
                    className="absolute right-3 sm:right-6 z-20 inline-flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-[#F7E9C8]/30 bg-[#173F46]/90 text-[#FCF8EE] hover:bg-[#F7E9C8] hover:text-[#173F46] transition-colors cursor-pointer"
                  >
                    <ChevronRight className="h-6 w-6" />
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}
