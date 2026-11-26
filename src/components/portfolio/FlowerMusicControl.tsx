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
      }
    };

    const onLoaded = (e: Event) => {
      const detail = (e as CustomEvent<{ isLoaded?: boolean }>).detail;
      if (typeof detail?.isLoaded === "boolean") {
        setIsPortfolioLoaded(detail.isLoaded);
      }
    };

    window.addEventListener("portfolio:music-state", onMusicState);
    window.addEventListener("portfolio:loaded", onLoaded);

    // Fallback reveal in case component mounted after initial load event
    const fallbackTimer = window.setTimeout(() => {
      setIsPortfolioLoaded(true);
    }, 2500);

    return () => {
      window.removeEventListener("portfolio:music-state", onMusicState);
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

  const triggerPetalRain = useCallback(() => {
    const now = performance.now();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const spawned: FallingPetal[] = [];

    // 1. Full-page Cinematic Petal Rain drifting down from above across the current scene
    const rainCount = vw < 640 ? 28 : 46;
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

    // 2. Delicate radial burst of petals swirling directly out from the clicked flower button
    const rect = buttonRef.current?.getBoundingClientRect();
    if (rect) {
      const originX = rect.left + rect.width / 2;
      const originY = rect.top + rect.height / 2;
      for (let j = 0; j < 10; j++) {
        const angle = -Math.PI * (0.15 + Math.random() * 0.85);
        const speed = 2.2 + Math.random() * 3.2;
        spawned.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed - 0.8,
          vy: Math.sin(angle) * speed - 1.2,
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
  }, [startPetalAnimationLoop]);

  const handleFlowerClick = () => {
    window.dispatchEvent(new CustomEvent("portfolio:toggle-music"));
    triggerPetalRain();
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
        className="pointer-events-none fixed inset-0 z-[85] h-screen w-screen"
      />

      {/* Persistent Bottom-Right Rotating Flower Music Button (Placed cleanly over the former Gemini watermark corner on every scene) */}
      <button
        ref={buttonRef}
        type="button"
        onClick={handleFlowerClick}
        aria-label={isPlaying ? "Pause background music" : "Play background music"}
        title={isPlaying ? "Music On · Click to Pause & Rain Petals" : "Music Off · Click to Play & Rain Petals"}
        className={`flower-music-btn group fixed z-[90] flex cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 outline-none transition-transform duration-300 ${
          clickPulse ? "scale-125" : "hover:scale-110 active:scale-95"
        }`}
      >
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
          right: clamp(18px, 2.6vw, 34px);
          bottom: clamp(16px, 2.6vh, 30px);
          width: clamp(46px, 4.1vw, 56px);
          height: clamp(46px, 4.1vw, 56px);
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

        @media (max-width: 767px) {
          .flower-music-btn {
            right: 14px;
            bottom: 74px;
            width: 44px;
            height: 44px;
          }
        }
      `}</style>
    </>
  );
}
