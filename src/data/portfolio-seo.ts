export const PORTFOLIO_CANONICAL_URL = "https://portfolio.dishantaibuilder.workers.dev/";
export const PORTFOLIO_OG_IMAGE_URL = "https://portfolio.dishantaibuilder.workers.dev/og-image.jpg";

export const PORTFOLIO_SITE_TITLE =
  "Dishant Zungare — AI Builder | Automation, Agents & AI Film Portfolio";

export const PORTFOLIO_SITE_DESCRIPTION =
  "Official portfolio of Dishant Zungare (Dishant AI Builder) from Ballarpur, Chandrapur, Maharashtra, India. Building autonomous AI agents, n8n workflows, Vapi voice systems, backend automation, interactive 3D websites, and Veo 3 cinematic AI films solo in public.";

export const PORTFOLIO_SOCIAL_PROFILES = [
  {
    name: "LinkedIn",
    handle: "Dishant Zungare",
    url: "https://www.linkedin.com/in/dishantzungare",
    summary: "Written build logs, agentic architecture notes, and B2B AI ecosystem insights.",
  },
  {
    name: "YouTube",
    handle: "@dishantzungareai",
    url: "https://youtube.com/@dishantzungareai",
    summary: "Deep-dive AI workflow builds, Veo 3 AI films, and founder logs from Chandrapur.",
  },
  {
    name: "Instagram",
    handle: "@dishantzungare.ai",
    url: "https://www.instagram.com/dishantzungare.ai",
    summary: "Daily short-form AI reels, motion graphics, and behind-the-scenes build struggles.",
  },
  {
    name: "X (Twitter)",
    handle: "@DishantZungare",
    url: "https://x.com/DishantZungare",
    summary: "Real-time AI shipping updates, vibe-coding experiments, and prompt engineering.",
  },
  {
    name: "GitHub",
    handle: "gitdszking-afk",
    url: "https://github.com/gitdszking-afk",
    summary: "Open source automation tools, web builds, and production portfolio source code.",
  },
] as const;

export const PORTFOLIO_CORE_SKILLS = [
  "AI Agent Development (Autonomous multi-step agents and n8n automation pipelines)",
  "Conversational Voice Agents (Vapi and Retell AI voice receptionists for bookings and inquiries)",
  "AI-Assisted Backend Development (Python scripts, webhooks, and API integrations via Claude Code, Codex, Kimi Code)",
  "Vibe Coding & Full-Stack Prototyping (Cursor, Trae IDE, Google Antigravity)",
  "Prompt Engineering (Structured system prompts and multi-agent reasoning across Gemini, Claude, ChatGPT)",
  "AI Filmmaking (Frame-accurate cinematic AI sequences with Google Flow and Veo 3)",
  "Motion Graphics (Programmatic motion and kinetic typography with GSAP, Remotion, and HyperFrames)",
  "Video Editing & Storytelling for build-in-public reels and brand campaigns",
  "Interactive & Scroll-Driven Web Design (3D canvas scrubbers and ThreeUI showcases)",
  "High-Converting Landing Page Design for creators, SaaS apps, and local businesses",
  "User Interface (UI) Design & Responsive Component Architecture",
  "Graphic Design, Brand Visual Direction, and Character Reference Sheets",
  "Build-in-Public Content Creation documenting 0 to AI agency in India",
] as const;

export const PORTFOLIO_COLLAB_PILLARS = [
  {
    title: "End-to-End Business AI Automation Ecosystems",
    description:
      "Connecting intake, content generation, backend operations, and delivery into unified production pipelines.",
  },
  {
    title: "Cinematic AI Film & Motion Production",
    description:
      "Character-locked Google Veo 3 films, programmatic motion graphics reels, direction, editing, and sound scoring.",
  },
  {
    title: "Custom AI Agents & Conversational Voice Systems",
    description:
      "Vapi and Retell AI voice agents paired with n8n/Python backend workflows for leads, scheduling, and routing.",
  },
  {
    title: "Build-in-Public Product Breakdowns for AI & SaaS Tools",
    description:
      "Shipping real working projects with developer tools and documenting honest end-to-end builds across social channels.",
  },
  {
    title: "Interactive Websites & Conversion Landing Systems",
    description:
      "Scroll-driven 3D portfolio and product sites built end-to-end with GSAP, ThreeUI, React, and Cloudflare deployment.",
  },
] as const;

