"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, MapPin, Quote, Star } from "lucide-react";
import { cn } from "@/lib/utils";

export interface TestimonialItem {
  /** Unique identifier for the card */
  id: string | number;
  /** Customer name displayed for the testimonial */
  name: string;
  /** Written review quote */
  quote: string;
  /** Island location / circuit */
  location: string;
  /** Optional sample badge label */
  badge?: string;
  /** Optional numeric star rating (rendered only when provided by data) */
  rating?: number;
}

export interface TestimonialsCardProps {
  /** Array of testimonial items to display */
  items: TestimonialItem[];
  /** Additional CSS classes for the container */
  className?: string;
  /** Maximum width of the testimonial showcase in pixels (default: 880) */
  width?: number;
  /** Whether to show navigation arrows (default: true) */
  showNavigation?: boolean;
  /** Whether to show the counter (default: true) */
  showCounter?: boolean;
  /** Whether to enable auto-play (default: false) */
  autoPlay?: boolean;
  /** Auto-play interval in ms (default: 3000) */
  autoPlayInterval?: number;
}

export function TestimonialsCard({
  items,
  className,
  width = 880,
  showNavigation = true,
  showCounter = true,
  autoPlay = false,
  autoPlayInterval = 3000,
}: TestimonialsCardProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const reduceMotion = useReducedMotion() ?? false;

  const activeItem = items[activeIndex];

  useEffect(() => {
    if (!autoPlay || items.length <= 1 || reduceMotion) return;

    const interval = setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % items.length);
    }, autoPlayInterval);

    return () => clearInterval(interval);
  }, [autoPlay, autoPlayInterval, items.length, reduceMotion]);

  const handleNext = () => {
    if (activeIndex < items.length - 1) {
      setDirection(1);
      setActiveIndex(activeIndex + 1);
    }
  };

  const handlePrev = () => {
    if (activeIndex > 0) {
      setDirection(-1);
      setActiveIndex(activeIndex - 1);
    }
  };

  // Pre-calculate rotations for visual stack variety
  const rotations = useMemo(() => [4, -2, -9, 7], []);

  if (!items || items.length === 0 || !activeItem) {
    return null;
  }

  return (
    <div className={cn("flex items-center justify-center py-2 sm:py-4", className)}>
      <div
        className="relative grid w-full grid-cols-1 items-center gap-x-10 gap-y-6 md:grid-cols-[minmax(270px,340px)_1fr] md:grid-rows-[auto_1fr_auto]"
        style={{ perspective: "1400px", maxWidth: `${width}px` }}
      >
        {/* Counter */}
        {showCounter && (
          <div className="row-start-1 flex items-center justify-between md:col-start-2 md:row-start-1">
            {activeItem.badge ? (
              <span className="inline-flex items-center rounded-full border border-[#D8E0DD] bg-[#FFF2C7]/75 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#173F46]">
                {activeItem.badge}
              </span>
            ) : (
              <span />
            )}
            <span
              className="font-mono text-sm font-semibold text-[#2B7A90]"
              aria-live="polite"
            >
              {activeIndex + 1} / {items.length}
            </span>
          </div>
        )}

        {/* 3D Stacked Written Testimonial Cards (No photos/images) */}
        <div className="relative col-start-1 row-start-2 mx-auto aspect-[4/3] w-full max-w-[340px] md:row-start-1 md:row-span-3 md:aspect-[5/4] md:max-w-none">
          <AnimatePresence custom={direction}>
            {items.map((item, index) => {
              const isActive = index === activeIndex;
              const offset = index - activeIndex;
              const restRotate = reduceMotion ? 0 : rotations[index % 4];

              return (
                <motion.div
                  key={item.id}
                  aria-hidden={!isActive}
                  className={cn(
                    "absolute inset-0 flex h-full w-full flex-col justify-between overflow-hidden rounded-3xl border p-6 shadow-xl select-none",
                    isActive
                      ? "border-[#173F46]/15 bg-[#173F46] text-[#FCF8EE]"
                      : "border-[#D8E0DD] bg-[#FCF8EE] text-[#173F46]"
                  )}
                  initial={{
                    x: reduceMotion ? 0 : offset * 15,
                    y: reduceMotion ? 0 : Math.abs(offset) * 6,
                    z: reduceMotion ? 0 : -150 * Math.abs(offset),
                    scale: reduceMotion ? 1 : 0.85 - Math.abs(offset) * 0.04,
                    rotateZ: restRotate,
                    opacity: isActive ? 1 : reduceMotion ? 0 : 0.55,
                    zIndex: 10 - Math.abs(offset),
                  }}
                  animate={
                    isActive
                      ? reduceMotion
                        ? {
                            x: 0,
                            y: 0,
                            z: 0,
                            scale: 1,
                            rotateZ: 0,
                            opacity: 1,
                            zIndex: 100,
                          }
                        : {
                            x: [offset * 15, direction === 1 ? -180 : 180, 0],
                            y: [Math.abs(offset) * 6, 0, 0],
                            z: [-200, 150, 250],
                            scale: [0.85, 1.05, 1],
                            rotateZ: [rotations[index % 4], -5, 0],
                            opacity: 1,
                            zIndex: 100,
                          }
                      : reduceMotion
                        ? {
                            x: 0,
                            y: 0,
                            z: 0,
                            scale: 0.96,
                            rotateZ: 0,
                            opacity: 0,
                            zIndex: 10 - Math.abs(offset),
                          }
                        : {
                            x: offset * 15,
                            y: Math.abs(offset) * 6,
                            z: -150 * Math.abs(offset),
                            rotateZ: rotations[index % 4],
                            scale: 0.85 - Math.abs(offset) * 0.04,
                            opacity: 0.55,
                            zIndex: 10 - Math.abs(offset),
                          }
                  }
                  exit={
                    reduceMotion
                      ? { opacity: 0 }
                      : {
                          x: direction === 1 ? -220 : 220,
                          z: -260,
                          scale: 0.75,
                          rotateZ: direction === 1 ? -10 : 10,
                          opacity: 0,
                        }
                  }
                  transition={
                    reduceMotion
                      ? { duration: 0.01 }
                      : {
                          duration: 0.75,
                          ease: [0.22, 1, 0.36, 1],
                        }
                  }
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "inline-flex h-10 w-10 items-center justify-center rounded-2xl",
                        isActive
                          ? "bg-[#91BFA9]/20 text-[#8CCCE2]"
                          : "bg-[#E3F3F8] text-[#2B7A90]"
                      )}
                    >
                      <Quote className="h-5 w-5" />
                    </span>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
                        isActive
                          ? "bg-[#FCF8EE]/10 text-[#F7E9C8]"
                          : "bg-[#FFF2C7] text-[#173F46]"
                      )}
                    >
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      {item.location}
                    </span>
                  </div>

                  <div className="space-y-2 py-2">
                    <p
                      className={cn(
                        "font-serif text-2xl font-bold leading-tight",
                        isActive ? "text-[#F7E9C8]" : "text-[#173F46]"
                      )}
                    >
                      {item.name}
                    </p>
                    {typeof item.rating === "number" && item.rating > 0 && (
                      <div className="flex items-center gap-1 text-[#8CCCE2]">
                        {Array.from({ length: Math.min(5, Math.round(item.rating)) }).map(
                          (_, i) => (
                            <Star key={i} className="h-4 w-4 fill-current" />
                          )
                        )}
                      </div>
                    )}
                  </div>

                  <div
                    className={cn(
                      "flex items-center justify-between border-t pt-3 text-xs",
                      isActive
                        ? "border-[#FCF8EE]/15 text-[#FCF8EE]/80"
                        : "border-[#D8E0DD] text-[#222B2C]/65"
                    )}
                  >
                    <span>{item.badge ?? "Lakshadweep Journey"}</span>
                    <span className="h-1.5 w-8 rounded-full bg-[#8CCCE2]/75" />
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Written Review Text Area */}
        <div className="col-start-1 row-start-3 flex min-h-[150px] flex-col justify-center rounded-3xl border border-[#D8E0DD] bg-[#FCF8EE] p-6 shadow-xs md:col-start-2 md:row-start-2 sm:p-7">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeItem.id}
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -20 }}
              transition={{ duration: reduceMotion ? 0.01 : 0.35 }}
              className="space-y-4"
            >
              <p className="text-base leading-relaxed text-[#222B2C]/90 sm:text-lg">
                &ldquo;{activeItem.quote}&rdquo;
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#D8E0DD] pt-4">
                <div>
                  <h3 className="font-serif text-xl font-bold text-[#173F46]">
                    {activeItem.name}
                  </h3>
                  <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs font-medium text-[#2B7A90]">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    {activeItem.location}
                  </p>
                </div>
                {typeof activeItem.rating === "number" && activeItem.rating > 0 && (
                  <div className="flex items-center gap-1 text-[#2B7A90]">
                    {Array.from({ length: Math.min(5, Math.round(activeItem.rating)) }).map(
                      (_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      )
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation Controls */}
        {showNavigation && items.length > 1 && (
          <div className="col-start-1 row-start-4 mx-auto flex items-center gap-3 md:col-start-2 md:row-start-3 md:mx-0">
            <button
              type="button"
              disabled={activeIndex === 0}
              onClick={handlePrev}
              className={cn(
                "inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#D8E0DD] bg-[#FCF8EE] text-[#173F46] shadow-xs transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#173F46] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FCF8EE]",
                activeIndex === 0
                  ? "cursor-not-allowed opacity-45"
                  : "cursor-pointer hover:scale-105 hover:border-[#173F46] hover:bg-[#F7E9C8]"
              )}
              aria-label="Previous testimonial"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={activeIndex === items.length - 1}
              onClick={handleNext}
              className={cn(
                "inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#D8E0DD] bg-[#FCF8EE] text-[#173F46] shadow-xs transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#173F46] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FCF8EE]",
                activeIndex === items.length - 1
                  ? "cursor-not-allowed opacity-45"
                  : "cursor-pointer hover:scale-105 hover:border-[#173F46] hover:bg-[#F7E9C8]"
              )}
              aria-label="Next testimonial"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default TestimonialsCard;
