import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { FadeIn } from "./FadeIn";
import { LiveProjectButton } from "./Buttons";
import s1 from "@/assets/shot-1.jpg";
import s2 from "@/assets/shot-2.jpg";
import s3 from "@/assets/shot-3.jpg";
import s4 from "@/assets/shot-4.jpg";
import s5 from "@/assets/shot-5.jpg";
import s6 from "@/assets/shot-6.jpg";
import s7 from "@/assets/shot-7.jpg";
import s8 from "@/assets/shot-8.jpg";

type Project = {
  name: string;
  category: string;
  images: [string, string, string];
};

const PROJECTS: Project[] = [
  { name: "StackForge Elite", category: "Product", images: [s1, s2, s6] },
  { name: "NotebookLM + Claude Research Pipeline", category: "Personal", images: [s3, s4, s5] },
  { name: "ScrapeGraphAI Content Engine", category: "Personal", images: [s7, s4, s8] },
];

function Card({
  project,
  index,
  total,
  progress,
}: {
  project: Project;
  index: number;
  total: number;
  progress: ReturnType<typeof useScroll>["scrollYProgress"];
}) {
  const targetScale = 1 - (total - 1 - index) * 0.03;
  const range: [number, number] = [index / total, 1];
  const scale = useTransform(progress, range, [1, targetScale]);

  return (
    <div className="sticky top-24 flex h-[85vh] items-start justify-center md:top-32">
      <motion.article
        style={{ scale, top: `${index * 28}px`, backgroundColor: "#1F4072" }}
        className="relative w-full rounded-[40px] border-2 border-[#FFF3B4] p-4 sm:rounded-[50px] sm:p-6 md:rounded-[60px] md:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 px-2 pb-6 sm:px-4">
          <div className="flex items-center gap-4 sm:gap-6">
            <span
              className="font-black leading-none text-[#FFF3B4]"
              style={{ fontSize: "clamp(2.5rem, 7vw, 110px)" }}
            >
              {String(index + 1).padStart(2, "0")}
            </span>
            <div className="flex flex-col">
              <span className="text-xs font-light uppercase tracking-widest text-[#FFF3B4]/60">
                {project.category}
              </span>
              <h3
                className="font-medium uppercase leading-tight text-[#FFF3B4]"
                style={{ fontSize: "clamp(1rem, 2.2vw, 2rem)" }}
              >
                {project.name}
              </h3>
            </div>
          </div>
          <LiveProjectButton />
        </div>

        <div className="flex gap-3 sm:gap-4">
          <div className="flex w-[40%] flex-col gap-3 sm:gap-4">
            <img
              src={project.images[0]}
              alt={`${project.name} interface`}
              loading="lazy"
              className="w-full rounded-[40px] object-cover sm:rounded-[50px] md:rounded-[60px]"
              style={{ height: "clamp(130px, 16vw, 230px)" }}
            />
            <img
              src={project.images[1]}
              alt={`${project.name} detail`}
              loading="lazy"
              className="w-full rounded-[40px] object-cover sm:rounded-[50px] md:rounded-[60px]"
              style={{ height: "clamp(160px, 22vw, 340px)" }}
            />
          </div>
          <div className="w-[60%]">
            <img
              src={project.images[2]}
              alt={`${project.name} overview`}
              loading="lazy"
              className="h-full w-full rounded-[40px] object-cover sm:rounded-[50px] md:rounded-[60px]"
            />
          </div>
        </div>
      </motion.article>
    </div>
  );
}

export function ProjectsSection() {
  const containerRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  return (
    <section
      id="projects"
      ref={containerRef}
      className="relative z-10 -mt-10 rounded-t-[40px] px-5 py-20 sm:-mt-12 sm:rounded-t-[50px] sm:px-8 md:-mt-14 md:rounded-t-[60px] md:px-10"
      style={{ backgroundColor: "#1F4072" }}
    >
      <FadeIn delay={0} y={40}>
        <h2
          className="hero-heading mb-12 text-center font-black uppercase leading-none tracking-tight md:mb-20"
          style={{ fontSize: "clamp(3rem, 12vw, 160px)" }}
        >
          Builds
        </h2>
      </FadeIn>

      <div className="mx-auto max-w-6xl">
        {PROJECTS.map((project, i) => (
          <Card
            key={project.name}
            project={project}
            index={i}
            total={PROJECTS.length}
            progress={scrollYProgress}
          />
        ))}
      </div>
    </section>
  );
}
