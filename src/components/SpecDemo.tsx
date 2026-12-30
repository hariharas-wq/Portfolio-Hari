"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { UI, type Lang } from "@/lib/i18n";

/** One verification step: `d` drafted tokens, the first `a` accepted, `n` written by the big model, done at `ms`. */
type Round = { d: string[]; a: number; n: string; ms: number };
type Run = {
  id: "code" | "explain" | "story" | "list";
  prompt: string;
  base: { t: string[]; ms: number[] };
  spec: Record<string, Round[]>;
};
type Data = { runs: Run[] };

const rate = (tokens: number, ms: number) => (ms > 0 ? (tokens / ms) * 1000 : 0);
const specCount = (rounds: Round[]) => rounds.reduce((n, r) => n + r.a + (r.n ? 1 : 0), 0);
const baseRate = (run: Run) => rate(run.base.t.length - 1, run.base.ms.at(-1)!);
const specRate = (rounds: Round[]) => rate(specCount(rounds), rounds.at(-1)!.ms);

/**
 * Speculative decoding, replayed from recorded runs of real models at the speed
 * they really ran. The data (public/speculative.json) is measured, not simulated;
 * scripts/record-speculative.mjs regenerates it.
 */
export default function SpecDemo({ lang }: { lang: Lang }) {
  const t = UI[lang].spec;
  const [data, setData] = useState<Data | null>(null);
  const [failed, setFailed] = useState(false);
  const [which, setWhich] = useState(0);
  const [k, setK] = useState("4");
  const [now, setNow] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const raf = useRef(0);

  const run = data?.runs[which];
  const rounds = run?.spec[k];
  const end = run && rounds ? Math.max(run.base.ms.at(-1)!, rounds.at(-1)!.ms) : 0;

  const play = useCallback(() => {
    cancelAnimationFrame(raf.current);
    if (!end) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setNow(end);
    const t0 = performance.now();
    const tick = (at: number) => {
      const ms = Math.min(end, Math.max(0, at - t0));
      setNow(ms);
      if (ms < end) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }, [end]);

  // fetch the recordings only when the visitor gets near them
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        fetch("/speculative.json")
          .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
          .then(setData)
          .catch(() => setFailed(true));
      },
      { rootMargin: "0px 0px -20% 0px" },
    );
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, []);

  // replay whenever the prompt or draft length changes
  useEffect(() => {
    play();
    return () => cancelAnimationFrame(raf.current);
  }, [play, which, k]);

  const done = end > 0 && now >= end;
  const baseShown = run ? run.base.ms.filter((ms) => ms <= now).length : 0;
  const shown = rounds ? rounds.filter((r) => r.ms <= now) : [];
  const live = shown.at(-1);
  const drafted = shown.length * Number(k);
  const accepted = shown.reduce((n, r) => n + r.a, 0);
  const specDone = !!rounds && shown.length === rounds.length;
  const full = run?.base.t.join("") ?? "";

  return (
    <div className="spec" ref={root}>
      <div className="spec__controls">
        <div className="spec__group" role="group" aria-label={t.prompt}>
          <span>{t.prompt}</span>
          {(data?.runs ?? []).map((r, i) => (
            <button key={r.id} aria-pressed={i === which} onClick={() => setWhich(i)}>{t.prompts[r.id]}</button>
          ))}
        </div>
        <div className="spec__group" role="group" aria-label={t.length}>
          <span>{t.length}</span>
          {run &&
            Object.entries(run.spec).map(([n, r]) => (
              <button key={n} aria-pressed={n === k} onClick={() => setK(n)}>
                {n} <small>{(specRate(r) / baseRate(run)).toFixed(2)}×</small>
              </button>
            ))}
        </div>
        <button className="btn spec__replay" onClick={play} disabled={!run}>{done || !now ? t.replay : t.restart}</button>
      </div>

      {run && rounds ? (
        <>
          <p className="spec__prompt">“{run.prompt}”</p>
          <div className="spec__panes">
            <section aria-label={t.normal}>
              <header>
                <h4>{t.normal}</h4>
                <p>{rate(Math.max(0, baseShown - 1), run.base.ms[Math.max(0, baseShown - 1)]).toFixed(1)} {t.unit}</p>
              </header>
              <div className="spec__text">
                <span className="spec__ghost" aria-hidden>{full}</span>
                <span>{run.base.t.slice(0, baseShown).join("")}</span>
              </div>
              <footer>{t.normalNote}</footer>
            </section>
            <section aria-label={t.speculative}>
              <header>
                <h4>{t.speculative}</h4>
                <p>{(live ? rate(specCount(shown), live.ms) : 0).toFixed(1)} {t.unit}</p>
              </header>
              <div className="spec__text">
                <span className="spec__ghost" aria-hidden>{full}</span>
                <span>
                  {run.base.t[0]}
                  {shown.map((r, i) => (
                    <span key={i}>
                      {r.a > 0 && <mark>{r.d.slice(0, r.a).join("")}</mark>}
                      {/* rejected drafts show for one step, then the text closes up */}
                      {r === live && !specDone && r.a < r.d.length && <del>{r.d.slice(r.a).join("")}</del>}
                      {r.n}
                    </span>
                  ))}
                </span>
              </div>
              <footer>{t.accepted(accepted, drafted)}</footer>
            </section>
          </div>
          <p className="spec__small">
            <span>{t.small}</span> <strong>{t.smallRate}</strong> <span>{t.smallNote}</span>
          </p>
          <p className="spec__key">
            <mark>{t.keyAccepted}</mark> <del>{t.keyRejected}</del> <span>{t.keyTarget}</span>
          </p>
        </>
      ) : (
        <p className="spec__wait">{failed ? t.failed : t.loading}</p>
      )}
      <p className="spec__method">{t.method}</p>
    </div>
  );
}
