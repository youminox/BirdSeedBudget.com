"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

export default function SplitHeading({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const ref = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    const words = ref.current.querySelectorAll(".split-word");
    const ctx = gsap.context(() => {
      gsap.fromTo(
        words,
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.04,
          duration: 0.55,
          ease: "power3.out",
        }
      );
    }, ref);
    return () => ctx.revert();
  }, [text]);

  return (
    <h1 ref={ref} className={className}>
      {text.split(" ").map((word, idx) => (
        <span key={`${word}-${idx}`} className="split-word inline-block mr-[0.26em]">
          {word}
        </span>
      ))}
    </h1>
  );
}
