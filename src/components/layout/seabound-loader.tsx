"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export const HERO_REVEAL_EVENT = "sn:hero-reveal";
const SPLASH_KEY = "sn_homepage_splash_done";
const LOGO_SRC = "/images/logo.png";
const HERO_IMAGE_SRC = "/images/beach-background.webp";

export function isHeroOpeningBlocked(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(
    (window as Window & { __snHeroOpening?: boolean }).__snHeroOpening
  );
}

function setHeroOpeningFlag(active: boolean) {
  if (typeof window === "undefined") return;
  (window as Window & { __snHeroOpening?: boolean }).__snHeroOpening = active;
}

function isReloadNavigation(): boolean {
  if (typeof performance === "undefined") return false;
  const entries = performance.getEntriesByType(
    "navigation"
  ) as PerformanceNavigationTiming[];
  return entries[0]?.type === "reload";
}

function preloadAndDecode(src: string, timeoutMs = 1200): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") {
      resolve();
      return;
    }
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve();
    };
    const timer = window.setTimeout(done, timeoutMs);
    const img = new window.Image();
    img.src = src;
    if (typeof img.decode === "function") {
      img.decode().then(done).catch(done);
    } else if (img.complete) {
      done();
    } else {
      img.onload = done;
      img.onerror = done;
    }
  });
}

/**
 * CoMinVi-inspired cinematic opening & GPU-accelerated expanding hero reveal on `/`.
 * Stage 1: Centered circular official logo (public/images/logo.png) scales into view.
 * Stage 2: Logo shifts left as "Seabound Nomads" wordmark sweeps horizontally out beside it
 *          inside a clean rounded outline lockup.
 * Stage 3: Complete horizontal lockup transitions cleanly out -> centered small rounded beach frame.
 * Stage 4: GPU-only clip-path & scale expansion grows into exact Hero geometry and triggers hero copy.
 */
