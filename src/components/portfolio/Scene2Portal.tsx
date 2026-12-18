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
import { ThreeLettersShowcase } from "./ThreeLettersShowcase";

gsap.registerPlugin(ScrollTrigger);

// Scene 2 scrubs cleanly through frames 1..165 (skipping raw tail specks), so we only load 166 frames
const ACTIVE_SCENE2_FRAMES = 166;

export function Scene2Portal() {
  const pinHostRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const portalLayerRef = useRef<HTMLDivElement>(null);
  const lettersLayerRef = useRef<HTMLDivElement>(null);
  const whiteBloomRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  const [isReadyForPin, setIsReadyForPin] = useState(false);
  const frameImagesRef = useRef<HTMLImageElement[]>([]);
  const targetFrameRef = useRef(1);
  const currentDrawnFrameRef = useRef(1);
  const lastRenderedFrameRef = useRef(-1);

  const renderFrame = useCallback((frameNum: number) => {
    drawCoverFrame(canvasRef.current, frameImagesRef.current, frameNum, 0.5);
  }, []);

  // 1. Staggered Preload: Fetch Frame #1 immediately for poster, then stream remaining frames
  // right after Hero finishes so browsers never hit ERR_INSUFFICIENT_RESOURCES!
  useEffect(() => {
    const controller = new AbortController();
    let startedFullPool = false;

    syncCanvasDpr(canvasRef.current);

    // Immediately grab Frame #1 alone so Scene 2 canvas is valid & ready to pin from second 0
    preloadFramesPool({
      totalFrames: 1,
      concurrency: 1,
      signal: controller.signal,
      buildUrl: () => `/frames-scene2/frame_0001.webp?v=2`,
      onFirstFrameReady: (imgs) => {
        if (imgs[0]) {
          frameImagesRef.current[0] = imgs[0];
          syncCanvasDpr(canvasRef.current);
          drawCoverFrame(canvasRef.current, frameImagesRef.current, 1, 0.5);
        }
      },
    });

    const startScene2Pool = () => {
      if (startedFullPool || controller.signal.aborted) return;
      startedFullPool = true;
      setIsReadyForPin(true);
      const stride = getOptimalFrameStride();

      preloadFramesPool({
        totalFrames: ACTIVE_SCENE2_FRAMES,
        concurrency: stride > 1 ? 10 : 14,
        frameStride: stride,
        signal: controller.signal,
        buildUrl: (i) => `/frames-scene2/frame_${String(i).padStart(4, "0")}.webp?v=2`,
        onFirstFrameReady: (imgs) => {
          frameImagesRef.current = imgs;
          renderFrame(Math.round(currentDrawnFrameRef.current));
        },
        onProgress: () => {
          // Progressive update allows smooth scrubbing even while tail frames finish
        },
      }).then((imgs) => {
        if (controller.signal.aborted) return;
        frameImagesRef.current = imgs;
        renderFrame(Math.round(currentDrawnFrameRef.current));
        window.dispatchEvent(new CustomEvent("portfolio:scene2-frames-ready"));
      });
    };

    window.addEventListener("portfolio:hero-frames-ready", startScene2Pool, { once: true });
    // Safety fallback in case Hero event already fired before mount
    const fallbackTimer = window.setTimeout(startScene2Pool, 3500);

    return () => {
      controller.abort();
      window.removeEventListener("portfolio:hero-frames-ready", startScene2Pool);
      window.clearTimeout(fallbackTimer);
    };
  }, [renderFrame]);

  // 2. Render Loop with LERP for Butter-Smooth Scrubbing
  useEffect(() => {
    if (!isReadyForPin) return;

    let animId: number;
    const tick = () => {
      const diff = targetFrameRef.current - currentDrawnFrameRef.current;
      if (Math.abs(diff) > 0.01) {
        currentDrawnFrameRef.current += diff * 0.18;
        const rounded = Math.min(
          ACTIVE_SCENE2_FRAMES,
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

  // 3. GSAP ScrollTrigger Pinning (refreshPriority: 2) inside React-Safe Outer Wrapper (gsap.context)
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
        id: "scene2-about",
        trigger: containerRef.current,
        start: () => getStageScrollTriggerStart(),
        end: () => (window.innerWidth < 768 ? "+=3000" : "+=5600"),
        pin: true,
        pinSpacer: pinHostRef.current,
        anticipatePin: 1,
        scrub: 0.4,
        refreshPriority: 2,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const p = self.progress;
          const portalProgress = Math.min(1, p / 0.58);
          targetFrameRef.current = 1 + portalProgress * 164;

          const overlay = overlayRef.current;
          const heading = headingRef.current;
          const body = bodyRef.current;
          const portalLayer = portalLayerRef.current;
          const whiteBloom = whiteBloomRef.current;

          if (overlay && heading && body) {
            if (portalProgress < 0.15) {
              const factor = portalProgress / 0.15;
              heading.style.opacity = `${factor}`;
              heading.style.transform = `translateY(${(1 - factor) * 35}px)`;

              body.style.opacity = `${factor}`;
              body.style.transform = `translateY(${(1 - factor) * 20}px)`;
              body.style.filter = `blur(${(1 - factor) * 8}px)`;

              overlay.style.opacity = "1";
              overlay.style.transform = "none";
              overlay.style.filter = "none";
            } else if (portalProgress >= 0.15 && portalProgress < 0.3) {
              heading.style.opacity = "1";
              heading.style.transform = "translateY(0)";

              body.style.opacity = "1";
              body.style.transform = "translateY(0)";
              body.style.filter = "none";

              overlay.style.opacity = "1";
              overlay.style.transform = "none";
              overlay.style.filter = "none";
            } else if (portalProgress >= 0.3 && portalProgress <= 0.44) {
              const exitFactor = (portalProgress - 0.3) / (0.44 - 0.3);
              overlay.style.opacity = `${1 - exitFactor}`;
              overlay.style.transform = `translateX(-${exitFactor * 70}px) scale(${1 + exitFactor * 0.08})`;
              overlay.style.filter = `blur(${exitFactor * 12}px)`;
            } else {
              overlay.style.opacity = "0";
              overlay.style.filter = "blur(14px)";
            }
          }

          if (whiteBloom) {
            if (p < 0.4) {
              whiteBloom.style.opacity = "0";
            } else if (p >= 0.4 && p <= 0.56) {
              const bloomFactor = (p - 0.4) / (0.56 - 0.4);
              whiteBloom.style.opacity = `${Math.min(1, bloomFactor)}`;
            } else {
              whiteBloom.style.opacity = "1";
            }
          }

          if (portalLayer) {
            if (p <= 0.6) {
              portalLayer.style.opacity = "1";
              portalLayer.style.visibility = "visible";
              portalLayer.style.pointerEvents = "auto";
            } else if (p > 0.6 && p < 0.78) {
              const dissolve = (p - 0.6) / (0.78 - 0.6);
              portalLayer.style.opacity = `${1 - dissolve}`;
              portalLayer.style.visibility = "visible";
              portalLayer.style.pointerEvents = dissolve > 0.25 ? "none" : "auto";
            } else {
              portalLayer.style.opacity = "0";
              portalLayer.style.visibility = "hidden";
              portalLayer.style.pointerEvents = "none";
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
    <div id="about" ref={pinHostRef} className="relative w-full">
      <div
        ref={containerRef}
        className="portfolio-stage-screen relative w-full overflow-hidden bg-[#140e08]"
      >
        <div className="portfolio-laptop-frame bg-[#140e08]">
          {/* Base Layer: Block 3 (ThreeLettersShowcase) */}
          <div ref={lettersLayerRef} className="absolute inset-0 z-10 h-full w-full">
            <ThreeLettersShowcase />
          </div>

      {/* Top Portal Layer: Scene 2 Field Door Canvas + About Me + Pure Whiteout Bloom */}
      <div
        ref={portalLayerRef}
        className="absolute inset-0 z-30 h-full w-full overflow-hidden bg-[#1F4072]"
      >
        <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full object-cover" />

        {/* Pure Radiant White Bloom Veil */}
        <div
          ref={whiteBloomRef}
          className="pointer-events-none absolute inset-0 z-20"
          style={{
            background:
              "radial-gradient(circle at center, #FFFFFF 0%, #FFFDF8 75%, #FFFFFF 100%)",
            opacity: 0,
          }}
        />

        {/* About Me Overlay — High-contrast mobile card scrim over pale sky, pure floating editorial text on desktop */}
        <div
          ref={overlayRef}
          className="pointer-events-none absolute left-3.5 right-3.5 top-[72px] z-30 rounded-2xl bg-[#0D1726]/48 p-4 backdrop-blur-[3px] md:left-[7%] md:right-auto md:top-[18%] md:max-w-[560px] md:rounded-none md:bg-transparent md:p-7 md:backdrop-blur-none 2xl:max-w-[780px]"
        >
          <div className="overflow-hidden">
            <h2
              ref={headingRef}
              className="mb-2 font-bold italic tracking-tight text-[#FFFDF9] sm:mb-4"
              style={{
                fontFamily: "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
                fontSize: "clamp(2.1rem, 5.2vw, 6.2rem)",
                lineHeight: 1.05,
                textShadow: "0 4px 24px rgba(0, 0, 0, 0.55), 0 2px 8px rgba(0, 0, 0, 0.7)",
              }}
            >
              About Me
            </h2>
          </div>

          <div ref={bodyRef}>
            <p
              className="leading-relaxed text-[#F8F6F0]"
              style={{
                fontFamily: "'Bloryn', sans-serif, -apple-system",
                fontSize: "clamp(0.96rem, 1.42vw, 1.85rem)",
                lineHeight: 1.56,
                textShadow: "0 2px 14px rgba(0, 0, 0, 0.72)",
              }}
            >
              I am <span className="font-semibold text-[#F3E5AB]">19</span> and building an{" "}
              <span className="font-semibold text-[#F3E5AB]">AI agency from zero</span> on my own
              with no team and no funding. I focus on AI automations, agentic workflows, and backend
              systems that actually{" "}
              <span className="font-semibold text-[#F3E5AB]">run in production</span> instead of just
              demos. I share the whole process in public including every build, every break, and every
              fix because showing the real struggles is the only version of this that means anything.{" "}
              <span className="font-semibold text-[#F3E5AB]">No fake hype</span>. Let&apos;s build
              something real together.
            </p>
          </div>
        </div>
      </div>
        </div>
      </div>
    </div>
  );
}
