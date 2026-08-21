import { FadeIn } from "./Magnet-free";
import { Magnet } from "./Magnet";
import { ContactButton } from "./Buttons";
import portrait from "@/assets/hero-portrait.png";

const NAV = [
  { label: "About", href: "#about" },
  { label: "Price", href: "#services" },
  { label: "Projects", href: "#projects" },
  { label: "Contact", href: "mailto:hello@dishantzungare.com" },
];

export function HeroSection() {
  return (
    <section className="relative flex h-screen flex-col" style={{ overflowX: "clip" }}>
      <FadeIn as="nav" delay={0} y={-20}>
        <ul className="flex list-none items-center justify-between px-6 pt-6 text-sm font-medium uppercase tracking-wider text-[#FFF3B4] md:px-10 md:pt-8 md:text-lg lg:text-[1.4rem]">
          {NAV.map((item) => (
            <li key={item.label}>
              <a href={item.href} className="transition-opacity duration-200 hover:opacity-70">
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </FadeIn>

      <div className="overflow-hidden">
        <FadeIn delay={0.15} y={40}>
          <h1 className="hero-heading mt-6 w-full whitespace-nowrap text-center text-[14vw] font-black uppercase leading-none tracking-tight sm:mt-4 sm:text-[15vw] md:-mt-5 md:text-[16vw] lg:text-[17.5vw]">
            Hi, i&apos;m dishant
          </h1>
        </FadeIn>
      </div>

      <Magnet
        padding={150}
        strength={3}
        activeTransition="transform 0.3s ease-out"
        inactiveTransition="transform 0.6s ease-in-out"
        className="absolute left-1/2 top-1/2 z-10 w-[280px] -translate-x-1/2 -translate-y-1/2 sm:bottom-0 sm:top-auto sm:w-[360px] sm:translate-y-0 md:w-[440px] lg:w-[520px]"
      >
        <FadeIn delay={0.6} y={30}>
          <img
            src={portrait}
            alt="Portrait of Dishant Zungare, AI builder"
            width={1024}
            height={1280}
            className="w-full select-none"
            draggable={false}
          />
        </FadeIn>
      </Magnet>

      <div className="mt-auto flex items-end justify-between px-6 pb-7 md:px-10 sm:pb-8 md:pb-10">
        <FadeIn delay={0.35} y={20}>
          <p
            className="max-w-[160px] font-light uppercase leading-snug tracking-wide text-[#FFF3B4] sm:max-w-[220px] md:max-w-[260px]"
            style={{ fontSize: "clamp(0.75rem, 1.4vw, 1.5rem)" }}
          >
            an ai builder shipping real automations — real struggles, no fake hype
          </p>
        </FadeIn>
        <FadeIn delay={0.5} y={20}>
          <ContactButton />
        </FadeIn>
      </div>
    </section>
  );
}
