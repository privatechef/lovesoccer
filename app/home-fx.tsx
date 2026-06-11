"use client";

import { useEffect } from "react";

// The draft's two behaviors: solid nav after 40px, reveal-on-scroll.
export function HomeFx() {
  useEffect(() => {
    const nav = document.getElementById("ls-nav");
    const onScroll = () => nav?.classList.toggle("solid", window.scrollY > 40);
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });

    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12 }
    );
    document.querySelectorAll(".ls-home .reveal").forEach((el) => io.observe(el));

    return () => {
      removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, []);
  return null;
}
