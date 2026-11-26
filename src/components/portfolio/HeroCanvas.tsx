import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

const TOTAL_FRAMES = 360;
const SONG_START_SEC = 67.0; // Start at 1:07 of full Naal Naal Ve track and play continuously until Block 5 finale

export function HeroCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  const [progress, setProgress] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const frameImagesRef = useRef<HTMLImageElement[]>([]);
  const targetFrameRef = useRef(1);
  const currentDrawnFrameRef = useRef(1);
  const lastRenderedFrameRef = useRef(-1);
  const userPausedRef = useRef(false);
  const inFinaleRef = useRef(false);
  const audioInitializedRef = useRef(false);
  const fadeIntervalRef = useRef<number | null>(null);

  // Lock scroll & pin viewport to top while initial preloader is active so nothing below peeks through
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("portfolio:loaded", { detail: { isLoaded } }));
    if (!isLoaded) {
      window.scrollTo(0, 0);
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
    } else {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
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

  // 1. High-Speed Preload of all 360 frames
  useEffect(() => {
    let count = 0;
    const images: HTMLImageElement[] = new Array(TOTAL_FRAMES);

    for (let i = 1; i <= TOTAL_FRAMES; i++) {
      const num = String(i).padStart(4, "0");
      const img = new Image();
      img.src = `/frames/frame_${num}.webp?v=2`;

      img.onload = img.onerror = () => {
        count++;
        setProgress(Math.round((count / TOTAL_FRAMES) * 100));

        if (count === 1) {
          renderFrame(1);
        }

        if (count >= TOTAL_FRAMES) {
          frameImagesRef.current = images;
          setIsLoaded(true);
        }
      };

      images[i - 1] = img;
    }
  }, []);

  // 2. High-DPI Canvas Rendering
  const renderFrame = (frameNum: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const idx = Math.min(TOTAL_FRAMES, Math.max(1, frameNum)) - 1;
    const img = frameImagesRef.current[idx];
    if (!img || !img.complete) return;

    const w = window.innerWidth;
    const h = window.innerHeight;

    ctx.clearRect(0, 0, w, h);

    const imgW = img.naturalWidth || img.width || 1920;
    const imgH = img.naturalHeight || img.height || 1080;
    const imgRatio = imgW / imgH;
    const canvasRatio = w / h;

    let renderW = w;
    let renderH = h;
    let offX = 0;
    let offY = 0;

    if (canvasRatio > imgRatio) {
      renderW = w;
      renderH = w / imgRatio;
      offX = 0;
      offY = (h - renderH) * 0.58;
    } else {
      renderH = h;
      renderW = h * imgRatio;
      offX = (w - renderW) / 2;
      offY = 0;
    }

    ctx.drawImage(img, offX, offY, renderW, renderH);
  };

  // 3. Render Loop with LERP
  useEffect(() => {
    if (!isLoaded) return;

    let animId: number;
    const tick = () => {
      const diff = targetFrameRef.current - currentDrawnFrameRef.current;
      if (Math.abs(diff) > 0.01) {
        currentDrawnFrameRef.current += diff * 0.18;
        const rounded = Math.min(TOTAL_FRAMES, Math.max(1, Math.round(currentDrawnFrameRef.current)));
        if (rounded !== lastRenderedFrameRef.current) {
          renderFrame(rounded);
          lastRenderedFrameRef.current = rounded;
        }
      }
      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [isLoaded]);

  // 4. GSAP ScrollTrigger with TRUE PINNING for entire 15-second video
  useEffect(() => {
    if (!isLoaded) return;

    const lenis = new Lenis({
      duration: 1.4,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.5,
    });

    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleResize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      const ctx = canvas.getContext("2d", { alpha: false });
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      renderFrame(Math.round(currentDrawnFrameRef.current));
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    renderFrame(1);

    // True pinning for 6000px of scroll
    const trigger = ScrollTrigger.create({
      trigger: containerRef.current,
      start: "top top",
      end: "+=6000",
      pin: true,
      anticipatePin: 1,
      scrub: 1,
      onUpdate: (self) => {
        const p = self.progress;
        setScrollProgress(p);

        // Entire 15s video scrub (0% to 94% maps to all 360 frames)
        if (p <= 0.94) {
          targetFrameRef.current = 1 + (p / 0.94) * (TOTAL_FRAMES - 1);
        } else {
          targetFrameRef.current = TOTAL_FRAMES;
        }
      },
    });

    return () => {
      window.removeEventListener("resize", handleResize);
      trigger.kill(true);
      lenis.destroy();
    };
  }, [isLoaded]);

  // 5. Dynamic Portfolio-Length Song Engine:
  // - Starts immediately on the visitor's VERY FIRST scroll/interaction from 1:07 of full Naal Naal Ve
  // - Plays continuously across Blocks 1–4 for however long the visitor stays on the site
  // - Smoothly fades out & STOPS the moment Block 5 (Finale Video with Labrador Barking) enters
  useEffect(() => {
    const clearFade = () => {
      if (fadeIntervalRef.current !== null) {
        window.clearInterval(fadeIntervalRef.current);
        fadeIntervalRef.current = null;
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

    const startSongFromStartPoint = (targetVol = 0.85) => {
      const audio = audioRef.current;
      if (!audio || userPausedRef.current) return;
      if (!audio.paused) return;

      if (!audioInitializedRef.current) {
        audioInitializedRef.current = true;
        try {
          audio.currentTime = SONG_START_SEC;
        } catch {
          // Will seek on loadedmetadata
        }
      }

      audio.volume = 0.05;
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
          fadeVolume(targetVol, 700, false);
        })
        .catch(() => {
          // Autoplay blocked until direct gesture; next wheel/click will start it
        });
    };

    const onFirstScrollOrGesture = () => {
      if (userPausedRef.current) return;
      startSongFromStartPoint(inFinaleRef.current ? 0.45 : 0.85);
    };

    // Keep music playing in Block 5 alongside the Labrador barking (gently ducked to 0.45 so both shine)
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

      if (audio.paused) {
        userPausedRef.current = false;
        if (!audioInitializedRef.current) {
          audioInitializedRef.current = true;
          try {
            audio.currentTime = SONG_START_SEC;
          } catch {
            // ignore
          }
        }
        audio.volume = inFinaleRef.current ? 0.45 : 0.85;
        audio
          .play()
          .then(() => {
            setIsPlaying(true);
          })
          .catch(() => {});
      } else {
        userPausedRef.current = true;
        audio.pause();
        setIsPlaying(false);
      }
    };

    window.addEventListener("wheel", onFirstScrollOrGesture, { passive: true });
    window.addEventListener("scroll", onFirstScrollOrGesture, { passive: true });
    window.addEventListener("touchstart", onFirstScrollOrGesture, { passive: true });
    window.addEventListener("portfolio:enter-finale", onEnterFinale);
    window.addEventListener("portfolio:finale-video-ended", onFinaleVideoEnded);
    window.addEventListener("portfolio:leave-finale", onLeaveFinale);
    window.addEventListener("portfolio:toggle-music", onExternalToggleMusic);

    return () => {
      clearFade();
      window.removeEventListener("wheel", onFirstScrollOrGesture);
      window.removeEventListener("scroll", onFirstScrollOrGesture);
      window.removeEventListener("touchstart", onFirstScrollOrGesture);
      window.removeEventListener("portfolio:enter-finale", onEnterFinale);
      window.removeEventListener("portfolio:finale-video-ended", onFinaleVideoEnded);
      window.removeEventListener("portfolio:leave-finale", onLeaveFinale);
      window.removeEventListener("portfolio:toggle-music", onExternalToggleMusic);
    };
  }, []);

  // Audio Toggle Button
  const togglePlay = () => {
    window.dispatchEvent(new CustomEvent("portfolio:toggle-music"));
  };

  return (
    <div ref={containerRef} className="relative h-screen w-full overflow-hidden bg-[#1F4072]">
      {/* Extended full-length Naal Naal Ve track (starts at 1:07, plays for entire visit, stops at Block 5 finale) */}
      <audio
        ref={audioRef}
        preload="auto"
        onLoadedMetadata={(e) => {
          if (!audioInitializedRef.current) {
            try {
              e.currentTarget.currentTime = SONG_START_SEC;
            } catch {
              // ignore
            }
          }
        }}
        onEnded={(e) => {
          // If visitor stays longer than the full 6m46s track, loop cleanly back to 1:07
          if (!userPausedRef.current) {
            e.currentTarget.currentTime = SONG_START_SEC;
            e.currentTarget.play().catch(() => {});
          }
        }}
      >
        <source src="/audio/naal_naal_ve.mp3" type="audio/mpeg" />
      </audio>

      {/* Preloader — Full-screen top-layer lock until loaded (No frame-count text) */}
      {!isLoaded && (
        <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#1F4072] text-[#FFF3B4]">
          <div className="text-xl font-bold uppercase tracking-widest sm:text-2xl">
            Dishant Zungare
          </div>
          <div className="mt-1.5 text-xs uppercase tracking-[0.25em] opacity-80">
            AI Builder · Portfolio
          </div>
          <div className="mt-5 h-1 w-64 overflow-hidden rounded-full bg-[#FFF3B4]/20">
            <div
              className="h-full bg-[#FFF3B4] shadow-[0_0_12px_#FFF3B4] transition-all duration-150 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-2 text-sm font-mono opacity-80">{progress}%</div>
        </div>
      )}

      {/* Full-screen Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full object-cover" />

      {/* Persistent Navigation Header - NO STAR, NO BLURRY STRIPE, Mobile/Tablet/Desktop Responsive */}
      <header className="pointer-events-auto absolute left-0 top-0 z-50 flex w-full flex-wrap items-center justify-between gap-y-2.5 px-4 pt-4 sm:px-6 sm:pt-5 md:px-10 md:pt-6">
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm font-extrabold uppercase tracking-tight text-[#FFF3B4] sm:text-base">
              Dishant Zungare
            </span>
            <span className="rounded-full bg-[#FFF3B4] px-2 py-0.5 text-[10px] font-semibold text-[#1F4072] sm:text-xs">
              AI Builder
            </span>
          </div>

          {/* Song Play Button */}
          <button
            onClick={togglePlay}
            className="flex items-center gap-1.5 rounded-full border border-[#FFF3B4] bg-[#1F4072]/80 px-2.5 py-1 text-[10px] uppercase tracking-wider text-[#FFF3B4] shadow-sm transition-all hover:bg-[#FFF3B4]/20 sm:gap-2 sm:px-3.5 sm:py-1.5 sm:text-xs"
          >
            {isPlaying ? (
              <div className="flex items-end gap-0.5 h-3">
                <span className="w-0.5 h-2 bg-[#FFF3B4] animate-bounce" />
                <span className="w-0.5 h-3 bg-[#FFF3B4] animate-pulse" />
                <span className="w-0.5 h-1.5 bg-[#FFF3B4] animate-bounce" />
              </div>
            ) : (
              <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
            )}
            <span>{isPlaying ? "Naal Naal Ve · Playing" : "Play Song · Naal Naal Ve"}</span>
          </button>
        </div>

        <ul className="flex list-none items-center gap-6 text-sm font-medium uppercase tracking-wider text-[#FFF3B4] sm:gap-10">
          <li>
            <a href="#about" className="transition-opacity hover:opacity-70">
              About
            </a>
          </li>
          <li>
            <a
              href="#contact"
              className="transition-opacity hover:opacity-70"
            >
              Contact
            </a>
          </li>
        </ul>
      </header>

      {/* Glowing Scroll Indicator (Idle State at 0% Scroll) */}
      <div
        className={`pointer-events-none absolute bottom-8 left-1/2 z-30 -translate-x-1/2 flex flex-col items-center gap-2 transition-opacity duration-500 ${
          scrollProgress < 0.02 ? "opacity-100" : "opacity-0"
        }`}
      >
        <span className="text-xs sm:text-sm font-semibold uppercase tracking-widest text-[#FFF3B4] drop-shadow-[0_0_12px_rgba(255,243,180,0.8)]">
          Scroll to Enter
        </span>
        <div className="h-7 w-4 rounded-full border-2 border-[#FFF3B4] p-0.5">
          <div className="h-1.5 w-1 animate-bounce rounded-full bg-[#FFF3B4] mx-auto" />
        </div>
      </div>
    </div>
  );
}
