import { createFileRoute } from "@tanstack/react-router";
import { HeroSection } from "@/components/portfolio/HeroSection";
import { Scene2Portal } from "@/components/portfolio/Scene2Portal";
import { Block4HallwayPortal } from "@/components/portfolio/Block4HallwayPortal";
import { VineBoatsDivider } from "@/components/portfolio/VineBoatsDivider";
import { FlowerMusicControl } from "@/components/portfolio/FlowerMusicControl";
import { SeoGeoSummary } from "@/components/portfolio/SeoGeoSummary";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  return (
    <main className="portfolio-root-main" style={{ overflowX: "clip", backgroundColor: "#0A0C10" }}>
      <SeoGeoSummary />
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
