import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type LetterId = "socials" | "skills" | "collabs";
type SkillCategory = "all" | "agents" | "code" | "film" | "design";

interface SocialPlatform {
  name: string;
  handle: string;
  url: string;
  badge: string;
  description: string;
  accentColor: string;
  icon: "youtube" | "instagram" | "linkedin" | "x";
}

const SOCIAL_PLATFORMS: SocialPlatform[] = [
  {
    name: "YouTube",
    handle: "@dishantzungareai",
    url: "https://youtube.com/@dishantzungareai?si=AXuFSeoDOZJLMBfR",
    badge: "LONG-FORM & VEO 3 FILMS",
    description:
      "Deep-dive breakdowns, end-to-end AI workflow builds, cinematic AI video experiments, and raw founder logs from Chandrapur.",
    accentColor: "#FF0000",
    icon: "youtube",
  },
  {
    name: "Instagram",
    handle: "@dishantzungare.ai",
    url: "https://www.instagram.com/dishantzungare.ai",
    badge: "DAILY REELS & MOTION",
    description:
      'Daily short-form reels ("Day 1 of learning AI with Dishant"), AI filmmaking showcases, motion graphics, and honest behind-the-scenes struggles.',
    accentColor: "#E1306C",
    icon: "instagram",
  },
  {
    name: "LinkedIn",
    handle: "Dishant Zungare",
    url: "https://www.linkedin.com/in/dishantzungare",
    badge: "ARCHITECTURE & LOGS",
    description:
      "Written build logs, agentic architecture notes, lessons from broken automations, and B2B AI ecosystem insights.",
    accentColor: "#0A66C2",
    icon: "linkedin",
  },
  {
    name: "X (Twitter)",
    handle: "@DishantZungare",
    url: "https://x.com/DishantZungare",
    badge: "DAILY SHIPPING",
    description:
      "Real-time thoughts, rapid vibe-coding experiments, prompt engineering notes, and daily shipping updates.",
    accentColor: "#14171A",
    icon: "x",
  },
];

const SKILLS_LIST: {
  num: string;
  title: string;
  category: SkillCategory;
  tag: string;
  body: string;
}[] = [
  {
    num: "01",
    title: "AI Agent Developer",
    category: "agents",
    tag: "DAILY TASK & REAL EXECUTION",
    body: "Architecting autonomous multi-step AI agents and n8n automation pipelines that connect LLMs to real business tools—testing, breaking, and refining agent logic every day until it runs reliably in production.",
  },
  {
    num: "02",
    title: "Conversational Voice Agents (Vapi, Retell AI)",
    category: "agents",
    tag: "DAILY TASK & REAL EXECUTION",
    body: "Building low-latency AI phone and voice receptionists (like custom Vapi agents for local businesses and gyms) that handle real customer calls, inquiries, and bookings with natural human pacing.",
  },
  {
    num: "03",
    title: "AI-Assisted Backend Development (Claude Code, Codex, Kimi Code)",
    category: "code",
    tag: "DAILY TASK & REAL EXECUTION",
    body: "Writing and debugging backend Python scripts, webhook listeners, API integrations, and small SaaS tools using modern AI coding engines to ship working logic fast.",
  },
  {
    num: "04",
    title: "Vibe Coder",
    category: "code",
    tag: "DAILY TASK & REAL EXECUTION",
    body: "Translating raw creative ideas directly into live, interactive full-stack prototypes inside Cursor, Trae IDE, and Google Antigravity—combining fast iteration with stubborn problem-solving.",
  },
  {
    num: "05",
    title: "Prompt Engineering",
    category: "agents",
    tag: "DAILY TASK & REAL EXECUTION",
    body: "Crafting structured system prompts, character continuity locks, and multi-agent reasoning instructions across Gemini, Claude, and ChatGPT so outputs stay consistent and usable instead of random slop.",
  },
  {
    num: "06",
    title: "AI Filmmaker",
    category: "film",
    tag: "DAILY TASK & REAL EXECUTION",
    body: "Directing frame-accurate cinematic AI sequences using Google Flow (Veo 3) and custom character sheets—controlling camera dolly zooms, volumetric lighting, and visual storytelling from first frame to final cut.",
  },
  {
    num: "07",
    title: "Motion Graphics Specialist",
    category: "film",
    tag: "DAILY TASK & REAL EXECUTION",
    body: "Building programmatic motion systems and kinetic typography using GSAP, Remotion, and HyperFrames—turning static layouts and short-form videos into fluid, high-retention visual experiences on a daily basis.",
  },
  {
    num: "08",
    title: "Video Editing",
    category: "film",
    tag: "DAILY TASK & REAL EXECUTION",
    body: "Cutting, pacing, color-grading, and scoring sound for daily build-in-public reels and brand stories so viewers stay hooked from the very first second.",
  },
  {
    num: "09",
    title: "Web Design",
    category: "design",
    tag: "DAILY TASK & REAL EXECUTION",
    body: "Designing narrative, scroll-driven websites (including 3D canvas scrubbers and interactive ThreeUI showcases) that feel like a cinematic experience rather than a generic template.",
  },
  {
    num: "10",
    title: "Landing Page Designer",
    category: "design",
    tag: "DAILY TASK & REAL EXECUTION",
    body: "Structuring focused, high-converting single-page sites for creators, local businesses, and AI products with clear value positioning and fast load times.",
  },
  {
    num: "11",
    title: "User Interface (UI) Design",
    category: "design",
    tag: "DAILY TASK & REAL EXECUTION",
    body: "Crafting clean component hierarchies, high-contrast editorial typography pairings, glassmorphic surfaces, and responsive layouts that feel intuitive to use.",
  },
  {
    num: "12",
    title: "Graphic Design",
    category: "design",
    tag: "DAILY TASK & REAL EXECUTION",
    body: "Creating custom visual directions, character reference sheets, texture treatments, and brand graphics that give every project its own distinct identity.",
  },
  {
    num: "13",
    title: "Content Creation",
    category: "film",
    tag: "DAILY TASK & REAL EXECUTION",
    body: "Documenting the real day-by-day journey from zero to a working AI agency—breaking down every 3-day debugging battle in public so the next builder doesn't lose the same three days I did.",
  },
];

const COLLAB_PILLARS = [
  {
    num: "01",
    tag: "PILLAR 01 — END-TO-END BUSINESS ECOSYSTEMS",
    title: "Building Complete AI Automation & Production Ecosystems for Businesses",
    body: "Not just a single disconnected bot, but a complete end-to-end operational ecosystem—just like the automated vertical video editing & motion pipeline built with HyperFrames, GSAP, Google Flow, and custom agent workflows. I connect your intake, content generation, backend operations, and delivery into one unified system so your business completes complex daily work rapidly and effortlessly from start to finish.",
  },
  {
    num: "02",
    tag: "PILLAR 02 — CINEMATIC AI FILM & MOTION PRODUCTION",
    title: "Realistic AI Filmmaking, Motion Graphics & End-to-End Video Reels",
    body: "High-retention, realistic cinematic AI films, custom character-locked visual stories (Google Veo 3 / Flow), and programmatic motion graphics reels. Every video is directed, edited, and scored from scratch so it lands like a real film and native story rather than a skippable corporate ad.",
  },
  {
    num: "03",
    tag: "PILLAR 03 — CUSTOM AGENTIC & VOICE WORKFLOWS",
    title: "Custom AI Agents, Conversational Voice Systems & Workflow Builds",
    body: "Tailored AI voice calling agents (Vapi / Retell AI) and n8n/Python backend workflows engineered around your exact business bottlenecks. Designed for founders, local businesses, and teams who want practical automation that actually runs in production—handling leads, customer calls, scheduling, and internal data routing automatically.",
  },
  {
    num: "04",
    tag: "PILLAR 04 — BUILD-IN-PUBLIC PRODUCT BREAKDOWNS",
    title: "Build-in-Public Product Breakdowns for AI Tools, Dev Platforms & SaaS Apps",
    body: "Built specifically for AI tools, developer platforms, coding environments, and SaaS applications. Instead of reading a scripted promo, I take your platform, build a real working project or automation with it in public, push it to its limits, and document the honest end-to-end workflow across YouTube, Instagram, LinkedIn, and X so builders and buyers see real proof of what your tool can do.",
  },
  {
    num: "05",
    tag: "PILLAR 05 — INTERACTIVE WEB & CONVERSION SYSTEMS",
    title: "Interactive Websites & High-Converting Landing Pages End-to-End",
    body: "From blank canvas to live deployment—custom vibe-coded, scroll-driven 3D websites, cinematic brand portfolios, and focused landing pages engineered with GSAP, ThreeUI, and modern web stacks that turn visitors into clients.",
  },
];

const COLLAB_ROADMAP = [
  {
    step: "Step 01",
    title: "Bottleneck & Goal Discovery",
    body: "We look at what you are trying to ship or automate—whether it is a full business ecosystem, a voice agent, a cinematic AI reel, or a SaaS tool breakdown—and define the exact outcome that matters.",
  },
  {
    step: "Step 02",
    title: "System Blueprint & Clear Scope",
    body: "I map out the exact AI stack (models, automation nodes, motion pipeline, or web architecture), clear deliverables, and realistic timeline—zero vague promises or hidden surprises.",
  },
  {
    step: "Step 03",
    title: "Real Build, Stress-Test & Iteration",
    body: "I build the system end-to-end, test where it breaks, fix the edge cases, and share raw working previews with you as it comes together.",
  },
  {
    step: "Step 04",
    title: "Production Launch & Handover",
    body: "Final deployment go-live, clean documentation of how the ecosystem runs, and post-launch support to make sure everything holds up smoothly in the real world.",
  },
];

