"use client";

import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { localAnswer, SUGGESTIONS } from "@/lib/knowledge";
import { speakable } from "@/lib/speech";

// tiny silent clip, played synchronously on click to unlock audio on Safari/iOS
const SILENT =
  "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";

type Msg = { role: "user" | "assistant"; content: string };

/** Renders the small markdown subset the assistant uses: **bold**, [links](url), "• " bullets. */
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split("\n").map((line, li) => {
        const bullet = line.startsWith("• ");
        const body = bullet ? line.slice(2) : line;
        const parts = body.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g).filter(Boolean);
        const nodes = parts.map((p, i) => {
          if (p.startsWith("**") && p.endsWith("**")) return <strong key={i}>{p.slice(2, -2)}</strong>;
          const m = p.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
          if (m) {
            const safe = /^(https?:|mailto:|\/)/.test(m[2]) ? m[2] : "#";
            const ext = safe.startsWith("http");
            return (
              <a key={i} href={safe} target={ext ? "_blank" : undefined} rel={ext ? "noreferrer" : undefined}>
                {m[1]}
              </a>
            );
          }
          return <Fragment key={i}>{p}</Fragment>;
        });
        return bullet ? (
          <span className="chat__li" key={li}>{nodes}</span>
        ) : (
          <span className="chat__p" key={li}>{nodes}</span>
        );
      })}
    </>
  );
}

