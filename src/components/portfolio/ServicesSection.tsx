import { FadeIn } from "./FadeIn";

const SERVICES = [
  {
    name: "AI Automation Systems",
    description:
      "End-to-end automation builds — workflows, API integrations, and backend systems that actually run in production, not just demos.",
  },
  {
    name: "Agentic Workflows",
    description:
      "Multi-step AI agents that research, write, and act — connected to real tools like Claude, NotebookLM, and Apify.",
  },
  {
    name: "Cold Email Systems",
    description:
      "Complete outbound systems for freelancers and founders — sequences, personalization, and objection handling built to convert.",
  },
  {
    name: "Content Systems",
    description:
      "Scriptwriting and video pipelines for AI/tech content — hooks, structure, and a repeatable system, not one-off luck.",
  },
  {
    name: "Consulting",
    description:
      "Straight talk on what to automate, what to skip, and how to actually ship — for founders and creators, not just theory.",
  },
];

export function ServicesSection() {
  return (
    <section
      id="services"
      className="rounded-t-[40px] px-5 py-20 sm:rounded-t-[50px] sm:px-8 sm:py-24 md:rounded-t-[60px] md:px-10 md:py-32"
      style={{ backgroundColor: "#FFF3B4" }}
    >
      <h2
        className="mb-16 text-center font-black uppercase leading-none tracking-tight text-[#1F4072] sm:mb-20 md:mb-28"
        style={{ fontSize: "clamp(3rem, 12vw, 160px)" }}
      >
        What I Build
      </h2>

      <ul className="mx-auto max-w-5xl list-none">
        {SERVICES.map((service, i) => (
          <FadeIn as="li" key={service.name} delay={i * 0.1}>
            <div
              className="flex items-start gap-5 py-8 sm:gap-8 sm:py-10 md:py-12"
              style={{
                borderTop: i === 0 ? "1px solid rgba(31, 64, 114, 0.15)" : undefined,
                borderBottom: "1px solid rgba(31, 64, 114, 0.15)",
              }}
            >
              <span
                className="font-black leading-none text-[#1F4072]"
                style={{ fontSize: "clamp(3rem, 10vw, 140px)" }}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="flex flex-col gap-3 pt-1">
                <h3
                  className="font-medium uppercase leading-tight text-[#1F4072]"
                  style={{ fontSize: "clamp(1rem, 2.2vw, 2.1rem)" }}
                >
                  {service.name}
                </h3>
                <p
                  className="max-w-2xl font-light leading-relaxed text-[#1F4072]"
                  style={{ fontSize: "clamp(0.85rem, 1.6vw, 1.25rem)", opacity: 0.6 }}
                >
                  {service.description}
                </p>
              </div>
            </div>
          </FadeIn>
        ))}
      </ul>
    </section>
  );
}
