import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { lazy, useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponentView({ error, reset }: { error: unknown; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0A0C10] px-4 text-[#FFFDF9]">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-[#FFF3B4]">
          Refreshing scene...
        </h1>
        <p className="mt-2 text-sm text-[#FFFDF9]/75">
          Something interrupted playback. Click below to reload cleanly.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex cursor-pointer items-center justify-center rounded-full border border-[#FFF3B4] bg-[#1F4072] px-5 py-2 text-xs font-semibold uppercase tracking-wider text-[#FFF3B4] transition-colors hover:bg-[#1F4072]/80"
          >
            Reload Scene
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-full border border-[#FFFDF9]/30 px-5 py-2 text-xs font-semibold uppercase tracking-wider text-[#FFFDF9] transition-colors hover:border-[#FFF3B4]"
          >
            Back to Top
          </a>
        </div>
      </div>
    </div>
  );
}

const ErrorComponent = lazy(() => Promise.resolve({ default: ErrorComponentView }));

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Dishant Zungare — AI Builder" },
      {
        name: "description",
        content:
          "Dishant Zungare builds AI automation systems, agentic workflows, and cinematic AI films — solo, in public.",
      },
      { name: "robots", content: "index, follow" },
      { name: "author", content: "Dishant Zungare" },
      { property: "og:title", content: "Dishant Zungare — AI Builder" },
      {
        property: "og:description",
        content:
          "AI automation, agentic workflows, cold email systems and content pipelines built to run in production.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://portfolio.dishantaibuilder.workers.dev/" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@DishantZungare" },
    ],
    links: [
      { rel: "canonical", href: "https://portfolio.dishantaibuilder.workers.dev/" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600;1,700&family=Inter:wght@300;400;500;600&family=Kanit:wght@300;400;500;600;700;800;900&display=swap",
      },
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.png?v=2", type: "image/png" },
      { rel: "shortcut icon", href: "/favicon.ico?v=2", type: "image/x-icon" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png?v=2" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

const PERSON_SCHEMA_JSON = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      name: "Dishant Zungare",
      alternateName: ["Dishant AI Builder", "Dishant"],
      jobTitle: "AI Builder",
      description:
        "AI automation systems, agentic workflows, cold email infrastructure, and cinematic AI storytelling built in production.",
      url: "https://portfolio.dishantaibuilder.workers.dev/",
      sameAs: [
        "https://www.instagram.com/dishantzungare.ai",
        "https://youtube.com/@dishantzungareai",
        "https://www.linkedin.com/in/dishantzungare",
        "https://x.com/DishantZungare",
        "https://github.com/gitdszking-afk",
      ],
    },
    {
      "@type": "WebSite",
      name: "Dishant Zungare — AI Builder",
      url: "https://portfolio.dishantaibuilder.workers.dev/",
    },
  ],
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: PERSON_SCHEMA_JSON }}
        />
        {/* Detect "Desktop site" / "Desktop mode" on mobile phones & tablets before first paint without mutating SSR <html> attributes */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var ua=navigator.userAgent||"";var isMobileUA=/Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(ua);var isTouchOnly=navigator.maxTouchPoints>0&&window.matchMedia&&window.matchMedia("(pointer: coarse)").matches&&!window.matchMedia("(pointer: fine)").matches;var isPortrait=window.innerHeight>window.innerWidth;if((!isMobileUA&&isTouchOnly)||(isMobileUA&&isTouchOnly&&isPortrait&&window.innerWidth>=768)){window.__DM_TOUCH=true;var m=document.querySelector('meta[name="viewport"]');if(m){m.setAttribute("content","width=1440");}}}catch(e){}})();`,
          }}
        />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  useEffect(() => {
    const win = window as Window & { __DM_TOUCH?: boolean };
    if (win.__DM_TOUCH) {
      document.documentElement.setAttribute("data-desktop-mode-touch", "true");
      requestAnimationFrame(() => window.dispatchEvent(new Event("resize")));
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
    </QueryClientProvider>
  );
}
