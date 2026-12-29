import type Lenis from "lenis";

/** Shared mutable state read every frame by WebGL + HUD (no React re-renders). */
export const scrollState = {
  progress: 0, // 0..1 over the whole page
  velocity: 0,
  morph: 0, // 0 cortex · 1 network · 2 helix · 3 manifold
  mouseX: 0, // NDC -1..1
  mouseY: 0,
  boost: 0, // warp burst 0..1, set on loader exit and layer gates, decays in the scene
};

export const lenisRef: { current: Lenis | null } = { current: null };

/**
 * One palette per "world" the visitor travels through. Every colour sits at a
 * similar lightness (~80%), so no hue shouts over the others: that is what keeps
 * the grade balanced while the mood shifts from cool to warm.
 */
export const WORLDS: [string, string, string][] = [
  ["#7ce7e2", "#8f9bff", "#ffbf9b"], // 0 · input     · aqua, periwinkle, apricot
  ["#7cc8ff", "#a993ff", "#86ebc8"], // 1 · encoder   · sky, lavender, mint
  ["#b8a0ff", "#ff9fc6", "#8f9bff"], // 2 · attention · lilac, rose, periwinkle
  ["#ffcf8a", "#ff9f8f", "#7ce7e2"], // 3 · output    · amber, coral, aqua
];

const hex = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

/** Interpolated palette for a continuous morph value (0..3), as [r,g,b] 0..255 triples. */
export function worldPalette(m: number): [number[], number[], number[]] {
  const t = Math.max(0, Math.min(WORLDS.length - 1, m));
  const i = Math.min(WORLDS.length - 2, Math.floor(t));
  const f = t - i;
  const mix = (a: string, b: string) => {
    const A = hex(a);
    const B = hex(b);
    return A.map((v, k) => v + (B[k] - v) * f);
  };
  return [0, 1, 2].map((k) => mix(WORLDS[i][k], WORLDS[i + 1][k])) as [number[], number[], number[]];
}

/** Morph value derived from where [data-morph] anchors sit relative to viewport center. */
export function computeMorph() {
  const anchors = Array.from(document.querySelectorAll<HTMLElement>("[data-morph]"));
  if (!anchors.length) return 0;
  const center = window.innerHeight * 0.55;
  const pts = anchors.map((el) => ({ top: el.getBoundingClientRect().top, v: Number(el.dataset.morph) }));
  if (center <= pts[0].top) return pts[0].v;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    if (center >= a.top && center < b.top) {
      const t = (center - a.top) / Math.max(1, b.top - a.top);
      return a.v + (b.v - a.v) * t;
    }
  }
  return pts[pts.length - 1].v;
}

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenisRef.current) lenisRef.current.scrollTo(el, { duration: 1.6 });
  else el.scrollIntoView({ behavior: "smooth" });
}

/** Opens the AI assistant from anywhere (nav palette, hero button, contact). */
export function openChat(question?: string) {
  window.dispatchEvent(new CustomEvent("chat:open", { detail: question }));
}
