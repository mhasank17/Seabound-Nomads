"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

const FOOTER_ART_SRC = "/images/footer-lakshadweep-illustration.jpg";

/**
 * Enhances the Lakshadweep line-and-wash footer illustration with subtle, GPU-composited
 * palm swaying, ocean wave drift, and gentle boat bobbing anchored on the exact 16:9 canvas.
 * Pauses off-screen via IntersectionObserver and disables motion under prefers-reduced-motion.
 */
export function AnimatedIslandFooterArt() {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = containerRef.current;
      if (!root) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const mainPalm = root.querySelector<HTMLElement>("[data-island-anim='main-palm']");
        const backPalm = root.querySelector<HTMLElement>("[data-island-anim='back-palm']");
        const boat = root.querySelector<HTMLElement>("[data-island-anim='boat']");
        const waves = root.querySelectorAll<HTMLElement>("[data-island-anim='wave']");

        const tl = gsap.timeline({ paused: true });

        if (mainPalm) {
          tl.to(
            mainPalm,
            {
              rotation: 1.45,
              skewX: 0.75,
              duration: 4.8,
              ease: "sine.inOut",
              yoyo: true,
              repeat: -1,
              force3D: true,
            },
            0
          );
        }

        if (backPalm) {
          tl.to(
            backPalm,
            {
              rotation: -1.35,
              skewX: -0.65,
              duration: 5.4,
              ease: "sine.inOut",
              yoyo: true,
              repeat: -1,
              force3D: true,
            },
            0.7
          );
        }

        if (boat) {
          tl.to(
            boat,
            {
              y: -2.4,
              rotation: 1.15,
              duration: 3.6,
              ease: "sine.inOut",
              yoyo: true,
              repeat: -1,
              force3D: true,
            },
            0.25
          );
        }

        waves.forEach((wave, index) => {
          tl.to(
            wave,
            {
              x: index % 2 === 0 ? -6 : 6,
              y: index % 2 === 0 ? 1.5 : -1.5,
              opacity: index === 0 ? 0.45 : 0.34,
              duration: 4.8 + index * 0.9,
              ease: "sine.inOut",
              yoyo: true,
              repeat: -1,
              force3D: true,
            },
            index * 0.85
          );
        });

        // Pause off-screen so footer animations consume zero GPU/CPU while user browses upper sections
        let observer: IntersectionObserver | null = null;
        if (typeof IntersectionObserver !== "undefined") {
          observer = new IntersectionObserver(
            ([entry]) => {
              if (entry?.isIntersecting) {
                tl.play();
              } else {
                tl.pause();
              }
            },
            { rootMargin: "120px 0px" }
          );
          observer.observe(root);
        } else {
          tl.play();
        }

        return () => {
          observer?.disconnect();
          tl.kill();
        };
      });

      return () => {
        mm.revert();
      };
    },
    { scope: containerRef }
  );

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="relative z-0 w-full aspect-[2.42/1] overflow-hidden pointer-events-none select-none"
    >
      {/* Deterministic bottom-anchored 16:9 canvas so all animated regions stay pixel-locked across desktop, tablet & mobile */}
      <div className="absolute inset-x-0 bottom-0 w-full aspect-[16/9]">
        {/* Base Static Illustration */}
        <Image
          src={FOOTER_ART_SRC}
          alt="Lakshadweep coral lagoon and coconut palm shoreline illustration"
          fill
          sizes="100vw"
          className="object-cover object-center"
        />

        {/* Soft cream sky backing behind upper palm fronds to prevent static double-edge during sway */}
        <div
          className="hidden motion-safe:block absolute left-[1.2%] top-[30.5%] w-[12.5%] h-[16%] rounded-full"
          style={{
            background:
              "radial-gradient(ellipse at center, #FAE8D0 54%, rgba(250,232,208,0) 78%)",
          }}
        />
        <div
          className="hidden motion-safe:block absolute left-[12.2%] top-[31.5%] w-[16.8%] h-[16.5%] rounded-full"
          style={{
            background:
              "radial-gradient(ellipse at center, #FAE8D0 54%, rgba(250,232,208,0) 78%)",
          }}
        />

        {/* Back Left Coconut Palm Sway */}
        <div
          data-island-anim="back-palm"
          className="hidden motion-safe:block absolute inset-0 origin-[7.2%_46%] will-change-transform"
          style={{
            maskImage:
              "radial-gradient(ellipse 6.5% 9.5% at 7.3% 40%, #000 54%, transparent 78%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 6.5% 9.5% at 7.3% 40%, #000 54%, transparent 78%)",
          }}
        >
          <Image
            src={FOOTER_ART_SRC}
            alt=""
            fill
            sizes="100vw"
            className="object-cover object-center"
          />
        </div>

        {/* Main Left Coconut Palm Sway */}
        <div
          data-island-anim="main-palm"
          className="hidden motion-safe:block absolute inset-0 origin-[19.6%_48%] will-change-transform"
          style={{
            maskImage:
              "radial-gradient(ellipse 8.4% 11.2% at 20.2% 41.2%, #000 54%, transparent 78%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 8.4% 11.2% at 20.2% 41.2%, #000 54%, transparent 78%)",
          }}
        >
          <Image
            src={FOOTER_ART_SRC}
            alt=""
            fill
            sizes="100vw"
            className="object-cover object-center"
          />
        </div>

        {/* Subtle Continuous Ocean Surf & Lagoon Ripples (along real shoreline & near-shore shallows) */}
        <svg
          viewBox="0 0 1344 756"
          preserveAspectRatio="none"
          className="hidden motion-safe:block absolute inset-0 h-full w-full"
        >
          <path
            data-island-anim="wave"
            d="M 355,495 Q 430,555 670,620 T 1185,718"
            fill="none"
            stroke="rgba(250, 232, 208, 0.32)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeDasharray="48 18 28 24"
            style={{ opacity: 0.22, willChange: "transform, opacity" }}
          />
          <path
            data-island-anim="wave"
            d="M 425,486 Q 535,542 790,590 T 1260,656"
            fill="none"
            stroke="rgba(15, 61, 149, 0.22)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray="36 22 20 26"
            style={{ opacity: 0.16, willChange: "transform, opacity" }}
          />
          <path
            data-island-anim="wave"
            d="M 790,612 Q 940,628 1110,618 T 1295,626"
            fill="none"
            stroke="rgba(110, 150, 219, 0.28)"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeDasharray="24 18 14 22"
            style={{ opacity: 0.16, willChange: "transform, opacity" }}
          />
        </svg>

        {/* Soft cobalt-wash blend beneath boat cutout so floating boat moves cleanly over water */}
        <div
          className="hidden motion-safe:block absolute left-[61.8%] top-[66%] w-[21%] h-[13%]"
          style={{
            background:
              "linear-gradient(96deg, #5A87DC 0%, #3166C9 48%, #1545A3 100%)",
            maskImage:
              "radial-gradient(ellipse at center, #000 50%, transparent 76%)",
            WebkitMaskImage:
              "radial-gradient(ellipse at center, #000 50%, transparent 76%)",
            opacity: 0.88,
          }}
        />

        {/* Floating Wooden Outrigger Boat Layer */}
        <div
          data-island-anim="boat"
          className="hidden motion-safe:block absolute inset-0 origin-[72.3%_72.5%] will-change-transform"
          style={{
            maskImage:
              "radial-gradient(ellipse 10.6% 6.4% at 72.3% 72.5%, #000 52%, transparent 75%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 10.6% 6.4% at 72.3% 72.5%, #000 52%, transparent 75%)",
          }}
        >
          <Image
            src={FOOTER_ART_SRC}
            alt=""
            fill
            sizes="100vw"
            className="object-cover object-center"
          />
        </div>
      </div>
    </div>
  );
}
