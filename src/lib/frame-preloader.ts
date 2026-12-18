/**
 * Controlled-concurrency frame loader & crash-proof Canvas 2D cover renderer.
 *
 * Prevents Chromium/Comet `net::ERR_INSUFFICIENT_RESOURCES` (caused by firing 800+ simultaneous
 * `new Image()` requests on page mount) and prevents `DOMException: InvalidStateError` when
 * `ctx.drawImage()` is called on an incomplete or broken `HTMLImageElement`.
 */

export interface PreloadFramesOptions {
  totalFrames: number;
  buildUrl: (frameNumber: number) => string;
  concurrency?: number;
  maxRetries?: number;
  frameStride?: number;
  signal?: AbortSignal;
  onFirstFrameReady?: (images: HTMLImageElement[]) => void;
  onProgress?: (loadedCount: number, totalFrames: number) => void;
}

/**
 * Uses every 2nd frame on narrow/low-memory mobile phones (cutting RAM & download size by 50%
 * while keeping 60fps nearest-frame scrubbing) and every single frame on tablets/desktops.
 */
export function getOptimalFrameStride(): number {
  if (typeof window === "undefined") return 1;
  const deviceMem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  if (window.innerWidth < 768 || (typeof deviceMem === "number" && deviceMem <= 4)) {
    return 2;
  }
  return 1;
}

export function isDrawableImage(img: HTMLImageElement | undefined | null): img is HTMLImageElement {
  return Boolean(img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0);
}

/**
 * Finds the requested 1-based frame, or falls back outward (±1, ±2, ...) to the nearest
 * already-decoded valid frame so the canvas never flashes blank or throws `InvalidStateError`.
 */
export function findNearestDrawableFrame(
  images: HTMLImageElement[],
  targetFrameNumber: number,
): HTMLImageElement | null {
  const len = images.length;
  if (len === 0) return null;

  const baseIdx = Math.min(len - 1, Math.max(0, Math.round(targetFrameNumber) - 1));
  const exact = images[baseIdx];
  if (isDrawableImage(exact)) return exact;

  for (let offset = 1; offset < len; offset++) {
    const prevIdx = baseIdx - offset;
    if (prevIdx >= 0 && isDrawableImage(images[prevIdx])) {
      return images[prevIdx] ?? null;
    }
    const nextIdx = baseIdx + offset;
    if (nextIdx < len && isDrawableImage(images[nextIdx])) {
      return images[nextIdx] ?? null;
    }
  }

  return null;
}

/**
 * Safely draws a frame onto a full-viewport high-DPI 2D canvas with `object-fit: cover` math.
 * Wrapped in strict image-validity checks + `try/catch` so a broken image can NEVER crash React.
 */
export function drawCoverFrame(
  canvas: HTMLCanvasElement | null,
  images: HTMLImageElement[],
  frameNumber: number,
  verticalAlignRatio = 0.5,
): boolean {
  if (!canvas) return false;
  const img = findNearestDrawableFrame(images, frameNumber);
  if (!img) return false;

  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return false;

  const rect = canvas.getBoundingClientRect();
  const w = rect.width || canvas.clientWidth || window.innerWidth;
  const h = rect.height || canvas.clientHeight || window.innerHeight;
  if (w <= 0 || h <= 0) return false;

  const imgW = img.naturalWidth;
  const imgH = img.naturalHeight;
  if (imgW <= 0 || imgH <= 0) return false;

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
    offY = (h - renderH) * verticalAlignRatio;
  } else {
    renderH = h;
    renderW = h * imgRatio;
    offX = (w - renderW) / 2;
    offY = 0;
  }

  try {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(img, offX, offY, renderW, renderH);
    return true;
  } catch {
    return false;
  }
}

