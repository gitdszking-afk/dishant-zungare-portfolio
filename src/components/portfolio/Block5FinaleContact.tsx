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
  const isActiveRef = useRef(isActive);
  const videoUnlockedRef = useRef(false);
  const unlockInFlightRef = useRef(false);

  const [panelRevealed, setPanelRevealed] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [websiteHoneypot, setWebsiteHoneypot] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<"name" | "email" | "subject" | "message", string>>
  >({});

  const clearFieldError = (field: "name" | "email" | "subject" | "message") => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  // Smoothly reveal the Contact Panel (right-corner slide on desktop, smooth bottom lift on mobile)
  const revealContactPanel = useCallback(() => {
    if (hasRevealedPanelRef.current) return;
    hasRevealedPanelRef.current = true;
    setPanelRevealed(true);

    if (panelRef.current) {
      const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
      gsap.fromTo(
        panelRef.current,
        isMobile ? { opacity: 0, y: 18 } : { opacity: 0, x: 32 },
        isMobile
          ? {
              opacity: 1,
              y: 0,
              duration: 0.9,
              ease: "power2.out",
              overwrite: "auto",
            }
          : {
              opacity: 1,
              x: 0,
              duration: 1.6,
              ease: "power2.out",
              overwrite: "auto",
            },
      );
    }
  }, []);

  // Keep active ref current for async gesture-unlock callbacks
  useEffect(() => {
    isActiveRef.current = isActive;
  }, [isActive]);

  // Unified helper: always starts finale video unmuted at full dog-bark volume (no UI mute/enable prompt)
  const startFinaleVideoWithAudio = useCallback(() => {
    const video = videoRef.current;
    if (!video || hasStartedPlaybackRef.current) return;

    hasStartedPlaybackRef.current = true;
    try {
      video.currentTime = 0;
    } catch {
      // Ignore seek error if metadata not ready yet
    }

    video.muted = false;
    video.volume = 1.0;
    video
      .play()
      .then(() => {
        videoUnlockedRef.current = true;
      })
      .catch(() => {
        // Fallback if a strict mobile browser still lacked a direct tap on this media element:
        // play visuals cleanly while awaiting the very next gesture to unmute automatically
        video.muted = true;
        video.play().catch(() => {
          revealContactPanel();
        });
      });
  }, [revealContactPanel]);

  // Silently unlock the finale <video> audio on the visitor's earliest interaction anywhere in the portfolio
  // so arriving at Block 5 ALWAYS plays the Labrador bark by default across mobile, tablet, and desktop
  useEffect(() => {
    const onGestureUnlockFinaleVideo = () => {
      const video = videoRef.current;
      if (!video) return;

      if (isActiveRef.current) {
        if (video.muted || video.paused) {
          video.muted = false;
          video.volume = 1.0;
          video
            .play()
            .then(() => {
              videoUnlockedRef.current = true;
            })
            .catch(() => {});
        }
        return;
      }

      if (videoUnlockedRef.current || unlockInFlightRef.current) return;
      unlockInFlightRef.current = true;

      // Silent warm-up play+pause inside trusted user gesture whitelists this exact <video> for unmuted Block 5 playback
      video.muted = true;
      video.volume = 0;
      video
        .play()
        .then(() => {
          unlockInFlightRef.current = false;
          videoUnlockedRef.current = true;
          if (!isActiveRef.current) {
            video.pause();
            try {
              video.currentTime = 0;
            } catch {
              // ignore
            }
          }
          video.muted = false;
          video.volume = 1.0;
        })
        .catch(() => {
          unlockInFlightRef.current = false;
          if (!isActiveRef.current) {
            video.muted = false;
            video.volume = 1.0;
          }
        });
    };

    window.addEventListener("touchend", onGestureUnlockFinaleVideo, { passive: true, capture: true });
    window.addEventListener("pointerup", onGestureUnlockFinaleVideo, { passive: true, capture: true });
    window.addEventListener("click", onGestureUnlockFinaleVideo, { passive: true, capture: true });
    window.addEventListener("mousedown", onGestureUnlockFinaleVideo, { passive: true, capture: true });
    window.addEventListener("keydown", onGestureUnlockFinaleVideo, { passive: true, capture: true });

    return () => {
      window.removeEventListener("touchend", onGestureUnlockFinaleVideo, { capture: true });
      window.removeEventListener("pointerup", onGestureUnlockFinaleVideo, { capture: true });
      window.removeEventListener("click", onGestureUnlockFinaleVideo, { capture: true });
      window.removeEventListener("mousedown", onGestureUnlockFinaleVideo, { capture: true });
      window.removeEventListener("keydown", onGestureUnlockFinaleVideo, { capture: true });
    };
  }, []);

  // Trigger native video playback from 00:00 WITH SOUND (Labrador barking!) when Block 5 enters out of Block 4's whiteout
  useEffect(() => {
    const video = videoRef.current;

    if (!isActive) {
      if (video && !video.paused) {
        video.pause();
      }
      hasStartedPlaybackRef.current = false;
      setFieldErrors({});
      setErrorMsg(null);
      return;
    }

    startFinaleVideoWithAudio();

    // Fallback timer: faster on mobile (1.8s) so mobile visitors never wait 5s on a blank screen; 4.8s on desktop dolly-back
    const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
    const fallbackTimer = window.setTimeout(
      () => {
        revealContactPanel();
      },
      isMobile ? 1800 : 4800,
    );

    return () => {
      window.clearTimeout(fallbackTimer);
    };
  }, [isActive, revealContactPanel, startFinaleVideoWithAudio]);

  // Pre-buffer Block 5 Finale video silently in the background AFTER Hero & Scene 2 finish
  // (never call video.load() so any existing browser audio unlock on this element stays intact)
  useEffect(() => {
    const startFinalePreload = () => {
      const video = videoRef.current;
      if (video && video.preload !== "auto") {
        video.preload = "auto";
      }
    };
    window.addEventListener("portfolio:scene2-frames-ready", startFinalePreload, { once: true });
    const timer = window.setTimeout(startFinalePreload, 7000);
    return () => {
      window.removeEventListener("portfolio:scene2-frames-ready", startFinalePreload);
      window.clearTimeout(timer);
    };
  }, []);

  // Also observe direct intersection in case user navigates directly via #contact
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry && entry.isIntersecting && isActive) {
          startFinaleVideoWithAudio();
        }
      },
      { threshold: 0.45 },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, [isActive, startFinaleVideoWithAudio]);

  // Sync Contact Panel entrance with video dolly-back & bark at currentTime >= 4.5s on desktop (1.4s on mobile)
  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;
    const revealAt = typeof window !== "undefined" && window.innerWidth < 768 ? 1.4 : 4.5;
    if (video.currentTime >= revealAt && !hasRevealedPanelRef.current) {
      revealContactPanel();
    }
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);

    const nextErrors: Partial<Record<"name" | "email" | "subject" | "message", string>> = {};
    if (!name.trim()) nextErrors.name = "Please enter your name.";
    if (!email.trim()) {
      nextErrors.email = "Please enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (!subject.trim()) nextErrors.subject = "Please enter a subject.";
    if (!message.trim()) nextErrors.message = "Please enter your message.";

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      const firstInvalidKey = (["name", "email", "subject", "message"] as const).find(
        (key) => Boolean(nextErrors[key]),
      );
      if (firstInvalidKey) {
        document.getElementById(`contact-${firstInvalidKey}`)?.focus({ preventScroll: true });
      }
      return;
    }

    setFieldErrors({});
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
      className="relative h-full w-full overflow-hidden bg-[#0A0C10]"
    >
      {/* Full-Bleed Native 1080p Finale Video (Dishant + Labrador Dolly-Back WITH Permanent Default Barking Audio) — Never broken into frames */}
      <video
        ref={videoRef}
        src="/assets/block5-finale-clean.mp4?v=2"
        playsInline
        preload="metadata"
        loop={false}
        onTimeUpdate={handleTimeUpdate}
        onEnded={() => {
          revealContactPanel();
          window.dispatchEvent(new CustomEvent("portfolio:finale-video-ended"));
        }}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        style={{ transform: "scale(1.04)" }}
      />

      {/* Subtle right-edge shadow falloff only on the far right wall (never touching Dishant or the dog) */}
      <div
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, transparent 62%, rgba(6, 8, 12, 0.42) 100%)",
        }}
      />

      {/* 100% Pure Transparent Right-Side Contact Hub on Desktop; Concise Bottom Scrim Sheet on Mobile */}
      <div
        ref={panelRef}
        data-lenis-prevent
        data-lenis-prevent-wheel
        data-lenis-prevent-touch
        className={`block5-contact-panel ${
          panelRevealed ? "pointer-events-auto" : "pointer-events-none"
        }`}
        style={{
          opacity: 0,
        }}
      >
        {/* 1. Top Header & Compact Social Links (No visible email or copy button) */}
        <div className="mb-2.5 md:mb-5">
          <div
            className="mb-1 text-[11px] font-extrabold uppercase tracking-[0.26em] text-[#F3E5AB] md:mb-1.5 md:text-[12.5px] md:tracking-[0.28em]"
            style={{
              fontFamily: "'Kanit', 'Avilock Bold', 'Inter', sans-serif",
              fontWeight: 800,
              textShadow: "0 2px 10px rgba(0, 0, 0, 0.9)",
            }}
          >
            CONTACT
          </div>

          <h2
            className="mb-1.5 text-[22px] leading-[1.14] tracking-normal text-[#FFFDF9] md:mb-2.5 md:text-[30px] md:leading-[1.16]"
            style={{
              fontFamily: "'Nortica Seashore', 'Cormorant Garamond', Georgia, serif",
              fontWeight: 400,
              textShadow: "0 3px 16px rgba(0, 0, 0, 0.9), 0 1px 4px rgba(0, 0, 0, 0.8)",
            }}
          >
            Let&apos;s create something people remember.
          </h2>

          {/* Compact Social Row (clickable) */}
          <div
            className="mt-1 flex flex-wrap items-center gap-2 text-[12.5px] text-[#FFFDF9]/90 md:mt-2 md:text-[13px]"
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
          <form
            onSubmit={onSubmit}
            noValidate
            data-lenis-prevent-touch
            className="flex flex-col gap-2 md:gap-3.5"
          >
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
            {(
              [
                {
                  key: "name",
                  label: "NAME",
                  type: "text",
                  value: name,
                  placeholder: "Your name",
                  onChange: (val: string) => {
                    setName(val);
                    clearFieldError("name");
                  },
                },
                {
                  key: "email",
                  label: "EMAIL",
                  type: "email",
                  value: email,
                  placeholder: "you@brand.com",
                  onChange: (val: string) => {
                    setEmail(val);
                    clearFieldError("email");
                  },
                },
                {
                  key: "subject",
                  label: "SUBJECT",
                  type: "text",
                  value: subject,
                  placeholder: "Brand collab, project, or question",
                  onChange: (val: string) => {
                    setSubject(val);
                    clearFieldError("subject");
                  },
                },
                {
                  key: "message",
                  label: "MESSAGE",
                  type: "textarea",
                  value: message,
                  placeholder: "Tell me a bit about what you need...",
                  onChange: (val: string) => {
                    setMessage(val);
                    clearFieldError("message");
                  },
                },
              ] as const
            ).map((field) => {
              const errText = fieldErrors[field.key];
              const inputClassName = `block5-transparent-input ${
                field.type === "textarea" ? "resize-none " : ""
              }${errText ? "has-error" : ""}`;

              return (
                <div key={field.key}>
                  <label
                    htmlFor={`contact-${field.key}`}
                    className="block text-[11px] uppercase tracking-[0.2em] text-[#F3E5AB]"
                    style={{
                      fontFamily: "'Manline Slabs', 'Grandia', serif",
                      textShadow: "0 2px 8px rgba(0, 0, 0, 0.9)",
                    }}
                  >
                    {field.label}
                  </label>
                  {field.type === "textarea" ? (
                    <textarea
                      id={`contact-${field.key}`}
                      name={field.key}
                      rows={2}
                      aria-required="true"
                      aria-invalid={Boolean(errText)}
                      value={field.value}
                      onChange={(e) => field.onChange(e.target.value)}
                      placeholder={field.placeholder}
                      className={`${inputClassName} md:min-h-[62px]`}
                    />
                  ) : (
                    <input
                      id={`contact-${field.key}`}
                      name={field.key}
                      type={field.type}
                      aria-required="true"
                      aria-invalid={Boolean(errText)}
                      value={field.value}
                      onChange={(e) => field.onChange(e.target.value)}
                      placeholder={field.placeholder}
                      className={inputClassName}
                    />
                  )}
                  {errText && (
                    <p
                      role="alert"
                      className="mt-1 text-[11px] text-[#FCA5A5]"
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        textShadow: "0 1px 6px rgba(0, 0, 0, 0.95)",
                      }}
                    >
                      {errText}
                    </p>
                  )}
                </div>
              );
            })}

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
              className="mt-1 min-h-[44px] w-full cursor-pointer border-[1.5px] border-[#FFFDF9]/90 bg-transparent py-2 text-center text-[13px] font-extrabold uppercase tracking-[0.22em] text-[#FFFDF9] transition-all duration-200 hover:bg-[#FFFDF9] hover:text-[#0A0C10] disabled:opacity-50 md:mt-1.5 md:py-2.5 md:text-[13.5px]"
              style={{
                fontFamily: "'Kanit', 'Inter', sans-serif",
                fontWeight: 800,
                textShadow: "0 2px 10px rgba(0, 0, 0, 0.85)",
              }}
            >
              {isSubmitting ? "Sending..." : "SEND MESSAGE"}
            </button>

            <p
              className="m-0 text-center text-[16.5px] text-[#F3E5AB]/95 md:text-[19px]"
              style={{
                fontFamily: "'Aspire', 'Cormorant Garamond', Georgia, serif",
                fontWeight: 600,
                textShadow: "0 2px 10px rgba(0, 0, 0, 0.95)",
              }}
            >
              Replies within 24-48 hours
            </p>
          </form>
        )}
      </div>

      <style>{`
        .block5-contact-panel {
          position: absolute;
          right: 3vw;
          top: 0;
          bottom: 0;
          margin-top: auto;
          margin-bottom: auto;
          height: fit-content;
          width: min(350px, 34vw);
          max-height: 92%;
          overflow-y: auto;
          scrollbar-width: none;
          background: transparent;
          backdrop-filter: none;
          -webkit-backdrop-filter: none;
          border: none;
          padding: 8px 4px;
          z-index: 20;
        }

        .block5-contact-panel::-webkit-scrollbar {
          display: none;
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

        .block5-transparent-input.has-error {
          border-bottom-color: #FCA5A5;
        }

        @media (max-width: 1024px) and (min-width: 768px) {
          .block5-contact-panel {
            right: 2.5vw;
            width: min(320px, 38vw);
          }
        }

        @media (max-width: 767px) {
          .block5-contact-panel {
            left: 12px;
            right: 12px;
            top: auto;
            bottom: max(10px, env(safe-area-inset-bottom));
            height: auto;
            width: auto;
            max-width: 400px;
            margin: 0 auto;
            max-height: 70svh;
            overflow-y: auto;
            transform: none;
            background: linear-gradient(180deg, rgba(8, 10, 14, 0.34) 0%, rgba(8, 10, 14, 0.72) 100%);
            padding: 12px 14px;
            border-radius: 12px;
          }
          /* 16px input font-size prevents iOS Safari auto-zooming the viewport on focus */
          .block5-transparent-input {
            font-size: 16px;
            padding: 3px 0 4px;
            line-height: 1.35;
          }
        }

        /* Portrait Desktop Mode (Mobile / Tablet with "Desktop site" enabled) */
        @media (min-width: 900px) and (max-aspect-ratio: 10/11) {
          .block5-contact-panel {
            right: 3vw;
            width: min(350px, 34vw);
            max-height: 92%;
          }
        }

        /* Compact 900px-1200px Portrait Desktop Mode fallback (if browser caps viewport width below 1440px) */
        @media (min-width: 900px) and (max-width: 1200px) and (max-aspect-ratio: 10/11) {
          .block5-contact-panel {
            right: 2.5vw;
            width: min(310px, 34vw);
            max-height: 94%;
          }
          .block5-contact-panel h2 {
            font-size: 22px;
            margin-bottom: 6px;
          }
          .block5-contact-panel form {
            gap: 6px;
          }
          .block5-transparent-input {
            padding: 2px 0 3px;
            font-size: 12.5px;
          }
        }

        /* 2K / 4K Desktop Monitors & Large Projectors */
        @media (min-width: 1921px) {
          .block5-contact-panel {
            right: 4vw;
            width: clamp(380px, 24vw, 560px);
          }
          .block5-transparent-input {
            font-size: clamp(14px, 0.85vw, 20px);
            padding: 7px 0 8px;
          }
        }

        /* Medium-Height / Square Desktop Windows & Laptops (768px+ width, <= 820px height like 920x760 / 1280x720 / 1366x768) */
        @media (max-height: 820px) and (min-width: 768px) {
          .block5-contact-panel {
            width: min(335px, 36vw);
          }
          .block5-contact-panel h2 {
            font-size: 25px;
            line-height: 1.12;
            margin-bottom: 6px;
          }
          .block5-contact-panel form {
            gap: 8px;
          }
          .block5-transparent-input {
            padding: 3px 0 4px;
            font-size: 13px;
          }
        }
      `}</style>
    </section>
  );
}
