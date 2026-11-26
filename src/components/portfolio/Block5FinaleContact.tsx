import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import gsap from "gsap";

export const CONTACT_EMAIL = "dishantzungare.work@gmail.com";

export interface ContactFormData {
  name: string;
  email: string;
  subject: string;
  message: string;
  website?: string;
}

// Isolated submission hook posting to our server-side /api/contact security & tagging gateway
async function handleContactSubmit(formData: ContactFormData): Promise<{ ok: boolean }> {
  if (
    !formData.name.trim() ||
    !formData.email.trim() ||
    !formData.subject.trim() ||
    !formData.message.trim()
  ) {
    throw new Error("Please fill out all required fields.");
  }

  const response = await fetch("/api/contact", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(formData),
  });

  const payload = (await response.json().catch(() => null)) as {
    ok?: boolean;
    error?: string;
  } | null;

  if (!response.ok || !payload?.ok) {
    throw new Error(payload?.error || "Failed to send message. Please try again.");
  }

  return { ok: true };
}

export function Block5FinaleContact({ isActive = false }: { isActive?: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const hasStartedPlaybackRef = useRef(false);
  const hasRevealedPanelRef = useRef(false);

  const [panelRevealed, setPanelRevealed] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [isMutedFallback, setIsMutedFallback] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [websiteHoneypot, setWebsiteHoneypot] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Smoothly reveal the transparent right-corner Contact Panel (1.6s power2.out)
  const revealContactPanel = useCallback(() => {
    if (hasRevealedPanelRef.current) return;
    hasRevealedPanelRef.current = true;
    setPanelRevealed(true);

    if (panelRef.current) {
      gsap.fromTo(
        panelRef.current,
        { opacity: 0, x: 32 },
        {
          opacity: 1,
          x: 0,
          duration: 1.6,
          ease: "power2.out",
          overwrite: "auto",
        },
      );
    }
  }, []);

  // Trigger native video playback from 00:00 WITH SOUND (Labrador barking!) when Block 5 enters out of Block 4's whiteout
  useEffect(() => {
    const video = videoRef.current;

    if (!isActive) {
      if (video && !video.paused) {
        video.pause();
      }
      hasStartedPlaybackRef.current = false;
      return;
    }

    if (video && !hasStartedPlaybackRef.current) {
      hasStartedPlaybackRef.current = true;
      try {
        video.currentTime = 0;
      } catch {
        // Ignore seek error if metadata not ready yet
      }

      // Try unmuted playback first so the dog barking audio is heard immediately
      video.muted = false;
      video.volume = 1.0;
      video
        .play()
        .then(() => {
          setIsMutedFallback(false);
        })
        .catch(() => {
          // If browser blocks unmuted autoplay before gesture, play muted and unmute on next tap
          video.muted = true;
          setIsMutedFallback(true);
          video.play().catch(() => {
            revealContactPanel();
          });
        });
    }

    // Fallback timer: ensure Contact Panel is always revealed even if user jumps straight to bottom or pauses video
    const fallbackTimer = window.setTimeout(() => {
      revealContactPanel();
    }, 4800);

    return () => {
      window.clearTimeout(fallbackTimer);
    };
  }, [isActive, revealContactPanel]);

  // Also observe direct intersection in case user navigates directly via #contact
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry && entry.isIntersecting && isActive) {
          const video = videoRef.current;
          if (video && !hasStartedPlaybackRef.current) {
            hasStartedPlaybackRef.current = true;
            video.currentTime = 0;
            video.play().catch(() => revealContactPanel());
          }
        }
      },
      { threshold: 0.45 },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, [isActive, revealContactPanel]);

  // Sync Contact Panel entrance with video dolly-back & bark at currentTime >= 4.5s
  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.currentTime >= 4.5 && !hasRevealedPanelRef.current) {
      revealContactPanel();
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Fallback
    }
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      await handleContactSubmit({
        name,
        email,
        subject,
        message,
        website: websiteHoneypot,
      });
      setIsSubmitted(true);
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
      setWebsiteHoneypot("");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      aria-label="Finale Scene and Contact Hub"
      className="relative h-screen w-screen overflow-hidden bg-[#0A0C10]"
    >
      {/* Full-Bleed Native 1080p Finale Video (Dishant + Labrador Dolly-Back WITH Barking Audio) — Never broken into frames */}
      <video
        ref={videoRef}
        src="/assets/block5-finale-clean.mp4?v=2"
        playsInline
        preload="auto"
        loop={false}
        onTimeUpdate={handleTimeUpdate}
        onEnded={() => {
          revealContactPanel();
          window.dispatchEvent(new CustomEvent("portfolio:finale-video-ended"));
        }}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        style={{ transform: "scale(1.04)" }}
      />

      {/* Subtle Unmute Pill ONLY if browser blocked unmuted autoplay before interaction */}
      {isMutedFallback && (
        <button
          type="button"
          onClick={() => {
            const video = videoRef.current;
            if (video) {
              video.muted = false;
              video.volume = 1.0;
              video.play().catch(() => {});
              setIsMutedFallback(false);
            }
          }}
          className="absolute bottom-6 left-6 z-30 flex items-center gap-2 rounded-full border border-[#F3E5AB]/40 bg-[#0A0C10]/65 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider text-[#F3E5AB] backdrop-blur-md transition-all hover:bg-[#0A0C10]/85"
        >
          <span>🔊 Enable Finale Audio</span>
        </button>
      )}

      {/* Subtle right-edge shadow falloff only on the far right wall (never touching Dishant or the dog) */}
      <div
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, transparent 62%, rgba(6, 8, 12, 0.42) 100%)",
        }}
      />

      {/* 100% Pure Transparent Floating Right-Side Contact Hub (Zero Box, Zero Border, Zero Blur) */}
      <div
        ref={panelRef}
        className={`block5-contact-panel ${
          panelRevealed ? "pointer-events-auto" : "pointer-events-none"
        }`}
        style={{
          opacity: 0,
          transform: "translateY(-50%) translateX(32px)",
          background: "transparent",
          backdropFilter: "none",
          WebkitBackdropFilter: "none",
          border: "none",
          padding: "8px 4px",
        }}
      >
        {/* 1. Top Header & Direct Email Row */}
        <div className="mb-5">
          <div
            className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.3em] text-[#F3E5AB]"
            style={{
              fontFamily: "'Signa', 'Grandia', sans-serif",
              textShadow: "0 2px 10px rgba(0, 0, 0, 0.85)",
            }}
          >
            CONTACT
          </div>

          <h2
            className="mb-2.5 text-[24px] leading-[1.18] tracking-tight text-[#FFFDF9] sm:text-[27px]"
            style={{
              fontFamily: "'Celinda', 'Cormorant Garamond', Georgia, serif",
              textShadow: "0 3px 16px rgba(0, 0, 0, 0.9), 0 1px 4px rgba(0, 0, 0, 0.8)",
            }}
          >
            Let&apos;s build something worth shipping.
          </h2>

          {/* Clickable Email Line with subtle underline & 1-click copy icon */}
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="text-[13.5px] text-[#FFFDF9] underline decoration-[#F3E5AB]/60 underline-offset-4 transition-colors hover:text-[#F3E5AB]"
              style={{
                fontFamily: "'Inter', sans-serif",
                textShadow: "0 2px 10px rgba(0, 0, 0, 0.9)",
              }}
            >
              {CONTACT_EMAIL}
            </a>

            <button
              type="button"
              onClick={handleCopyEmail}
              title="Copy email address"
              aria-label="Copy email address"
              className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#FFFDF9]/30 bg-transparent px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-[#F3E5AB] transition-colors hover:border-[#F3E5AB] hover:text-[#FFFDF9]"
              style={{
                fontFamily: "'Signa', 'Inter', sans-serif",
                textShadow: "0 1px 8px rgba(0, 0, 0, 0.9)",
              }}
            >
              <svg
                viewBox="0 0 24 24"
                className="h-3 w-3 fill-none stroke-current"
                strokeWidth="2"
                aria-hidden="true"
              >
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
              <span>{copiedEmail ? "Copied" : "Copy"}</span>
            </button>
          </div>

          {/* Compact Social Row (12px, clickable) */}
          <div
            className="mt-2.5 flex flex-wrap items-center gap-2 text-[13px] text-[#FFFDF9]/90"
            style={{
              fontFamily: "'Cormorant Garamond', 'Bloryn', serif",
              textShadow: "0 2px 10px rgba(0, 0, 0, 0.9)",
            }}
          >
            <a
              href="https://www.instagram.com/dishantzungare.ai"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#F3E5AB]"
            >
              Instagram
            </a>
            <span className="opacity-50">·</span>
            <a
              href="https://youtube.com/@dishantzungareai?si=AXuFSeoDOZJLMBfR"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#F3E5AB]"
            >
              YouTube
            </a>
            <span className="opacity-50">·</span>
            <a
              href="https://www.linkedin.com/in/dishantzungare"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#F3E5AB]"
            >
              LinkedIn
            </a>
            <span className="opacity-50">·</span>
            <a
              href="https://x.com/DishantZungare"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#F3E5AB]"
            >
              X
            </a>
          </div>
        </div>

        {/* 2. Pure Transparent Inquiry Form Fields */}
        {isSubmitted ? (
          <div className="py-6 text-center">
            <p
              className="text-2xl text-[#FFFDF9]"
              style={{
                fontFamily: "'Geraldine', 'Cormorant Garamond', Georgia, serif",
                textShadow: "0 2px 12px rgba(0, 0, 0, 0.9)",
              }}
            >
              Message received — I&apos;ll get back to you soon.
            </p>
            <button
              type="button"
              onClick={() => setIsSubmitted(false)}
              className="mt-4 cursor-pointer border-b border-[#F3E5AB] bg-transparent pb-1 text-[11px] uppercase tracking-[0.22em] text-[#F3E5AB] transition-colors hover:text-[#FFFDF9]"
              style={{
                fontFamily: "'Signa', 'Grandia', sans-serif",
                textShadow: "0 2px 10px rgba(0, 0, 0, 0.9)",
              }}
            >
              Send Another Message
            </button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="flex flex-col gap-3.5">
            {/* Invisible Honeypot Field for Bot Protection */}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              value={websiteHoneypot}
              onChange={(e) => setWebsiteHoneypot(e.target.value)}
              style={{
                position: "absolute",
                left: "-9999px",
                width: "1px",
                height: "1px",
                opacity: 0,
                pointerEvents: "none",
              }}
            />
            <div>
              <label
                htmlFor="contact-name"
                className="block text-[10px] font-bold uppercase tracking-[0.22em] text-[#F3E5AB]"
                style={{
                  fontFamily: "'Signa', 'Grandia', sans-serif",
                  textShadow: "0 2px 8px rgba(0, 0, 0, 0.9)",
                }}
              >
                NAME
              </label>
              <input
                id="contact-name"
                name="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="block5-transparent-input"
              />
            </div>

            <div>
              <label
                htmlFor="contact-email"
                className="block text-[10px] font-bold uppercase tracking-[0.22em] text-[#F3E5AB]"
                style={{
                  fontFamily: "'Signa', 'Grandia', sans-serif",
                  textShadow: "0 2px 8px rgba(0, 0, 0, 0.9)",
                }}
              >
                EMAIL
              </label>
              <input
                id="contact-email"
                name="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@brand.com"
                className="block5-transparent-input"
              />
            </div>

            <div>
              <label
                htmlFor="contact-subject"
                className="block text-[10px] font-bold uppercase tracking-[0.22em] text-[#F3E5AB]"
                style={{
                  fontFamily: "'Signa', 'Grandia', sans-serif",
                  textShadow: "0 2px 8px rgba(0, 0, 0, 0.9)",
                }}
              >
                SUBJECT
              </label>
              <input
                id="contact-subject"
                name="subject"
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Brand collab, project, or question"
                className="block5-transparent-input"
              />
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block text-[10px] font-bold uppercase tracking-[0.22em] text-[#F3E5AB]"
                style={{
                  fontFamily: "'Signa', 'Grandia', sans-serif",
                  textShadow: "0 2px 8px rgba(0, 0, 0, 0.9)",
                }}
              >
                MESSAGE
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={3}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell me a bit about what you need..."
                className="block5-transparent-input resize-none"
              />
            </div>

            {errorMsg && (
              <p
                className="text-xs text-[#FCA5A5]"
                style={{
                  fontFamily: "'Inter', sans-serif",
                  textShadow: "0 1px 6px rgba(0, 0, 0, 0.9)",
                }}
              >
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-1.5 w-full cursor-pointer border border-[#FFFDF9]/80 bg-transparent py-2.5 text-center text-[13px] font-bold uppercase tracking-[0.24em] text-[#FFFDF9] transition-all duration-200 hover:bg-[#FFFDF9] hover:text-[#0A0C10] disabled:opacity-50"
              style={{
                fontFamily: "'Grandia', 'Signa', sans-serif",
                textShadow: "0 2px 8px rgba(0, 0, 0, 0.7)",
              }}
            >
              {isSubmitting ? "Sending..." : "SEND MESSAGE"}
            </button>

            <p
              className="m-0 text-center text-[17px] text-[#F3E5AB]/90"
              style={{
                fontFamily: "'Geraldine', 'Cormorant Garamond', Georgia, serif",
                textShadow: "0 2px 10px rgba(0, 0, 0, 0.95)",
              }}
            >
              Replies within 24–48 hours
            </p>
          </form>
        )}
      </div>

      <style>{`
        .block5-contact-panel {
          position: absolute;
          right: 3vw;
          top: 50%;
          width: min(350px, 34vw);
          z-index: 20;
        }

        .block5-transparent-input {
          width: 100%;
          background: transparent !important;
          border: 0;
          border-bottom: 1px solid rgba(255, 253, 249, 0.45);
          padding: 5px 0 6px;
          color: #FFFDF9;
          font-family: 'Inter', sans-serif;
          font-size: 13.5px;
          line-height: 1.45;
          text-shadow: 0 2px 10px rgba(0, 0, 0, 0.9);
          outline: none;
          transition: border-color 220ms ease;
        }

        .block5-transparent-input::placeholder {
          color: rgba(255, 253, 249, 0.58);
          text-shadow: 0 2px 8px rgba(0, 0, 0, 0.9);
        }

        .block5-transparent-input:focus {
          border-bottom-color: #F3E5AB;
        }

        @media (max-width: 1024px) and (min-width: 768px) {
          .block5-contact-panel {
            right: 2.5vw;
            width: min(320px, 38vw);
          }
        }

        @media (max-width: 767px) {
          .block5-contact-panel {
            right: auto;
            left: 50%;
            top: auto;
            bottom: 3vh;
            width: min(380px, 90vw);
            max-height: 58vh;
            overflow-y: auto;
            transform: translateX(-50%) !important;
            background: linear-gradient(180deg, rgba(8, 10, 14, 0.1) 0%, rgba(8, 10, 14, 0.55) 100%) !important;
            padding: 14px 16px !important;
            border-radius: 10px;
          }
        }
      `}</style>
    </section>
  );
}
