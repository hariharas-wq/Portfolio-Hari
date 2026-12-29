import { Fragment, type CSSProperties } from "react";

const CJK = /[\u3000-\u30ff\u3400-\u9fff\uff00-\uffef]/;
// Japanese has no spaces, so each character is its own word (letting lines wrap),
// Latin runs stay whole, and closing punctuation sticks to the character before it
// so a line never starts with 。 or 」.
const JA_TOKEN = /[「『（]*(?:[A-Za-z0-9][^\s\u3000-\u30ff\u3400-\u9fff\uff00-\uffef]*|\S)[、。，．」』）！？ー]*\s*/g;

function words(text: string): { body: string; space: boolean }[] {
  const parts = CJK.test(text) ? text.match(JA_TOKEN) ?? [text] : text.split(" ").map((w, i, a) => (i < a.length - 1 ? w + " " : w));
  return parts.map((p) => ({ body: p.trimEnd(), space: /\s$/.test(p) }));
}

/** Splits text into masked words/chars for GSAP reveal animations. */
export default function Split({ text, className }: { text: string; className?: string }) {
  let n = 0; // running letter index, exposed as --i for staggered CSS effects
  return (
    <span className={className} aria-label={text} role="text">
      {words(text).map((w, wi) => (
        <Fragment key={wi}>
          <span className="word" aria-hidden>
            {Array.from(w.body).map((c, ci) => (
              <span className="char" key={ci} style={{ "--i": n++ } as CSSProperties}>{c}</span>
            ))}
          </span>
          {/* the space must sit between the inline-blocks: inside one, a trailing space collapses */}
          {w.space ? " " : ""}
        </Fragment>
      ))}
    </span>
  );
}
