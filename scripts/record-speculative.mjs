// Records the runs behind the speculative decoding demo (public/speculative.json).
// Setup, in an empty folder: npm i @huggingface/transformers; then from huggingface.co/HuggingFaceTB put
//   SmolLM2-1.7B-Instruct: tokenizer*.json, config.json, onnx/model_q4.onnx as big/model.onnx
//   SmolLM2-135M-Instruct: tokenizer*.json, config.json, onnx/model_q4.onnx as small/model_q4.onnx
// Run "node record-speculative.mjs full" there on an idle machine, then pack-speculative.mjs.
// "drafter" times the small model alone next to the large one and prints how many times faster it is.
// Records real greedy decoding runs: the target alone, and target + draft (speculative decoding).
// usage: node record-speculative.mjs <smoke|full|drafter> [draftFile]
import ort from "onnxruntime-node";
import { AutoTokenizer, env } from "@huggingface/transformers";
import fs from "node:fs";

env.allowRemoteModels = false;
env.localModelPath = process.cwd() + "/";
const mode = process.argv[2] ?? "smoke";
const draftFile = process.argv[3] ?? "small/model_q4.onnx";
const N = mode === "smoke" ? 32 : 48;
const KS = mode === "smoke" ? [4] : [1, 2, 4, 8];
const THREADS = 4;

const PROMPTS = [
  { id: "code", text: "Write a Python function that checks if a number is prime." },
  { id: "explain", text: "Explain what overfitting means in machine learning." },
  { id: "story", text: "Write the opening of a short story set in Nagoya on a rainy night." },
  { id: "list", text: "List the days of the week, then the months of the year." },
];

const tok = await AutoTokenizer.from_pretrained("big");

class Model {
  static async load(file, cfgFile) {
    const m = new Model();
    const c = JSON.parse(fs.readFileSync(cfgFile, "utf8"));
    m.layers = c.num_hidden_layers;
    m.kv = c.num_key_value_heads;
    m.dim = c.hidden_size / c.num_attention_heads;
    m.s = await ort.InferenceSession.create(file, { intraOpNumThreads: THREADS, graphOptimizationLevel: "all" });
    m.reset();
    return m;
  }
  reset() {
    this.len = 0;
    this.past = {};
    for (let i = 0; i < this.layers; i++)
      for (const k of ["key", "value"]) this.past[`past_key_values.${i}.${k}`] = new ort.Tensor("float32", new Float32Array(0), [1, this.kv, 0, this.dim]);
  }
  /** Runs ids and returns the greedy next token after each of them. */
  async run(ids) {
    const n = ids.length;
    const total = this.len + n;
    const feeds = {
      input_ids: new ort.Tensor("int64", BigInt64Array.from(ids.map(BigInt)), [1, n]),
      attention_mask: new ort.Tensor("int64", new BigInt64Array(total).fill(1n), [1, total]),
      ...this.past,
    };
    if (this.s.inputNames.includes("position_ids"))
      feeds.position_ids = new ort.Tensor("int64", BigInt64Array.from({ length: n }, (_, i) => BigInt(this.len + i)), [1, n]);
    const out = await this.s.run(feeds);
    for (let i = 0; i < this.layers; i++) for (const k of ["key", "value"]) this.past[`past_key_values.${i}.${k}`] = out[`present.${i}.${k}`];
    this.len = total;
    const [, , V] = out.logits.dims;
    const d = out.logits.data;
    const res = [];
    for (let t = 0; t < n; t++) {
      let best = 0, bv = -Infinity;
      for (let v = 0, o = t * V; v < V; v++, o++) if (d[o] > bv) { bv = d[o]; best = v; }
      res.push(best);
    }
    return res;
  }
  /** Drops cached positions past `len` (rejected draft tokens). */
  crop(len) {
    if (len >= this.len) return;
    for (const name in this.past) {
      const src = this.past[name].data;
      const dst = new Float32Array(this.kv * len * this.dim);
      for (let h = 0; h < this.kv; h++) dst.set(src.subarray(h * this.len * this.dim, h * this.len * this.dim + len * this.dim), h * len * this.dim);
      this.past[name] = new ort.Tensor("float32", dst, [1, this.kv, len, this.dim]);
    }
    this.len = len;
  }
}

const eos = 2; // <|im_end|>
const now = () => performance.now();

async function baseline(big, ids) {
  big.reset();
  const first = (await big.run(ids)).at(-1);
  const out = [first], ms = [0];
  const t0 = now();
  while (out.length < N && out.at(-1) !== eos) {
    out.push((await big.run([out.at(-1)]))[0]);
    ms.push(now() - t0);
  }
  return { out, ms };
}

