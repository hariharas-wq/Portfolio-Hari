"use client";

import { useRef, useState } from "react";
import { JD_MAX, JD_MIN, type FitResult } from "@/lib/fit";
import { getContent, UI, type Lang } from "@/lib/i18n";

const MARK = { met: "✓", partial: "~", missing: "✕", ask: "?" } as const;

/** Paste a job description, get a requirement-by-requirement comparison with the profile. */
export default function FitCheck({ lang }: { lang: Lang }) {
  const t = UI[lang].fit;
  const { profile } = getContent(lang);
  const [jd, setJd] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<FitResult | null>(null);
  const out = useRef<HTMLDivElement>(null);

  const check = async () => {
    if (busy) return;
    if (jd.trim().length < JD_MIN) return setError(t.short);
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/fit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jd, lang }),
      });
      if (res.status === 429) setError(t.limited);
      else if (res.status !== 200) setError(t.failed);
      else {
        const data = (await res.json()) as FitResult;
        if (!data.isJob || !data.requirements.length) setError(t.notJob);
        else {
          setResult(data);
          requestAnimationFrame(() => out.current?.focus({ preventScroll: true }));
        }
      }
    } catch {
      setError(t.failed);
    }
    setBusy(false);
  };

  const count = (s: string) => result?.requirements.filter((r) => r.status === s).length ?? 0;
  const mail = result && `mailto:${profile.email}?subject=${encodeURIComponent(result.role || t.subject)}`;

  return (
    <div className="fit__grid">
      <form
        className="fit__form"
        onSubmit={(e) => {
          e.preventDefault();
          check();
        }}
      >
        <label htmlFor="fit-jd">{t.input}</label>
        <textarea id="fit-jd" value={jd} onChange={(e) => setJd(e.target.value)} maxLength={JD_MAX} placeholder={t.placeholder} data-lenis-prevent />
        <div className="fit__row">
          <button className="btn" type="submit" disabled={busy}>{busy ? t.checking : t.button}</button>
          <button className="fit__sample" type="button" onClick={() => { setJd(t.sample); setError(""); }}>{t.useSample}</button>
        </div>
        <p className="fit__privacy">{t.privacy}</p>
      </form>

      <div className="fit__out" ref={out} tabIndex={-1} aria-live="polite" aria-busy={busy}>
        {error && <p className="fit__error">{error}</p>}
        {!error && !result && <p className="fit__empty">{busy ? t.checking : t.empty}</p>}
        {result && (
          <>
            <p className="fit__count">{t.count(count("met"), result.requirements.length)}</p>
            <p className="fit__summary">{result.summary}</p>
            <ul className="fit__list">
              {result.requirements.map((r, i) => (
                <li key={i} className={`is-${r.status}`}>
                  <span className="fit__mark" aria-hidden>{MARK[r.status]}</span>
                  <div>
                    <strong>{r.need}</strong>
                    <span className="fit__status">{t.status[r.status]}</span>
                    <p>{r.evidence}</p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="fit__foot">
              {t.disclaimer} <a href={mail!}>{t.email}</a>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
