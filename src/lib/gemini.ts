/**
 * Google Gemini backend for the portfolio assistant (free tier friendly).
 * Uses the REST streaming endpoint directly, so no extra npm dependency.
 *
 * Env: GEMINI_API_KEY (required), GEMINI_MODEL (optional).
 */

// Fast + free-tier friendly. The backup is tried when the first is busy or unavailable.
const MODELS = [process.env.GEMINI_MODEL || "gemini-3.5-flash-lite", "gemini-3.1-flash-lite"];

type Turn = { role: "user" | "assistant"; content: string };

/**
 * Streams a reply as plain text. Returns an error Response (502/503) if the
 * request fails up front, so the browser falls back to the local engine.
 */
export async function geminiReply(system: string, turns: Turn[], ja = false): Promise<Response> {
  let res: Response | null = null;
  for (const [i, model] of MODELS.entries()) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`;
    try {
      res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY! },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: turns.map((t) => ({ role: t.role === "assistant" ? "model" : "user", parts: [{ text: t.content }] })),
          generationConfig: {
            maxOutputTokens: 600,
            temperature: 0.5,
            // short factual chat: minimal thinking so replies start in under a second
            ...(i === 0 ? { thinkingConfig: { thinkingLevel: "minimal" } } : {}),
          },
        }),
      });
    } catch (error) {
      console.error(`Gemini request failed (${model}):`, error);
      res = null;
      continue;
    }
    if (res.ok && res.body) break;
    console.error(`Gemini API error ${res.status} (${model}):`, (await res.text().catch(() => "")).slice(0, 300));
    if (![404, 429, 500, 503].includes(res.status)) break; // auth/bad request: backup won't help
  }
  if (!res || !res.ok || !res.body) {
    const busy = res?.status === 429 || res?.status === 503;
    return Response.json({ error: busy ? "upstream_busy" : "upstream_failed" }, { status: busy ? 503 : 502 });
  }

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const reader = res.body.getReader();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let buf = "";
      let sent = false;
      let blocked = false;
      const handle = (line: string) => {
        if (!line.startsWith("data:")) return;
        try {
          const data = JSON.parse(line.slice(5));
          const cand = data.candidates?.[0];
          const text = (cand?.content?.parts ?? [])
            .filter((p: { text?: string; thought?: boolean }) => p.text && !p.thought)
            .map((p: { text: string }) => p.text)
            .join("");
          if (text) {
            controller.enqueue(encoder.encode(text));
            sent = true;
          }
          if (data.promptFeedback?.blockReason || cand?.finishReason === "SAFETY") blocked = true;
        } catch {
          /* ignore keep-alives / partial lines */
        }
      };
      try {
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += decoder.decode(value, { stream: true });
          const lines = buf.split(/\r?\n/);
          buf = lines.pop() ?? "";
          lines.forEach(handle);
        }
        if (buf) handle(buf);
        if (!sent) {
          controller.enqueue(
            encoder.encode(
              blocked
                ? ja
                  ? "その質問にはお答えできませんが、ハリハラ・スダン・シヴァックマールの仕事についてならお話しできます。"
                  : "I can't help with that one, but I'm happy to talk about Harihara's work."
                : ja
                  ? "すみません、うまく答えられませんでした。別の聞き方でお試しください。"
                  : "Sorry, I couldn't come up with an answer. Try asking another way.",
            ),
          );
        }
      } catch (error) {
        console.error("Gemini stream failed:", error);
        controller.enqueue(encoder.encode(ja ? " … 接続が切れました。もう一度お試しください。" : " … sorry, my connection dropped. Please ask again."));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Chat-Provider": "gemini" },
  });
}

/** One-shot structured reply: resolves to the parsed JSON, or the HTTP status to report when it fails. */
export async function geminiJson(system: string, text: string, schema: object): Promise<{ data: unknown } | { status: 502 | 503 }> {
  let busy = false;
  for (const model of MODELS) {
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY! },
        signal: AbortSignal.timeout(25_000),
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: "user", parts: [{ text }] }],
          generationConfig: { maxOutputTokens: 4000, temperature: 0.2, responseMimeType: "application/json", responseSchema: schema },
        }),
      });
      if (res.ok) {
        const body = await res.json();
        const parts: { text?: string; thought?: boolean }[] = body.candidates?.[0]?.content?.parts ?? [];
        return { data: JSON.parse(parts.filter((p) => p.text && !p.thought).map((p) => p.text).join("")) };
      }
      busy = res.status === 429 || res.status === 503;
      console.error(`Gemini API error ${res.status} (${model}):`, (await res.text().catch(() => "")).slice(0, 300));
    } catch (error) {
      console.error(`Gemini JSON request failed (${model}):`, error);
    }
  }
  return { status: busy ? 503 : 502 };
}
