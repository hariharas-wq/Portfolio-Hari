// Packs full.json into the compact file the site replays: text pieces instead of token ids.
import { AutoTokenizer, env } from "@huggingface/transformers";
import fs from "node:fs";
env.allowRemoteModels = false; env.localModelPath = process.cwd() + "/";
const tok = await AutoTokenizer.from_pretrained("big");
const EOS = 2;
const dec = (ids) => { const s = ids.filter((i) => i !== EOS); return s.length ? tok.decode(s, { clean_up_tokenization_spaces: false }) : ""; };
const pieces = (before, ids) => { let prev = dec(before); const all = [...before]; return ids.map((id) => { all.push(id); const s = dec(all); const p = s.slice(prev.length); prev = s; return p; }); };
const r1 = (x) => Math.round(x * 10) / 10;
const runs = JSON.parse(fs.readFileSync("full.json", "utf8")).map((e) => {
  const spec = {};
  for (const [k, s] of Object.entries(e.spec)) {
    if (!s.same) throw new Error(`${e.id} k=${k}: output differs from the baseline`);
    s.out = s.out.slice(0, e.base.out.length); // same length on both sides; the last step keeps its full cost
    let ctx = [s.out[0]];
    const rounds = [];
    for (const r of s.rounds) {
      const room = s.out.length - ctx.length; // an end-of-text token can cut the last step short
      if (room <= 0) break;
      const a = Math.min(r.a, room);
      const hasNext = room > a;
      rounds.push({ d: pieces(ctx, r.d), a, n: hasNext ? pieces([...ctx, ...r.d.slice(0, a)], [r.n])[0] : "", ms: r1(r.ms) });
      ctx = [...ctx, ...r.d.slice(0, a), ...(hasNext ? [r.n] : [])];
    }
    spec[k] = rounds;
    const text = pieces([], [s.out[0]])[0] + rounds.map((r) => r.d.slice(0, r.a).join("") + r.n).join("");
    const want = dec(s.out);
    if (text !== want) throw new Error(`${e.id} k=${k}: replay text mismatch\n${text}\n${want}`);
  }
  return { id: e.id, prompt: e.prompt, base: { t: pieces([], e.base.out), ms: e.base.ms.map(r1) }, spec };
});
fs.writeFileSync(process.argv[2], JSON.stringify({ runs }));
console.log("ok", fs.statSync(process.argv[2]).size, "bytes");
