"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { GAME, type Round } from "@/lib/game";
import { getContent, HOME, type Lang } from "@/lib/i18n";
import { openChat, scrollState } from "@/lib/state";
import Avatar from "./Avatar";

const LOSS = [2.3127, 1.4183, 0.6051, 0.0821];

/** Types `text` out a few characters at a time; `skip()` shows it all at once. */
function useTypewriter(text: string, speed = 26) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setN(text.length);
    setN(0);
    const id = setInterval(() => setN((v) => (v >= text.length ? (clearInterval(id), v) : v + 1)), speed);
    return () => clearInterval(id);
  }, [text, speed]);
  const chars = Array.from(text);
  return { shown: chars.slice(0, n).join(""), done: n >= chars.length, skip: () => setN(chars.length) };
}

/** A toy subword tokenizer: deterministic chunks of 2–4 characters, like BPE pieces. */
function tokenize(input: string) {
  const out: { text: string; id: number }[] = [];
  input
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 4)
    .forEach((word) => {
      const chars = Array.from(word.slice(0, 24));
      let i = 0;
      let first = true;
      while (i < chars.length) {
        const code = chars[i].codePointAt(0)!;
        // Japanese packs more meaning per character, so its pieces are shorter
        const len = code > 0x2e80 ? 1 + (code % 2) : 2 + (code % 3);
        const piece = chars.slice(i, i + len).join("");
        let h = 7;
        for (const c of piece) h = (h * 31 + c.codePointAt(0)!) % 50257; // GPT-2 vocabulary size
        out.push({ text: (first ? "▁" : "") + piece, id: h });
        first = false;
        i += len;
      }
    });
  return out.slice(0, 10);
}

function Bubble({ text, onDone, children }: { text: string; onDone?: () => void; children?: React.ReactNode }) {
  const tw = useTypewriter(text);
  useEffect(() => {
    if (tw.done) onDone?.();
  }, [tw.done, onDone]);
  return (
    <div className="g-bubble" onClick={tw.skip}>
      <p>
        {tw.shown}
        {!tw.done && <i className="g-caret" />}
      </p>
      {tw.done && children}
    </div>
  );
}

export default function Game({ lang }: { lang: Lang }) {
  const t = GAME[lang];
  const c = getContent(lang);
  const [stage, setStage] = useState(0);
  const [token, setToken] = useState<string | null>(null);

  const go = (s: number) => {
    scrollState.boost = 0.9; // warp burst in the background scene
    setStage(s);
    window.scrollTo({ top: 0 });
  };

  useEffect(() => {
    scrollState.morph = [0, 1, 2, 3][stage];
    scrollState.progress = stage / 3;
  }, [stage]);

  return (
    <div className="game">
      <header className="g-top">
        <a className="g-exit mono" href={HOME[lang]}>
          ✕ {t.exit}
        </a>
        <ol className="g-rail mono" aria-label="Progress">
          {t.stages.map((s, i) => (
            <li key={s} className={i === stage ? "is-on" : i < stage ? "is-past" : ""}>
              <b />
              <span>{s}</span>
            </li>
          ))}
        </ol>
        <p className="g-loss mono">
          {t.loss} <span>{LOSS[stage].toFixed(4)}</span>
        </p>
      </header>

      <main className="g-stage" key={stage}>
        {stage === 0 && <Intro t={t} onStart={() => go(1)} />}
        {stage === 1 && <Tokenizer t={t} c={c} onPick={setToken} token={token} onNext={() => go(2)} />}
        {stage === 2 && <Attention t={t} c={c} token={token ?? "▁you"} onNext={() => go(3)} />}
        {stage === 3 && (
          <Output
            t={t}
            c={c}
            lang={lang}
            onAgain={() => {
              setToken(null);
              go(0);
            }}
          />
        )}
      </main>
    </div>
  );
}

type T = (typeof GAME)[Lang];
type C = ReturnType<typeof getContent>;

