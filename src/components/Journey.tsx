"use client";

import { useEffect, useRef, useState } from "react";
import { getContent, UI, type Lang } from "@/lib/i18n";

const { sections } = getContent("en"); // layer names are shared by both languages
import { scrollState, scrollToId } from "@/lib/state";

/**
 * The page as a forward pass through a network: each section is a layer, and a
 * live readout shows depth and a training loss that falls as the visitor scrolls.
 */
export default function Journey({ lang }: { lang: Lang }) {
  const t = UI[lang].journey;
  const [active, setActive] = useState(0);
  const depth = useRef<HTMLSpanElement>(null);
  const loss = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLElement>(null);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const i = sections.findIndex((s) => s.id === e.target.id);
          if (i >= 0) setActive(i);
        }),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    });

    let raf = 0;
    let last = "";
    const tick = (t: number) => {
      const p = scrollState.progress;
      const l = 2.31 * Math.exp(-4.2 * p) + 0.018 + Math.sin(t * 0.004) * 0.0015 * (1 - p);
      const txt = `${String(Math.round(p * 100)).padStart(3, "0")}|${l.toFixed(4)}`;
      if (txt !== last) {
        last = txt;
        if (depth.current) depth.current.textContent = txt.split("|")[0] + "%";
        if (loss.current) loss.current.textContent = txt.split("|")[1];
        if (bar.current) bar.current.style.transform = `scaleY(${p})`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
    <aside className={`journey mono ${sections[active]?.id === "work" ? "is-dim" : ""}`} aria-label={t.aria}>
      <div className="journey__rail"><i ref={bar} /></div>
      <ol>
        {sections.map((s, i) => (
          <li key={s.id} className={i === active ? "is-on" : i < active ? "is-past" : ""}>
            <button onClick={() => scrollToId(s.id)} aria-current={i === active ? "true" : undefined}>
              <b>L{i}</b>
              <span>{s.layer}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="journey__readout" aria-hidden>
        <p>{t.depth}<span ref={depth}>000%</span></p>
        <p>{t.loss}<span ref={loss}>2.3280</span></p>
      </div>
    </aside>
    </>
  );
}
