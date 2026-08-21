import { useEffect, useRef, useState } from "react";
import s1 from "@/assets/shot-1.jpg";
import s2 from "@/assets/shot-2.jpg";
import s3 from "@/assets/shot-3.jpg";
import s4 from "@/assets/shot-4.jpg";
import s5 from "@/assets/shot-5.jpg";
import s6 from "@/assets/shot-6.jpg";
import s7 from "@/assets/shot-7.jpg";
import s8 from "@/assets/shot-8.jpg";

const POOL = [s1, s2, s3, s4, s5, s6, s7, s8];
const IMAGES: string[] = Array.from({ length: 21 }, (_, i) => POOL[i % POOL.length] as string);

function Row({ images, offset, direction }: { images: string[]; offset: number; direction: 1 | -1 }) {
  const tripled = [...images, ...images, ...images];
  return (
    <div
      className="flex gap-3"
      style={{
        transform: `translateX(${direction * (offset - 200)}px)`,
        willChange: "transform",
      }}
    >
      {tripled.map((src, i) => (
        <img
          key={i}
          src={src}
          alt=""
          loading="lazy"
          className="rounded-2xl object-cover"
          style={{ width: 420, height: 270, flex: "0 0 auto" }}
        />
      ))}
    </div>
  );
}

export function MarqueeSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const sectionTop = el.offsetTop;
      setOffset((window.scrollY - sectionTop + window.innerHeight) * 0.3);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section
      ref={sectionRef}
      className="overflow-hidden pt-24 pb-10 sm:pt-32 md:pt-40"
      style={{ backgroundColor: "#1F4072" }}
      aria-hidden="true"
    >
      <div className="flex flex-col gap-3">
        <Row images={IMAGES.slice(0, 11)} offset={offset} direction={1} />
        <Row images={IMAGES.slice(11)} offset={offset} direction={-1} />
      </div>
    </section>
  );
}
