import { FadeIn } from "./FadeIn";
import { AnimatedText } from "./AnimatedText";
import { ContactButton } from "./Buttons";
import nodes from "@/assets/deco-nodes.png";
import terminal from "@/assets/deco-terminal.png";
import gear from "@/assets/deco-gear.png";
import chip from "@/assets/deco-chip.png";

const ABOUT_TEXT =
  "Building solo — no team, no funding — i focus on ai automation, agentic workflows, and backend systems that actually run in production, not just demos. i document the real process in public, wins and breakages both, because that's the only version of this that means anything. Let's build something real together!";

export function AboutSection() {
  return (
    <section
      id="about"
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-5 py-20 sm:px-8 md:px-10"
    >
      <div className="pointer-events-none absolute left-[1%] top-[4%] w-[120px] sm:left-[2%] sm:w-[160px] md:left-[4%] md:w-[210px]">
        <FadeIn delay={0.1} x={-80} y={0} duration={0.9}>
          <img src={nodes} alt="" loading="lazy" className="w-full" />
        </FadeIn>
      </div>
      <div className="pointer-events-none absolute bottom-[8%] left-[3%] w-[100px] sm:left-[6%] sm:w-[140px] md:left-[10%] md:w-[180px]">
        <FadeIn delay={0.25} x={-80} y={0} duration={0.9}>
          <img src={terminal} alt="" loading="lazy" className="w-full" />
        </FadeIn>
      </div>
      <div className="pointer-events-none absolute right-[1%] top-[4%] w-[120px] sm:right-[2%] sm:w-[160px] md:right-[4%] md:w-[210px]">
        <FadeIn delay={0.15} x={80} y={0} duration={0.9}>
          <img src={gear} alt="" loading="lazy" className="w-full" />
        </FadeIn>
      </div>
      <div className="pointer-events-none absolute bottom-[8%] right-[3%] w-[130px] sm:right-[6%] sm:w-[170px] md:right-[10%] md:w-[220px]">
        <FadeIn delay={0.3} x={80} y={0} duration={0.9}>
          <img src={chip} alt="" loading="lazy" className="w-full" />
        </FadeIn>
      </div>

      <div className="flex flex-col items-center gap-16 sm:gap-20 md:gap-24">
        <div className="flex flex-col items-center gap-10 sm:gap-14 md:gap-16">
          <FadeIn delay={0} y={40}>
            <h2
              className="hero-heading text-center font-black uppercase leading-none tracking-tight"
              style={{ fontSize: "clamp(3rem, 12vw, 160px)" }}
            >
              About me
            </h2>
          </FadeIn>

          <AnimatedText
            text={ABOUT_TEXT}
            className="max-w-[560px] text-center font-medium leading-relaxed text-[#FFF3B4]"
          />
        </div>

        <ContactButton />
      </div>
    </section>
  );
}