export function syncCanvasDpr(canvas: HTMLCanvasElement | null): void {
  if (!canvas) return;
  const parent = canvas.parentElement;
  const rect = parent?.getBoundingClientRect() ?? canvas.getBoundingClientRect();
  const w = rect.width || window.innerWidth;
  const h = rect.height || window.innerHeight;
  if (w <= 0 || h <= 0) return;

  // Preserve full native retina clarity (up to 3x on mobile/tablets/HiDPI laptops & 4K projectors)
  // while capping backing texture dimensions at 4K UHD (3840px) to stay GPU-memory safe
  const rawDpr = Math.min(window.devicePixelRatio || 1, 3);
  const maxDimensionScale = Math.min(3840 / w, 2400 / h);
  const effectiveDpr = Math.max(1, Math.min(rawDpr, maxDimensionScale));

  const targetW = Math.max(1, Math.round(w * effectiveDpr));
  const targetH = Math.max(1, Math.round(h * effectiveDpr));

  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  const ctx = canvas.getContext("2d", { alpha: false });
  if (ctx) {
    ctx.setTransform(targetW / w, 0, 0, targetH / h, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
  }
}

function loadSingleImageWithRetry(
  url: string,
  maxRetries: number,
  signal?: AbortSignal,
): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (signal?.aborted) {
      resolve(null);
      return;
    }

    let attempt = 0;

    const tryLoad = () => {
      if (signal?.aborted) {
        resolve(null);
        return;
      }

      const img = new Image();
      img.decoding = "async";

      img.onload = () => {
        if (img.naturalWidth > 0 && img.naturalHeight > 0) {
          resolve(img);
        } else if (attempt < maxRetries) {
          attempt++;
          window.setTimeout(tryLoad, 150 * attempt);
        } else {
          resolve(null);
        }
      };

      img.onerror = () => {
        if (attempt < maxRetries && !signal?.aborted) {
          attempt++;
          const sep = url.includes("?") ? "&" : "?";
          img.onload = null;
          img.onerror = null;
          window.setTimeout(() => {
            if (signal?.aborted) {
              resolve(null);
              return;
            }
            const retryImg = new Image();
            retryImg.decoding = "async";
            retryImg.onload = () =>
              resolve(retryImg.naturalWidth > 0 ? retryImg : null);
            retryImg.onerror = () => {
              if (attempt < maxRetries) {
                attempt++;
                tryLoad();
              } else {
                resolve(null);
              }
            };
            retryImg.src = `${url}${sep}retry=${attempt}`;
          }, 180 * attempt);
        } else {
          resolve(null);
        }
      };

      img.src = url;
    };

    tryLoad();
  });
}

/**
 * Loads `totalFrames` using a bounded worker pool (`concurrency` default 16) so browsers
 * never drop image requests with `ERR_INSUFFICIENT_RESOURCES`. Always loads Frame #1 first.
 */
export async function preloadFramesPool({
  totalFrames,
  buildUrl,
  concurrency = 16,
  maxRetries = 2,
  frameStride = 1,
  signal,
  onFirstFrameReady,
  onProgress,
}: PreloadFramesOptions): Promise<HTMLImageElement[]> {
  const images: HTMLImageElement[] = new Array(totalFrames);
  const stride = Math.max(1, Math.floor(frameStride));

  const framesToLoad: number[] = [];
  for (let f = 2; f <= totalFrames; f++) {
    if (stride === 1 || (f - 1) % stride === 0 || f === totalFrames) {
      framesToLoad.push(f);
    }
  }
  const totalScheduled = 1 + framesToLoad.length;
  let completed = 0;

  // 1. Always fetch Frame #1 immediately so the stage has an instant valid poster frame
  const firstImg = await loadSingleImageWithRetry(buildUrl(1), maxRetries, signal);
  if (firstImg) {
    images[0] = firstImg;
  }
  completed = 1;
  onProgress?.(completed, totalScheduled);
  if (firstImg) {
    onFirstFrameReady?.(images);
  }

  if (framesToLoad.length === 0 || signal?.aborted) {
    return images;
  }

  // 2. Stream remaining scheduled frames with bounded concurrency
  let queueIdx = 0;
  const workerCount = Math.min(concurrency, framesToLoad.length);

  const runWorker = async () => {
    while (queueIdx < framesToLoad.length && !signal?.aborted) {
      const current = framesToLoad[queueIdx++]!;
      const loaded = await loadSingleImageWithRetry(buildUrl(current), maxRetries, signal);
      if (loaded) {
        images[current - 1] = loaded;
      }
      completed++;
      onProgress?.(completed, totalScheduled);
    }
  };

  await Promise.all(Array.from({ length: workerCount }, () => runWorker()));
  return images;
}

/**
 * Returns true when running in Portrait Desktop Mode (wide 16:10 layout rendered on a vertical
 * phone/tablet screen via "Desktop site" or portrait desktop window).
 */
export function isPortraitDesktopMode(): boolean {
  if (typeof window === "undefined") return false;
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (w <= 0 || h <= 0) return false;
  const isPortraitRatio = w / h <= 10 / 11;
  if (!isPortraitRatio) return false;
  return (
    w >= 900 ||
    document.documentElement.getAttribute("data-desktop-mode-touch") === "true"
  );
}

/**
 * Pins landscape stages at the vertical center when in Portrait Desktop Mode (because each stage is
 * sized to `62.5vw` instead of `100dvh` so consecutive sections transition without black gaps), and
 * pins at `top top` everywhere else.
 */
export function getStageScrollTriggerStart(): string {
  return isPortraitDesktopMode() ? "center center" : "top top";
}
