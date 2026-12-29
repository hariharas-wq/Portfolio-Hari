import type React from "react";
/** Splits text into masked words/chars for GSAP reveal animations. */
export default function Split({ text, className }: { text: string; className?: string }) {
  const words = text.split(" ");
  let n = 0; // running letter index, exposed as --i for staggered CSS effects
  return (
    <span className={className} aria-label={text} role="text">
      {words.map((w, wi) => (
        <span className="word" aria-hidden key={wi}>
          {Array.from(w).map((c, ci) => (
            <span className="char" key={ci} style={{ "--i": n++ } as React.CSSProperties}>{c}</span>
          ))}
          {wi < words.length - 1 ? " " : ""}
        </span>
      ))}
    </span>
  );
}
