import { createFileRoute } from "@tanstack/react-router";
import { HeroSection } from "@/components/portfolio/HeroSection";
import { Scene2Portal } from "@/components/portfolio/Scene2Portal";
import { Block4HallwayPortal } from "@/components/portfolio/Block4HallwayPortal";
import { VineBoatsDivider } from "@/components/portfolio/VineBoatsDivider";
import { FlowerMusicControl } from "@/components/portfolio/FlowerMusicControl";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dishant Zungare — AI Builder" },
      {
        name: "description",
        content:
          "Dishant Zungare builds AI automation systems, agentic workflows, and backend that ships to production — solo, in public.",
      },
      { property: "og:title", content: "Dishant Zungare — AI Builder" },
      {
        property: "og:description",
        content:
          "AI automation, agentic workflows, cold email systems and content pipelines built to run in production.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="portfolio-root-main" style={{ overflowX: "clip", backgroundColor: "#0A0C10" }}>
      <h1 className="sr-only">
        Dishant Zungare — AI Builder Portfolio (Automation Systems, Agentic Workflows &amp; Creative Builds)
      </h1>
      <div>
        <HeroSection />
      </div>
      <VineBoatsDivider tone="sky" />
      <div>
        <Scene2Portal />
      </div>
      <VineBoatsDivider tone="dark" flipX />
      <div>
        <Block4HallwayPortal />
      </div>
      <FlowerMusicControl />
    </main>
  );
}
