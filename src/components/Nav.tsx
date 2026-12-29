"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { profile, sections } from "@/lib/content";
import { openChat, scrollToId } from "@/lib/state";

type Cmd = { id: string; label: string; hint: string; group: string; run: () => void };

export default function Nav() {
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
      { id: "ask", label: "Ask the AI assistant about Hari", hint: "AI", group: "Assistant", run: () => openChat() },
      ...sections.map((s) => ({ id: s.id, label: `Go to ${s.label}`, hint: s.layer, group: "Navigate", run: () => scrollToId(s.id) })),
      {
        id: "copy",
        label: "Copy email address",
        hint: profile.email,
        group: "Actions",
        run: () => navigator.clipboard?.writeText(profile.email).then(() => flash("Email copied")),
      },
      { id: "resume", label: "Download résumé", hint: "PDF", group: "Actions", run: () => window.open(profile.resume, "_blank") },
      { id: "gh", label: "Open GitHub", hint: "↗", group: "Links", run: () => window.open(profile.github, "_blank") },
      { id: "li", label: "Open LinkedIn", hint: "↗", group: "Links", run: () => window.open(profile.linkedin, "_blank") },
      { id: "dev", label: "Read articles on dev.to", hint: "↗", group: "Links", run: () => window.open(profile.devto, "_blank") },
      { id: "ieee", label: "Read IEEE paper", hint: "↗", group: "Links", run: () => window.open("https://ieeexplore.ieee.org/document/10307561", "_blank") },
    ],
    []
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
        <button className="nav__logo" onClick={() => scrollToId("home")} aria-label="Back to top">
          HS<span>.</span>
        </button>
        <nav className="nav__links" aria-label="Sections">
          {sections.filter((s) => s.nav).map((s) => (
            <button key={s.id} className={active === s.id ? "is-active" : ""} onClick={() => scrollToId(s.id)}>
              {s.label}
            </button>
          ))}
        </nav>
        <button className="nav__cmd mono" onClick={() => setOpen(true)} aria-label="Open command menu">
          <kbd>⌘</kbd><kbd>K</kbd>
          <span className="nav__cmd-label">Menu</span>
        </button>
      </header>

      {open && (
        <div className="palette" role="dialog" aria-modal="true" aria-label="Command menu" onClick={close} data-lenis-prevent>
          <div className="palette__box" onClick={(e) => e.stopPropagation()}>
            <input
              ref={input}
              className="palette__input"
              placeholder="Type a command or search…"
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
              {!filtered.length && <li className="palette__empty mono">No results for “{q}”</li>}
            </ul>
            <div className="palette__foot mono">
              <span>↑↓ navigate</span><span>↵ select</span><span>esc close</span>
            </div>
          </div>
        </div>
      )}
      <div className={`toast mono ${toast ? "is-on" : ""}`} role="status">{toast}</div>
    </>
  );
}
