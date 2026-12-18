interface MediaAssetEntry {
  assetPath: string;
  contentType: string;
  cacheControl: string;
}

const MEDIA_ALLOWLIST: Record<string, MediaAssetEntry> = {
  "/media/naal_naal_ve.mp3": {
    assetPath: "/audio/naal_naal_ve.mp3",
    contentType: "audio/mpeg",
    cacheControl: "public, max-age=604800",
  },
  "/media/block5-finale-clean.mp4": {
    assetPath: "/assets/block5-finale-clean.mp4",
    contentType: "video/mp4",
    cacheControl: "public, max-age=31536000, immutable",
  },
  "/media/lamp-bg.mp4": {
    assetPath: "/lamp-bg.mp4",
    contentType: "video/mp4",
    cacheControl: "public, max-age=31536000, immutable",
  },
};

type AssetsBinding = {
  fetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
};

function parseSingleByteRange(
  rangeHeader: string,
  totalBytes: number,
): { start: number; end: number } | null {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
  if (!match) return null;

  const [, rawStart, rawEnd] = match;
  if (!rawStart && !rawEnd) return null;

  // Suffix byte-range: bytes=-500
  if (!rawStart && rawEnd) {
    const suffixLen = Number(rawEnd);
    if (!Number.isFinite(suffixLen) || suffixLen <= 0) return null;
    const start = Math.max(0, totalBytes - suffixLen);
    return { start, end: totalBytes - 1 };
  }

  const start = Number(rawStart);
  const end = rawEnd ? Math.min(totalBytes - 1, Number(rawEnd)) : totalBytes - 1;
  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    start < 0 ||
    start >= totalBytes ||
    end < start
  ) {
    return null;
  }

  return { start, end };
}

/**
 * Serves allowlisted MP3/MP4 media with full RFC 9110 HTTP 206 Partial Content support so HTML5
 * `<audio>.currentTime = 67.0` seeking and Safari `<video>` streaming work seamlessly on Cloudflare
 * Workers Static Assets (which otherwise return `200 OK` without `Accept-Ranges` / `Content-Range`).
 */
export async function handlePortfolioMediaRequest(
  request: Request,
  runtimeEnv?: unknown,
): Promise<Response> {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Method Not Allowed", {
      status: 405,
      headers: { Allow: "GET, HEAD" },
    });
  }

  const url = new URL(request.url);
  const entry = MEDIA_ALLOWLIST[url.pathname];
  if (!entry) {
    return new Response("Not Found", { status: 404 });
  }

  const assetsBinding =
    runtimeEnv &&
    typeof runtimeEnv === "object" &&
    "ASSETS" in runtimeEnv &&
    typeof (runtimeEnv as { ASSETS?: AssetsBinding }).ASSETS?.fetch === "function"
      ? (runtimeEnv as { ASSETS: AssetsBinding }).ASSETS
      : null;

  // Local Vite dev server serves static files natively with 206 Partial Content
  if (!assetsBinding) {
    return Response.redirect(new URL(`${entry.assetPath}${url.search}`, request.url), 302);
  }

  const assetUrl = new URL(entry.assetPath, request.url);
  const assetRes = await assetsBinding.fetch(
    new Request(assetUrl.toString(), {
      method: "GET",
      headers: { "Accept-Encoding": "identity" },
    }),
  );

  if (!assetRes.ok) {
    return new Response("Media Asset Unavailable", { status: assetRes.status });
  }

  const fullBuffer = await assetRes.arrayBuffer();
  const totalBytes = fullBuffer.byteLength;
  const rangeHeader = request.headers.get("range");

  if (request.method === "HEAD") {
    return new Response(null, {
      status: 200,
      headers: {
        "Content-Type": entry.contentType,
        "Content-Length": String(totalBytes),
        "Accept-Ranges": "bytes",
        "Cache-Control": entry.cacheControl,
      },
    });
  }

  if (rangeHeader) {
    const parsed = parseSingleByteRange(rangeHeader, totalBytes);
    if (!parsed) {
      return new Response("Range Not Satisfiable", {
        status: 416,
        headers: {
          "Content-Range": `bytes */${totalBytes}`,
          "Accept-Ranges": "bytes",
        },
      });
    }

    const slice = new Uint8Array(fullBuffer, parsed.start, parsed.end - parsed.start + 1);
    return new Response(slice, {
      status: 206,
      headers: {
        "Content-Type": entry.contentType,
        "Content-Length": String(slice.byteLength),
        "Content-Range": `bytes ${parsed.start}-${parsed.end}/${totalBytes}`,
        "Accept-Ranges": "bytes",
        "Cache-Control": entry.cacheControl,
      },
    });
  }

  return new Response(fullBuffer, {
    status: 200,
    headers: {
      "Content-Type": entry.contentType,
      "Content-Length": String(totalBytes),
      "Accept-Ranges": "bytes",
      "Cache-Control": entry.cacheControl,
    },
  });
}