export default function Chat() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      role: "assistant",
      content:
        "Hi, I'm the AI guide to Harihara's work. Ask me anything about his experience, projects, research or skills.",
    },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<"unknown" | "claude" | "gemini" | "local">("unknown");
  const apiOff = useRef(false);
  const list = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const msgsRef = useRef(msgs);
  msgsRef.current = msgs;

  // ── voice ("Listen") ────────────────────────────────────────
  const [voice, setVoice] = useState<{ i: number; s: "loading" | "playing" } | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const clips = useRef(new Map<string, string>()); // text -> blob URL, so replays cost nothing
  const ttsOff = useRef(false);
  const voiceRun = useRef(0);

  const stopVoice = useCallback(() => {
    voiceRun.current++;
    audio.current?.pause();
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    setVoice(null);
  }, []);

  const browserSpeak = (text: string, i: number, run: number) => {
    if (!("speechSynthesis" in window)) return setVoice(null);
    const u = new SpeechSynthesisUtterance(speakable(text));
    u.rate = 1.03;
    u.onend = u.onerror = () => {
      if (voiceRun.current === run) setVoice(null);
    };
    setVoice({ i, s: "playing" });
    window.speechSynthesis.speak(u);
  };

  const listen = async (i: number, text: string) => {
    if (voice?.i === i) return stopVoice();
    stopVoice();
    const run = voiceRun.current;
    const a = audio.current ?? (audio.current = new Audio());
    // unlock playback inside the click gesture, before any await
    a.src = SILENT;
    a.play().catch(() => {});
    setVoice({ i, s: "loading" });

    let url = clips.current.get(text);
    if (!url && !ttsOff.current) {
      try {
        const res = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text }),
        });
        if (res.status === 204 || res.status === 404 || res.status === 405) ttsOff.current = true;
        else if (res.ok) {
          url = URL.createObjectURL(await res.blob());
          clips.current.set(text, url);
        }
      } catch {
        /* offline: use the browser voice */
      }
    }
    if (voiceRun.current !== run) return; // stopped or switched while loading
    if (!url) return browserSpeak(text, i, run);

    a.src = url;
    a.onended = a.onerror = () => {
      if (voiceRun.current === run) setVoice(null);
    };
    try {
      await a.play();
      if (voiceRun.current === run) setVoice({ i, s: "playing" });
    } catch {
      if (voiceRun.current === run) setVoice(null);
    }
  };

  const append = (chunk: string) =>
    setMsgs((m) => {
      const copy = m.slice();
      copy[copy.length - 1] = { role: "assistant", content: copy[copy.length - 1].content + chunk };
      return copy;
    });

  const typeOut = async (text: string) => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return append(text);
    const tokens = text.match(/\S+\s*|\s+/g) ?? [text];
    for (let i = 0; i < tokens.length; i += 2) {
      append(tokens.slice(i, i + 2).join(""));
      await new Promise((r) => setTimeout(r, 22));
    }
  };

  const ask = useCallback(async (q: string) => {
    const question = q.trim();
    if (!question || busy) return;
    setInput("");
    stopVoice();
    setBusy(true);
    const history: Msg[] = [...msgsRef.current, { role: "user", content: question }];
    setMsgs([...history, { role: "assistant", content: "" }]);

    let answered = false;
    if (!apiOff.current) {
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: history.slice(1) }),
        });
        if (res.status === 204) {
          apiOff.current = true;
        } else if (res.ok && res.body) {
          setMode(res.headers.get("X-Chat-Provider") === "gemini" ? "gemini" : "claude");
          const reader = res.body.getReader();
          const dec = new TextDecoder();
          for (;;) {
            const { done, value } = await reader.read();
            if (done) break;
            append(dec.decode(value, { stream: true }));
          }
          answered = true;
        } else if (res.status === 404 || res.status === 405) {
          apiOff.current = true; // static hosting without the API route
        }
      } catch {
        apiOff.current = true; // static hosting or offline
      }
    }
    if (!answered) {
      setMode("local");
      await new Promise((r) => setTimeout(r, 350));
      const earlier = history.slice(0, -1).filter((m) => m.role === "user").map((m) => m.content);
      await typeOut(localAnswer(question, earlier));
    }
    setBusy(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [busy]);

  useEffect(() => {
    const onOpen = (e: Event) => {
      setOpen(true);
      const q = (e as CustomEvent<string | undefined>).detail;
      if (q) setTimeout(() => ask(q), 250);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("chat:open", onOpen);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("chat:open", onOpen);
      window.removeEventListener("keydown", onKey);
    };
  }, [ask]);

  useEffect(() => {
    if (open) setTimeout(() => field.current?.focus(), 60);
    else stopVoice();
  }, [open, stopVoice]);

  useEffect(
    () => () => {
      stopVoice();
      clips.current.forEach((u) => URL.revokeObjectURL(u));
    },
    [stopVoice],
  );

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: "smooth" });
  }, [msgs]);

  const fresh = msgs.length === 1;

  return (
    <>
      <button
        className={`chat-orb ${open ? "is-hidden" : ""}`}
        onClick={() => setOpen(true)}
        aria-label="Ask my AI assistant about Hari"
        data-cursor="Ask"
      >
        <span className="chat-orb__core" aria-hidden />
        <span className="chat-orb__label">Ask my AI</span>
      </button>

      <section
        className={`chat glass ${open ? "is-open" : ""}`}
        role="dialog"
        aria-modal="false"
        aria-label="AI assistant"
        aria-hidden={!open}
        data-lenis-prevent
      >
        <header className="chat__head">
          <span className="chat__avatar" aria-hidden />
          <div>
            <p className="chat__name">HS-1 <span>· AI guide</span></p>
            <p className="chat__status mono">
              <i />{" "}
              {busy ? "thinking…" : mode === "claude" ? "online · Claude" : mode === "gemini" ? "online · Gemini" : mode === "local" ? "online · local index" : "online"}
            </p>
          </div>
          <button className="chat__close" onClick={() => setOpen(false)} aria-label="Close assistant" tabIndex={open ? 0 : -1}>
            ✕
          </button>
        </header>

        <div className="chat__list" ref={list} aria-live="polite">
          {msgs.map((m, i) => (
            <div key={i} className={`chat__msg chat__msg--${m.role}`}>
              {m.content ? <Rich text={m.content} /> : <span className="chat__dots" aria-label="Typing"><i /><i /><i /></span>}
              {m.role === "assistant" && m.content && !(busy && i === msgs.length - 1) && (
                <button
                  type="button"
                  className={`chat__listen ${voice?.i === i ? `is-${voice.s}` : ""}`}
                  onClick={() => listen(i, m.content)}
                  aria-pressed={voice?.i === i}
                  aria-label={voice?.i === i ? "Stop reading this answer" : "Listen to this answer"}
                  tabIndex={open ? 0 : -1}
                >
                  <span className="chat__eq" aria-hidden><i /><i /><i /><i /></span>
                  {voice?.i === i ? (voice.s === "loading" ? "Loading…" : "Stop") : "Listen"}
                </button>
              )}
            </div>
          ))}
          {fresh && (
            <div className="chat__chips">
              {SUGGESTIONS.map((s) => (
                <button key={s} onClick={() => ask(s)} tabIndex={open ? 0 : -1}>{s}</button>
              ))}
            </div>
          )}
        </div>

        <form
          className="chat__form"
          onSubmit={(e) => {
            e.preventDefault();
            ask(input);
          }}
        >
          <input
            ref={field}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about his work…"
            maxLength={400}
            aria-label="Your question"
            tabIndex={open ? 0 : -1}
          />
          <button type="submit" disabled={!input.trim() || busy} aria-label="Send" tabIndex={open ? 0 : -1}>
            ↑
          </button>
        </form>
        <p className="chat__note mono">Answers come from this portfolio. For anything else, email him.</p>
      </section>
    </>
  );
}
