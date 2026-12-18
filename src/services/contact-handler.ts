export type InquiryCategory = "Brand Deals" | "AI Client Builds" | "General";

export interface PortfolioContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
  website?: string; // Invisible honeypot field
}

export interface PortfolioContactResponse {
  ok: boolean;
  inquiryId?: string;
  category?: InquiryCategory;
  taggedSubject?: string;
  deliveryMode?:
    | "apps_script"
    | "resend"
    | "web3forms"
    | "formsubmit_direct"
    | "formsubmit_queued_activation"
    | "honeypot_dropped";
  notice?: string;
  error?: string;
}

const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const MAX_REQUESTS_PER_WINDOW = 10;
const ipSubmissionLog = new Map<string, number[]>();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/\r\n/g, "\n").trim().slice(0, maxLength);
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function classifyInquiry(subject: string, message: string): InquiryCategory {
  const combined = `${subject} ${message}`.toLowerCase();

  const brandKeywords = [
    "collab",
    "sponsor",
    "brand",
    "campaign",
    "reel",
    "youtube",
    "instagram",
    "partnership",
    "deal",
    "promotion",
    "creator",
    "video",
  ];
  if (brandKeywords.some((kw) => combined.includes(kw))) {
    return "Brand Deals";
  }

  const buildKeywords = [
    "build",
    "agent",
    "automation",
    "website",
    "saas",
    "app",
    "mvp",
    "hire",
    "project",
    "workflow",
    "developer",
    "system",
  ];
  if (buildKeywords.some((kw) => combined.includes(kw))) {
    return "AI Client Builds";
  }

  return "General";
}

function checkRateLimit(clientIp: string): boolean {
  const now = Date.now();
  const recent = (ipSubmissionLog.get(clientIp) ?? []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS,
  );
  if (recent.length >= MAX_REQUESTS_PER_WINDOW) {
    ipSubmissionLog.set(clientIp, recent);
    return false;
  }
  recent.push(now);
  ipSubmissionLog.set(clientIp, recent);
  return true;
}