// Subtle synthesized paper page-flip swish using Web Audio API (no external file needed)
function playPaperFlipSound() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const duration = 0.16;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const t = i / bufferSize;
      const env = Math.sin(Math.PI * t) * Math.pow(1 - t, 0.7);
      data[i] = (Math.random() * 2 - 1) * env * 0.14;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1100, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(2400, ctx.currentTime + duration);
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();
    setTimeout(() => ctx.close().catch(() => {}), 300);
  } catch {
    // Ignore audio context restrictions
  }
}

function PlatformLogo({ icon }: { icon: SocialPlatform["icon"] }) {
  if (icon === "youtube") {
    return (
      <svg viewBox="0 0 24 24" className="h-7 w-7 shrink-0" aria-hidden="true">
        <path
          fill="#FF0000"
          d="M23.5 6.2a3.02 3.02 0 0 0-2.12-2.14C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.38.56A3.02 3.02 0 0 0 .5 6.2 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.8 3.02 3.02 0 0 0 2.12 2.14c1.88.56 9.38.56 9.38.56s7.5 0 9.38-.56a3.02 3.02 0 0 0 2.12-2.14A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.8Z"
        />
        <polygon fill="#FFFFFF" points="9.6,15.6 15.8,12 9.6,8.4" />
      </svg>
    );
  }
  if (icon === "instagram") {
    return (
      <svg viewBox="0 0 24 24" className="h-7 w-7 shrink-0" aria-hidden="true">
        <defs>
          <radialGradient id="ig-grad" cx="30%" cy="107%" r="150%">
            <stop offset="0%" stopColor="#fdf497" />
            <stop offset="5%" stopColor="#fdf497" />
            <stop offset="45%" stopColor="#fd5949" />
            <stop offset="60%" stopColor="#d6249f" />
            <stop offset="90%" stopColor="#285AEB" />
          </radialGradient>
        </defs>
        <rect width="22" height="22" x="1" y="1" rx="6" fill="url(#ig-grad)" />
        <rect
          width="15"
          height="15"
          x="4.5"
          y="4.5"
          rx="4.2"
          fill="none"
          stroke="#fff"
          strokeWidth="1.8"
        />
        <circle cx="12" cy="12" r="3.6" fill="none" stroke="#fff" strokeWidth="1.8" />
        <circle cx="16.8" cy="7.2" r="1.1" fill="#fff" />
      </svg>
    );
  }
  if (icon === "linkedin") {
    return (
      <svg viewBox="0 0 24 24" className="h-7 w-7 shrink-0" aria-hidden="true">
        <rect width="22" height="22" x="1" y="1" rx="4" fill="#0A66C2" />
        <path
          fill="#fff"
          d="M7.2 9.6H4.4V19h2.8V9.6ZM5.8 8.3a1.65 1.65 0 1 0 0-3.3 1.65 1.65 0 0 0 0 3.3ZM19.5 19h-2.8v-4.6c0-1.1-.02-2.5-1.54-2.5-1.54 0-1.78 1.2-1.78 2.42V19H10.6V9.6h2.68v1.28h.04c.37-.7 1.28-1.45 2.64-1.45 2.82 0 3.34 1.86 3.34 4.28V19Z"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="h-7 w-7 shrink-0" aria-hidden="true">
      <rect width="22" height="22" x="1" y="1" rx="5" fill="#14171A" />
      <path
        fill="#fff"
        d="M13.68 10.9 18.8 5h-1.22l-4.44 5.12L9.6 5H5.5l5.37 7.82L5.5 19h1.22l4.7-5.42L15.16 19h4.1l-5.58-8.1Zm-1.66 1.92-.55-.78L7.15 5.9h1.87l3.5 5 .55.78 4.55 6.5h-1.87l-3.73-5.36Z"
      />
    </svg>
  );
}

function SunflowerCornerSVG() {
  return (
    <svg
      viewBox="0 0 160 160"
      className="pointer-events-none absolute right-1.5 top-2 z-10 h-16 w-16 opacity-85 drop-shadow-[0_3px_8px_rgba(68,46,18,0.2)] md:right-2 md:top-3 md:h-26 md:w-26"
      aria-hidden="true"
    >
      <g transform="translate(86, 70)">
        {Array.from({ length: 18 }).map((_, i) => (
          <ellipse
            key={i}
            cx="0"
            cy="-36"
            rx="8.5"
            ry="23"
            transform={`rotate(${i * 20})`}
            fill={i % 2 === 0 ? "#EAB308" : "#F59E0B"}
            stroke="#92400E"
            strokeWidth="0.9"
          />
        ))}
        <circle cx="0" cy="0" r="20" fill="#451A03" stroke="#78350F" strokeWidth="2" />
        <circle
          cx="0"
          cy="0"
          r="14"
          fill="none"
          stroke="#B45309"
          strokeWidth="1.4"
          strokeDasharray="2.5 2.5"
        />
        <circle
          cx="0"
          cy="0"
          r="8"
          fill="none"
          stroke="#D97706"
          strokeWidth="1.2"
          strokeDasharray="2 2"
        />
        <path
          d="M -6 20 Q -18 52 -36 78"
          fill="none"
          stroke="#3F6212"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M -16 45 Q -42 38 -48 56 Q -28 64 -16 45 Z"
          fill="#4D7C0F"
          stroke="#365314"
          strokeWidth="1"
        />
        <path
          d="M -22 58 Q -4 66 -8 82 Q -26 76 -22 58 Z"
          fill="#65A30D"
          stroke="#365314"
          strokeWidth="1"
        />
      </g>
    </svg>
  );
}

function WaxSealStamp({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      className="group inline-flex items-center gap-2.5 rounded-full border border-[#8C1D18]/35 bg-[#fdf6e8] py-1.5 pl-2 pr-3.5 shadow-sm transition-all hover:scale-105 hover:border-[#8C1D18] hover:shadow-md"
    >
      <span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-[#b8251e] via-[#8C1D18] to-[#570f0c] font-serif text-[10px] font-bold tracking-wider text-[#f9e5b4] shadow-[inset_0_1px_2px_rgba(255,255,255,0.4),0_2px_6px_rgba(140,29,24,0.45)] ring-2 ring-[#8C1D18]/40">
        DZ
      </span>
      <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#8C1D18] group-hover:underline">
        {label} →
      </span>
    </button>
  );
}

const LETTERS_META: {
  id: LetterId;
  bookKey: "codex" | "claude" | "cursor";
  stamp: string;
  number: string;
  title: string;
  subtitle: string;
  footerBadge: string;
  coverImage: string;
  coverColor: string;
}[] = [
  {
    id: "socials",
    bookKey: "codex",
    stamp: "LETTER · I",
    number: "01",
    title: "01 / MY SOCIAL PLATFORMS",
    subtitle: "Where I Document Every Build, Break & Fix",
    footerBadge: "0 TO AI AGENCY — CHANDRAPUR",
    coverImage: "/assets/block3/cover-purple-linen.jpg",
    coverColor: "#b890dc",
  },
  {
    id: "skills",
    bookKey: "claude",
    stamp: "LETTER · II",
    number: "02",
    title: "02 / MY SKILLS & STACK",
    subtitle: "What I Actually Build & Use Every Single Day",
    footerBadge: "LIVE IN PRODUCTION · 13 SKILLS",
    coverImage: "/assets/block3/cover-red-linen.jpg",
    coverColor: "#8c1d18",
  },
  {
    id: "collabs",
    bookKey: "cursor",
    stamp: "LETTER · III",
    number: "03",
    title: "03 / BRAND COLLABORATIONS",
    subtitle: "End-to-End AI Ecosystems, Cinematic Reels & Custom Builds",
    footerBadge: "2 PAGES · NO FAKE HYPE",
    coverImage: "/assets/block3/cover-purple-linen.jpg",
    coverColor: "#b890dc",
  },
];

export function ThreeLettersShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const whiteoutVeilRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const [selectedLetter, setSelectedLetter] = useState<LetterId | null>(null);
  const [HoveredId, setHoveredId] = useState<LetterId | null>(null);
  const [collabPage, setCollabPage] = useState<1 | 2>(1);
  const [skillFilter, setSkillFilter] = useState<SkillCategory>("all");
  const [readProgress, setReadProgress] = useState(0);
  const [canScrollMore, setCanScrollMore] = useState(true);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [detailOrbit, setDetailOrbit] = useState({ yaw: -5, pitch: 0 });

  const updateScrollMetrics = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 4) {
      setReadProgress(100);
      setCanScrollMore(false);
    } else {
      const pct = Math.min(100, Math.max(0, Math.round((el.scrollTop / maxScroll) * 100)));
      setReadProgress(pct);
      setCanScrollMore(el.scrollTop < maxScroll - 12);
    }
  }, []);

  const openLetter = useCallback(
    (id: LetterId) => {
      playPaperFlipSound();
      setSelectedLetter(id);
      setSkillFilter("all");
      if (id === "collabs") {
        setCollabPage(1);
      }
      setTimeout(() => {
        if (scrollContainerRef.current) {
          scrollContainerRef.current.scrollTop = 0;
          updateScrollMetrics();
        }
      }, 40);
    },
    [updateScrollMetrics],
  );

  // 1. UNIVERSAL WHEEL-ANYWHERE SCROLLING WHEN A LETTER IS OPEN!
  // Intercepts mouse wheel / trackpad anywhere on the Block 3 stage (before Lenis can block it)
  // so scrolling over the 3D opened notebook, background, or parchment sheet scrolls the letter content smoothly.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !selectedLetter) return;

    const onStageWheel = (e: WheelEvent) => {
      const scroller = scrollContainerRef.current;
      if (!scroller) return;

      const maxScroll = scroller.scrollHeight - scroller.clientHeight;
      if (maxScroll <= 0) return;

      const isScrollingDown = e.deltaY > 0;
      const isScrollingUp = e.deltaY < 0;
      const atTop = scroller.scrollTop <= 1;
      const atBottom = scroller.scrollTop >= maxScroll - 1;

      // Always intercept wheel inside the stage to scroll the letter smoothly;
      // only allow page scroll up if the user is already at the top of the letter and scrolling up
      if ((isScrollingDown && !atBottom) || (isScrollingUp && !atTop) || isScrollingDown) {
        e.preventDefault();
        e.stopPropagation();
        scroller.scrollTop += e.deltaY;
        updateScrollMetrics();
      }
    };

    section.addEventListener("wheel", onStageWheel, { passive: false, capture: true });
    return () => {
      section.removeEventListener("wheel", onStageWheel, { capture: true });
    };
  }, [selectedLetter, updateScrollMetrics]);

  // 3. Keyboard Navigation (ArrowUp/Down to scroll letter, Left/Right to switch letters, Escape to close)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!selectedLetter) return;
      const scroller = scrollContainerRef.current;

      if (e.key === "Escape") {
        playPaperFlipSound();
        setSelectedLetter(null);
      } else if (e.key === "ArrowDown" && scroller) {
        e.preventDefault();
        scroller.scrollBy({ top: 140, behavior: "smooth" });
      } else if (e.key === "ArrowUp" && scroller) {
        e.preventDefault();
        scroller.scrollBy({ top: -140, behavior: "smooth" });
      } else if (e.key === "PageDown" && scroller) {
        e.preventDefault();
        scroller.scrollBy({ top: 380, behavior: "smooth" });
      } else if (e.key === "PageUp" && scroller) {
        e.preventDefault();
        scroller.scrollBy({ top: -380, behavior: "smooth" });
      } else if (e.key === "ArrowRight") {
        const order: LetterId[] = ["socials", "skills", "collabs"];
        const next = order[(order.indexOf(selectedLetter) + 1) % order.length];
        if (next) openLetter(next);
      } else if (e.key === "ArrowLeft") {
        const order: LetterId[] = ["socials", "skills", "collabs"];
        const prev = order[(order.indexOf(selectedLetter) + order.length - 1) % order.length];
        if (prev) openLetter(prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedLetter, openLetter]);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setPointer({ x: nx, y: ny });

    if (selectedLetter) {
      setDetailOrbit({
        yaw: Math.max(-16, Math.min(16, nx * 24)),
        pitch: Math.max(-10, Math.min(10, -ny * 16)),
      });
    }
  };

  const scrollLetterBy = (delta: number) => {
    if (!scrollContainerRef.current) return;
    scrollContainerRef.current.scrollBy({ top: delta, behavior: "smooth" });
  };

  const isDetail = selectedLetter !== null;
  const filteredSkills =
    skillFilter === "all"
      ? SKILLS_LIST
      : SKILLS_LIST.filter((s) => s.category === skillFilter);

  return (
    <section
      id="letters-showcase"
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        setPointer({ x: 0, y: 0 });
        setDetailOrbit({ yaw: -5, pitch: 0 });
      }}
      data-mode={isDetail ? "detail" : "gallery"}
      className="threeui-letters-stage relative h-full w-full overflow-hidden select-none"
      style={
        {
          "--mx": `${pointer.x * 14}px`,
          "--my": `${pointer.y * 10}px`,
          "--glint-x": `${50 + pointer.x * 65}%`,
          "--glint-y": `${50 + pointer.y * 65}%`,
          backgroundColor: "#140e08",
        } as React.CSSProperties
      }
    >
      {/* Scene 2 Whiteout-to-Tungsten Cross-Dissolve Veil */}
      <div
        ref={whiteoutVeilRef}
        className="pointer-events-none absolute inset-0 z-40 transition-opacity duration-300"
        style={{
          background:
            "radial-gradient(circle at center, #FFFFFF 0%, #FFFDF5 60%, rgba(255,248,220,0) 100%)",
          opacity: 0,
        }}
      />

      {/* Ambient Moody Tungsten Lamp / Lantern Video Background */}
      <video
        className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover opacity-85"
        src="/media/lamp-bg.mp4"
        preload="metadata"
        autoPlay
        loop
        muted
        playsInline
      />

      {/* Warm Chiaroscuro Vignette Scrim */}
      <div
        className="pointer-events-none absolute inset-0 z-1"
        style={{
          background:
            "radial-gradient(circle at 50% 48%, rgba(28, 18, 10, 0.2) 0%, rgba(18, 11, 6, 0.62) 65%, rgba(10, 6, 3, 0.88) 100%)",
        }}
      />

      {/* Top Subtle Section Header Bar — Leaves room on mobile top-right for the Song Play/Pause pill */}
      <div className="pointer-events-none relative z-30 flex w-full items-center justify-between px-3.5 pt-3.5 md:px-10 md:pt-7">
        <div className={`flex items-center gap-3.5 ${isDetail ? "max-md:hidden" : "max-md:max-w-[60vw]"}`}>
          <span
            className="text-[14px] leading-tight font-bold uppercase tracking-[0.06em] text-[#f3e5ab] drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)] md:text-[22px]"
            style={{ fontFamily: "'Avilock Bold', 'Signa', 'Kanit', sans-serif" }}
          >
            Dishant&apos;s Three Letters
          </span>
          <span className="hidden rounded-full border border-[#ebd5b3]/30 bg-[#1e140c]/75 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-[#ebd5b3] backdrop-blur-sm md:inline-block">
            {isDetail ? "Scroll Wheel Anywhere to Read Letter" : "Click Any Folio to Open"}
          </span>
        </div>

        {isDetail && (
          <button
            type="button"
            onClick={() => {
              playPaperFlipSound();
              setSelectedLetter(null);
            }}
            className="pointer-events-auto flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#f3e5ab]/45 bg-[#24180e]/90 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-widest text-[#f3e5ab] shadow-lg backdrop-blur-md transition-all active:scale-95 hover:scale-105 hover:bg-[#382516] md:px-4 md:py-2 md:text-xs"
          >
            <span className="md:hidden">← All Letters</span>
            <span className="hidden md:inline">← Back to All 3 Letters</span>
          </button>
        )}
      </div>

      {/* Giant ThreeUI Background Hero Word ("Lovely Home" Script Font) */}
      <h2
        aria-hidden="true"
        className={`threeui-hero-script pointer-events-none absolute left-1/2 top-[2%] z-2 m-0 whitespace-nowrap leading-[1.08] text-[#dfb980]/38 transition-all duration-700 max-md:top-[52px] ${
          isDetail ? "scale-90 opacity-0 blur-xl" : "opacity-100"
        }`}
        style={{
          fontFamily: "'Lovely Home', 'Cormorant Garamond', Georgia, cursive",
          fontSize: "clamp(68px, 15vw, 230px)",
          fontWeight: 400,
          fontStyle: "normal",
          letterSpacing: "0.01em",
          transform: `translate3d(calc(-50% + ${pointer.x * -18}px), ${pointer.y * -12}px, 0)`,
        }}
      >
        Letters
      </h2>

      {/* 3D Book / Letter Gallery Stage */}
      <div className="threeui-gallery relative z-10 h-[calc(100%-56px)] w-full">
        {LETTERS_META.map((letter, idx) => {
          const isSelected = selectedLetter === letter.id;
          const isHidden = isDetail && !isSelected;
          const isHovered = HoveredId === letter.id;
          const depth = idx === 1 ? 1 : 0.6;

          return (
            <button
              key={letter.id}
              type="button"
              data-book={letter.bookKey}
              data-hovered={isHovered ? "true" : "false"}
              aria-label={`Open ${letter.title}`}
              onClick={() => {
                if (!isDetail) openLetter(letter.id);
              }}
              onPointerEnter={() => setHoveredId(letter.id)}
              onPointerLeave={() => setHoveredId(null)}
              className={`threeui-book-card ${isSelected ? "selected" : ""} ${
                isHidden ? "hidden-card" : ""
              }`}
              style={
                {
                  "--cover-color": letter.coverColor,
                  "--cover": `url('${letter.coverImage}')`,
                  "--local-x": `${pointer.x * 20 * depth}px`,
                  "--local-y": `${pointer.y * 12 * depth}px`,
                  "--detail-yaw": `${detailOrbit.yaw}deg`,
                  "--detail-pitch": `${detailOrbit.pitch}deg`,
                } as React.CSSProperties
              }
            >
              <span className="threeui-book">
                <span className="threeui-book-shadow" />
                <span className="threeui-book-back" />
                <span className="threeui-page-block" />
                <span className="threeui-page-fan">
                  <i />
                  <i />
                  <i />
                  <i />
                </span>

                {/* Front Hardcover with Linen Texture + Straight Centered Kraft Label + Attached Flower Ring */}
                <span className="threeui-front-cover">
                  {/* Dynamic Tungsten Specular Foil Glint + Spine Rim Light */}
                  <span className="threeui-spine-glow" />
                  <span className="threeui-cover-glint" />

                  {/* Centered Upright Double-Bordered Kraft Paper Sticker Box */}
                  <span className="threeui-kraft-sticker">
                    <span className="threeui-kraft-inner">
                      <span className="threeui-kraft-kicker">{letter.stamp}</span>
                      <span className="threeui-kraft-title">{letter.title}</span>
                      <span className="threeui-kraft-divider" />
                      <span className="threeui-kraft-subtitle">{letter.subtitle}</span>
                      <span className="threeui-kraft-footer">[{letter.footerBadge}]</span>
                    </span>
                  </span>

                  {/* Attached 3D Purple Flower Ring on Right Clasp Edge */}
                  <img
                    src="/assets/block3/flower-ring.png"
                    alt=""
                    aria-hidden="true"
                    className="threeui-flower-ring"
                  />
                </span>

                <span className="threeui-open-badge">Open Letter</span>
              </span>
            </button>
          );
        })}

        {/* MOBILE ONLY (<= 767px): Simple, Concise, 100%-Readable 3-Letter Folio Stack (Zero clipped edges or overlaps!) */}
        {!isDetail && (
          <div className="pointer-events-auto absolute inset-x-3.5 top-[78px] z-30 flex h-[calc(100svh-140px)] flex-col justify-center gap-2.5 md:hidden">
            {LETTERS_META.map((item) => (
              <button
                key={`mobile-card-${item.id}`}
                type="button"
                onClick={() => openLetter(item.id)}
                className="group relative flex w-full cursor-pointer items-stretch overflow-hidden rounded-xl border border-[#f5e6c8]/30 bg-[#21150c]/88 p-0 text-left shadow-[0_12px_28px_rgba(0,0,0,0.62)] transition-transform duration-200 active:scale-[0.98]"
              >
                {/* Real Linen Spine Strip matching each Folio Book */}
                <span
                  aria-hidden="true"
                  className="w-3.5 shrink-0 border-r border-black/30 bg-cover bg-center"
                  style={{
                    backgroundColor: item.coverColor,
                    backgroundImage: `url('${item.coverImage}')`,
                  }}
                />

                {/* Kraft Paper Inner Label Card */}
                <span
                  className="flex min-w-0 flex-1 items-center justify-between gap-3 overflow-hidden bg-cover bg-center px-3.5 py-3"
                  style={{
                    backgroundColor: "#d9b98b",
                    backgroundImage: "url('/assets/block3/kraft-paper.jpg')",
                  }}
                >
                  <span className="min-w-0 flex-1 border-l-2 border-[#1E1B18]/75 pl-2.5">
                    <span className="block whitespace-nowrap font-mono text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#8C1D18]">
                      {item.stamp}
                    </span>
                    <span
                      className="mt-0.5 block truncate text-[16px] leading-snug font-bold uppercase tracking-tight text-[#1E1B18]"
                      style={{
                        fontFamily: "'Grandia', 'Avilock Bold', 'Cormorant Garamond', Georgia, serif",
                      }}
                    >
                      {item.title}
                    </span>
                    <span
                      className="mt-0.5 block truncate text-[12.5px] leading-tight text-[#2b1f14]"
                      style={{ fontFamily: "'Bloryn', Georgia, serif" }}
                    >
                      {item.subtitle}
                    </span>
                  </span>

                  <span className="flex shrink-0 flex-col items-center gap-1">
                    <img
                      src="/assets/block3/flower-ring.png"
                      alt=""
                      aria-hidden="true"
                      className="h-7 w-7 object-contain drop-shadow-[0_3px_6px_rgba(0,0,0,0.45)]"
                    />
                    <span className="whitespace-nowrap rounded-full border border-[#1E1B18]/75 bg-[#f5e9ce] px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-[#1E1B18]">
                      Open →
                    </span>
                  </span>
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Close Button (Desktop/Tablet Only — Mobile uses the clean top-left "← All Letters" pill) */}
        {isDetail && (
          <button
            type="button"
            onClick={() => {
              playPaperFlipSound();
              setSelectedLetter(null);
            }}
            aria-label="Close letter view"
            className="absolute left-[21.5%] top-4 z-50 hidden h-11 w-11 -translate-x-1/2 place-items-center rounded-full border border-[#f5e6c8]/50 bg-[#23170d]/90 text-xl text-[#f5e6c8] shadow-xl backdrop-blur-md transition-all hover:scale-110 hover:bg-[#3a2616] md:grid"
          >
            ×
          </button>
        )}

        {/* Open Letter Inside Lined Sunflower & Wildflower Parchment Panel */}
        <div
          data-lenis-prevent
          data-lenis-prevent-wheel
          data-lenis-prevent-touch
          className={`threeui-detail-panel ${
            isDetail ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
          }`}
          aria-hidden={!isDetail}
        >
          <div
            data-lenis-prevent
            data-lenis-prevent-wheel
            data-lenis-prevent-touch
            className="threeui-parchment-sheet"
          >
            {/* Reading Progress Bar across top edge of the parchment sheet */}
            <div className="pointer-events-none absolute left-0 right-0 top-0 z-20 h-1.5 overflow-hidden rounded-t-[13px] bg-[#3d2817]/15">
              <div
                className="h-full bg-gradient-to-r from-[#8C1D18] via-[#b8251e] to-[#d97706] transition-all duration-150"
                style={{ width: `${readProgress}%` }}
              />
            </div>

            {/* Botanical Sunflower Corner Detail */}
            <SunflowerCornerSVG />

            {/* Top Ink Stamp Bar on Parchment */}
            <div className="relative z-10 mb-2 flex flex-wrap items-center justify-between gap-1.5 border-b-2 border-[#3d2817]/25 pb-2 pr-12 md:mb-3 md:gap-2 md:pb-2.5 md:pr-22">
              <div className="flex flex-wrap items-center gap-1.5 md:gap-2">
                <span className="inline-block rounded border border-[#8C1D18]/50 bg-[#8C1D18]/10 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-[#8C1D18] md:px-2.5 md:text-[10.5px] md:tracking-widest">
                  {selectedLetter === "socials" && "[ 0 TO AI AGENCY — CHANDRAPUR ]"}
                  {selectedLetter === "skills" && "[ LIVE IN PRODUCTION · 13 DAILY SKILLS ]"}
                  {selectedLetter === "collabs" &&
                    `[ COLLABORATION DOSSIER · PAGE 0${collabPage} OF 02 ]`}
                </span>
                <span className="rounded bg-[#3d2817]/10 px-2 py-0.5 font-mono text-[10px] font-bold text-[#5C3A21]">
                  {readProgress}% READ
                </span>
              </div>

              {selectedLetter === "collabs" && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      playPaperFlipSound();
                      setCollabPage(1);
                      if (scrollContainerRef.current) {
                        scrollContainerRef.current.scrollTop = 0;
                        updateScrollMetrics();
                      }
                    }}
                    className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider transition-all ${
                      collabPage === 1
                        ? "bg-[#8C1D18] text-[#FDF8EE] shadow"
                        : "bg-[#3d2817]/10 text-[#3d2817] hover:bg-[#3d2817]/20"
                    }`}
                  >
                    Page 01 · 5 Pillars
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playPaperFlipSound();
                      setCollabPage(2);
                      if (scrollContainerRef.current) {
                        scrollContainerRef.current.scrollTop = 0;
                        updateScrollMetrics();
                      }
                    }}
                    className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider transition-all ${
                      collabPage === 2
                        ? "bg-[#8C1D18] text-[#FDF8EE] shadow"
                        : "bg-[#3d2817]/10 text-[#3d2817] hover:bg-[#3d2817]/20"
                    }`}
                  >
                    Page 02 · 4-Step Roadmap
                  </button>
                </div>
              )}
            </div>

            {/* Scrollable Lined Parchment Body */}
            <div
              ref={scrollContainerRef}
              onScroll={updateScrollMetrics}
              data-lenis-prevent
              data-lenis-prevent-wheel
              data-lenis-prevent-touch
              tabIndex={0}
              className="threeui-parchment-scroll"
            >
              {/* ==================== LETTER 1: MY SOCIAL PLATFORMS ==================== */}
              {selectedLetter === "socials" && (
                <div>
                  <h3
                    className="mb-2 text-3xl font-bold tracking-tight text-[#8C1D18] sm:text-4xl"
                    style={{
                      fontFamily: "'Grandia', 'Avilock Bold', 'Cormorant Garamond', Georgia, serif",
                    }}
                  >
                    01 / MY SOCIAL PLATFORMS
                  </h3>
                  <p
                    className="mb-4 text-lg italic text-[#5C3A21]"
                    style={{ fontFamily: "'Bloryn', 'FeelFree', cursive, serif" }}
                  >
                    Where I Document Every Build, Break &amp; Fix
                  </p>

                  <blockquote
                    className="mb-6 rounded-xl border-l-4 border-[#8C1D18] bg-[#fdf8ee]/85 p-4 text-[#1E1B18] shadow-xs"
                    style={{
                      fontFamily: "'Bloryn', Georgia, serif",
                      fontSize: "19px",
                      lineHeight: 1.65,
                    }}
                  >
                    &ldquo;I&apos;m 19, from Ballarpur, Chandrapur, Maharashtra. Building an AI
                    agency from zero, in public. Right here, and everywhere else I post. No design
                    degree. No CS degree. No funded runway. Most of what I share isn&apos;t a
                    polished case study—it&apos;s the real process. The automation that broke six
                    times before it finally worked. Pick a platform below and follow the real
                    journey once the hype is stripped away:&rdquo;
                  </blockquote>

                  <div className="grid gap-4">
                    {SOCIAL_PLATFORMS.map((platform) => (
                      <a
                        key={platform.name}
                        href={platform.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group relative flex flex-col gap-2 rounded-2xl border border-[#3d2817]/25 bg-[#fdf8ee]/90 p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#8C1D18] hover:bg-[#fffdf7] hover:shadow-md"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <PlatformLogo icon={platform.icon} />
                            <div>
                              <div className="flex items-center gap-2">
                                <span
                                  className="text-xl font-bold text-[#1E1B18] group-hover:text-[#8C1D18]"
                                  style={{
                                    fontFamily:
                                      "'Avilock Bold', 'Grandia', 'Cormorant Garamond', serif",
                                  }}
                                >
                                  {platform.name}
                                </span>
                                <span className="rounded bg-[#8C1D18]/12 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#8C1D18]">
                                  {platform.badge}
                                </span>
                              </div>
                              <span className="font-mono text-xs font-semibold text-[#5C3A21]">
                                {platform.handle}
                              </span>
                            </div>
                          </div>

                          <span className="inline-flex items-center gap-1 rounded-full border border-[#8C1D18]/35 bg-[#8C1D18]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#8C1D18] transition-all group-hover:bg-[#8C1D18] group-hover:text-[#FDF8EE]">
                            Visit Profile ↗
                          </span>
                        </div>

                        <p
                          className="mt-1 text-[#251E18]"
                          style={{
                            fontFamily: "'Bloryn', Georgia, serif",
                            fontSize: "18.5px",
                            lineHeight: 1.62,
                          }}
                        >
                          {platform.description}
                        </p>
                      </a>
                    ))}
                  </div>

                  <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#3d2817]/25 pt-4">
                    <WaxSealStamp
                      onClick={() => openLetter("skills")}
                      label="Next: Letter 02 (13 Skills)"
                    />
                    <span
                      className="text-3xl text-[#8C1D18]"
                      style={{ fontFamily: "'Lonia Signature', 'FeelFree', cursive" }}
                    >
                      — Dishant Zungare
                    </span>
                  </div>
                </div>
              )}

              {/* ==================== LETTER 2: MY SKILLS & STACK ==================== */}
              {selectedLetter === "skills" && (
                <div>
                  <h3
                    className="mb-2 text-3xl font-bold tracking-tight text-[#8C1D18] sm:text-4xl"
                    style={{
                      fontFamily: "'Grandia', 'Avilock Bold', 'Cormorant Garamond', Georgia, serif",
                    }}
                  >
                    02 / MY SKILLS &amp; STACK
                  </h3>
                  <p
                    className="mb-3 text-lg italic text-[#5C3A21]"
                    style={{ fontFamily: "'Bloryn', 'FeelFree', cursive, serif" }}
                  >
                    What I Actually Build &amp; Use Every Single Day
                  </p>

                  <blockquote
                    className="mb-4 rounded-xl border-l-4 border-[#8C1D18] bg-[#fdf8ee]/85 p-4 text-[#1E1B18] shadow-xs"
                    style={{
                      fontFamily: "'Bloryn', Georgia, serif",
                      fontSize: "19px",
                      lineHeight: 1.65,
                    }}
                  >
                    &ldquo;No CS degree and no funded team. Just time, a free-tier AI toolkit, and
                    every day spent figuring out what actually works. I&apos;m not calling myself a
                    corporate consultant—I&apos;d rather just show you what I build every single
                    day. My content is my proof of work.&rdquo;
                  </blockquote>

                  {/* Interactive Skill Domain Filter Bar */}
                  <div className="mb-4 flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        { id: "all", label: "All 13 Skills" },
                        { id: "agents", label: "AI & Voice Agents (3)" },
                        { id: "code", label: "Backend & Vibe Coding (2)" },
                        { id: "film", label: "AI Film & Motion (4)" },
                        { id: "design", label: "Web & UI Design (4)" },
                      ] as { id: SkillCategory; label: string }[]
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setSkillFilter(tab.id)}
                        className={`rounded-full px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider transition-all ${
                          skillFilter === tab.id
                            ? "bg-[#8C1D18] text-[#FDF8EE] shadow-xs"
                            : "border border-[#3d2817]/25 bg-[#fdf8ee]/80 text-[#3d2817] hover:bg-[#3d2817]/15"
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <ol className="m-0 grid list-none gap-3.5 p-0">
                    {filteredSkills.map((skill) => (
                      <li
                        key={skill.num}
                        className="rounded-xl border border-[#3d2817]/22 bg-[#fdf8ee]/90 p-4 shadow-xs transition-all hover:border-[#8C1D18]/60 hover:bg-[#fffdf8]"
                      >
                        <div className="mb-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#8C1D18]/80">
                          {skill.tag}
                        </div>
                        <div className="mb-1 flex items-baseline gap-2">
                          <span
                            className="text-xl font-bold text-[#8C1D18]"
                            style={{
                              fontFamily: "'Avilock Bold', 'Grandia', Georgia, serif",
                            }}
                          >
                            {skill.num}.
                          </span>
                          <h4
                            className="text-xl font-bold text-[#1E1B18]"
                            style={{
                              fontFamily: "'Avilock Bold', 'Grandia', 'Cormorant Garamond', serif",
                            }}
                          >
                            {skill.title}
                          </h4>
                        </div>
                        <p
                          className="text-[#261F19]"
                          style={{
                            fontFamily: "'Bloryn', Georgia, serif",
                            fontSize: "18.5px",
                            lineHeight: 1.65,
                            letterSpacing: "0.01em",
                          }}
                        >
                          {skill.body}
                        </p>
                      </li>
                    ))}
                  </ol>

                  <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#3d2817]/25 pt-4">
                    <WaxSealStamp
                      onClick={() => openLetter("collabs")}
                      label="Next: Letter 03 (Collaborations)"
                    />
                    <span
                      className="text-3xl text-[#8C1D18]"
                      style={{ fontFamily: "'Lonia Signature', 'FeelFree', cursive" }}
                    >
                      — Dishant Zungare
                    </span>
                  </div>
                </div>
              )}

              {/* ==================== LETTER 3: BRAND COLLABORATIONS (2 PAGES) ==================== */}
              {selectedLetter === "collabs" && collabPage === 1 && (
                <div>
                  <h3
                    className="mb-2 text-3xl font-bold tracking-tight text-[#8C1D18] sm:text-4xl"
                    style={{
                      fontFamily: "'Grandia', 'Avilock Bold', 'Cormorant Garamond', Georgia, serif",
                    }}
                  >
                    03 / BRAND COLLABORATIONS
                  </h3>
                  <p
                    className="mb-4 text-lg italic text-[#5C3A21]"
                    style={{ fontFamily: "'Bloryn', 'FeelFree', cursive, serif" }}
                  >
                    Inside Page 01 — The 5 Core Collaboration Pillars
                  </p>

                  <blockquote
                    className="mb-6 rounded-xl border-l-4 border-[#8C1D18] bg-[#fdf8ee]/85 p-4 text-[#1E1B18] shadow-xs"
                    style={{
                      fontFamily: "'Bloryn', Georgia, serif",
                      fontSize: "19px",
                      lineHeight: 1.65,
                    }}
                  >
                    &ldquo;I don&apos;t just ship isolated one-off tasks—I build complete,
                    end-to-end AI ecosystems that help businesses and creators get their work done
                    faster without the fake hype. Here are the five ways we can collaborate:&rdquo;
                  </blockquote>

                  <ol className="m-0 grid list-none gap-4 p-0">
                    {COLLAB_PILLARS.map((pillar) => (
                      <li
                        key={pillar.num}
                        className="rounded-xl border border-[#3d2817]/22 bg-[#fdf8ee]/90 p-4 shadow-xs transition-all hover:border-[#8C1D18]/60 hover:bg-[#fffdf8]"
                      >
                        <div className="mb-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[#8C1D18]">
                          {pillar.tag}
                        </div>
                        <h4
                          className="mb-1.5 text-xl font-bold text-[#1E1B18]"
                          style={{
                            fontFamily: "'Avilock Bold', 'Grandia', 'Cormorant Garamond', serif",
                          }}
                        >
                          {pillar.num}. {pillar.title}
                        </h4>
                        <p
                          className="text-[#261F19]"
                          style={{
                            fontFamily: "'Bloryn', Georgia, serif",
                            fontSize: "18.5px",
                            lineHeight: 1.65,
                          }}
                        >
                          {pillar.body}
                        </p>
                      </li>
                    ))}
                  </ol>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#3d2817]/25 pt-4">
                    <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#5C3A21]">
                      Page 01 of 02 · Collaboration Pillars
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        playPaperFlipSound();
                        setCollabPage(2);
                        if (scrollContainerRef.current) {
                          scrollContainerRef.current.scrollTop = 0;
                          updateScrollMetrics();
                        }
                      }}
                      className="inline-flex items-center gap-2 rounded-full bg-[#8C1D18] px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-[#FDF8EE] shadow-md transition-all hover:scale-105 hover:bg-[#6e1511]"
                    >
                      <span>Flip to Page 02 · Execution Roadmap →</span>
                    </button>
                  </div>
                </div>
              )}

              {selectedLetter === "collabs" && collabPage === 2 && (
                <div>
                  <h3
                    className="mb-2 text-2xl font-bold uppercase tracking-tight text-[#8C1D18] sm:text-3xl"
                    style={{
                      fontFamily: "'Avilock Bold', 'Grandia', 'Cormorant Garamond', Georgia, serif",
                    }}
                  >
                    FROM FIRST MESSAGE TO SHIPPED IN PRODUCTION
                  </h3>
                  <p
                    className="mb-5 text-lg italic text-[#5C3A21]"
                    style={{ fontFamily: "'Bloryn', 'FeelFree', cursive, serif" }}
                  >
                    Inside Page 02 — How a Collaboration Runs End-to-End (The 4-Step Workflow)
                  </p>

                  <div className="grid gap-4">
                    {COLLAB_ROADMAP.map((item) => (
                      <div
                        key={item.step}
                        className="rounded-xl border border-[#3d2817]/25 bg-[#fdf8ee]/90 p-4 shadow-xs"
                      >
                        <div className="mb-1 flex items-center gap-2.5">
                          <span className="rounded bg-[#8C1D18] px-2.5 py-0.5 font-mono text-xs font-bold uppercase tracking-wider text-[#FDF8EE]">
                            {item.step}
                          </span>
                          <h4
                            className="text-xl font-bold text-[#1E1B18]"
                            style={{
                              fontFamily: "'Avilock Bold', 'Grandia', 'Cormorant Garamond', serif",
                            }}
                          >
                            {item.title}
                          </h4>
                        </div>
                        <p
                          className="mt-1 text-[#261F19]"
                          style={{
                            fontFamily: "'Bloryn', Georgia, serif",
                            fontSize: "19px",
                            lineHeight: 1.65,
                          }}
                        >
                          {item.body}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Bottom Page 2 Pointer Note (Zero Contact Clutter Rule) */}
                  <div className="mt-6 rounded-2xl border-2 border-dashed border-[#8C1D18]/50 bg-[#fdf8ee]/95 p-5 shadow-xs">
                    <p
                      className="text-[#1E1B18]"
                      style={{
                        fontFamily: "'Bloryn', Georgia, serif",
                        fontSize: "19.5px",
                        lineHeight: 1.65,
                      }}
                    >
                      &ldquo;Ready to build a complete AI ecosystem, ship a cinematic campaign, or
                      put your AI platform to the test? Scroll down past these letters to the bottom
                      Contact Hub to reach out directly.&rdquo;
                    </p>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          playPaperFlipSound();
                          setCollabPage(1);
                          if (scrollContainerRef.current) {
                            scrollContainerRef.current.scrollTop = 0;
                            updateScrollMetrics();
                          }
                        }}
                        className="rounded-full border border-[#3d2817]/45 bg-[#fffdf8] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#3d2817] shadow-xs transition-all hover:bg-[#8C1D18] hover:text-[#FDF8EE]"
                      >
                        ← Back to Page 01 (5 Pillars)
                      </button>
                      <span
                        className="text-3xl text-[#8C1D18]"
                        style={{ fontFamily: "'Lonia Signature', 'FeelFree', cursive" }}
                      >
                        — Dishant Zungare
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Parchment Scroll Helper Bar (Desktop/Tablet Wheel Hint — Hidden on mobile touchscreens to keep layout concise) */}
            <div className="relative z-10 mt-2.5 hidden items-center justify-between gap-2 border-t border-[#3d2817]/20 pt-2 md:flex">
              <span className="rounded-full border border-[#3d2817]/20 bg-[#fdf8ee]/95 px-3 py-1 font-mono text-[10.5px] font-bold text-[#3d2817] shadow-2xs">
                {canScrollMore
                  ? "↓ Scroll wheel anywhere or click arrows"
                  : "✓ End of page reached"}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => scrollLetterBy(-220)}
                  aria-label="Scroll page up"
                  className="rounded-full border border-[#3d2817]/30 bg-[#fdf8ee] px-2.5 py-1 font-mono text-xs font-bold text-[#3d2817] shadow-2xs transition-all hover:bg-[#8C1D18] hover:text-[#FDF8EE]"
                >
                  ↑ Up
                </button>
                <button
                  type="button"
                  onClick={() => scrollLetterBy(220)}
                  aria-label="Scroll page down"
                  className="rounded-full border border-[#8C1D18]/40 bg-[#8C1D18] px-3 py-1 font-mono text-xs font-bold text-[#FDF8EE] shadow-2xs transition-all hover:bg-[#6e1511]"
                >
                  ↓ Scroll Down
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Dock Action Rail (Switch Between the 3 Letters Anytime) */}
          <div className="mt-2 flex items-center justify-between gap-1.5 rounded-full border border-[#f5e6c8]/25 bg-[#21150c]/92 p-1.5 backdrop-blur-md md:mt-2.5 md:gap-2 md:p-2">
            {LETTERS_META.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => openLetter(item.id)}
                className={`min-h-[38px] flex-1 rounded-full px-2 py-1.5 text-[10.5px] font-bold uppercase tracking-wider transition-all md:px-3 md:py-2 md:text-xs ${
                  selectedLetter === item.id
                    ? "bg-[#dfb980] text-[#1e140a] shadow"
                    : "text-[#ebd5b3] hover:bg-[#ebd5b3]/15"
                }`}
              >
                {item.number} ·{" "}
                {item.id === "socials"
                  ? "Socials"
                  : item.id === "skills"
                    ? "Skills"
                    : "Collabs"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Falling Warm Golden Lantern Petals / Blossoms in Detail Mode */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-15 overflow-hidden transition-opacity duration-700 ${
          isDetail ? "opacity-100" : "opacity-0"
        }`}
      >
        {[
          { x: "5%", size: "26px", r: "18deg", dur: "10s", delay: "-4s" },
          { x: "18%", size: "18px", r: "74deg", dur: "8.5s", delay: "-1s" },
          { x: "32%", size: "22px", r: "-20deg", dur: "11s", delay: "-7s" },
          { x: "47%", size: "17px", r: "48deg", dur: "9.5s", delay: "-5s" },
          { x: "63%", size: "24px", r: "12deg", dur: "12s", delay: "-8s" },
          { x: "78%", size: "20px", r: "92deg", dur: "9s", delay: "-3s" },
          { x: "91%", size: "22px", r: "-14deg", dur: "10.5s", delay: "-6s" },
        ].map((b, i) => (
          <span
            key={i}
            className="threeui-blossom"
            style={
              {
                "--blossom-x": b.x,
                "--blossom-size": b.size,
                "--blossom-r": b.r,
                "--blossom-duration": b.dur,
                "--blossom-delay": b.delay,
              } as React.CSSProperties
            }
          >
            <i />
            <i />
            <i />
            <i />
            <i />
          </span>
        ))}
      </div>

      <style>{`
        .threeui-gallery {
          perspective: 1400px;
          transform-style: flat;
        }

        .threeui-book-card {
          --hover-y: 0px;
          position: absolute;
          left: var(--x);
          top: var(--y);
          width: var(--w);
          aspect-ratio: 0.672 / 1;
          padding: 0;
          border: 0;
          outline: 0;
          background: transparent;
          cursor: pointer;
          transform: translate3d(
              calc(-50% + var(--local-x, 0px)),
              calc(var(--hover-y) + var(--local-y, 0px)),
              0
            )
            rotate(var(--r))
            rotateY(var(--yaw));
          transform-style: preserve-3d;
          transition:
            left 1000ms cubic-bezier(0.2, 0.78, 0.2, 1),
            top 1000ms cubic-bezier(0.2, 0.78, 0.2, 1),
            width 1000ms cubic-bezier(0.2, 0.78, 0.2, 1),
            opacity 480ms ease,
            filter 480ms ease,
            transform 520ms cubic-bezier(0.2, 0.78, 0.2, 1);
          will-change: transform, left, top, width;
        }

        .threeui-book-card[data-book="codex"] {
          --x: calc(50% - min(22.5vw, 31vh, 310px));
          --y: 23.5%;
          --w: min(29vw, 42.5vh, 425px);
          --r: -7.5deg;
          --yaw: -7deg;
          z-index: 1;
        }

        .threeui-book-card[data-book="claude"] {
          --x: 50%;
          --y: 17.5%;
          --w: min(31vw, 45.5vh, 455px);
          --r: 0.8deg;
          --yaw: -3deg;
          z-index: 3;
        }

        .threeui-book-card[data-book="cursor"] {
          --x: calc(50% + min(22.5vw, 31vh, 310px));
          --y: 24.5%;
          --w: min(29vw, 42.5vh, 425px);
          --r: 7.5deg;
          --yaw: 7deg;
          z-index: 2;
        }

        .threeui-book-card:hover,
        .threeui-book-card[data-hovered="true"] {
          --hover-y: -26px;
          z-index: 8;
        }

        .threeui-book {
          position: relative;
          display: block;
          width: 100%;
          height: 100%;
          transform-style: preserve-3d;
          transition: transform 760ms cubic-bezier(0.2, 0.78, 0.2, 1);
        }

        .threeui-book-card:hover .threeui-book {
          transform: scale(1.035) rotateX(-1.5deg);
        }

        .threeui-book-back,
        .threeui-page-block,
        .threeui-page-fan,
        .threeui-front-cover,
        .threeui-book-shadow {
          position: absolute;
          inset: 0;
          border-radius: 4px 8px 8px 4px;
        }

        .threeui-book-shadow {
          z-index: -2;
          inset: 5% -4% -2% 4%;
          border-radius: 14px;
          background: rgba(12, 7, 3, 0.78);
          filter: blur(24px);
          opacity: 0.82;
          transform: translate3d(18px, 28px, -60px);
        }

        .threeui-book-back {
          z-index: 0;
          background: var(--cover-color);
          box-shadow: 0 18px 34px rgba(14, 9, 4, 0.55);
          transform: translate3d(7px, 1px, -26px);
        }

        .threeui-page-block {
          z-index: 1;
          inset: 1.7% 1.4% 1.7% 3.8%;
          overflow: visible;
          border: 1px solid rgba(84, 68, 45, 0.3);
          border-radius: 2px 5px 5px 2px;
          background:
            repeating-linear-gradient(
              0deg,
              rgba(105, 86, 58, 0.14) 0,
              rgba(105, 86, 58, 0.14) 1px,
              transparent 1px,
              transparent 2.8px
            ),
            linear-gradient(90deg, #cfc1a4 0%, #f2e8d2 14%, #e7dac0 87%, #cbb894 100%);
          box-shadow: 7px 5px 16px rgba(31, 23, 13, 0.3);
          transform: translate3d(7px, 1px, -12px);
          transition: transform 1000ms cubic-bezier(0.2, 0.78, 0.2, 1), inset 1000ms cubic-bezier(0.2, 0.78, 0.2, 1);
        }

        .threeui-page-block::before {
          content: "";
          position: absolute;
          top: -7px;
          right: 1px;
          left: 1px;
          height: 8px;
          border-radius: 2px 4px 0 0;
          background: repeating-linear-gradient(
            90deg,
            #d9cbae 0,
            #d9cbae 2px,
            #f2e7cf 2px,
            #f2e7cf 5px
          );
          transform: skewX(-8deg);
          transform-origin: bottom left;
        }

        .threeui-page-block::after {
          content: "";
          position: absolute;
          top: 0;
          right: -7px;
          width: 8px;
          height: 100%;
          border-radius: 0 4px 4px 0;
          background: repeating-linear-gradient(
            0deg,
            #cbb995 0,
            #cbb995 1px,
            #eee3cd 1px,
            #eee3cd 3px
          );
          box-shadow: 3px 2px 7px rgba(35, 26, 14, 0.22);
          transform: skewY(-2deg);
          transform-origin: left center;
        }

        .threeui-page-fan {
          z-index: 2;
          inset: 2.4% 2% 2.4% 4.3%;
          pointer-events: none;
          transform-style: preserve-3d;
        }

        .threeui-page-fan i {
          position: absolute;
          inset: 0;
          display: block;
          border: 1px solid rgba(102, 83, 55, 0.25);
          border-radius: 2px 5px 5px 2px;
          background-image: url('/assets/block3/inside-parchment.jpg');
          background-size: cover;
          background-position: center;
          box-shadow: 3px 5px 10px rgba(37, 28, 16, 0.12);
          opacity: 0;
          transform: translate3d(0, 0, 0) rotateY(0);
          transform-origin: 1.5% center;
          transition: opacity 500ms ease, transform 1100ms cubic-bezier(0.2, 0.78, 0.2, 1);
        }

        .threeui-front-cover {
          z-index: 3;
          overflow: visible;
          border: 1px solid rgba(255, 236, 200, 0.24);
          background-color: var(--cover-color);
          background-image: var(--cover);
          background-position: center;
          background-size: cover;
          box-shadow:
            0 25px 40px rgba(16, 10, 4, 0.55),
            inset -12px 0 18px rgba(0, 0, 0, 0.18),
            inset 4px 0 9px rgba(255, 255, 255, 0.16);
          transform: translate3d(0, 0, 12px);
          transform-origin: 1.5% center;
          transform-style: preserve-3d;
          transition: transform 1100ms cubic-bezier(0.2, 0.78, 0.2, 1), box-shadow 600ms ease;
        }

        .threeui-front-cover::before {
          content: "";
          position: absolute;
          z-index: 3;
          top: 0;
          bottom: 0;
          left: 0;
          width: 6.5%;
          border-radius: 4px 0 0 4px;
          background: linear-gradient(
            90deg,
            rgba(0, 0, 0, 0.42),
            rgba(255, 255, 255, 0.12) 36%,
            rgba(0, 0, 0, 0.18) 76%,
            transparent
          );
          mix-blend-mode: multiply;
          opacity: 0.85;
        }

        .threeui-spine-glow {
          position: absolute;
          inset: 0;
          border-radius: inherit;
          pointer-events: none;
          box-shadow: inset 2px 0 18px rgba(255, 198, 109, 0.4);
          opacity: 0.45;
          transition: opacity 400ms ease;
        }

        .threeui-cover-glint {
          position: absolute;
          inset: 0;
          border-radius: inherit;
          pointer-events: none;
          background: radial-gradient(
            circle at var(--glint-x, 50%) var(--glint-y, 50%),
            rgba(255, 226, 168, 0.22) 0%,
            rgba(255, 200, 110, 0.06) 35%,
            transparent 68%
          );
          opacity: 0;
          transition: opacity 350ms ease;
        }

        .threeui-book-card:hover .threeui-spine-glow,
        .threeui-book-card:hover .threeui-cover-glint {
          opacity: 1;
        }

        /* Centered Upright Kraft Paper Double-Bordered Sticker Box */
        .threeui-kraft-sticker {
          position: absolute;
          z-index: 4;
          left: 50%;
          top: 50%;
          width: 68%;
          min-height: 46%;
          transform: translate(-50%, -50%);
          padding: 7px;
          border-radius: 2px;
          background-image: url('/assets/block3/kraft-paper.jpg');
          background-size: cover;
          background-position: center;
          box-shadow:
            0 6px 18px rgba(18, 10, 4, 0.36),
            0 1px 3px rgba(0, 0, 0, 0.3),
            inset 0 0 14px rgba(82, 51, 22, 0.22);
          display: flex;
          align-items: stretch;
          justify-content: stretch;
        }

        .threeui-kraft-inner {
          width: 100%;
          border: 2px solid #1E1B18;
          outline: 1.5px solid #1E1B18;
          outline-offset: -5px;
          padding: 14px 12px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: space-between;
          text-align: center;
          color: #1E1B18;
        }

        .threeui-kraft-kicker {
          font-family: 'Avilock Bold', 'Grandia', serif;
          font-size: clamp(8px, 0.68vw, 10.5px);
          font-weight: 700;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: #3d2817;
        }

        .threeui-kraft-title {
          margin-top: 6px;
          font-family: 'Grandia', 'Avilock Bold', 'Cormorant Garamond', Georgia, serif;
          font-size: clamp(16px, 1.65vw, 24px);
          font-weight: 700;
          line-height: 1.08;
          letter-spacing: -0.02em;
          color: #1E1B18;
          text-transform: uppercase;
        }

        .threeui-kraft-divider {
          width: 55%;
          height: 1.5px;
          margin: 8px auto;
          background: #1E1B18;
          opacity: 0.65;
          transition: width 350ms ease;
        }

        .threeui-book-card:hover .threeui-kraft-divider {
          width: 82%;
        }

        .threeui-kraft-subtitle {
          font-family: 'Bloryn', 'FeelFree', Georgia, serif;
          font-size: clamp(11px, 1.05vw, 15px);
          line-height: 1.3;
          color: #2b1f14;
        }

        .threeui-kraft-footer {
          margin-top: 8px;
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          font-size: clamp(7px, 0.56vw, 9px);
          font-weight: 700;
          letter-spacing: 0.1em;
          color: #8C1D18;
        }

        /* Attached 3D Purple Flower Ring Clasp on Right Edge */
        .threeui-flower-ring {
          position: absolute;
          z-index: 6;
          right: -9.5%;
          top: 52%;
          width: 28%;
          height: auto;
          transform: translateY(-50%) rotate(-8deg);
          filter: drop-shadow(-3px 6px 10px rgba(15, 8, 4, 0.52));
          pointer-events: none;
          transition: transform 500ms cubic-bezier(0.2, 0.78, 0.2, 1);
        }

        .threeui-book-card:hover .threeui-flower-ring {
          transform: translateY(-50%) rotate(2deg) scale(1.05);
        }

        .threeui-open-badge {
          position: absolute;
          z-index: 8;
          bottom: 7%;
          left: 50%;
          padding: 8px 18px;
          border-radius: 999px;
          border: 1.5px solid #1E1B18;
          color: #1E1B18;
          background: #f5e9ce;
          box-shadow: 0 8px 20px rgba(15, 9, 4, 0.4);
          font-family: 'Grandia', 'Cormorant Garamond', Georgia, serif;
          font-size: 12px;
          font-style: italic;
          font-weight: 700;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          opacity: 0;
          transform: translate(-50%, 8px) scale(0.86);
          transition: opacity 260ms ease, transform 420ms cubic-bezier(0.2, 0.78, 0.2, 1);
          pointer-events: none;
          white-space: nowrap;
        }

        .threeui-book-card:hover .threeui-open-badge,
        .threeui-book-card[data-hovered="true"] .threeui-open-badge {
          opacity: 1;
          transform: translate(-50%, 0) scale(1);
        }

        /* Detail Mode Transitions (Exact ThreeUI BestsellersBookShowcase Choreography) */
        .threeui-book-card.hidden-card {
          opacity: 0;
          filter: blur(10px);
          transform: translate3d(-50%, 55vh, -200px) rotate(var(--r)) scale(0.8);
          pointer-events: none;
        }

        .threeui-book-card.selected {
          --hover-y: 0px;
          left: 21.5%;
          top: 50%;
          width: min(29vw, 390px);
          z-index: 18;
          cursor: default;
          transform: translate3d(-50%, -50%, 0) rotate(-3deg);
        }

        .threeui-book-card.selected .threeui-book {
          transform: scale(1.02) rotateX(var(--detail-pitch, 0deg)) rotateY(var(--detail-yaw, -5deg));
          transition-duration: 180ms;
        }

        .threeui-book-card.selected .threeui-front-cover {
          box-shadow:
            25px 26px 44px rgba(18, 12, 6, 0.45),
            inset -12px 0 18px rgba(0, 0, 0, 0.15),
            inset 4px 0 9px rgba(255, 255, 255, 0.12);
          transform: translate3d(0, 0, 18px) rotateY(-29deg);
        }

        .threeui-book-card.selected .threeui-page-fan i {
          opacity: 1;
        }

        .threeui-book-card.selected .threeui-page-fan i:nth-child(1) {
          transform: translate3d(0, 0, 10px) rotateY(-4deg);
        }
        .threeui-book-card.selected .threeui-page-fan i:nth-child(2) {
          transform: translate3d(0, 0, 11px) rotateY(-8deg);
        }
        .threeui-book-card.selected .threeui-page-fan i:nth-child(3) {
          transform: translate3d(0, 0, 12px) rotateY(-12deg);
        }
        .threeui-book-card.selected .threeui-page-fan i:nth-child(4) {
          transform: translate3d(0, 0, 13px) rotateY(-16deg);
        }

        .threeui-book-card.selected .threeui-open-badge {
          opacity: 0;
        }

        /* Inside Lined Sunflower & Wildflower Parchment Sheet */
        .threeui-detail-panel {
          position: absolute;
          z-index: 25;
          top: 5.5%;
          right: 3.5%;
          width: min(55.5%, 750px);
          transition: opacity 480ms ease 200ms;
        }

        .threeui-parchment-sheet {
          position: relative;
          border-radius: 14px;
          border: 1.5px solid rgba(92, 58, 33, 0.42);
          background-color: #f4ead5;
          background-image:
            repeating-linear-gradient(
              0deg,
              transparent 0px,
              transparent 30px,
              rgba(120, 82, 48, 0.16) 30px,
              rgba(120, 82, 48, 0.16) 31px
            ),
            url('/assets/block3/inside-parchment.jpg');
          background-size: 100% 31px, cover;
          background-position: top left, bottom left;
          padding: 22px 24px 16px 32px;
          box-shadow:
            0 28px 60px rgba(8, 5, 2, 0.68),
            inset 0 0 40px rgba(139, 98, 54, 0.18);
        }

        /* Vertical Red Margin Line like a Real Ruled Notebook */
        .threeui-parchment-sheet::before {
          content: "";
          position: absolute;
          top: 0;
          bottom: 0;
          left: 22px;
          width: 1.5px;
          background: rgba(140, 29, 24, 0.28);
          pointer-events: none;
        }

        .threeui-parchment-scroll {
          position: relative;
          z-index: 10;
          max-height: clamp(350px, 60vh, 560px);
          overflow-y: auto;
          overscroll-behavior: contain;
          scroll-behavior: smooth;
          padding-right: 10px;
          scrollbar-width: thin;
          scrollbar-color: #8C1D18 rgba(61, 40, 23, 0.12);
          outline: none;
        }

        .threeui-parchment-scroll::-webkit-scrollbar {
          width: 6px;
        }
        .threeui-parchment-scroll::-webkit-scrollbar-track {
          background: rgba(61, 40, 23, 0.1);
          border-radius: 999px;
        }
        .threeui-parchment-scroll::-webkit-scrollbar-thumb {
          background: rgba(140, 29, 24, 0.7);
          border-radius: 999px;
        }

        /* Falling Blossoms */
        .threeui-blossom {
          position: absolute;
          top: -12vh;
          left: var(--blossom-x);
          width: var(--blossom-size);
          height: var(--blossom-size);
          opacity: 0.85;
          transform-style: preserve-3d;
          animation: threeuiBlossomFall var(--blossom-duration) linear var(--blossom-delay) infinite;
        }

        .threeui-blossom i {
          position: absolute;
          top: 50%;
          left: 50%;
          width: 42%;
          height: 60%;
          border-radius: 72% 72% 58% 58%;
          background: linear-gradient(180deg, #fde68a 0%, #f59e0b 74%, #b45309 100%);
          transform-origin: 50% 100%;
        }
        .threeui-blossom i:nth-child(1) { transform: translate(-50%, -100%) rotate(0deg); }
        .threeui-blossom i:nth-child(2) { transform: translate(-50%, -100%) rotate(72deg); }
        .threeui-blossom i:nth-child(3) { transform: translate(-50%, -100%) rotate(144deg); }
        .threeui-blossom i:nth-child(4) { transform: translate(-50%, -100%) rotate(216deg); }
        .threeui-blossom i:nth-child(5) { transform: translate(-50%, -100%) rotate(288deg); }

        @keyframes threeuiBlossomFall {
          0% {
            transform: translate3d(0, -10vh, 0) rotateX(18deg) rotateZ(var(--blossom-r));
          }
          50% {
            transform: translate3d(32px, 55vh, 0) rotateX(210deg) rotateZ(calc(var(--blossom-r) + 190deg));
          }
          100% {
            transform: translate3d(-20px, 118vh, 0) rotateX(420deg) rotateZ(calc(var(--blossom-r) + 400deg));
          }
        }

        @media (max-width: 1024px) and (min-width: 768px) {
          .threeui-book-card[data-book="codex"] {
            --x: calc(50% - min(25vw, 30vh, 250px));
            --y: 25%;
            --w: min(32vw, 41vh, 360px);
          }
          .threeui-book-card[data-book="claude"] {
            --x: 50%;
            --y: 19%;
            --w: min(35vw, 44vh, 390px);
          }
          .threeui-book-card[data-book="cursor"] {
            --x: calc(50% + min(25vw, 30vh, 250px));
            --y: 26%;
            --w: min(32vw, 41vh, 360px);
          }
          .threeui-book-card.selected {
            left: 19.5%;
            width: min(27vw, 320px);
          }
          .threeui-detail-panel {
            width: min(60%, 640px);
            right: 2.5%;
          }
        }

        @media (max-width: 767px) {
          /* Hide desktop 3D overlapping books on phones; phones use the crisp 3-Folio Mobile Card Stack */
          .threeui-book-card {
            display: none !important;
          }
          .threeui-detail-panel {
            position: absolute;
            top: 8px;
            left: 50%;
            right: auto;
            transform: translateX(-50%);
            width: min(93vw, 540px);
            z-index: 35;
          }
          .threeui-parchment-sheet {
            padding: 14px 12px 12px 18px;
          }
          .threeui-parchment-sheet::before {
            left: 12px;
          }
          .threeui-parchment-scroll {
            max-height: calc(100svh - 238px);
            -webkit-overflow-scrolling: touch;
            touch-action: pan-y;
            padding-right: 4px;
          }
          .threeui-parchment-scroll p,
          .threeui-parchment-scroll blockquote {
            font-size: 15px !important;
            line-height: 1.54 !important;
          }
          .threeui-parchment-scroll h3 {
            font-size: 21px !important;
            line-height: 1.2 !important;
          }
          .threeui-parchment-scroll h4 {
            font-size: 16.5px !important;
            line-height: 1.28 !important;
          }
        }

        /* Portrait Desktop Mode (Mobile / Tablet with "Desktop site" enabled): size books & parchment relative to stage width (vw) rather than tall portrait vh */
        @media (min-width: 900px) and (max-aspect-ratio: 10/11) {
          .threeui-book-card[data-book="codex"] {
            --x: calc(50% - min(22.5vw, 310px));
            --y: 19%;
            --w: min(26.5vw, 405px);
          }
          .threeui-book-card[data-book="claude"] {
            --x: 50%;
            --y: 13.5%;
            --w: min(28.5vw, 435px);
          }
          .threeui-book-card[data-book="cursor"] {
            --x: calc(50% + min(22.5vw, 310px));
            --y: 20%;
            --w: min(26.5vw, 405px);
          }
          .threeui-book-card.selected {
            left: 20%;
            top: 48%;
            width: min(26vw, 370px);
          }
          .threeui-detail-panel {
            top: 1.5%;
            right: 6.5%;
            width: min(52%, 710px);
          }
          .threeui-parchment-sheet {
            padding: 16px 20px 12px 26px;
          }
          .threeui-parchment-scroll {
            max-height: clamp(195px, 29.5vw, 460px);
          }
        }

        /* 2K / 4K Monitors & Cinema / Conference Projectors */
        @media (min-width: 1800px) {
          .threeui-book-card[data-book="codex"] {
            --x: calc(50% - min(21.5vw, 31vh, 540px));
            --w: min(27.5vw, 43vh, 720px);
          }
          .threeui-book-card[data-book="claude"] {
            --x: 50%;
            --w: min(29.5vw, 46vh, 780px);
          }
          .threeui-book-card[data-book="cursor"] {
            --x: calc(50% + min(21.5vw, 31vh, 540px));
            --w: min(27.5vw, 43vh, 720px);
          }
          .threeui-book-card.selected {
            width: min(27vw, 640px);
          }
          .threeui-detail-panel {
            width: min(55%, 1140px);
          }
          .threeui-parchment-scroll {
            max-height: clamp(420px, 65vh, 940px);
          }
        }

        /* Landscape Mobile & Short-Height Screens */
        @media (max-height: 600px) {
          .threeui-book-card[data-book="codex"],
          .threeui-book-card[data-book="cursor"] {
            --y: 16%;
            --w: min(26vw, 46vh, 260px);
          }
          .threeui-book-card[data-book="claude"] {
            --y: 12%;
            --w: min(28vw, 49vh, 280px);
          }
          .threeui-detail-panel {
            top: 8px;
          }
          .threeui-parchment-scroll {
            max-height: 54vh;
          }
        }
      `}</style>
    </section>
  );
}
