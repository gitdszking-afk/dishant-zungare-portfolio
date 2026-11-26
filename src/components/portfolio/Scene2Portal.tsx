import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ThreeLettersShowcase } from "./ThreeLettersShowcase";

gsap.registerPlugin(ScrollTrigger);

const TOTAL_SCENE2_FRAMES = 240;

export function Scene2Portal() {
  const containerRef = useRef<HTMLDivElement>(null);
  const portalLayerRef = useRef<HTMLDivElement>(null);
  const lettersLayerRef = useRef<HTMLDivElement>(null);
  const whiteBloomRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  const [isLoaded, setIsLoaded] = useState(false);
  const frameImagesRef = useRef<HTMLImageElement[]>([]);
  const targetFrameRef = useRef(1);
  const currentDrawnFrameRef = useRef(1);
  const lastRenderedFrameRef = useRef(-1);

  // 1. Preload Scene 2 Frames
  useEffect(() => {
    let count = 0;
    const images: HTMLImageElement[] = new Array(TOTAL_SCENE2_FRAMES);

    for (let i = 1; i <= TOTAL_SCENE2_FRAMES; i++) {
      const num = String(i).padStart(4, "0");
      const img = new Image();
      img.src = `/frames-scene2/frame_${num}.webp?v=2`;

      img.onload = img.onerror = () => {
        count++;
        if (count === 1) renderFrame(1);
        if (count >= TOTAL_SCENE2_FRAMES) {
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

    const idx = Math.min(TOTAL_SCENE2_FRAMES, Math.max(1, frameNum)) - 1;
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

  // 3. Render Loop with LERP for Butter-Smooth Scrubbing
  useEffect(() => {
    if (!isLoaded) return;

    let animId: number;
    const tick = () => {
      const diff = targetFrameRef.current - currentDrawnFrameRef.current;
      if (Math.abs(diff) > 0.01) {
        currentDrawnFrameRef.current += diff * 0.18;
        const rounded = Math.min(TOTAL_SCENE2_FRAMES, Math.max(1, Math.round(currentDrawnFrameRef.current)));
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

  // 4. GSAP ScrollTrigger Pinning & About Me Scroll Choreography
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

    // Unified Pinned Stage for Scene 2 (Field Door) -> Pure Whiteout -> In-Place Dissolve into Block 3 (3 Letters)
    const trigger = ScrollTrigger.create({
      trigger: containerRef.current,
      start: "top top",
      end: "+=5600",
      pin: true,
      anticipatePin: 1,
      scrub: 0.4,
      onUpdate: (self) => {
        const p = self.progress;
        // 0% -> 58% of total scroll scrubs through the clean frames of Scene 2 (frames 1 -> 165, right as door opens into full light)
        const portalProgress = Math.min(1, p / 0.58);

        // Map portalProgress to frame 1 - 165 (avoids the grey-speck frames at the tail of the raw video)
        targetFrameRef.current = 1 + portalProgress * 164;

        // 5. Scroll-Synced Text Animation Choreography (relative to portalProgress):
        // 0% - 15%: Reveal heading and blur-in body copy
        // 15% - 30%: Hold crisp
        // 30% - 44%: Fly-past vanish right before the door starts opening
        // 44% - 100%: Completely hidden as door opens and whiteout starburst plays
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
          } else if (portalProgress >= 0.15 && portalProgress < 0.30) {
            heading.style.opacity = "1";
            heading.style.transform = "translateY(0)";

            body.style.opacity = "1";
            body.style.transform = "translateY(0)";
            body.style.filter = "none";

            overlay.style.opacity = "1";
            overlay.style.transform = "none";
            overlay.style.filter = "none";
          } else if (portalProgress >= 0.30 && portalProgress <= 0.44) {
            const exitFactor = (portalProgress - 0.30) / (0.44 - 0.30);
            overlay.style.opacity = `${1 - exitFactor}`;
            overlay.style.transform = `translateX(-${exitFactor * 70}px) scale(${1 + exitFactor * 0.08})`;
            overlay.style.filter = `blur(${exitFactor * 12}px)`;
          } else {
            overlay.style.opacity = "0";
            overlay.style.filter = "blur(14px)";
          }
        }

        // 6. Pure Whiteout Bloom & In-Place Full-Screen Dissolve into Dishant's Three Letters (Zero Split-Screen!)
        if (whiteBloom) {
          if (p < 0.40) {
            whiteBloom.style.opacity = "0";
          } else if (p >= 0.40 && p <= 0.56) {
            const bloomFactor = (p - 0.40) / (0.56 - 0.40);
            whiteBloom.style.opacity = `${Math.min(1, bloomFactor)}`;
          } else {
            whiteBloom.style.opacity = "1";
          }
        }

        if (portalLayer) {
          if (p <= 0.60) {
            portalLayer.style.opacity = "1";
            portalLayer.style.visibility = "visible";
            portalLayer.style.pointerEvents = "auto";
          } else if (p > 0.60 && p < 0.78) {
            const dissolve = (p - 0.60) / (0.78 - 0.60);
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

    return () => {
      window.removeEventListener("resize", handleResize);
      trigger.kill(true);
    };
  }, [isLoaded]);

  return (
    <div
      id="about"
      ref={containerRef}
      className="relative h-screen w-full overflow-hidden bg-[#140e08]"
    >
      {/* Base Layer: Block 3 (ThreeLettersShowcase) sitting 100% edge-to-edge in the exact same full-screen viewport */}
      <div ref={lettersLayerRef} className="absolute inset-0 z-10 h-full w-full">
        <ThreeLettersShowcase />
      </div>

      {/* Top Portal Layer: Scene 2 Field Door Canvas + About Me + Pure Whiteout Bloom */}
      <div
        ref={portalLayerRef}
        className="absolute inset-0 z-30 h-full w-full overflow-hidden bg-[#1F4072]"
      >
        <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full object-cover" />

        {/* Pure Radiant White Bloom Veil (Smooths final doorway flash before dissolving into Block 3) */}
        <div
          ref={whiteBloomRef}
          className="pointer-events-none absolute inset-0 z-20"
          style={{
            background:
              "radial-gradient(circle at center, #FFFFFF 0%, #FFFDF8 75%, #FFFFFF 100%)",
            opacity: 0,
          }}
        />

        {/* About Me Overlay positioned on Left Viewport (Responsive across mobile, tablet, laptop & PC) */}
        <div
          ref={overlayRef}
          className="pointer-events-none absolute left-[5vw] top-[16vh] z-30 max-w-[90vw] p-4 sm:left-[7vw] sm:top-[22vh] sm:max-w-[540px] sm:p-7"
        >
          <div className="overflow-hidden">
            <h2
              ref={headingRef}
              className="mb-4 font-bold italic tracking-tight text-[#FFFDF9]"
              style={{
                fontFamily: "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
                fontSize: "clamp(3.2rem, 5.5vw, 5.2rem)",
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
                fontSize: "clamp(1.15rem, 1.45vw, 1.4rem)",
                lineHeight: 1.7,
                textShadow: "0 2px 14px rgba(0, 0, 0, 0.6)",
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
  );
}
