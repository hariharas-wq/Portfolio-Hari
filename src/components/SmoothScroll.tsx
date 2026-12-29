"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { computeMorph, lenisRef, scrollState, worldPalette } from "@/lib/state";

export default function SmoothScroll() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = new Lenis({ lerp: reduce ? 1 : 0.085, smoothWheel: !reduce, wheelMultiplier: 0.95 });
    lenisRef.current = lenis;

    // UI accents follow the world palette, so text highlights match the scene
    const root = document.documentElement.style;
    let lastKey = "";
    const paint = () => {
      const pal = worldPalette(scrollState.morph);
      const css = pal.map((c) => `rgb(${c.map((v) => Math.round(v)).join(" ")})`);
      const key = css.join();
      if (key === lastKey) return;
      lastKey = key;
      root.setProperty("--a1", css[0]);
      root.setProperty("--a2", css[1]);
      root.setProperty("--a3", css[2]);
    };

    const update = () => {
      scrollState.progress = lenis.progress || 0;
      scrollState.velocity = lenis.velocity || 0;
      scrollState.morph = computeMorph();
      paint();
    };
    lenis.on("scroll", () => {
      ScrollTrigger.update();
      update();
    });
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    ScrollTrigger.addEventListener("refresh", update);
    update();

    return () => {
      ScrollTrigger.removeEventListener("refresh", update);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);
  return null;
}
