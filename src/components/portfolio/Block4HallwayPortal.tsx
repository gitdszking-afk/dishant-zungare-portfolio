import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  drawCoverFrame,
  getOptimalFrameStride,
  getStageScrollTriggerStart,
  preloadFramesPool,
  syncCanvasDpr,
} from "@/lib/frame-preloader";
import { Block5FinaleContact } from "./Block5FinaleContact";

gsap.registerPlugin(ScrollTrigger);

const TOTAL_BLOCK4_FRAMES = 262;

export function Block4HallwayPortal() {
  const pinHostRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const hallwayLayerRef = useRef<HTMLDivElement>(null);
  const whiteoutOverlayRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [isReadyForPin, setIsReadyForPin] = useState(false);
  const [isBlock5Active, setIsBlock5Active] = useState(false);

  const frameImagesRef = useRef<HTMLImageElement[]>([]);
  const targetFrameRef = useRef(1);
  const currentDrawnFrameRef = useRef(1);
  const lastRenderedFrameRef = useRef(-1);
  const block5TriggeredRef = useRef(false);

  const renderFrame = useCallback((frameNum: number) => {
    drawCoverFrame(canvasRef.current, frameImagesRef.current, frameNum, 0.5);
  }, []);

  // 1. Staggered Preload: Grab Frame #1 immediately so canvas is valid, pin right when Hero unlocks,
  // and stream all 262 frames right after Scene 2 finishes (zero ERR_INSUFFICIENT_RESOURCES, zero broken drawImage crash!)
  useEffect(() => {
    const controller = new AbortController();
    let startedPool = false;

    syncCanvasDpr(canvasRef.current);

    preloadFramesPool({
      totalFrames: 1,
      concurrency: 1,
      signal: controller.signal,
      buildUrl: () => `/frames-block4/frame_0001.webp`,
      onFirstFrameReady: (imgs) => {
        if (imgs[0]) {
          frameImagesRef.current[0] = imgs[0];
          syncCanvasDpr(canvasRef.current);
          drawCoverFrame(canvasRef.current, frameImagesRef.current, 1, 0.5);
        }
      },
    });

    const enablePin = () => {
      if (!controller.signal.aborted) {
        setIsReadyForPin(true);
      }
    };

    const startBlock4Pool = () => {
      if (startedPool || controller.signal.aborted) return;
      startedPool = true;
      setIsReadyForPin(true);
      const stride = getOptimalFrameStride();

      preloadFramesPool({
        totalFrames: TOTAL_BLOCK4_FRAMES,
        concurrency: stride > 1 ? 10 : 14,
        frameStride: stride,
        signal: controller.signal,
        buildUrl: (i) => `/frames-block4/frame_${String(i).padStart(4, "0")}.webp`,
        onFirstFrameReady: (imgs) => {
          frameImagesRef.current = imgs;
          renderFrame(Math.round(currentDrawnFrameRef.current));
        },
      }).then((imgs) => {
        if (controller.signal.aborted) return;
        frameImagesRef.current = imgs;
        renderFrame(Math.round(currentDrawnFrameRef.current));
      });
    };

    window.addEventListener("portfolio:hero-frames-ready", enablePin, { once: true });
    window.addEventListener("portfolio:scene2-frames-ready", startBlock4Pool, { once: true });
    const pinFallback = window.setTimeout(enablePin, 3600);
    const poolFallback = window.setTimeout(startBlock4Pool, 6500);

    return () => {
      controller.abort();
      window.removeEventListener("portfolio:hero-frames-ready", enablePin);
      window.removeEventListener("portfolio:scene2-frames-ready", startBlock4Pool);
      window.clearTimeout(pinFallback);
      window.clearTimeout(poolFallback);
    };
  }, [renderFrame]);

  // 2. Render Loop with LERP for Smooth Scrubbing
  useEffect(() => {
    if (!isReadyForPin) return;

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
        } else if (lastRenderedFrameRef.current === -1) {
          renderFrame(1);
          lastRenderedFrameRef.current = 1;
        }
      }
      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [isReadyForPin, renderFrame]);

  // 3. GSAP ScrollTrigger Pinning (refreshPriority: 1) inside React-Safe Outer Wrapper (gsap.context)
  useEffect(() => {
    if (!isReadyForPin || !containerRef.current || !pinHostRef.current) return;

    let lastW = window.innerWidth;
    let lastH = window.innerHeight;

    const syncStage = () => {
      syncCanvasDpr(canvasRef.current);
      renderFrame(Math.round(currentDrawnFrameRef.current));
    };

    const handleResize = () => {
      const nextW = window.innerWidth;
      const nextH = window.innerHeight;
      if (Math.abs(nextW - lastW) < 2 && nextW < 768 && Math.abs(nextH - lastH) < 160) {
        return;
      }
      lastW = nextW;
      lastH = nextH;
      syncStage();
    };

    const handleOrientationChange = () => {
      window.setTimeout(() => {
        lastW = window.innerWidth;
        lastH = window.innerHeight;
        syncStage();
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
        end: () => (window.innerWidth < 768 ? "+=2100" : "+=4200"),
        pin: true,
        pinSpacer: pinHostRef.current,
        anticipatePin: 1,
        scrub: 0.4,
        refreshPriority: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const p = self.progress;

          // 0% -> 92% scrubs through all 262 frames of the Hallway & Paper Boats corridor
          const scrubProgress = Math.min(1, p / 0.92);
          targetFrameRef.current = 1 + scrubProgress * (TOTAL_BLOCK4_FRAMES - 1);

          const whiteout = whiteoutOverlayRef.current;
          const hallwayLayer = hallwayLayerRef.current;

          // Build pure #FFFDF9 whiteout overlay between 82% and 92%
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

          // Seamless Whiteout Handoff (90% - 98%) & Instant Reversible Scroll-Back (no CSS transition lag!)
          if (hallwayLayer) {
            if (p < 0.9) {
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
              const dissolve = Math.min(1, (p - 0.9) / (0.98 - 0.9));
              hallwayLayer.style.opacity = `${1 - dissolve}`;
              hallwayLayer.style.visibility = dissolve >= 0.99 ? "hidden" : "visible";
              hallwayLayer.style.pointerEvents = "none";
            }
          }
        },
      });
    }, pinHostRef);

    ScrollTrigger.sort();
    ScrollTrigger.refresh();

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("orientationchange", handleOrientationChange);
      ctx.revert();
    };
  }, [isReadyForPin, renderFrame]);

  return (
    <div id="hallway-portal" ref={pinHostRef} className="relative w-full">
      <div
        ref={containerRef}
        className="portfolio-stage-screen relative w-full overflow-hidden bg-[#0A0C10]"
      >
        <div className="portfolio-laptop-frame bg-[#0A0C10]">
          {/* Base Layer: Block 5 (Finale Video + Transparent Right-Corner Contact Hub) */}
          <div className="absolute inset-0 z-10 h-full w-full">
            <Block5FinaleContact isActive={isBlock5Active} />
          </div>

      {/* Top Portal Layer: Block 4 Hallway & Paper Boats Canvas (No CSS opacity transition fighting GSAP scrub!) */}
      <div
        ref={hallwayLayerRef}
        className="absolute inset-0 z-30 h-full w-full overflow-hidden bg-[#0A0C10]"
      >
        <canvas
          ref={canvasRef}
          className="absolute inset-0 block h-full w-full object-cover"
          style={{ transform: "scale(1.04)" }}
        />

        {/* Pure White Transition Overlay (#FFFDF9) at 82%–100% Scroll */}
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
      </div>
    </div>
  );
}
