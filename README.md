# Harihara Sudhan — Portfolio

Next.js 15 · TypeScript · React Three Fiber · custom GLSL shaders · GSAP ScrollTrigger · Lenis · Claude

## Run
    npm install
    npm run dev        # http://localhost:3000

## Edit content
Everything (text, projects, links, skills, awards) is in `src/lib/content.ts`.
The AI assistant answers from the same file, so it stays in sync automatically.
The Japanese site at `/ja` uses `src/lib/content-ja.ts` (same items, same order) plus the interface
text in `src/lib/i18n.ts`. When you change content.ts, update content-ja.ts too.
Your résumé is `public/Harihara-Sudhan-Sivakkumar-Resume.pdf` (linked from `profile.resume` in content.ts).

## The AI assistant ("Ask my AI")
It works in three modes:
- **Gemini (free tier):** set `GEMINI_API_KEY` (get one at https://aistudio.google.com) and the
  chat streams answers from Google Gemini (`src/lib/gemini.ts`). Optional `GEMINI_MODEL` picks
  the model. Used in preference to Claude when both keys are set.
- **Local (default, free):** a built-in answer engine (`src/lib/knowledge.ts`) matches questions
  to answers written from `content.ts`. No key, no cost, works on any host.
- **Claude (optional):** set `ANTHROPIC_API_KEY` in your hosting environment
  (Vercel → Project → Settings → Environment Variables) and the chat streams real answers from
  Claude, grounded only in your profile (`src/app/api/chat/route.ts`). If the key is missing or
  the API fails, it falls back to local mode by itself. It's rate limited to 20 questions per
  visitor per 10 minutes. Get a key at https://console.anthropic.com.

## Case studies
The text for `/work/...` and `/ja/work/...` is in `src/lib/cases.ts`; a project card links to one through its `caseStudy` field.

## Speculative decoding demo and fit check
The demo in Research (`src/components/SpecDemo.tsx`) replays measured runs from `public/speculative.json`.
To record new ones, follow the notes at the top of `scripts/record-speculative.mjs`.
The fit check (`src/components/FitCheck.tsx`, `src/app/api/fit/route.ts`) needs `GEMINI_API_KEY`.

## Deploy (free)
Push to GitHub, then import the repo at https://vercel.com/new. No configuration needed.

## Where things live
- `src/components/Scene.tsx` + `shaders.ts`: the WebGL journey: a nebula backdrop, warp streaks
  that speed up as you scroll, and an 18k-particle shape that morphs cortex → neural net → helix →
  data manifold. Each section is a "world" with its own balanced palette (`WORLDS` in `src/lib/state.ts`).
- `src/components/Journey.tsx`: the left-hand HUD; the page is a forward pass through network layers,
  with a live depth and loss readout.
- `src/components/Chat.tsx`: the assistant UI.
- `src/components/Animations.tsx`: scroll choreography, layer gates, pinned project rail, tilt + magnetic effects.
- `src/components/Nav.tsx`: nav + ⌘K / Ctrl+K command palette.
- `src/components/Sections.tsx`: page sections.
- `src/app/globals.css`: design tokens and styles.
