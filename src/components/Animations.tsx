"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { scrollState } from "@/lib/state";

/** Scroll-driven choreography + pointer micro-interactions for the whole page. */
export default function Animations() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const w = window as unknown as { __introDone?: boolean };

    const ctx = gsap.context(() => {
      // ── hero intro (fires when loader lifts)
      if (!reduce) {
        gsap.set(".hero .char", { yPercent: 115 });
        gsap.set("[data-hero-fade]", { opacity: 0, y: 24 });
      }
    });

    const intro = () =>
      ctx.add(() => {
        if (reduce) return;
        gsap
          .timeline()
          .to(".hero .char", { yPercent: 0, duration: 1.3, ease: "expo.out", stagger: 0.035 })
          .to("[data-hero-fade]", { opacity: 1, y: 0, duration: 1, ease: "power3.out", stagger: 0.09 }, "-=0.9");
      });
    if (w.__introDone) intro();
    else window.addEventListener("intro:start", intro, { once: true });

    // ── rolling role titles (masked vertical roll, never overlapping)
    const roles = gsap.utils.toArray<HTMLElement>(".roles__item");
    let roleTimer: ReturnType<typeof setInterval> | undefined;
    if (roles.length) {
      gsap.set(roles, { yPercent: 110 });
      gsap.set(roles[0], { yPercent: 0 });
      if (!reduce && roles.length > 1) {
        let i = 0;
        roleTimer = setInterval(() => {
          if (document.hidden) return;
          const cur = roles[i];
          i = (i + 1) % roles.length;
          const next = roles[i];
          gsap.to(cur, { yPercent: -110, duration: 0.9, ease: "expo.inOut" });
          gsap.fromTo(next, { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: "expo.inOut" });
        }, 2400);
      }
    }

    const mm = gsap.matchMedia();

    ctx.add(() => {
      if (!reduce) {
        gsap.utils.toArray<HTMLElement>("[data-split]").forEach((el) => {
          gsap.from(el.querySelectorAll(".char"), {
            yPercent: 115,
            duration: 1.1,
            ease: "expo.out",
            stagger: 0.018,
            scrollTrigger: { trigger: el, start: "top 88%" },
          });
        });
        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
          gsap.from(el, {
            y: 60,
            opacity: 0,
            duration: 1.2,
            ease: "power3.out",
            delay: Number(el.dataset.delay || 0),
            scrollTrigger: { trigger: el, start: "top 90%" },
          });
        });
        // hero parallax-out
        gsap.to(".hero__inner", {
          yPercent: -18,
          opacity: 0.15,
          ease: "none",
          scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
        });
      }

      gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
        const end = parseFloat(el.dataset.count || "0");
        const dec = Number(el.dataset.decimals || 0);
        const obj = { v: 0 };
        gsap.to(obj, {
          v: end,
          duration: reduce ? 0 : 2.2,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 92%" },
          onUpdate: () => {
            el.textContent = obj.v.toFixed(dec);
          },
        });
      });

      // layer gates: the boundary line draws on scroll, and crossing it fires a warp burst
      gsap.utils.toArray<HTMLElement>(".gate").forEach((el) => {
        gsap.fromTo(
          el.querySelector(".gate__line b"),
          { scaleX: 0 },
          { scaleX: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 90%", end: "top 40%", scrub: true } }
        );
        ScrollTrigger.create({
          trigger: el,
          start: "top 55%",
          onEnter: () => {
            if (!reduce) scrollState.boost = Math.max(scrollState.boost, 0.55);
            el.classList.add("is-crossed");
          },
          onEnterBack: () => {
            if (!reduce) scrollState.boost = Math.max(scrollState.boost, 0.35);
          },
          onLeaveBack: () => el.classList.remove("is-crossed"),
        });
      });

      gsap.fromTo(
        ".timeline__progress",
        { scaleY: 0 },
        { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".timeline", start: "top 65%", end: "bottom 65%", scrub: true } }
      );
      gsap.utils.toArray<HTMLElement>(".tl-item").forEach((el) => {
        ScrollTrigger.create({ trigger: el, start: "top 65%", toggleClass: "is-lit" });
      });

      // horizontal pinned project rail (desktop)
      mm.add("(min-width: 900px)", () => {
        const track = document.querySelector<HTMLElement>(".projects__track");
        if (!track) return;
        const dist = () => Math.max(0, track.scrollWidth - window.innerWidth + 80);
        const cards = gsap.utils.toArray<HTMLElement>(".projects__track .card");
        const projectCount = document.querySelectorAll(".projects__track article").length;
        const bar = document.querySelector<HTMLElement>(".projects__progress i");
        const count = document.querySelector<HTMLElement>(".projects__count b");
        const rail = gsap.to(track, {
          x: () => -dist(),
          ease: "none",
          scrollTrigger: {
            trigger: ".projects",
            start: "top top",
            end: () => "+=" + dist(),
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (bar) bar.style.transform = `scaleX(${self.progress})`;
              if (count) {
                const n = Math.min(projectCount, Math.floor(self.progress * projectCount) + 1);
                const txt = String(n).padStart(2, "0");
                if (count.textContent !== txt) count.textContent = txt;
              }
            },
          },
        });
        if (!reduce) {
          cards.forEach((card) => {
            gsap.fromTo(
              card,
              { "--s": 0.86, opacity: 0.25 },
              {
                "--s": 1,
                opacity: 1,
                ease: "none",
                scrollTrigger: { trigger: card, containerAnimation: rail, start: "left 105%", end: "left 55%", scrub: true },
              }
            );
          });
        }
      });
    });

    // ── pointer micro-interactions
    const cleanups: (() => void)[] = [];
    if (!window.matchMedia("(pointer: coarse)").matches && !reduce) {
      document.querySelectorAll<HTMLElement>("[data-tilt]").forEach((el) => {
        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width;
          const y = (e.clientY - r.top) / r.height;
          el.style.setProperty("--mx", `${x * 100}%`);
          el.style.setProperty("--my", `${y * 100}%`);
          el.style.setProperty("--rx", `${(0.5 - y) * 7}deg`);
          el.style.setProperty("--ry", `${(x - 0.5) * 9}deg`);
        };
        const leave = () => {
          el.style.setProperty("--rx", "0deg");
          el.style.setProperty("--ry", "0deg");
        };
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
        cleanups.push(() => {
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", leave);
        });
      });
      document.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((el) => {
        const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
        const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          xTo((e.clientX - (r.left + r.width / 2)) * 0.35);
          yTo((e.clientY - (r.top + r.height / 2)) * 0.35);
        };
        const leave = () => {
          xTo(0);
          yTo(0);
        };
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
        cleanups.push(() => {
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", leave);
        });
      });
    }

    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);

    return () => {
      window.removeEventListener("intro:start", intro);
      window.removeEventListener("load", onLoad);
      if (roleTimer) clearInterval(roleTimer);
      cleanups.forEach((f) => f());
      mm.revert();
      ctx.revert();
    };
  }, []);

  return null;
}