async function readLocalDotEnvVar(key: string): Promise<string> {
  try {
    if (typeof process === "undefined" || !process.versions?.node) return "";
    const fs = await import("node:fs/promises");
    const path = await import("node:path");
    const envText = await fs.readFile(path.resolve(process.cwd(), ".env"), "utf8");
    for (const rawLine of envText.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith("#")) continue;
      const eqIdx = line.indexOf("=");
      if (eqIdx <= 0) continue;
      const name = line.slice(0, eqIdx).trim();
      if (name !== key) continue;
      const rawVal = line.slice(eqIdx + 1).trim();
      return rawVal.replace(/^['"]|['"]$/g, "").trim();
    }
  } catch {
    // Non-fatal in edge/serverless deployments without a local .env file
  }
  return "";
}

async function getEnvVar(key: string, runtimeEnv?: unknown): Promise<string> {
  if (runtimeEnv && typeof runtimeEnv === "object" && key in runtimeEnv) {
    const val = (runtimeEnv as Record<string, unknown>)[key];
    if (typeof val === "string" && val.trim()) return val.trim();
  }
  const cfGlobalEnv = (globalThis as { __env__?: Record<string, unknown> }).__env__;
  if (cfGlobalEnv && typeof cfGlobalEnv[key] === "string") {
    const val = (cfGlobalEnv[key] as string).trim();
    if (val) return val;
  }
  if (typeof process !== "undefined" && process.env && typeof process.env[key] === "string") {
    const val = process.env[key]?.trim();
    if (val) return val;
  }
  return await readLocalDotEnvVar(key);
}

/**
 * Pure server-side email relay — ZERO inquiry data is stored in the portfolio filesystem.
 * Every submission is validated, rate-limited, tagged as "[Sent from Portfolio]", and routed
 * directly to Gmail while keeping credentials/tokens strictly isolated on the server.
 */
export async function handlePortfolioContactRequest(
  request: Request,
  runtimeEnv?: unknown,
): Promise<Response> {
  if (request.method !== "POST") {
    return Response.json({ ok: false, error: "Method not allowed." }, { status: 405 });
  }

  const clientIp =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "local";

  if (!checkRateLimit(clientIp)) {
    return Response.json(
      { ok: false, error: "Too many messages sent recently. Please try again later." },
      { status: 429 },
    );
  }

  let body: PortfolioContactPayload;
  try {
    body = (await request.json()) as PortfolioContactPayload;
  } catch {
    return Response.json({ ok: false, error: "Invalid request payload." }, { status: 400 });
  }

  // 1. Honeypot trap — silently drop automated spam bots
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return Response.json(
      { ok: true, deliveryMode: "honeypot_dropped" } satisfies PortfolioContactResponse,
      { status: 200 },
    );
  }

  // 2. Sanitize & validate inputs
  const name = sanitizeText(body.name, 120);
  const email = sanitizeText(body.email, 160);
  const subject = sanitizeText(body.subject, 180);
  const message = sanitizeText(body.message, 5000);

  if (!name || !email || !subject || !message) {
    return Response.json(
      { ok: false, error: "Please fill out all required fields." },
      { status: 400 },
    );
  }

  if (!EMAIL_REGEX.test(email)) {
    return Response.json(
      { ok: false, error: "Please enter a valid email address." },
      { status: 400 },
    );
  }

  // 3. Classify & Tag every message clearly as Sent from Portfolio
  const category = classifyInquiry(subject, message);
  const inquiryId = `dz-${Date.now().toString(36)}`;
  const taggedSubject = `[Sent from Portfolio] [${category}] ${subject} — ${name}`;
  const receivedAtIso = new Date().toISOString();
  const receiverEmail =
    (await getEnvVar("CONTACT_RECEIVER_EMAIL", runtimeEnv)) || "dszlyrics97531@gmail.com";

  const htmlEmailBody = `
    <div style="font-family: Inter, -apple-system, BlinkMacSystemFont, sans-serif; color: #111827; max-width: 640px; line-height: 1.6;">
      <div style="background: #0A0C10; color: #F3E5AB; padding: 14px 20px; border-radius: 8px 8px 0 0; font-size: 12px; letter-spacing: 0.16em; text-transform: uppercase;">
        Sent from Portfolio · ${escapeHtml(category)}
      </div>
      <div style="border: 1px solid #E5E7EB; border-top: none; padding: 20px; border-radius: 0 0 8px 8px;">
        <p style="margin: 0 0 8px;"><strong>From:</strong> ${escapeHtml(name)} (&lt;${escapeHtml(email)}&gt;)</p>
        <p style="margin: 0 0 8px;"><strong>Category:</strong> ${escapeHtml(category)}</p>
        <p style="margin: 0 0 8px;"><strong>Subject:</strong> ${escapeHtml(subject)}</p>
        <p style="margin: 0 0 16px; color: #6B7280; font-size: 12px;"><strong>Inquiry ID:</strong> ${escapeHtml(inquiryId)} · ${escapeHtml(receivedAtIso)}</p>
        <hr style="border: none; border-top: 1px solid #E5E7EB; margin: 16px 0;" />
        <div style="white-space: pre-wrap; background: #F9FAFB; padding: 14px 16px; border-radius: 6px; border: 1px solid #F3F4F6;">${escapeHtml(message)}</div>
      </div>
    </div>
  `.trim();

  const appsScriptUrl = await getEnvVar("GOOGLE_APPS_SCRIPT_WEBHOOK_URL", runtimeEnv);
  const resendApiKey = await getEnvVar("RESEND_API_KEY", runtimeEnv);
  const web3FormsKey = await getEnvVar("WEB3FORMS_ACCESS_KEY", runtimeEnv);
  const formSubmitToken = (await getEnvVar("FORMSUBMIT_TOKEN", runtimeEnv)) || receiverEmail;

  try {
    // Priority 1: Google Apps Script Cloud Webhook (if configured)
    if (appsScriptUrl) {
      const res = await fetch(appsScriptUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        redirect: "follow",
        body: JSON.stringify({
          inquiryId,
          receivedAtIso,
          receiverEmail,
          category,
          name,
          email,
          subject,
          taggedSubject,
          message,
        }),
      });
      if (!res.ok) throw new Error(`Apps Script webhook returned ${res.status}`);
      const scriptData = (await res.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
      } | null;
      if (scriptData && scriptData.ok === false) {
        throw new Error(scriptData.error || "Apps Script returned an error.");
      }
      return Response.json({
        ok: true,
        inquiryId,
        category,
        taggedSubject,
        deliveryMode: "apps_script",
      } satisfies PortfolioContactResponse);
    }

    // Priority 2: Resend API (if configured)
    if (resendApiKey) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "Dishant Portfolio <onboarding@resend.dev>",
          to: [receiverEmail],
          reply_to: email,
          subject: taggedSubject,
          html: htmlEmailBody,
        }),
      });
      if (!res.ok) throw new Error(`Resend API returned ${res.status}`);
      return Response.json({
        ok: true,
        inquiryId,
        category,
        taggedSubject,
        deliveryMode: "resend",
      } satisfies PortfolioContactResponse);
    }

    // Priority 3: Web3Forms API (if configured)
    if (web3FormsKey) {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: web3FormsKey,
          from_name: `${name} (via DZ Portfolio)`,
          subject: taggedSubject,
          replyto: email,
          email,
          category,
          inquiry_id: inquiryId,
          message,
        }),
      });
      if (!res.ok) throw new Error(`Web3Forms API returned ${res.status}`);
      return Response.json({
        ok: true,
        inquiryId,
        category,
        taggedSubject,
        deliveryMode: "web3forms",
      } satisfies PortfolioContactResponse);
    }

    // Default Built-In Zero-Key Relay: FormSubmit Server-Side AJAX Direct to Gmail
    // Keeps receiver email/token strictly on the server (never exposed in browser JS)
    const requestOrigin = new URL(request.url).origin;
    const formSubmitRes = await fetch(
      `https://formsubmit.co/ajax/${encodeURIComponent(formSubmitToken)}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Origin: requestOrigin,
          Referer: `${requestOrigin}/`,
        },
        body: JSON.stringify({
          _subject: taggedSubject,
          _replyto: email,
          _captcha: "false",
          _template: "box",
          Source: "Sent from Dishant Zungare Portfolio",
          Category: `Portfolio Collabs / ${category}`,
          "Sender Name": name,
          "Sender Email": email,
          Subject: subject,
          Message: message,
          "Inquiry ID": inquiryId,
        }),
      },
    );

    const formSubmitData = (await formSubmitRes.json().catch(() => null)) as {
      success?: string | boolean;
      message?: string;
    } | null;

    if (!formSubmitRes.ok) {
      throw new Error(formSubmitData?.message || `Relay returned ${formSubmitRes.status}`);
    }

    const isActivationPending =
      (formSubmitData?.success === "false" || formSubmitData?.success === false) &&
      typeof formSubmitData?.message === "string" &&
      formSubmitData.message.toLowerCase().includes("activation");

    if (isActivationPending) {
      // FormSubmit safely holds messages in its cloud queue for 30 days and flushes them
      // straight into Gmail the instant Dishant clicks "Activate Form" in his inbox!
      return Response.json({
        ok: true,
        inquiryId,
        category,
        taggedSubject,
        deliveryMode: "formsubmit_queued_activation",
        notice: formSubmitData?.message ?? "Form activation pending.",
      } satisfies PortfolioContactResponse);
    }

    if (formSubmitData?.success === "false" || formSubmitData?.success === false) {
      throw new Error(formSubmitData?.message || "Email relay rejected request.");
    }

    return Response.json({
      ok: true,
      inquiryId,
      category,
      taggedSubject,
      deliveryMode: "formsubmit_direct",
    } satisfies PortfolioContactResponse);
  } catch (err) {
    console.error("[Portfolio Contact Error]:", err);
    return Response.json(
      {
        ok: false,
        error: "Could not send message right now. Please try again in a moment.",
      },
      { status: 502 },
    );
  }
}
