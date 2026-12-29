"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { scrollState } from "@/lib/state";

const BOOT = [
  "initialising neural core",
  "loading weights · 2 yrs enterprise AI · Japan",
  "mounting embeddings · Toyota · Denso · NTT Data",
  "calibrating latent space · Melbourne",
  "forward pass ready",
];

export default function Loader() {
  const [n, setN] = useState(0);
  const [done, setDone] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const obj = { v: 0 };
    let timer: ReturnType<typeof setTimeout>;
    const tw = gsap.to(obj, {
      v: 100,
      duration: reduce ? 0.3 : 2.4,
      ease: "power2.inOut",
      onUpdate: () => setN(Math.round(obj.v)),
      onComplete: () => {
        // warp jump: the scene accelerates while the loader dissolves outward
        scrollState.boost = reduce ? 0 : 1;
        gsap.to(ref.current, {
          opacity: 0,
          scale: 1.25,
          filter: "blur(18px)",
          duration: reduce ? 0.3 : 1.1,
          ease: "expo.in",
          onComplete: () => setDone(true),
        });
        timer = setTimeout(() => {
          (window as unknown as { __introDone?: boolean }).__introDone = true;
          window.dispatchEvent(new Event("intro:start"));
        }, reduce ? 100 : 750);
      },
    });
    return () => {
      tw.kill();
      clearTimeout(timer);
    };
  }, []);

  if (done) return null;

  const lines = Math.min(BOOT.length, Math.floor(n / (100 / BOOT.length)) + 1);

  return (
    <div ref={ref} className="loader" role="status" aria-live="polite">
      <div className="loader__grid" />
      <div className="loader__top mono">
        <span>HS · Neural Portfolio</span>
        <span>v3.0 · {new Date().getFullYear()}</span>
      </div>
      <div className="loader__mid">
        <ul className="loader__boot mono" aria-hidden>
          {BOOT.slice(0, lines).map((l, i) => (
            <li key={l} className={i === lines - 1 && n < 100 ? "is-live" : ""}>
              <span>{i === lines - 1 && n < 100 ? "›" : "✓"}</span> {l}
            </li>
          ))}
        </ul>
        <div className="loader__count">
          {String(n).padStart(3, "0")}
          <span>%</span>
        </div>
      </div>
      <div className="loader__bottom mono">
        <div className="loader__bar"><i style={{ transform: `scaleX(${n / 100})` }} /></div>
        <span>{n < 100 ? "Booting the network" : "Entering latent space"}</span>
      </div>
    </div>
  );
}
