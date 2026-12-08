"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const SELECTOR = ".cd, .st li, .badges li, .ab, .zt, .svc, .gal figure, .rv-auto";

/** Fait apparaître les blocs en douceur pendant le défilement */
export default function Reveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const els = document.querySelectorAll<HTMLElement>(SELECTOR);
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }),
      { rootMargin: "0px 0px -8% 0px" },
    );
    els.forEach((el) => {
      el.classList.add("rv");
      io.observe(el);
    });
    document.documentElement.classList.add("js");
    return () => io.disconnect();
  }, [pathname]);

  return null;
}