function Intro({ t, onStart }: { t: T; onStart: () => void }) {
  const [line, setLine] = useState(0);
  const [typed, setTyped] = useState(false);
  const last = line === t.intro.length - 1;
  const advance = useCallback(() => {
    if (!typed) return;
    if (!last) {
      setTyped(false);
      setLine((l) => l + 1);
    }
  }, [typed, last]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (last && typed) onStart();
        else advance();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [advance, last, typed, onStart]);

  return (
    <section className="g-intro">
      <div className="g-intro__hero" onClick={advance}>
        <Avatar talking={!typed} size={240} />
        <Bubble key={line} text={t.intro[line]} onDone={() => setTyped(true)}>
          {last ? (
            <button className="btn btn--glow g-start" onClick={onStart} autoFocus>
              {t.start}
            </button>
          ) : (
            <span className="g-hint mono">{t.tapToContinue} ↵</span>
          )}
        </Bubble>
      </div>
      <div className="g-dots" aria-hidden>
        {t.intro.map((_, i) => (
          <i key={i} className={i <= line ? "is-on" : ""} />
        ))}
      </div>
      {!last && (
        <button className="g-skip mono" onClick={onStart}>
          {t.skip} →
        </button>
      )}
    </section>
  );
}

function Tokenizer({ t, c, token, onPick, onNext }: { t: T; c: C; token: string | null; onPick: (s: string) => void; onNext: () => void }) {
  const [value, setValue] = useState("");
  const [tokens, setTokens] = useState<{ text: string; id: number }[]>([]);
  const run = () => {
    const out = tokenize(value || t.tok.fallback);
    setTokens(out);
    onPick("");
  };
  return (
    <section className="g-panel">
      <p className="g-layer mono">{t.tok.layer}</p>
      <p className="g-lesson">{t.tok.lesson}</p>
      <form
        className="g-form"
        onSubmit={(e) => {
          e.preventDefault();
          run();
        }}
      >
        <label className="mono" htmlFor="g-word">{t.tok.prompt}</label>
        <div>
          <input id="g-word" value={value} onChange={(e) => setValue(e.target.value)} placeholder={t.tok.placeholder} maxLength={40} autoFocus autoComplete="off" />
          <button className="btn btn--glow" type="submit">{t.tok.button}</button>
        </div>
      </form>

      {tokens.length > 0 && (
        <>
          <p className="g-sub mono">{t.tok.pick}</p>
          <ul className="g-tokens">
            {tokens.map((k, i) => (
              <li key={i} style={{ animationDelay: `${i * 70}ms` }}>
                <button className={`g-token ${token === k.text ? "is-on" : ""}`} onClick={() => onPick(k.text)} style={{ "--h": (k.id % 360) + "deg" } as React.CSSProperties}>
                  <span>{k.text}</span>
                  <small className="mono">#{k.id}</small>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      {token && (
        <div className="g-who glass">
          <Avatar waving={false} size={96} />
          <div>
            <p className="mono g-sub">
              {t.tok.you} <b className="g-chip">{token}</b> · {t.tok.who}
            </p>
            <h2>{c.profile.name}</h2>
            <p className="g-who__role mono">{c.profile.role} · {c.profile.location}</p>
            <p>{c.profile.tagline}</p>
          </div>
          <button className="btn btn--glow g-next" onClick={onNext} autoFocus>
            {t.next}
          </button>
        </div>
      )}
    </section>
  );
}

function Attention({ t, c, token, onNext }: { t: T; c: C; token: string; onNext: () => void }) {
  const [r, setR] = useState(0);
  const [hits, setHits] = useState<string[]>([]);
  const [misses, setMisses] = useState<string[]>([]);
  const round: Round = t.att.rounds[r];
  const solved = round.answers.every((a) => hits.includes(a));
  const lastRound = r === t.att.rounds.length - 1;

  // attention lines from the query token to each clicked key
  const box = useRef<HTMLDivElement>(null);
  const q = useRef<HTMLSpanElement>(null);
  const keyEls = useRef(new Map<string, HTMLButtonElement>());
  const [lines, setLines] = useState<{ k: string; x1: number; y1: number; x2: number; y2: number; hit: boolean }[]>([]);
  const measure = useCallback(() => {
    const b = box.current?.getBoundingClientRect();
    const qr = q.current?.getBoundingClientRect();
    if (!b || !qr) return;
    setLines(
      [...hits, ...misses].flatMap((k) => {
        const el = keyEls.current.get(k)?.getBoundingClientRect();
        if (!el) return [];
        return [{ k, x1: qr.left + qr.width / 2 - b.left, y1: qr.bottom - b.top, x2: el.left + el.width / 2 - b.left, y2: el.top - b.top, hit: hits.includes(k) }];
      }),
    );
  }, [hits, misses]);
  useLayoutEffect(measure, [measure]);
  useEffect(() => {
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  const pick = (k: string) => {
    if (solved || hits.includes(k) || misses.includes(k)) return;
    if (round.answers.includes(k)) setHits((h) => [...h, k]);
    else setMisses((m) => [...m, k]);
  };

  // softmax-style weights: relevant keys share almost all the attention
  const weights = round.keys.map((k) => ({ k, w: round.answers.includes(k) ? 0.31 : 0.07 / (round.keys.length - round.answers.length) }));

  return (
    <section className="g-panel">
      <p className="g-layer mono">
        {t.att.layer} · {r + 1}/{t.att.rounds.length}
      </p>
      <p className="g-lesson">{t.att.lesson}</p>

      <div className="g-att" ref={box}>
        <svg className="g-att__lines" aria-hidden>
          {lines.map((l) => (
            <line key={l.k} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} className={l.hit ? "is-hit" : "is-miss"} />
          ))}
        </svg>
        <p className="g-att__q">
          <span className="g-chip g-chip--q" ref={q}>{token}</span>
          <span className="g-att__question">{round.question}</span>
        </p>
        <p className="g-sub mono">
          {t.att.find(round.answers.length)} · {hits.length}/{round.answers.length}
        </p>
        <div className="g-keys">
          {round.keys.map((k) => (
            <button
              key={k}
              ref={(el) => {
                if (el) keyEls.current.set(k, el);
              }}
              className={`g-key ${hits.includes(k) ? "is-hit" : ""} ${misses.includes(k) ? "is-miss" : ""}`}
              onClick={() => pick(k)}
              disabled={solved && !hits.includes(k)}
            >
              {k}
              {misses.includes(k) && <small className="mono">{t.att.miss}</small>}
            </button>
          ))}
        </div>
      </div>

      {solved && (
        <div className="g-reveal">
          <div className="g-weights glass">
            <p className="mono g-sub">{t.att.done}</p>
            {weights.map(({ k, w }) => (
              <div key={k} className="g-weight">
                <span>{k}</span>
                <i style={{ "--w": w } as React.CSSProperties} />
                <b className="mono">{w.toFixed(2)}</b>
              </div>
            ))}
          </div>
          <div className="g-unlocked">
            {round.reveal.map((i) => {
              const item = c.timeline[i];
              return (
                <article key={i} className="g-card glass">
                  <p className="mono g-sub">
                    {t.att.unlocked} · {item.period}
                  </p>
                  <h3>{item.title}</h3>
                  <p className="g-card__org">{item.org} · {item.place}</p>
                  <ul>
                    {item.points.slice(0, 2).map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
          <button
            className="btn btn--glow g-next"
            autoFocus
            onClick={() => {
              if (lastRound) return onNext();
              setR(r + 1);
              setHits([]);
              setMisses([]);
              setLines([]);
              scrollState.boost = 0.5;
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            {t.next}
          </button>
        </div>
      )}
    </section>
  );
}

function Output({ t, c, lang, onAgain }: { t: T; c: C; lang: Lang; onAgain: () => void }) {
  const [typed, setTyped] = useState(false);
  const rows: [string, string][] = [
    [t.out.name, lang === "ja" ? `${c.profile.name}（Harihara Sudhan Sivakkumar）` : c.profile.name],
    [t.out.role, c.profile.roles.join(" · ")],
    [t.out.trained, t.out.trainedValue],
    [t.out.best, t.out.bestValue],
    [t.out.metrics, t.out.metricsValue],
  ];
  return (
    <section className="g-panel g-out">
      <p className="g-layer mono">{t.out.layer}</p>
      <p className="g-lesson">{t.out.lesson}</p>
      <div className="g-out__grid">
        <div className="g-model glass">
          <p className="mono g-sub">{t.out.card}</p>
          <dl>
            {rows.map(([k, v], i) => (
              <div key={k} style={{ animationDelay: `${0.25 + i * 0.35}s` }}>
                <dt className="mono">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="g-bye">
          <Avatar talking={!typed} size={200} />
          <Bubble text={t.out.bye} onDone={() => setTyped(true)}>
            <div className="g-actions">
              <a className="btn btn--glow" href={`mailto:${c.profile.email}`}>{t.out.email}</a>
              <a className="btn" href={c.profile.resume} target="_blank" rel="noreferrer">{t.out.resume} ↗</a>
              <button className="btn" onClick={() => openChat()}>{t.out.ask}</button>
              <button className="btn" onClick={onAgain}>↺ {t.out.again}</button>
            </div>
          </Bubble>
        </div>
      </div>
    </section>
  );
}
