import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import {
  drawCoverFrame,
  getOptimalFrameStride,
  getStageScrollTriggerStart,
  isPortraitDesktopMode,
  preloadFramesPool,
  syncCanvasDpr,
} from "@/lib/frame-preloader";

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const TOTAL_FRAMES = 360;
const SONG_START_SEC = 67.0; // Start at 1:07 of full Naal Naal Ve track and play continuously

export function HeroCanvas() {
  const pinHostRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const [progress, setProgress] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [needsAudioTap, setNeedsAudioTap] = useState(false);

  const frameImagesRef = useRef<HTMLImageElement[]>([]);
  const targetFrameRef = useRef(1);
  const currentDrawnFrameRef = useRef(1);
  const lastRenderedFrameRef = useRef(-1);
  const userPausedRef = useRef(false);
  const inFinaleRef = useRef(false);
  const audioInitializedRef = useRef(false);
  const playAttemptInFlightRef = useRef(false);
  const fadeIntervalRef = useRef<number | null>(null);

  const renderFrame = useCallback((frameNum: number) => {
    drawCoverFrame(canvasRef.current, frameImagesRef.current, frameNum, 0.58);
  }, []);

  // Lock scroll & pin viewport to top while initial preloader is active
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("portfolio:loaded", { detail: { isLoaded } }));
    if (!isLoaded) {
      window.scrollTo(0, 0);
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
    } else {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      // Ensure downstream pinned triggers recalculate cleanly after Hero unlocks
      window.requestAnimationFrame(() => {
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
      });
    }
    return () => {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    };
  }, [isLoaded]);

  // Sync music play/pause state with floating FlowerMusicControl across all 5 blocks
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("portfolio:music-state", { detail: { isPlaying } }));
  }, [isPlaying]);

  // 1. Controlled-Concurrency Preload of Hero Frames (Zero ERR_INSUFFICIENT_RESOURCES, 50% lighter on mobile RAM)
  useEffect(() => {
    const controller = new AbortController();
    const stride = getOptimalFrameStride();
    syncCanvasDpr(canvasRef.current);

    preloadFramesPool({
      totalFrames: TOTAL_FRAMES,
      concurrency: stride > 1 ? 12 : 18,
      frameStride: stride,
      signal: controller.signal,
      buildUrl: (i) => `/frames/frame_${String(i).padStart(4, "0")}.webp?v=2`,
      onFirstFrameReady: (imgs) => {
        frameImagesRef.current = imgs;
        syncCanvasDpr(canvasRef.current);
        drawCoverFrame(canvasRef.current, imgs, 1, 0.58);
      },
      onProgress: (loaded, total) => {
        setProgress(Math.round((loaded / total) * 100));
      },
    }).then((imgs) => {
      if (controller.signal.aborted) return;
      frameImagesRef.current = imgs;
      setIsLoaded(true);
      // Signal Scene 2 & Block 4 to begin streaming their frame pools smoothly
      window.dispatchEvent(new CustomEvent("portfolio:hero-frames-ready"));
    });

    return () => {
      controller.abort();
    };
  }, []);

  // 2. Render Loop with LERP
  useEffect(() => {
    if (!isLoaded) return;

    let animId: number;
    const tick = () => {
      const diff = targetFrameRef.current - currentDrawnFrameRef.current;
      if (Math.abs(diff) > 0.01) {
        currentDrawnFrameRef.current += diff * 0.18;
        const rounded = Math.min(
          TOTAL_FRAMES,
          Math.max(1, Math.round(currentDrawnFrameRef.current)),
        );
        if (rounded !== lastRenderedFrameRef.current) {
          renderFrame(rounded);
          lastRenderedFrameRef.current = rounded;
        }
      }
      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [isLoaded, renderFrame]);

  // 3. GSAP ScrollTrigger with React-Safe Pin Wrapper (gsap.context) + Mobile URL-Bar Resize Guard
  useEffect(() => {
    if (!isLoaded || !containerRef.current || !pinHostRef.current) return;

    const lenis = new Lenis({
      duration: 1.35,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      // syncTouch prevents mobile browsers from firing touchcancel during vertical swipes,
      // allowing touchend on the very first scroll swipe to unlock & play Naal Naal Ve!
      syncTouch: true,
      syncTouchLerp: 0.085,
      allowNestedScroll: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.35,
      virtualScroll: ({ event }) => {
        // Always let 2-finger pinch-zoom pass through natively (especially in Mobile Desktop Mode)
        if ("touches" in event && event.touches && event.touches.length > 1) {
          return false;
        }
        return true;
      },
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);
    const onGsapTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onGsapTick);
    gsap.ticker.lagSmoothing(0);

    let lastW = window.innerWidth;
    let lastH = window.innerHeight;
    let resizeTimer: number | null = null;

    const syncStage = () => {
      syncCanvasDpr(canvasRef.current);
      renderFrame(Math.round(currentDrawnFrameRef.current));
    };

    const handleResize = () => {
      const nextW = window.innerWidth;
      const nextH = window.innerHeight;
      const widthChanged = Math.abs(nextW - lastW) >= 2;
      const majorHeightChanged = Math.abs(nextH - lastH) >= 160;

      // Ignore minor mobile URL-bar height shifts (<160px) while scrolling so canvases & pins never jump
      if (!widthChanged && nextW < 768 && !majorHeightChanged) {
        return;
      }

      lastW = nextW;
      lastH = nextH;
      syncStage();

      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        lenis.resize();
        ScrollTrigger.refresh();
      }, 180);
    };

    const handleOrientationChange = () => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        lastW = window.innerWidth;
        lastH = window.innerHeight;
        syncStage();
        lenis.resize();
        ScrollTrigger.refresh();
      }, 220);
    };

    syncStage();
    const roTarget = canvasRef.current?.parentElement;
    const resizeObserver =
      typeof ResizeObserver !== "undefined" && roTarget
        ? new ResizeObserver(() => {
            syncStage();
          })
        : null;
    if (resizeObserver && roTarget) {
      resizeObserver.observe(roTarget);
    }
    window.addEventListener("resize", handleResize);
    window.addEventListener("orientationchange", handleOrientationChange);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: () => getStageScrollTriggerStart(),
        end: () => (window.innerWidth < 768 ? "+=2600" : "+=6000"),
        pin: true,
        pinSpacer: pinHostRef.current,
        anticipatePin: 1,
        scrub: window.innerWidth < 768 ? 0.55 : 1,
        refreshPriority: 3,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const p = self.progress;
          setScrollProgress(p);

          if (p <= 0.94) {
            targetFrameRef.current = 1 + (p / 0.94) * (TOTAL_FRAMES - 1);
          } else {
            targetFrameRef.current = TOTAL_FRAMES;
          }
        },
      });
    }, pinHostRef);

    ScrollTrigger.sort();
    ScrollTrigger.refresh();

    return () => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeObserver?.disconnect();
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("orientationchange", handleOrientationChange);
      gsap.ticker.remove(onGsapTick);
      ctx.revert();
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isLoaded, renderFrame]);

  // Pre-buffer audio once Hero frames finish loading so mobile first-scroll plays instantaneously at 1:07
  useEffect(() => {
    if (!isLoaded) return;
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.readyState === 0) {
      audio.load();
    } else if (!audioInitializedRef.current && audio.readyState >= 1) {
      try {
        audio.currentTime = SONG_START_SEC;
        if (Math.abs(audio.currentTime - SONG_START_SEC) < 2) {
          audioInitializedRef.current = true;
        }
      } catch {
        // Will seek on loadedmetadata
      }
    }
  }, [isLoaded]);

  // 4. Dynamic Portfolio-Length Song Engine (Reliable First-Scroll Auto-Start Across Mobile, Tablet & Desktop)
  useEffect(() => {
    const clearFade = () => {
      if (fadeIntervalRef.current !== null) {
        window.clearInterval(fadeIntervalRef.current);
        fadeIntervalRef.current = null;
      }
    };

    const ensureSeekedToStart = (audio: HTMLAudioElement) => {
      if (audioInitializedRef.current) return;
      if (audio.readyState >= 1) {
        try {
          audio.currentTime = SONG_START_SEC;
          if (Math.abs(audio.currentTime - SONG_START_SEC) < 2) {
            audioInitializedRef.current = true;
          }
        } catch {
          // Will seek as soon as loadedmetadata fires
        }
      }
    };

    const fadeVolume = (targetVol: number, durationMs: number, pauseWhenDone = false) => {
      const audio = audioRef.current;
      if (!audio) return;
      clearFade();
      const startVol = audio.volume;
      const steps = Math.max(1, Math.round(durationMs / 30));
      let step = 0;

      fadeIntervalRef.current = window.setInterval(() => {
        step++;
        const ratio = Math.min(1, step / steps);
        audio.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * ratio));
        if (ratio >= 1) {
          clearFade();
          if (pauseWhenDone) {
            audio.pause();
            setIsPlaying(false);
          }
        }
      }, 30);
    };

    let lastScrollAttemptAt = 0;

    const startSongFromStartPoint = (targetVol = 0.85, isScrollOnly = false) => {
      const audio = audioRef.current;
      if (!audio || userPausedRef.current) return;
      if (!audio.paused || playAttemptInFlightRef.current) return;

      const now = performance.now();
      if (isScrollOnly && now - lastScrollAttemptAt < 350) {
        return;
      }
      if (isScrollOnly) {
        lastScrollAttemptAt = now;
      }

      ensureSeekedToStart(audio);
      playAttemptInFlightRef.current = true;
      audio.volume = 0.08;

      audio
        .play()
        .then(() => {
          playAttemptInFlightRef.current = false;
          ensureSeekedToStart(audio);
          setIsPlaying(true);
          setNeedsAudioTap(false);
          window.dispatchEvent(new CustomEvent("portfolio:audio-needs-tap", { detail: { needsTap: false } }));
          fadeVolume(targetVol, 650, false);
        })
        .catch((err: unknown) => {
          playAttemptInFlightRef.current = false;
          setIsPlaying(false);
          const errName =
            err && typeof err === "object" && "name" in err
              ? String((err as { name?: unknown }).name ?? "")
              : "";
          if (errName === "NotAllowedError" && !userPausedRef.current) {
            setNeedsAudioTap(true);
            window.dispatchEvent(new CustomEvent("portfolio:audio-needs-tap", { detail: { needsTap: true } }));
          }
        });
    };

    const onActivationGesture = (e: Event) => {
      if (userPausedRef.current) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest?.("[data-music-control='true']")) return;
      startSongFromStartPoint(inFinaleRef.current ? 0.45 : 0.85, false);
    };

    const onScrollOrWheel = (e: Event) => {
      if (userPausedRef.current) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest?.("[data-music-control='true']")) return;
      startSongFromStartPoint(inFinaleRef.current ? 0.45 : 0.85, true);
    };

    const onEnterFinale = () => {
      inFinaleRef.current = true;
      if (userPausedRef.current) return;
      const audio = audioRef.current;
      if (audio && !audio.paused) {
        fadeVolume(0.45, 700, false);
      } else {
        startSongFromStartPoint(0.45);
      }
    };

    const onFinaleVideoEnded = () => {
      if (userPausedRef.current) return;
      const audio = audioRef.current;
      if (audio && !audio.paused) {
        fadeVolume(0.7, 900, false);
      }
    };

    const onLeaveFinale = () => {
      inFinaleRef.current = false;
      if (userPausedRef.current) return;
      const audio = audioRef.current;
      if (audio && !audio.paused) {
        fadeVolume(0.85, 700, false);
      } else if (audioInitializedRef.current) {
        startSongFromStartPoint(0.85);
      }
    };

    const onExternalToggleMusic = () => {
      const audio = audioRef.current;
      if (!audio) return;
      clearFade();
      playAttemptInFlightRef.current = false;

      if (audio.paused) {
        userPausedRef.current = false;
        ensureSeekedToStart(audio);
        audio.volume = inFinaleRef.current ? 0.45 : 0.85;
        audio
          .play()
          .then(() => {
            ensureSeekedToStart(audio);
            setIsPlaying(true);
            setNeedsAudioTap(false);
            window.dispatchEvent(new CustomEvent("portfolio:audio-needs-tap", { detail: { needsTap: false } }));
          })
          .catch(() => {});
      } else {
        userPausedRef.current = true;
        audio.pause();
        setIsPlaying(false);
        setNeedsAudioTap(false);
        window.dispatchEvent(new CustomEvent("portfolio:audio-needs-tap", { detail: { needsTap: false } }));
      }
    };

    // Capture phase ensures activation gestures still unlock the song even if an inner widget calls stopPropagation()
    window.addEventListener("pointerdown", onActivationGesture, { passive: true, capture: true });
    window.addEventListener("touchstart", onActivationGesture, { passive: true, capture: true });
    window.addEventListener("touchend", onActivationGesture, { passive: true, capture: true });
    window.addEventListener("pointerup", onActivationGesture, { passive: true, capture: true });
    window.addEventListener("click", onActivationGesture, { passive: true, capture: true });
    window.addEventListener("mousedown", onActivationGesture, { passive: true, capture: true });
    window.addEventListener("keydown", onActivationGesture, { passive: true, capture: true });
    window.addEventListener("wheel", onScrollOrWheel, { passive: true, capture: true });
    window.addEventListener("scroll", onScrollOrWheel, { passive: true });
    window.addEventListener("portfolio:enter-finale", onEnterFinale);
    window.addEventListener("portfolio:finale-video-ended", onFinaleVideoEnded);
    window.addEventListener("portfolio:leave-finale", onLeaveFinale);
    window.addEventListener("portfolio:toggle-music", onExternalToggleMusic);

    return () => {
      clearFade();
      window.removeEventListener("pointerdown", onActivationGesture, { capture: true });
      window.removeEventListener("touchstart", onActivationGesture, { capture: true });
      window.removeEventListener("touchend", onActivationGesture, { capture: true });
      window.removeEventListener("pointerup", onActivationGesture, { capture: true });
      window.removeEventListener("click", onActivationGesture, { capture: true });
      window.removeEventListener("mousedown", onActivationGesture, { capture: true });
      window.removeEventListener("keydown", onActivationGesture, { capture: true });
      window.removeEventListener("wheel", onScrollOrWheel, { capture: true });
      window.removeEventListener("scroll", onScrollOrWheel);
      window.removeEventListener("portfolio:enter-finale", onEnterFinale);
      window.removeEventListener("portfolio:finale-video-ended", onFinaleVideoEnded);
      window.removeEventListener("portfolio:leave-finale", onLeaveFinale);
      window.removeEventListener("portfolio:toggle-music", onExternalToggleMusic);
    };
  }, []);

  const togglePlay = () => {
    window.dispatchEvent(new CustomEvent("portfolio:toggle-music"));
  };

  const scrollToSection = (target: "about" | "contact", e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (target === "about") {
      const aboutEl = document.getElementById("about");
      if (!aboutEl) return;
      // Scroll slightly into Scene 2 so "About Me" copy is already crisp at ~18% portalProgress
      const offset = window.innerWidth < 768 ? 380 : 640;
      const scene2Pin = ScrollTrigger.getById("scene2-about");
      let targetScrollTop: number;
      if (scene2Pin && typeof scene2Pin.start === "number") {
        targetScrollTop = scene2Pin.start + offset;
      } else {
        const rectTop = aboutEl.getBoundingClientRect().top + window.scrollY;
        const centerAdjust = isPortraitDesktopMode()
          ? Math.max(0, (window.innerHeight - window.innerWidth * 0.625) / 2)
          : 0;
        targetScrollTop = Math.max(0, rectTop - centerAdjust + offset);
      }
      if (lenisRef.current) {
        lenisRef.current.scrollTo(targetScrollTop, { duration: 1.5 });
      } else {
        window.scrollTo({ top: targetScrollTop, behavior: "smooth" });
      }
    } else {
      // Block 5 Finale sits at the very end of the scroll timeline (100% of Block 4's pin)
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      if (lenisRef.current) {
        lenisRef.current.scrollTo(maxScroll, { duration: 1.8 });
      } else {
        window.scrollTo({ top: maxScroll, behavior: "smooth" });
      }
    }
  };

  return (
    <div ref={pinHostRef} className="relative w-full">
      <div
        ref={containerRef}
        className="portfolio-stage-screen relative w-full overflow-hidden bg-[#1F4072]"
      >
        <div className="portfolio-laptop-frame bg-[#1F4072]">
          <audio
            ref={audioRef}
            preload="auto"
            onLoadedMetadata={(e) => {
              if (!audioInitializedRef.current) {
                try {
                  e.currentTarget.currentTime = SONG_START_SEC;
                  if (Math.abs(e.currentTarget.currentTime - SONG_START_SEC) < 2) {
                    audioInitializedRef.current = true;
                  }
                } catch {
                  // ignore
                }
              }
            }}
            onCanPlay={(e) => {
              if (!audioInitializedRef.current) {
                try {
                  e.currentTarget.currentTime = SONG_START_SEC;
                  if (Math.abs(e.currentTarget.currentTime - SONG_START_SEC) < 2) {
                    audioInitializedRef.current = true;
                  }
                } catch {
                  // ignore
                }
              }
            }}
            onLoadedData={(e) => {
              if (!audioInitializedRef.current) {
                try {
                  e.currentTarget.currentTime = SONG_START_SEC;
                  if (Math.abs(e.currentTarget.currentTime - SONG_START_SEC) < 2) {
                    audioInitializedRef.current = true;
                  }
                } catch {
                  // ignore
                }
              }
            }}
            onPlaying={(e) => {
              if (!audioInitializedRef.current || e.currentTarget.currentTime < SONG_START_SEC - 2) {
                try {
                  e.currentTarget.currentTime = SONG_START_SEC;
                  if (Math.abs(e.currentTarget.currentTime - SONG_START_SEC) < 2) {
                    audioInitializedRef.current = true;
                  }
                } catch {
                  // ignore
                }
              }
            }}
            onEnded={(e) => {
              if (!userPausedRef.current) {
                e.currentTarget.currentTime = SONG_START_SEC;
                e.currentTarget.play().catch(() => {});
              }
            }}
          >
            <source src="/media/naal_naal_ve.mp3" type="audio/mpeg" />
          </audio>

      {/* Preloader — Full-screen top-layer lock until loaded */}
      {!isLoaded && (
        <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#1F4072] px-4 text-[#FFF3B4]">
          <div className="text-center text-xl font-bold uppercase tracking-widest sm:text-2xl 2xl:text-4xl">
            Dishant Zungare
          </div>
          <div className="mt-1.5 text-center text-xs uppercase tracking-[0.25em] opacity-80 2xl:text-sm">
            AI Builder · Portfolio
          </div>
          <div className="mt-5 h-1 w-64 max-w-[78vw] overflow-hidden rounded-full bg-[#FFF3B4]/20 2xl:w-80">
            <div
              className="h-full bg-[#FFF3B4] shadow-[0_0_12px_#FFF3B4] transition-all duration-150 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-2 font-mono text-sm opacity-80">{progress}%</div>
        </div>
      )}

      {/* Full-screen Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full object-cover" />

      {/* Persistent Navigation Header — Concise on Mobile (paired with Top-Right Song Toggle), Full on Tablet/Desktop/4K */}
      <header className="pointer-events-auto absolute left-0 top-0 z-50 flex w-full flex-col items-start gap-1.5 px-3.5 pt-3.5 md:flex-row md:flex-wrap md:items-center md:justify-between md:gap-y-2.5 md:px-10 md:pt-6 2xl:px-16 2xl:pt-9">
        <div className="flex flex-wrap items-center gap-2 sm:gap-4 2xl:gap-6">
          <div className="flex items-center gap-1.5 pr-[118px] md:gap-2 md:pr-0 2xl:gap-3">
            <span className="text-[13px] font-extrabold uppercase tracking-tight text-[#FFF3B4] sm:text-base 2xl:text-xl">
              Dishant Zungare
            </span>
            <span className="rounded-full bg-[#FFF3B4] px-2 py-0.5 text-[9.5px] font-semibold text-[#1F4072] sm:text-xs 2xl:px-3 2xl:py-1 2xl:text-sm">
              AI Builder
            </span>
          </div>

          {/* Desktop / Tablet Header Song Play Button (Mobile uses the persistent Top-Right Flower + Song On/Pause pill) */}
          <button
            type="button"
            data-music-control="true"
            onClick={togglePlay}
            className={`hidden cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs uppercase tracking-wider text-[#FFF3B4] shadow-sm transition-all md:flex 2xl:px-5 2xl:py-2 2xl:text-sm ${
              needsAudioTap && !isPlaying
                ? "animate-pulse border-[#FFF3B4] bg-[#FFF3B4]/22"
                : "border-[#FFF3B4] bg-[#1F4072]/80 hover:bg-[#FFF3B4]/20"
            }`}
          >
            {isPlaying ? (
              <div className="flex h-3 items-end gap-0.5">
                <span className="h-2 w-0.5 animate-bounce bg-[#FFF3B4]" />
                <span className="h-3 w-0.5 animate-pulse bg-[#FFF3B4]" />
                <span className="h-1.5 w-0.5 animate-bounce bg-[#FFF3B4]" />
              </div>
            ) : (
              <svg className="h-3 w-3 fill-current" viewBox="0 0 24 24">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
            )}
            <span>
              {isPlaying
                ? "Naal Naal Ve · Playing"
                : needsAudioTap
                  ? "Click Anywhere · Play Song"
                  : "Play Song · Naal Naal Ve"}
            </span>
          </button>
        </div>

        <ul className="flex list-none items-center gap-4 text-[11px] font-semibold uppercase tracking-wider text-[#FFF3B4] drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] md:gap-10 md:text-sm md:font-medium md:drop-shadow-none 2xl:gap-14 2xl:text-lg">
          <li>
            <a
              href="#about"
              onClick={(e) => scrollToSection("about", e)}
              className="inline-flex min-h-[36px] items-center py-1 transition-opacity hover:opacity-70 md:min-h-0"
            >
              About
            </a>
          </li>
          <li>
            <a
              href="#contact"
              onClick={(e) => scrollToSection("contact", e)}
              className="inline-flex min-h-[36px] items-center py-1 transition-opacity hover:opacity-70 md:min-h-0"
            >
              Contact
            </a>
          </li>
        </ul>
      </header>

      {/* Glowing Scroll / Swipe Indicator (High-contrast pill on mobile so bright doorway floor never washes it out) */}
      <div
        className={`pointer-events-none absolute bottom-5 left-1/2 z-30 flex -translate-x-1/2 flex-col items-center gap-2 transition-opacity duration-500 sm:bottom-8 ${
          scrollProgress < 0.02 ? "opacity-100" : "opacity-0"
        }`}
      >
        <span className="rounded-full bg-[#0A0C10]/55 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-widest text-[#FFF3B4] backdrop-blur-xs md:rounded-none md:bg-transparent md:p-0 md:text-sm md:drop-shadow-[0_0_12px_rgba(255,243,180,0.8)] md:backdrop-blur-none 2xl:text-base">
          <span className="md:hidden">Swipe Up to Enter</span>
          <span className="hidden md:inline">Scroll to Enter</span>
        </span>
        <div className="hidden h-7 w-4 rounded-full border-2 border-[#FFF3B4] p-0.5 md:block 2xl:h-9 2xl:w-5">
          <div className="mx-auto h-1.5 w-1 animate-bounce rounded-full bg-[#FFF3B4]" />
        </div>
      </div>
        </div>
      </div>
    </div>
  );
}
