import { useCallback, useEffect, useRef, useState } from "react";

interface FallingPetal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  rotationSpeed: number;
  flipPhase: number;
  flipSpeed: number;
  swayPhase: number;
  swaySpeed: number;
  swayAmp: number;
  opacity: number;
  spriteIdx: 0 | 1;
  bornAt: number;
  lifeMs: number;
}

export function FlowerMusicControl() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPortfolioLoaded, setIsPortfolioLoaded] = useState(false);
  const [clickPulse, setClickPulse] = useState(false);
  const [needsTap, setNeedsTap] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const petalsRef = useRef<FallingPetal[]>([]);
  const petalImagesRef = useRef<HTMLImageElement[]>([]);
  const rafRef = useRef<number | null>(null);
  const pulseTimerRef = useRef<number | null>(null);

  // Preload the 2 real royal-purple flower petal sprites extracted from Dishant's flower
  useEffect(() => {
    const sources = ["/assets/flower-petal-1.png", "/assets/flower-petal-2.png"];
    const loaded: HTMLImageElement[] = sources.map((src) => {
      const img = new Image();
      img.src = src;
      return img;
    });
    petalImagesRef.current = loaded;

    const onMusicState = (e: Event) => {
      const detail = (e as CustomEvent<{ isPlaying?: boolean }>).detail;
      if (typeof detail?.isPlaying === "boolean") {
        setIsPlaying(detail.isPlaying);
        if (detail.isPlaying) setNeedsTap(false);
      }
    };

    const onNeedsTap = (e: Event) => {
      const detail = (e as CustomEvent<{ needsTap?: boolean }>).detail;
      if (typeof detail?.needsTap === "boolean") {
        setNeedsTap(detail.needsTap);
      }
    };

    const onLoaded = (e: Event) => {
      const detail = (e as CustomEvent<{ isLoaded?: boolean }>).detail;
      if (typeof detail?.isLoaded === "boolean") {
        setIsPortfolioLoaded(detail.isLoaded);
      }
    };

    window.addEventListener("portfolio:music-state", onMusicState);
    window.addEventListener("portfolio:audio-needs-tap", onNeedsTap);
    window.addEventListener("portfolio:loaded", onLoaded);

    // Fallback reveal in case component mounted after initial load event
    const fallbackTimer = window.setTimeout(() => {
      setIsPortfolioLoaded(true);
    }, 2500);

    return () => {
      window.removeEventListener("portfolio:music-state", onMusicState);
      window.removeEventListener("portfolio:audio-needs-tap", onNeedsTap);
      window.removeEventListener("portfolio:loaded", onLoaded);
      window.clearTimeout(fallbackTimer);
      if (pulseTimerRef.current !== null) {
        window.clearTimeout(pulseTimerRef.current);
      }
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const startPetalAnimationLoop = useCallback(() => {
    if (rafRef.current !== null) return;

    const render = (now: number) => {
      const canvas = canvasRef.current;
      if (!canvas) {
        rafRef.current = null;
        return;
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        rafRef.current = null;
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      if (canvas.width !== Math.round(vw * dpr) || canvas.height !== Math.round(vh * dpr)) {
        canvas.width = Math.round(vw * dpr);
        canvas.height = Math.round(vh * dpr);
        canvas.style.width = `${vw}px`;
        canvas.style.height = `${vh}px`;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);

      const sprites = petalImagesRef.current;
      const activePetals: FallingPetal[] = [];

      for (const p of petalsRef.current) {
        const age = now - p.bornAt;
        if (age > p.lifeMs || p.y > vh + 80) {
          continue;
        }

        // Gentle gravity + organic breeze sway
        p.vy = Math.min(p.vy + 0.012, 3.6);
        const breezeX = Math.sin(age * p.swaySpeed + p.swayPhase) * p.swayAmp;
        p.x += p.vx + breezeX;
        p.y += p.vy;
        p.rotation += p.rotationSpeed;
        p.flipPhase += p.flipSpeed;

        // Smooth fade-in at top & fade-out near end of life
        const lifeRatio = age / p.lifeMs;
        let alpha = p.opacity;
        if (lifeRatio < 0.08) {
          alpha *= lifeRatio / 0.08;
        } else if (lifeRatio > 0.78) {
          alpha *= Math.max(0, (1 - lifeRatio) / 0.22);
        }

        const sprite = sprites[p.spriteIdx];
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        // 3D tumbling illusion across horizontal axis
        const scaleX = 0.35 + 0.65 * Math.abs(Math.cos(p.flipPhase));
        ctx.scale(scaleX, 1);
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

        if (sprite && sprite.complete && sprite.naturalWidth > 0) {
          const aspect = sprite.naturalHeight / sprite.naturalWidth;
          const drawW = p.size;
          const drawH = p.size * aspect;
          ctx.drawImage(sprite, -drawW / 2, -drawH / 2, drawW, drawH);
        } else {
          // Organic fallback violet petal silhouette if image still decoding
          ctx.fillStyle = "#7E22CE";
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 0.35, p.size * 0.65, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        activePetals.push(p);
      }

      petalsRef.current = activePetals;

      if (activePetals.length > 0) {
        rafRef.current = window.requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, vw, vh);
        rafRef.current = null;
      }
    };

    rafRef.current = window.requestAnimationFrame(render);
  }, []);

  const triggerPetalRain = useCallback(
    (originRect?: DOMRect | null) => {
      const now = performance.now();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const spawned: FallingPetal[] = [];

      // 1. Full-page Cinematic Petal Rain drifting down from above across the current scene
      const rainCount = vw < 640 ? 24 : 46;
      for (let i = 0; i < rainCount; i++) {
        spawned.push({
          x: Math.random() * (vw + 120) - 60,
          y: -30 - Math.random() * (vh * 0.55),
          vx: (Math.random() - 0.42) * 0.9,
          vy: 1.4 + Math.random() * 1.9,
          size: 16 + Math.random() * 24,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.045,
          flipPhase: Math.random() * Math.PI * 2,
          flipSpeed: 0.025 + Math.random() * 0.04,
          swayPhase: Math.random() * Math.PI * 2,
          swaySpeed: 0.0018 + Math.random() * 0.0022,
          swayAmp: 0.55 + Math.random() * 1.15,
          opacity: 0.78 + Math.random() * 0.22,
          spriteIdx: Math.random() > 0.48 ? 0 : 1,
          bornAt: now + Math.random() * 450,
          lifeMs: 4600 + Math.random() * 2200,
        });
      }

      // 2. Delicate radial burst of petals swirling directly out from the clicked flower control
      const rect = originRect ?? buttonRef.current?.getBoundingClientRect() ?? null;
      if (rect && rect.width > 0) {
        const originX = rect.left + rect.width / 2;
        const originY = rect.top + rect.height / 2;
        const downwardBurst = originY < vh * 0.3;
        for (let j = 0; j < 10; j++) {
          const angle = downwardBurst
            ? Math.PI * (0.15 + Math.random() * 0.75)
            : -Math.PI * (0.15 + Math.random() * 0.85);
          const speed = 2.0 + Math.random() * 3.0;
          spawned.push({
            x: originX,
            y: originY,
            vx: Math.cos(angle) * speed - 0.5,
            vy: Math.sin(angle) * speed + (downwardBurst ? 0.6 : -1.0),
            size: 14 + Math.random() * 15,
            rotation: Math.random() * Math.PI * 2,
            rotationSpeed: (Math.random() - 0.5) * 0.08,
            flipPhase: Math.random() * Math.PI * 2,
            flipSpeed: 0.05 + Math.random() * 0.05,
            swayPhase: Math.random() * Math.PI * 2,
            swaySpeed: 0.0025,
            swayAmp: 0.6,
            opacity: 0.92,
            spriteIdx: j % 2 === 0 ? 0 : 1,
            bornAt: now,
            lifeMs: 2800 + Math.random() * 1200,
          });
        }
      }

      // Cap maximum active particles so rapid clicks remain silky 60fps
      petalsRef.current = [...petalsRef.current, ...spawned].slice(-140);
      startPetalAnimationLoop();
    },
    [startPetalAnimationLoop],
  );

  const handleFlowerClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    window.dispatchEvent(new CustomEvent("portfolio:toggle-music"));
    triggerPetalRain(rect);
    setClickPulse(true);
    if (pulseTimerRef.current !== null) {
      window.clearTimeout(pulseTimerRef.current);
    }
    pulseTimerRef.current = window.setTimeout(() => {
      setClickPulse(false);
    }, 420);
  };

  if (!isPortfolioLoaded) return null;

  return (
    <>
      {/* Non-blocking Full-Viewport Falling Petals Rain Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[85] h-full w-full"
      />

      {/* 1. MOBILE ONLY (<= 767px): Concise Top-Right Rotating Flower + Clear Play/Pause Song Pill (Zero overlap across all 5 blocks!) */}
      <button
        type="button"
        data-music-control="true"
        onClick={handleFlowerClick}
        aria-label={isPlaying ? "Pause song" : "Play song"}
        className={`fixed right-3 top-2.5 z-[90] flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-[#F3E5AB]/45 bg-[#101522]/82 py-1 pl-1.5 pr-3 text-[#FFF3B4] shadow-[0_6px_20px_rgba(0,0,0,0.55)] backdrop-blur-md transition-transform duration-200 active:scale-95 md:hidden ${
          clickPulse ? "scale-105" : ""
        }`}
      >
        <span className="relative flex h-7 w-7 shrink-0 items-center justify-center">
          <img
            src="/assets/flower-music-btn.png"
            alt=""
            draggable={false}
            className={`h-full w-full select-none object-contain ${
              isPlaying ? "flower-spin-playing opacity-100" : "flower-spin-paused opacity-85"
            }`}
          />
        </span>

        {isPlaying ? (
          <span className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[#FFF3B4]">
            <span aria-hidden="true" className="flex h-2.5 items-end gap-0.5">
              <span className="h-2 w-0.5 animate-bounce bg-[#FFF3B4]" />
              <span className="h-2.5 w-0.5 animate-pulse bg-[#FFF3B4]" />
              <span className="h-1.5 w-0.5 animate-bounce bg-[#FFF3B4]" />
            </span>
            <span>Pause</span>
          </span>
        ) : (
          <span className="flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-wider text-[#FFF3B4]">
            <svg aria-hidden="true" className="h-2.5 w-2.5 fill-current" viewBox="0 0 24 24">
              <polygon points="5 3 19 12 5 21 5 3" />
            </svg>
            <span>Song</span>
          </span>
        )}
      </button>

      {/* 2. TABLET / DESKTOP / 4K (>= 768px): Persistent Bottom-Right Rotating Flower Music Button */}
      <button
        ref={buttonRef}
        type="button"
        data-music-control="true"
        onClick={handleFlowerClick}
        aria-label={isPlaying ? "Pause background music" : "Play background music"}
        title={isPlaying ? "Music On · Click to Pause & Rain Petals" : "Music Off · Click to Play & Rain Petals"}
        className={`flower-music-btn group fixed z-[90] hidden cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 outline-none transition-transform duration-300 md:flex ${
          clickPulse ? "scale-125" : "hover:scale-110 active:scale-95"
        }`}
      >
        {needsTap && !isPlaying && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-[calc(100%+10px)] whitespace-nowrap rounded-full border border-[#F3E5AB]/70 bg-[#101522]/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#FFF3B4] shadow-[0_6px_20px_rgba(0,0,0,0.65)] backdrop-blur-md animate-pulse"
          >
            Tap for Song · Naal Naal Ve
          </span>
        )}
        <img
          src="/assets/flower-music-btn.png"
          alt=""
          draggable={false}
          className={`h-full w-full select-none object-contain transition-all duration-500 ${
            isPlaying ? "flower-spin-playing opacity-100" : "flower-spin-paused opacity-80"
          }`}
        />

        {/* Subtle Center Sound / Mute Micro-Dot on Hover */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute flex h-4 w-4 items-center justify-center rounded-full text-[8px] font-bold transition-opacity duration-300 ${
            isPlaying
              ? "bg-[#F3E5AB]/90 text-[#1E1035] opacity-0 group-hover:opacity-100"
              : "bg-[#0A0C10]/75 text-[#F3E5AB] opacity-85 group-hover:opacity-100"
          }`}
        >
          {isPlaying ? "❚❚" : "♪"}
        </span>
      </button>

      <style>{`
        .flower-music-btn {
          right: clamp(18px, 2.6vw, 48px);
          bottom: clamp(16px, 2.6vh, 44px);
          width: clamp(46px, 3.6vw, 80px);
          height: clamp(46px, 3.6vw, 80px);
        }

        @keyframes flowerContinuousRotate {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        .flower-spin-playing {
          animation: flowerContinuousRotate 10s linear infinite;
          filter: drop-shadow(0 4px 16px rgba(147, 51, 234, 0.6))
                  drop-shadow(0 1px 6px rgba(0, 0, 0, 0.7));
        }

        .flower-spin-paused {
          animation: flowerContinuousRotate 26s linear infinite;
          filter: drop-shadow(0 3px 10px rgba(0, 0, 0, 0.72)) saturate(0.82);
        }

        /* Anchor flower inside bottom-right of centered 16:10 laptop frame when in Portrait Desktop Mode on mobile/tablet */
        @media (min-width: 900px) and (max-aspect-ratio: 10/11) {
          .flower-music-btn {
            bottom: max(18px, calc(50vh - 31.25vw + 18px));
            bottom: max(18px, calc(50svh - 31.25vw + 18px));
            right: clamp(18px, 2.4vw, 44px);
          }
        }

        @media (max-aspect-ratio: 10/11) {
          html[data-desktop-mode-touch="true"] .flower-music-btn {
            bottom: max(18px, calc(50vh - 31.25vw + 18px));
            bottom: max(18px, calc(50svh - 31.25vw + 18px));
            right: clamp(18px, 2.4vw, 44px);
          }
        }
      `}</style>
    </>
  );
}
