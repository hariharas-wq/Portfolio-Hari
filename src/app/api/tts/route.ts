/**
 * Text-to-speech for the portfolio assistant's "Listen" button, via ElevenLabs.
 *
 * Env vars (Vercel → Settings → Environment Variables):
 *   ELEVENLABS_API_KEY   required to turn it on (kept server-side, never sent to the browser)
 *   ELEVENLABS_VOICE_ID  optional, defaults to a premade voice
 *   ELEVENLABS_MODEL_ID  optional, defaults to eleven_flash_v2_5 (fast + cheapest per character)
 *
 * Without a key this answers 204 and the browser falls back to its built-in voice.
 * Audio is only generated when a visitor clicks "Listen".
 */

import { speakable } from "@/lib/speech";

export const runtime = "nodejs";

const VOICE_ID = process.env.ELEVENLABS_VOICE_ID || "JBFqnCBsd6RMkjVDRZzb";
const MODEL_ID = process.env.ELEVENLABS_MODEL_ID || "eleven_flash_v2_5";
const MAX_CHARS = 1200; // caps credit use per click

// Per-IP rate limit so a public deployment can't drain the ElevenLabs credits.
const hits = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const LIMIT = 15;
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > LIMIT;
}

export async function POST(req: Request) {
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) return new Response(null, { status: 204, headers: { "X-TTS-Mode": "browser" } });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limited(ip)) return Response.json({ error: "rate_limited" }, { status: 429 });

  let text = "";
  try {
    const body = (await req.json()) as { text?: unknown };
    if (typeof body.text === "string") text = speakable(body.text, MAX_CHARS);
  } catch {
    /* fall through */
  }
  if (!text) return Response.json({ error: "bad_request" }, { status: 400 });

  try {
    const res = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(VOICE_ID)}?output_format=mp3_44100_128`,
      {
        method: "POST",
        headers: { "xi-api-key": key, "Content-Type": "application/json", Accept: "audio/mpeg" },
        body: JSON.stringify({
          text,
          model_id: MODEL_ID,
          voice_settings: { stability: 0.5, similarity_boost: 0.75 },
        }),
      },
    );
    if (!res.ok || !res.body) {
      console.error("ElevenLabs TTS failed", res.status, (await res.text().catch(() => "")).slice(0, 300));
      return Response.json({ error: "tts_failed" }, { status: 502 });
    }
    return new Response(res.body, {
      headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" },
    });
  } catch (err) {
    console.error("ElevenLabs TTS error", err);
    return Response.json({ error: "tts_unreachable" }, { status: 503 });
  }
}
