const CONTACT_EMAIL = "hello@dishantzungare.com";

export function ContactButton({ className = "" }: { className?: string }) {
  return (
    <a
      href={`mailto:${CONTACT_EMAIL}`}
      className={`inline-block rounded-full px-8 py-3 text-xs font-medium uppercase tracking-widest text-white transition-transform duration-300 hover:scale-105 sm:px-10 sm:py-3.5 sm:text-sm md:px-12 md:py-4 md:text-base ${className}`}
      style={{
        background:
          "linear-gradient(123deg, #1F4072 7%, #35619A 37%, #7A8FAE 72%, #FFF3B4 100%)",
        boxShadow:
          "0px 4px 4px rgba(31, 64, 114, 0.25), 4px 4px 12px #1F4072 inset",
        outline: "2px solid #FFF3B4",
        outlineOffset: "-3px",
      }}
    >
      Contact Me
    </a>
  );
}

export function LiveProjectButton({ href = "#projects" }: { href?: string }) {
  return (
    <a
      href={href}
      className="inline-block rounded-full border-2 border-[#FFF3B4] px-8 py-3 text-sm font-medium uppercase tracking-widest text-[#FFF3B4] transition-colors duration-200 hover:bg-[#FFF3B4]/10 sm:px-10 sm:py-3.5 sm:text-base"
    >
      Live Project
    </a>
  );
}