async function speculative(big, small, ids, K) {
  big.reset(); small.reset();
  const out = [(await big.run(ids)).at(-1)];
  await small.run(ids);
  const all = () => [...ids, ...out];
  const rounds = [];
  const t0 = now();
  while (out.length < N && out.at(-1) !== eos) {
    const draft = [];
    // the drafter catches up on anything it hasn't seen, then proposes K tokens
    let feed = all().slice(small.len);
    for (let i = 0; i < K; i++) { const t = (await small.run(feed)).at(-1); draft.push(t); feed = [t]; }
    const td = now();
    const base = big.len; // == all().length - 1
    const check = await big.run([out.at(-1), ...draft]);
    let a = 0;
    while (a < K && draft[a] === check[a]) a++;
    out.push(...draft.slice(0, a), check[a]);
    big.crop(base + 1 + a);
    small.crop(Math.min(small.len, base + 1 + a));
    rounds.push({ d: draft, a, n: check[a], ms: now() - t0, draftMs: td });
    const e = out.indexOf(eos);
    if (e >= 0) { out.length = e + 1; break; }
  }
  return { out, rounds, ms: rounds.at(-1).ms };
}

const t = now();
const [big, small] = [await Model.load("big/model.onnx", "big/config.json"), await Model.load(draftFile, "small/config.json")];
console.log("loaded", ((now() - t) / 1000).toFixed(1) + "s", "eos", eos, "draft", draftFile);

big.reset(); for (let i = 0; i < 6; i++) await big.run([1, 2, 3, 4]); // warm-up, discarded

if (mode === "drafter") {
  // The small model writing its own text, timed exactly like the large one alone. The machine's speed
  // varies between sessions (battery, background work), so use the ratio, not the raw tokens/s.
  const saved = JSON.parse(fs.readFileSync("full.json", "utf8"));
  small.reset(); for (let i = 0; i < 6; i++) await small.run([1, 2, 3, 4]);
  const check = saved.map(() => Infinity);
  for (const e of saved) delete e.small;
  for (let pass = 0; pass < 3; pass++)
    for (const [i, e] of saved.entries()) {
      const b = await baseline(big, e.ids);
      check[i] = Math.min(check[i], b.ms.at(-1));
      const s = await baseline(small, e.ids);
      if (!e.small || s.ms.at(-1) < e.small.ms.at(-1)) e.small = s;
    }
  for (const [i, e] of saved.entries())
    console.log(e.id, "large", (check[i] / e.base.ms.at(-1)).toFixed(3) + "x its saved time;", "small", (((e.small.out.length - 1) / e.small.ms.at(-1)) / ((e.base.out.length - 1) / check[i])).toFixed(1) + "x the large model over", e.small.out.length, "tokens:", JSON.stringify(tok.decode(e.small.out)));
  process.exit(0);
}

const PASSES = mode === "smoke" ? 1 : 3;
const list = mode === "smoke" ? PROMPTS.slice(0, 1) : PROMPTS;
const result = list.map((p) => {
  const enc = tok.apply_chat_template([{ role: "user", content: p.text }], { add_generation_prompt: true, return_tensor: false });
  return { id: p.id, prompt: p.text, ids: Array.from(enc.input_ids ?? enc, Number).flat(), base: null, spec: {}, times: {} };
});
// Interleaved passes, keeping each setting's fastest run: background activity only ever adds time.
for (let pass = 0; pass < PASSES; pass++) {
  for (const e of result) {
    const b = await baseline(big, e.ids);
    (e.times.base ??= []).push(Math.round(b.ms.at(-1)));
    if (!e.base || b.ms.at(-1) < e.base.ms.at(-1)) e.base = b;
    for (const K of KS) {
      const s = await speculative(big, small, e.ids, K);
      (e.times[K] ??= []).push(Math.round(s.ms));
      if (!e.spec[K] || s.ms < e.spec[K].ms) e.spec[K] = s;
    }
  }
  console.log("pass", pass + 1, "done", ((now() - t) / 1000).toFixed(0) + "s");
}
const tps = (n, ms) => ((n - 1) / ms) * 1000;
for (const e of result) {
  const bt = tps(e.base.out.length, e.base.ms.at(-1));
  console.log(e.id, "baseline", bt.toFixed(1), "tok/s", e.times.base.join("/"));
  for (const K of KS) {
    const s = e.spec[K], n = Math.min(s.out.length, e.base.out.length);
    s.same = s.out.slice(0, n).every((v, i) => v === e.base.out[i]);
    console.log(`  k=${K} x${(tps(s.out.length, s.ms) / bt).toFixed(2)} accepted ${s.rounds.reduce((x, r) => x + r.a, 0)}/${s.rounds.length * K} identical ${s.same}`, e.times[K].join("/"));
  }
}
fs.writeFileSync(`${mode}.json`, JSON.stringify(result));
