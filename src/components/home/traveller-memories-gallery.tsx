"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  X,
} from "lucide-react";
import AnimatedContent from "@/components/reactbits/AnimatedContent/AnimatedContent";
import DepthCarousel, {
  type DepthCarouselItem,
} from "@/components/reactbits/DepthCarousel/DepthCarousel";
import {
  CLIENT_TRAVELLER_MEMORIES,
  type TravellerMemory,
} from "@/lib/data/traveller-memories";

interface TravellerMemoriesGalleryProps {
  memories?: TravellerMemory[];
  eyebrow?: string;
  heading?: string;
  subtitle?: string;
}

export function TravellerMemoriesGallery({
  memories = CLIENT_TRAVELLER_MEMORIES,
  eyebrow = "TRAVELLER STORIES",
  heading = "Happy Travellers, Beautiful Memories",
  subtitle = "Real smiles, unforgettable island moments. Discover the experiences of travellers who choose Seabound Nomads for their Lakshadweep journey.",
}: TravellerMemoriesGalleryProps) {
  const prefersReducedMotion = useReducedMotion();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const carouselItems = useMemo<DepthCarouselItem[]>(
    () =>
      memories.map((memory) => ({
        image: memory.imageUrl,
        alt: memory.alt,
        objectPosition: memory.objectPosition,
      })),
    [memories]
  );

  const lightboxMemory =
    lightboxIndex !== null && memories.length > 0
      ? memories[(lightboxIndex + memories.length) % memories.length]
      : null;

  const openLightbox = useCallback((index: number) => {
    setLightboxIndex(index);
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
  }, []);

  const stepLightbox = useCallback(
    (delta: number) => {
      if (memories.length === 0) return;
      setLightboxIndex((prev) => {
        if (prev === null) return null;
        return (prev + delta + memories.length) % memories.length;
      });
    },
    [memories.length]
  );

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowLeft") stepLightbox(-1);
      if (event.key === "ArrowRight") stepLightbox(1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, closeLightbox, stepLightbox]);

  if (!memories.length) return null;

  return (
    <div
      className="relative"
      data-testid="traveller-memories-gallery"
    >
      {/* 1. Stationary Header Above Carousel */}
      <AnimatedContent
        distance={20}
        direction="vertical"
        duration={0.65}
        ease="power3.out"
        threshold={0.15}
      >
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-[#8CCCE2]/70 bg-[#FCF8EE]/90 px-4 py-1.5 shadow-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-[#2B7A90]" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#173F46]">
              {eyebrow}
            </span>
          </div>

          <h2 className="mt-4 font-serif text-3xl font-bold tracking-tight text-[#173F46] sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12]">
            {heading}
          </h2>
        </div>
      </AnimatedContent>

      {/* 2. Symmetrical Horizontal 3D Perspective Carousel (Between Heading & Description) */}
      <div className="relative mt-6 sm:mt-8">
        {/* Soft coastal radial spotlight behind center frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[78%] w-[min(92%,640px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-radial from-[#8CCCE2]/28 via-[#F7E9C8]/22 to-transparent blur-2xl"
        />

        <div className="relative mx-auto h-[320px] w-full sm:h-[410px] lg:h-[460px]">
          <DepthCarousel
            variant="symmetric"
            items={carouselItems}
            cardWidth={318}
            cardHeight={386}
            radius={22}
            spread={216}
            depth={115}
            tilt={17}
            perspective={1500}
            visibleCards={3}
            falloff={0.19}
            blur={2.4}
            duration={880}
            ease="power2.inOut"
            tint="#102E33"
            autoplay={!prefersReducedMotion}
            paused={lightboxIndex !== null}
            autoplayDelay={3200}
            loop={true}
            showControls={true}
            showIndicators={true}
            onActiveClick={(idx) => openLightbox(idx)}
            className="pb-6"
          />
        </div>
      </div>

      {/* 3. Stationary Description Below Carousel */}
      <div className="mx-auto mt-6 max-w-3xl text-center sm:mt-7">
        <p className="mx-auto max-w-2xl text-base leading-relaxed text-[#252C2D]/82 sm:text-[17px]">
          {subtitle}
        </p>

        <p className="mt-3 text-xs text-[#252C2D]/60">
          Hover or drag to explore our guests&apos; island journeys, or click the center portrait to view larger.
        </p>
      </div>

      {/* 4. Interactive Lightbox Modal */}
      {isMounted &&
        createPortal(
          <AnimatePresence>
            {lightboxMemory && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="fixed inset-0 z-[100] flex items-center justify-center bg-[#091E22]/92 p-4 backdrop-blur-md sm:p-8"
                onClick={closeLightbox}
                role="dialog"
                aria-modal="true"
                aria-label={lightboxMemory.caption}
              >
                <button
                  type="button"
                  onClick={closeLightbox}
                  className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#173F46]/90 text-[#FCF8EE] shadow-lg transition-colors hover:bg-[#2B7A90] cursor-pointer sm:right-6 sm:top-6"
                  aria-label="Close memory photo"
                >
                  <X className="h-5 w-5" />
                </button>

                {memories.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      stepLightbox(-1);
                    }}
                    className="absolute left-3 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#173F46]/85 text-[#FCF8EE] shadow-lg transition-colors hover:bg-[#2B7A90] cursor-pointer sm:left-6"
                    aria-label="Previous memory"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                )}

                <motion.div
                  key={lightboxMemory.id}
                  initial={{ opacity: 0, scale: 0.94, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 6 }}
                  transition={{ duration: 0.26, ease: "easeOut" }}
                  className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-[#8CCCE2]/25 bg-[#102E33] shadow-2xl"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="relative aspect-[4/3] w-full bg-[#091E22] sm:aspect-[16/10]">
                    <Image
                      src={lightboxMemory.imageUrl}
                      alt={lightboxMemory.alt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 900px"
                      className="object-cover"
                      style={{
                        objectPosition: lightboxMemory.objectPosition ?? "50% 35%",
                      }}
                      priority
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#173F46] px-6 py-4 text-[#FCF8EE]">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-serif text-lg font-semibold sm:text-xl">
                          {lightboxMemory.caption}
                        </h3>
                      </div>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-[#FCF8EE]/75 sm:text-sm">
                        <MapPin className="h-3.5 w-3.5 text-[#8CCCE2]" />
                        {lightboxMemory.location}
                      </p>
                    </div>
                    <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-[#F7E9C8]">
                      {(lightboxIndex ?? 0) + 1} / {memories.length}
                    </span>
                  </div>
                </motion.div>

                {memories.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      stepLightbox(1);
                    }}
                    className="absolute right-3 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#173F46]/85 text-[#FCF8EE] shadow-lg transition-colors hover:bg-[#2B7A90] cursor-pointer sm:right-6"
                    aria-label="Next memory"
                  >
                    <ChevronRight className="h-5 w-5" />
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
