import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Block5FinaleContact } from "./Block5FinaleContact";

gsap.registerPlugin(ScrollTrigger);

const TOTAL_BLOCK4_FRAMES = 262;

export function Block4HallwayPortal() {
  const containerRef = useRef<HTMLDivElement>(null);
  const hallwayLayerRef = useRef<HTMLDivElement>(null);
  const whiteoutOverlayRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [isLoaded, setIsLoaded] = useState(false);
  const [isBlock5Active, setIsBlock5Active] = useState(false);

  const frameImagesRef = useRef<HTMLImageElement[]>([]);
  const targetFrameRef = useRef(1);
  const currentDrawnFrameRef = useRef(1);
  const lastRenderedFrameRef = useRef(-1);
  const block5TriggeredRef = useRef(false);

  // 1. Preload all 262 Hallway & Paper Boats frames
  useEffect(() => {
    let count = 0;
    const images: HTMLImageElement[] = new Array(TOTAL_BLOCK4_FRAMES);

    for (let i = 1; i <= TOTAL_BLOCK4_FRAMES; i++) {
      const num = String(i).padStart(4, "0");
      const img = new Image();
      img.src = `/frames-block4/frame_${num}.webp`;

      img.onload = img.onerror = () => {
        count++;
        if (count === 1) {
          frameImagesRef.current = images;
          renderFrame(1);
        }
        if (count >= TOTAL_BLOCK4_FRAMES) {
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

    const idx = Math.min(TOTAL_BLOCK4_FRAMES, Math.max(1, frameNum)) - 1;
    const img = frameImagesRef.current[idx];
    if (!img || !img.complete) return;

    const w = window.innerWidth;
    const h = window.innerHeight;

    ctx.clearRect(0, 0, w, h);

    const imgW = img.naturalWidth || 1920;
    const imgH = img.naturalHeight || 1080;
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
      offY = (h - renderH) / 2;
    } else {
      renderH = h;
      renderW = h * imgRatio;
      offX = (w - renderW) / 2;
      offY = 0;
    }

    ctx.drawImage(img, offX, offY, renderW, renderH);
  };

  // 3. Render Loop with LERP for Smooth Scrubbing
  useEffect(() => {
    if (!isLoaded) return;

    let animId: number;
    const tick = () => {
      const diff = targetFrameRef.current - currentDrawnFrameRef.current;
      if (Math.abs(diff) > 0.01) {
        currentDrawnFrameRef.current += diff * 0.2;
        const rounded = Math.min(
          TOTAL_BLOCK4_FRAMES,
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
  }, [isLoaded]);

  // 4. GSAP ScrollTrigger Pinning (420vh) & 92%–100% Pure Whiteout (#FFFDF9) Handoff into Block 5
  useEffect(() => {
    if (!isLoaded || !containerRef.current) return;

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

    const trigger = ScrollTrigger.create({
      trigger: containerRef.current,
      start: "top top",
      end: "+=4200",
      pin: true,
      anticipatePin: 1,
      scrub: 0.4,
      onUpdate: (self) => {
        const p = self.progress;

        // 0% -> 92% scrubs through all 262 frames of the Hallway & Paper Boats corridor
        const scrubProgress = Math.min(1, p / 0.92);
        targetFrameRef.current = 1 + scrubProgress * (TOTAL_BLOCK4_FRAMES - 1);

        const whiteout = whiteoutOverlayRef.current;
        const hallwayLayer = hallwayLayerRef.current;

        // Build pure #FFFDF9 whiteout overlay between 82% and 92% as doorway light fills 100% of screen
        if (whiteout) {
          if (p < 0.82) {
            whiteout.style.opacity = "0";
          } else if (p >= 0.82 && p <= 0.92) {
            const wFactor = (p - 0.82) / (0.92 - 0.82);
            whiteout.style.opacity = `${Math.min(1, wFactor)}`;
          } else {
            whiteout.style.opacity = "1";
          }
        }

        // Seamless Whiteout Handoff (92% - 100%): Cross-dissolve over 700ms directly into Block 5
        // Also cleanly fades out the background song on entering Block 5 so the Labrador barking plays clearly!
        if (hallwayLayer) {
          if (p < 0.90) {
            if (block5TriggeredRef.current && p < 0.85) {
              block5TriggeredRef.current = false;
              setIsBlock5Active(false);
              window.dispatchEvent(new CustomEvent("portfolio:leave-finale"));
            }
            hallwayLayer.style.opacity = "1";
            hallwayLayer.style.visibility = "visible";
            hallwayLayer.style.pointerEvents = "auto";
          } else {
            if (!block5TriggeredRef.current) {
              block5TriggeredRef.current = true;
              setIsBlock5Active(true);
              window.dispatchEvent(new CustomEvent("portfolio:enter-finale"));
            }
            const dissolve = Math.min(1, (p - 0.90) / (0.98 - 0.90));
            hallwayLayer.style.opacity = `${1 - dissolve}`;
            hallwayLayer.style.visibility = dissolve >= 0.99 ? "hidden" : "visible";
            hallwayLayer.style.pointerEvents = "none";
          }
        }
      },
    });

    return () => {
      window.removeEventListener("resize", handleResize);
      trigger.kill(true);
    };
  }, [isLoaded]);

  return (
    <div
      id="hallway-portal"
      ref={containerRef}
      className="relative h-screen w-full overflow-hidden bg-[#0A0C10]"
    >
      {/* Base Layer: Block 5 (Finale Video + Transparent Right-Corner Contact Hub) */}
      <div className="absolute inset-0 z-10 h-full w-full">
        <Block5FinaleContact isActive={isBlock5Active} />
      </div>

      {/* Top Portal Layer: Block 4 Hallway & Paper Boats Canvas (ZERO Text Overlays) */}
      <div
        ref={hallwayLayerRef}
        className="absolute inset-0 z-30 h-full w-full overflow-hidden bg-[#0A0C10] transition-opacity duration-700"
      >
        <canvas
          ref={canvasRef}
          className="absolute inset-0 block h-full w-full object-cover"
          style={{ transform: "scale(1.04)" }}
        />

        {/* Pure White Transition Overlay (#FFFDF9) at 92%–100% Scroll */}
        <div
          ref={whiteoutOverlayRef}
          className="pointer-events-none absolute inset-0 z-20"
          style={{
            backgroundColor: "#FFFDF9",
            opacity: 0,
          }}
        />
      </div>
    </div>
  );
}
