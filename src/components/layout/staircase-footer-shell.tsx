"use client";

import { useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface StaircaseFooterShellProps {
  children: ReactNode;
  bottomBar: ReactNode;
}

interface StairStepDef {
  key: string;
  width: number;
  delay: number;
  duration: number;
  path: string;
}

// Solid stepped geometry ordered inner-to-outer so steps cascade smoothly from outer edges toward center without gaps.
const DESKTOP_STEPS: readonly StairStepDef[] = [
  {
    key: "step-4",
    width: 720,
    delay: 0,
    duration: 0.85,
    path: "M 0,64 V 48 H 720 V 64 Z",
  },
  {
    key: "step-3",
    width: 540,
    delay: 0.09,
    duration: 0.78,
    path: "M 0,64 V 32 H 540 V 64 Z",
  },
  {
    key: "step-2",
    width: 360,
    delay: 0.18,
    duration: 0.68,
    path: "M 0,64 V 16 H 360 V 64 Z",
  },
  {
    key: "step-1",
    width: 180,
    delay: 0.27,
    duration: 0.56,
    path: "M 0,64 V 0 H 180 V 64 Z",
  },
];

const COMPACT_STEPS: readonly StairStepDef[] = [
  {
    key: "step-3",
    width: 720,
    delay: 0,
    duration: 0.8,
    path: "M 0,45 V 30 H 720 V 45 Z",
  },
  {
    key: "step-2",
    width: 480,
    delay: 0.09,
    duration: 0.7,
    path: "M 0,45 V 15 H 480 V 45 Z",
  },
  {
    key: "step-1",
    width: 240,
    delay: 0.18,
    duration: 0.58,
    path: "M 0,45 V 0 H 240 V 45 Z",
  },
];

function SolidStaircaseHalf({
  steps,
  mirrorX = false,
  mirrorY = false,
  zone,
  size,
}: {
  steps: readonly StairStepDef[];
  mirrorX?: boolean;
  mirrorY?: boolean;
  zone: "top" | "bottom";
  size: "desktop" | "compact";
}) {
  const viewBox = size === "desktop" ? "0 0 720 64" : "0 0 720 45";
  const flipClasses = `${mirrorX ? "-scale-x-100" : ""} ${mirrorY ? "-scale-y-100" : ""}`.trim();

  return (
    <svg
      viewBox={viewBox}
      preserveAspectRatio="none"
      className={`block w-full h-full overflow-hidden ${flipClasses}`}
    >
      {steps.map((step) => (
        <g
          key={step.key}
          data-stair-zone={zone}
          data-stair-size={size}
          data-stair-width={step.width}
          data-stair-delay={step.delay}
          data-stair-duration={step.duration}
        >
          <path d={step.path} fill="#173F46" />
        </g>
      ))}
    </svg>
  );
}

/**
 * Animated solid-filled staircase shell for the Seabound Nomads footer.
 * Left and right mirrored halves enter smoothly from opposite viewport edges on scroll,
 * using GSAP ScrollTrigger (once: true) with prefers-reduced-motion support.
 */
export function StaircaseFooterShell({
  children,
  bottomBar,
}: StaircaseFooterShellProps) {
  const footerRef = useRef<HTMLElement>(null);
  const topStairRef = useRef<HTMLDivElement>(null);
  const bottomStairRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const footer = footerRef.current;
      const topEl = topStairRef.current;
      const bottomEl = bottomStairRef.current;
      if (!footer || !topEl || !bottomEl) return;

      const setupEntrance = (
        container: HTMLElement,
        zone: "top" | "bottom",
        size: "desktop" | "compact",
        start: string
      ) => {
        const steps = Array.from(
          container.querySelectorAll<SVGGElement>(
            `[data-stair-zone='${zone}'][data-stair-size='${size}']`
          )
        );
        if (steps.length === 0) return;

        steps.forEach((step) => {
          const width = Number(step.dataset.stairWidth ?? "720");
          gsap.set(step, { x: -width });
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            id: `footer-${zone}-${size}-entrance`,
            trigger: container,
            start,
            once: true,
            invalidateOnRefresh: true,
          },
        });

        steps.forEach((step) => {
          const delay = Number(step.dataset.stairDelay ?? "0");
          const duration = Number(step.dataset.stairDuration ?? "0.75");
          tl.to(
            step,
            {
              x: 0,
              duration,
              ease: "power3.out",
            },
            delay
          );
        });
      };

      const mm = gsap.matchMedia();

      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          setupEntrance(topEl, "top", "desktop", "top 90%");
          setupEntrance(bottomEl, "bottom", "desktop", "top 96%");
        }
      );

      mm.add(
        "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
        () => {
          setupEntrance(topEl, "top", "compact", "top 90%");
          setupEntrance(bottomEl, "bottom", "compact", "top 96%");
        }
      );

      const refreshTimer = window.setTimeout(() => {
        ScrollTrigger.refresh();
      }, 250);

      const onLoad = () => ScrollTrigger.refresh();
      window.addEventListener("load", onLoad, { once: true });

      return () => {
        window.clearTimeout(refreshTimer);
        window.removeEventListener("load", onLoad);
        mm.revert();
      };
    },
    { scope: footerRef }
  );

  return (
    <footer
      id="site-footer"
      ref={footerRef}
      className="relative overflow-hidden text-[#FFF2C7]/85 mt-auto"
    >
      {/* TOP TRANSITION: Solid Deep Ocean Green staircases meet Warm Ivory background */}
      <div
        id="footer-top-staircase"
        ref={topStairRef}
        aria-hidden="true"
        className="relative z-20 w-full -mb-px overflow-hidden pointer-events-none select-none"
      >
        <div className="hidden lg:flex w-full h-14 xl:h-16">
          <div className="w-1/2 h-full overflow-hidden">
            <SolidStaircaseHalf steps={DESKTOP_STEPS} zone="top" size="desktop" />
          </div>
          <div className="flex-1 h-full overflow-hidden -ml-px">
            <SolidStaircaseHalf
              steps={DESKTOP_STEPS}
              mirrorX
              zone="top"
              size="desktop"
            />
          </div>
        </div>

        <div className="flex lg:hidden w-full h-8 sm:h-11">
          <div className="w-1/2 h-full overflow-hidden">
            <SolidStaircaseHalf steps={COMPACT_STEPS} zone="top" size="compact" />
          </div>
          <div className="flex-1 h-full overflow-hidden -ml-px">
            <SolidStaircaseHalf
              steps={COMPACT_STEPS}
              mirrorX
              zone="top"
              size="compact"
            />
          </div>
        </div>
      </div>

      {/* MAIN DEEP OCEAN GREEN FOOTER */}
      <div className="relative bg-[#173F46] overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div
            className="absolute inset-0 bg-cover bg-center opacity-[0.07] mix-blend-soft-light"
            style={{ backgroundImage: "url('/images/ocean-wash-texture.jpg')" }}
          />
          <div className="ocean-organic-grain absolute inset-0 opacity-[0.05]" />
          <div
            className="absolute -top-24 right-[10%] h-72 w-72 rounded-full blur-3xl opacity-30"
            style={{
              background:
                "radial-gradient(circle, rgba(140,204,226,0.55) 0%, rgba(23,63,70,0) 70%)",
            }}
          />
          <div
            className="absolute -bottom-24 left-[8%] h-64 w-72 rounded-full blur-3xl opacity-20"
            style={{
              background:
                "radial-gradient(circle, rgba(234,210,172,0.45) 0%, rgba(23,63,70,0) 70%)",
            }}
          />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-12 sm:pt-14 pb-12">
          {children}
        </div>
      </div>

      {/* BOTTOM TRANSITION: Matching inverted staircase stepping seamlessly to Warm Ivory copyright bar */}
      <div
        id="footer-bottom-staircase"
        ref={bottomStairRef}
        aria-hidden="true"
        className="relative z-20 w-full -mt-px -mb-px bg-[#FCF8EE] overflow-hidden pointer-events-none select-none"
      >
        <div className="hidden lg:flex w-full h-14 xl:h-16">
          <div className="w-1/2 h-full overflow-hidden">
            <SolidStaircaseHalf
              steps={DESKTOP_STEPS}
              mirrorY
              zone="bottom"
              size="desktop"
            />
          </div>
          <div className="flex-1 h-full overflow-hidden -ml-px">
            <SolidStaircaseHalf
              steps={DESKTOP_STEPS}
              mirrorX
              mirrorY
              zone="bottom"
              size="desktop"
            />
          </div>
        </div>

        <div className="flex lg:hidden w-full h-8 sm:h-11">
          <div className="w-1/2 h-full overflow-hidden">
            <SolidStaircaseHalf
              steps={COMPACT_STEPS}
              mirrorY
              zone="bottom"
              size="compact"
            />
          </div>
          <div className="flex-1 h-full overflow-hidden -ml-px">
            <SolidStaircaseHalf
              steps={COMPACT_STEPS}
              mirrorX
              mirrorY
              zone="bottom"
              size="compact"
            />
          </div>
        </div>
      </div>

      {/* COPYRIGHT SECTION: Clean full-width bar integrated seamlessly with bottom transition */}
      <div className="relative z-10 bg-[#FCF8EE] text-[#173F46]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-7 text-xs">
          {bottomBar}
        </div>
      </div>
    </footer>
  );
}
