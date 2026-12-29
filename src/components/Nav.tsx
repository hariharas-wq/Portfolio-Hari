"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getContent, HOME, PLAY, UI, type Lang } from "@/lib/i18n";
import { openChat, scrollToId } from "@/lib/state";

type Cmd = { id: string; label: string; hint: string; group: string; run: () => void };

export default function Nav({ lang }: { lang: Lang }) {
  const { profile, sections } = getContent(lang);
  const t = UI[lang].nav;
  const other: Lang = lang === "en" ? "ja" : "en";
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const [toast, setToast] = useState("");
  const [active, setActive] = useState("home");
  const input = useRef<HTMLInputElement>(null);

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 1800);
  };

  const commands: Cmd[] = useMemo(
    () => [
      { id: "ask", label: t.ask, hint: "AI", group: t.groups.assistant, run: () => openChat() },
      { id: "play", label: t.playCmd, hint: "▶", group: t.groups.assistant, run: () => window.location.assign(PLAY[lang]) },
      ...sections.map((s) => ({ id: s.id, label: t.goto(s.label), hint: s.layer, group: t.groups.navigate, run: () => scrollToId(s.id) })),
      {
        id: "copy",
        label: t.copy,
        hint: profile.email,
        group: t.groups.actions,
        run: () => navigator.clipboard?.writeText(profile.email).then(() => flash(t.copied)),
      },
      { id: "resume", label: t.resume, hint: "PDF", group: t.groups.actions, run: () => window.open(profile.resume, "_blank") },
      { id: "lang", label: t.switchTo, hint: other === "ja" ? "日本語" : "EN", group: t.groups.language, run: () => window.location.assign(HOME[other]) },
      { id: "gh", label: t.github, hint: "↗", group: t.groups.links, run: () => window.open(profile.github, "_blank") },
      { id: "li", label: t.linkedin, hint: "↗", group: t.groups.links, run: () => window.open(profile.linkedin, "_blank") },
      { id: "dev", label: t.devto, hint: "↗", group: t.groups.links, run: () => window.open(profile.devto, "_blank") },
      { id: "ieee", label: t.ieee, hint: "↗", group: t.groups.links, run: () => window.open("https://ieeexplore.ieee.org/document/10307561", "_blank") },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lang]
  );

  const filtered = commands.filter((c) => c.label.toLowerCase().includes(q.toLowerCase()));

  const close = useCallback(() => {
    setOpen(false);
    setQ("");
    setSel(0);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);

  useEffect(() => {
    if (open) setTimeout(() => input.current?.focus(), 30);
  }, [open]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  const runAt = (i: number) => {
    const c = filtered[i];
    if (!c) return;
    close();
    c.run();
  };

  return (
    <>
      <header className="nav">
        <button className="nav__logo" onClick={() => scrollToId("home")} aria-label={t.top}>
          HS<span>.</span>
        </button>
        <nav className="nav__links" aria-label={t.sections}>
          {sections.filter((s) => s.nav).map((s) => (
            <button key={s.id} className={active === s.id ? "is-active" : ""} onClick={() => scrollToId(s.id)}>
              {s.label}
            </button>
          ))}
        </nav>
        <div className="nav__end">
          <a className="nav__play mono" href={PLAY[lang]} aria-label={t.playAria}>
            <span className="nav__play-icon" aria-hidden>▶</span>
            <span>{t.play}</span>
          </a>
          <div className="nav__lang mono" role="group" aria-label={t.groups.language}>
            {(["en", "ja"] as const).map((l) =>
              l === lang ? (
                <span key={l} className="is-on" aria-current="true">{l === "en" ? "EN" : "日本語"}</span>
              ) : (
                <a key={l} href={HOME[l]} hrefLang={l} lang={l} aria-label={t.switchAria}>{l === "en" ? "EN" : "日本語"}</a>
              ),
            )}
          </div>
          <button className="nav__cmd mono" onClick={() => setOpen(true)} aria-label={t.openMenu}>
            <kbd>⌘</kbd><kbd>K</kbd>
            <span className="nav__cmd-label">{t.menu}</span>
          </button>
        </div>
      </header>

      {open && (
        <div className="palette" role="dialog" aria-modal="true" aria-label={t.dialog} onClick={close} data-lenis-prevent>
          <div className="palette__box" onClick={(e) => e.stopPropagation()}>
            <input
              ref={input}
              className="palette__input"
              placeholder={t.placeholder}
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setSel(0);
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setSel((s) => Math.min(filtered.length - 1, s + 1));
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setSel((s) => Math.max(0, s - 1));
                } else if (e.key === "Enter") runAt(sel);
              }}
            />
            <ul className="palette__list">
              {filtered.map((c, i) => (
                <li key={c.id}>
                  {(i === 0 || filtered[i - 1].group !== c.group) && <div className="palette__group mono">{c.group}</div>}
                  <button className={i === sel ? "is-sel" : ""} onMouseEnter={() => setSel(i)} onClick={() => runAt(i)}>
                    <span>{c.label}</span>
                    <span className="mono palette__hint">{c.hint}</span>
                  </button>
                </li>
              ))}
              {!filtered.length && <li className="palette__empty mono">{t.none(q)}</li>}
            </ul>
            <div className="palette__foot mono">
              {t.foot.map((f) => <span key={f}>{f}</span>)}
            </div>
          </div>
        </div>
      )}
      <div className={`toast mono ${toast ? "is-on" : ""}`} role="status">{toast}</div>
    </>
  );
}