export const PORTFOLIO_FAQS = [
  {
    question: "Who is Dishant Zungare?",
    answer:
      "Dishant Zungare (also known as Dishant AI Builder) is a 19-year-old solo AI Builder from Ballarpur, Chandrapur, Maharashtra, India, building production AI automations, agentic workflows, conversational voice systems, interactive websites, and cinematic AI films in public.",
  },
  {
    question: "What does Dishant Zungare build?",
    answer:
      "Dishant builds end-to-end AI automation pipelines with n8n and Python, conversational phone/voice agents using Vapi and Retell AI, narrative scroll-driven web experiences with GSAP and ThreeUI, and cinematic AI videos using Google Veo 3, Flow, Remotion, and HyperFrames.",
  },
  {
    question: "Where can I view Dishant Zungare's work and social profiles?",
    answer:
      "His official portfolio is at https://portfolio.dishantaibuilder.workers.dev/, alongside active build logs on LinkedIn (in/dishantzungare), YouTube (@dishantzungareai), Instagram (@dishantzungare.ai), X (@DishantZungare), and GitHub (gitdszking-afk).",
  },
  {
    question: "How can brands or businesses collaborate with Dishant Zungare?",
    answer:
      "Brands, SaaS companies, and business owners can submit a project brief, brand collaboration inquiry, or automation request directly through the interactive contact form on Dishant Zungare's portfolio website.",
  },
] as const;

export function buildPortfolioJsonLd(): string {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${PORTFOLIO_CANONICAL_URL}#person`,
        name: "Dishant Zungare",
        givenName: "Dishant",
        familyName: "Zungare",
        alternateName: [
          "Dishant AI Builder",
          "Dishant Zungare AI",
          "dishantzungare.ai",
          "dishantzungareai",
          "Dishant",
        ],
        jobTitle: "AI Builder & Automation Engineer",
        description: PORTFOLIO_SITE_DESCRIPTION,
        url: PORTFOLIO_CANONICAL_URL,
        image: PORTFOLIO_OG_IMAGE_URL,
        homeLocation: {
          "@type": "Place",
          name: "Ballarpur, Chandrapur, Maharashtra, India",
        },
        knowsAbout: [
          "AI Agent Development",
          "n8n Automation Pipelines",
          "Conversational Voice AI",
          "Vapi",
          "Retell AI",
          "Python Backend Automation",
          "Prompt Engineering",
          "Google Veo 3",
          "AI Filmmaking",
          "Motion Graphics",
          "GSAP",
          "HyperFrames",
          "ThreeUI",
          "React",
        ],
        sameAs: PORTFOLIO_SOCIAL_PROFILES.map((profile) => profile.url),
        mainEntityOfPage: { "@id": `${PORTFOLIO_CANONICAL_URL}#webpage` },
      },
      {
        "@type": "WebSite",
        "@id": `${PORTFOLIO_CANONICAL_URL}#website`,
        name: "Dishant Zungare — AI Builder Portfolio",
        alternateName: "Dishant Zungare Portfolio",
        url: PORTFOLIO_CANONICAL_URL,
        inLanguage: "en-IN",
        publisher: { "@id": `${PORTFOLIO_CANONICAL_URL}#person` },
      },
      {
        "@type": "ProfilePage",
        "@id": `${PORTFOLIO_CANONICAL_URL}#webpage`,
        url: PORTFOLIO_CANONICAL_URL,
        name: PORTFOLIO_SITE_TITLE,
        description: PORTFOLIO_SITE_DESCRIPTION,
        inLanguage: "en-IN",
        mainEntity: { "@id": `${PORTFOLIO_CANONICAL_URL}#person` },
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: PORTFOLIO_OG_IMAGE_URL,
          width: 1200,
          height: 630,
        },
      },
      {
        "@type": "FAQPage",
        "@id": `${PORTFOLIO_CANONICAL_URL}#faq`,
        mainEntity: PORTFOLIO_FAQS.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
    ],
  });
}
