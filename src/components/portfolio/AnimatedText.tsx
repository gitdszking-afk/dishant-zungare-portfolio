import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef } from "react";

function Char({
  char,
  range,
  progress,
}: {
  char: string;
  range: [number, number];
  progress: MotionValue<number>;
}) {
  const opacity = useTransform(progress, range, [0.2, 1]);
  return (
    <span className="relative inline-block">
      <span className="opacity-0">{char}</span>
      <motion.span style={{ opacity }} className="absolute left-0 top-0">
        {char}
      </motion.span>
    </span>
  );
}

export function AnimatedText({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.8", "end 0.2"],
  });

  const words = text.split(" ");
  const totalChars = text.length;
  let charIndex = 0;

  return (
    <p ref={ref} className={className} style={{ fontSize: "clamp(1rem, 2vw, 1.35rem)" }}>
      {words.map((word, wi) => {
        const chars = word.split("");
        const node = (
          <span key={wi} className="inline-block whitespace-nowrap">
            {chars.map((char, ci) => {
              const i = charIndex + ci;
              return (
                <Char
                  key={ci}
                  char={char}
                  range={[i / totalChars, (i + 1) / totalChars]}
                  progress={scrollYProgress}
                />
              );
            })}
            {wi < words.length - 1 ? "\u00A0" : ""}
          </span>
        );
        charIndex += chars.length + 1;
        return node;
      })}
    </p>
  );
}