export function SeaboundLoader() {
  const pathname = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const [dismissed, setDismissed] = useState(false);

  const isHomepage = pathname === "/";

  useEffect(() => {
    if (!isHomepage) {
      setHeroOpeningFlag(false);
      return;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const alreadyPlayed =
      !isReloadNavigation() && window.sessionStorage.getItem(SPLASH_KEY) === "1";

    if (reduced || alreadyPlayed) {
      setHeroOpeningFlag(false);
      setDismissed(true);
      window.dispatchEvent(new CustomEvent(HERO_REVEAL_EVENT));
      return;
    }

    setHeroOpeningFlag(true);

    return () => {
      setHeroOpeningFlag(false);
    };
  }, [isHomepage]);

  useGSAP(
    () => {
      const el = root.current;
      if (!isHomepage || dismissed || !el) return;

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const alreadyPlayed =
        !isReloadNavigation() && window.sessionStorage.getItem(SPLASH_KEY) === "1";

      if (reduced || alreadyPlayed) {
        setHeroOpeningFlag(false);
        setDismissed(true);
        window.dispatchEvent(new CustomEvent(HERO_REVEAL_EVENT));
        return;
      }

      setHeroOpeningFlag(true);
      let cancelled = false;
      let revealedDispatched = false;
      let tl: gsap.core.Timeline | null = null;

      const triggerHeroReveal = () => {
        if (revealedDispatched) return;
        revealedDispatched = true;
        setHeroOpeningFlag(false);
        window.dispatchEvent(new CustomEvent(HERO_REVEAL_EVENT));
      };

      const finish = () => {
        if (cancelled) return;
        window.sessionStorage.setItem(SPLASH_KEY, "1");
        triggerHeroReveal();
        setDismissed(true);
      };

      const safetyTimer = window.setTimeout(finish, 5200);

      const backdrop = el.querySelector<HTMLElement>(".sn-curtain-bg");
      const lockupWrap = el.querySelector<HTMLElement>(".sn-lockup-wrap");
      const lockupBorder = el.querySelector<HTMLElement>(".sn-lockup-outline");
      const logoMark = el.querySelector<HTMLElement>(".sn-lockup-logo");
      const wordmark = el.querySelector<HTMLElement>(".sn-lockup-wordmark");
      const frame = el.querySelector<HTMLElement>(".sn-expanding-frame");
      const framePhotoWrap = el.querySelector<HTMLElement>(".sn-frame-photo-wrap");
      const frameVeil = el.querySelector<HTMLElement>(".sn-frame-veil");

      // Measure horizontal lockup alignment once so circular logo starts centered before gliding left
      const lockupRect = lockupWrap?.getBoundingClientRect();
      const logoRect = logoMark?.getBoundingClientRect();
      const initialLogoOffsetX =
        lockupRect && logoRect
          ? Math.round(
              lockupRect.left +
                lockupRect.width / 2 -
                (logoRect.left + logoRect.width / 2)
            )
          : 0;

      // Measure exact Hero bounds upfront (fixed layout, animated solely via GPU clipPath + transform)
      const heroEl = document.getElementById("home-hero-section");
      const heroRect = heroEl?.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      const heroLeft = heroRect?.left ?? 0;
      const heroTop = heroRect?.top ?? 0;
      const heroW = heroRect?.width && heroRect.width > 0 ? heroRect.width : vw;
      const heroH = heroRect?.height && heroRect.height > 0 ? heroRect.height : vh;

      const smallW = vw < 640 ? Math.min(vw * 0.74, 290) : Math.min(vw * 0.34, 420);
      const smallH = Math.round(smallW * 0.62);

      const centeredScreenTop = Math.round((vh - smallH) / 2);
      const insetTop = Math.max(0, Math.round(centeredScreenTop - heroTop));
      const insetBottom = Math.max(0, Math.round(heroH - insetTop - smallH));
      const insetLeft = Math.max(0, Math.round((heroW - smallW) / 2));
      const insetRight = Math.max(0, Math.round(heroW - insetLeft - smallW));

      const frameClip = {
        t: insetTop,
        r: insetRight,
        b: insetBottom,
        l: insetLeft,
        rad: 16,
      };
      const wordClip = { rightPct: 100 };
      const pillClip = { sidePct: 42 };

      if (logoMark) {
        gsap.set(logoMark, {
          x: initialLogoOffsetX,
          scale: 0.76,
          opacity: 0,
          force3D: true,
        });
      }
      if (wordmark) {
        gsap.set(wordmark, {
          x: -14,
          opacity: 0,
          clipPath: "inset(0% 100% 0% 0%)",
          force3D: true,
        });
      }
      if (lockupBorder) {
        gsap.set(lockupBorder, {
          opacity: 0,
          clipPath: "inset(0% 42% 0% 42% round 14px)",
        });
      }
      if (lockupWrap) {
        gsap.set(lockupWrap, { opacity: 1, scale: 1, force3D: true });
      }
      if (frame) {
        gsap.set(frame, {
          left: heroLeft,
          top: heroTop,
          width: heroW,
          height: heroH,
          clipPath: `inset(${insetTop}px ${insetRight}px ${insetBottom}px ${insetLeft}px round 16px)`,
          opacity: 0,
        });
      }
      if (framePhotoWrap) {
        gsap.set(framePhotoWrap, { scale: 1.14, force3D: true });
      }
      if (frameVeil) {
        gsap.set(frameVeil, { opacity: 0.14 });
      }

      let heroReady = false;
      const heroDecodedPromise = preloadAndDecode(HERO_IMAGE_SRC, 1200).then(
        () => {
          heroReady = true;
        }
      );

      preloadAndDecode(LOGO_SRC, 500).then(() => {
        if (cancelled) return;

        tl = gsap.timeline({
          onComplete: () => {
            window.clearTimeout(safetyTimer);
            finish();
          },
        });

        // STAGE 1 (0.04s -> 0.50s): Official circular logo reveals cleanly at screen center
        if (logoMark) {
          tl.to(
            logoMark,
            {
              scale: 1,
              opacity: 1,
              duration: 0.46,
              ease: "power3.out",
            },
            0.04
          );

          // STAGE 2 (0.50s -> 1.06s): CoMinVi horizontal expansion — logo shifts left while "Seabound Nomads" sweeps out beside it
          tl.to(
            logoMark,
            {
              x: 0,
              duration: 0.54,
              ease: "power3.inOut",
            },
            0.5
          );
        }

        if (wordmark) {
          tl.to(
            wordmark,
            {
              x: 0,
              opacity: 1,
              duration: 0.54,
              ease: "power3.out",
            },
            0.56
          );
          tl.to(
            wordClip,
            {
              rightPct: 0,
              duration: 0.54,
              ease: "power3.inOut",
              onUpdate: () => {
                wordmark.style.clipPath = `inset(0% ${wordClip.rightPct.toFixed(1)}% 0% 0%)`;
              },
            },
            0.54
          );
        }

        if (lockupBorder) {
          tl.to(
            lockupBorder,
            {
              opacity: 1,
              duration: 0.34,
              ease: "power2.out",
            },
            0.5
          );
          tl.to(
            pillClip,
            {
              sidePct: 0,
              duration: 0.54,
              ease: "power3.inOut",
              onUpdate: () => {
                const s = pillClip.sidePct.toFixed(1);
                lockupBorder.style.clipPath = `inset(0% ${s}% 0% ${s}% round 14px)`;
              },
            },
            0.5
          );
        }

        // Hold complete horizontal lockup briefly (~0.42s), then gate only if hero WebP still decoding
        tl.call(
          () => {
            if (!heroReady && tl) {
              tl.pause();
              heroDecodedPromise.then(() => {
                if (!cancelled && tl) tl.play();
              });
            }
          },
          [],
          1.46
        );

        // STAGE 3 (1.48s -> 1.98s): Complete horizontal lockup transitions out gracefully into centered small beach frame
        if (lockupWrap) {
          tl.to(
            lockupWrap,
            {
              opacity: 0,
              scale: 0.96,
              duration: 0.34,
              ease: "power2.inOut",
            },
            1.48
          );
        }

        if (frame) {
          tl.to(
            frame,
            {
              opacity: 1,
              duration: 0.36,
              ease: "power2.out",
            },
            1.66
          );

          // STAGE 4 (1.92s -> 2.94s): Lag-free GPU clip-path + scale expansion into exact Hero section
          tl.to(
            frameClip,
            {
              t: 0,
              r: 0,
              b: 0,
              l: 0,
              rad: 0,
              duration: 1.02,
              ease: "power2.inOut",
              onUpdate: () => {
                frame.style.clipPath = `inset(${frameClip.t.toFixed(1)}px ${frameClip.r.toFixed(1)}px ${frameClip.b.toFixed(1)}px ${frameClip.l.toFixed(1)}px round ${frameClip.rad.toFixed(1)}px)`;
              },
            },
            1.92
          );
        }

        if (framePhotoWrap) {
          tl.to(
            framePhotoWrap,
            {
              scale: 1,
              duration: 1.02,
              ease: "power2.inOut",
            },
            1.92
          );
        }

        if (backdrop) {
          tl.to(
            backdrop,
            {
              opacity: 0,
              duration: 0.46,
              ease: "power2.out",
            },
            2.46
          );
        }

        if (frameVeil) {
          tl.to(
            frameVeil,
            {
              opacity: 1,
              duration: 0.44,
              ease: "power2.out",
            },
            2.48
          );
        }

        // Trigger coordinated Hero headline, subtitle & CTA entrance
        tl.call(triggerHeroReveal, [], 2.52);

        // Final seamless hand-off
        tl.to(
          el,
          {
            opacity: 0,
            duration: 0.26,
            ease: "power2.out",
          },
          2.96
        );
      });

      return () => {
        cancelled = true;
        tl?.kill();
        window.clearTimeout(safetyTimer);
        setHeroOpeningFlag(false);
      };
    },
    { scope: root, dependencies: [isHomepage, dismissed] }
  );

  if (!isHomepage || dismissed) {
    return null;
  }

  return (
    <div
      ref={root}
      className="sn-loader"
      role="status"
      aria-label="Opening Seabound Nomads"
    >
      {/* Minimal Deep Ocean Teal Stage */}
      <div className="sn-curtain-bg" aria-hidden="true" />

      {/* Stage 1 & 2: CoMinVi-style Horizontal Brand Lockup ([logo.png] + Seabound Nomads) */}
      <div className="sn-lockup-wrap" aria-hidden="true">
        <div className="sn-lockup-outline" />
        <div className="sn-lockup-inner">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={LOGO_SRC}
            alt="Seabound Nomads logo"
            width={512}
            height={512}
            decoding="sync"
            fetchPriority="high"
            className="sn-lockup-logo h-10 w-10 sm:h-12 sm:w-12 shrink-0 object-contain select-none"
          />
          <span className="sn-lockup-wordmark whitespace-nowrap font-serif text-[22px] sm:text-[28px] font-semibold leading-none tracking-tight text-[#F7E9C8]">
            Seabound Nomads
          </span>
        </div>
      </div>

      {/* Stage 3 & 4: Pre-decoded GPU clip-path expanding frame */}
      <div className="sn-expanding-frame" aria-hidden="true">
        <div className="sn-frame-photo-wrap">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={HERO_IMAGE_SRC}
            alt=""
            decoding="sync"
            fetchPriority="high"
            className="h-full w-full object-cover object-center select-none"
          />
        </div>
        <div className="sn-frame-veil">
          <div
            className="absolute inset-0 lg:hidden"
            style={{
              background:
                "linear-gradient(180deg, rgba(252, 248, 238, 0.80) 0%, rgba(235, 246, 248, 0.72) 60%, rgba(252, 248, 238, 0.62) 100%)",
            }}
          />
          <div
            className="hidden lg:block absolute inset-0"
            style={{
              background:
                "linear-gradient(102deg, rgba(252, 248, 238, 0.86) 0%, rgba(235, 246, 248, 0.68) 40%, rgba(235, 246, 248, 0.16) 66%, rgba(252, 248, 238, 0) 84%)",
            }}
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 80"
            preserveAspectRatio="none"
            className="pointer-events-none absolute bottom-0 left-0 h-10 sm:h-14 w-full"
          >
            <path
              d="M0,42 C360,82 1080,0 1440,48 L1440,80 L0,80 Z"
              fill="#FCF8EE"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}
