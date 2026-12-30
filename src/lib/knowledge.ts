import {
  achievements,
  articleCount,
  articles,
  community,
  languages,
  profile,
  projects,
  publication,
  skillGroups,
  stats,
  timeline,
} from "./content";
import { CASE_SLUGS, CASES } from "./cases";

/**
 * Everything the assistant knows, as plain text. Used as the LLM's grounding and
 * built from content.ts, so editing the site updates the assistant too.
 */
export function profileDocument() {
  const lines: string[] = [];
  lines.push(`# ${profile.name}`);
  lines.push(`${profile.headline}. Based in ${profile.location}.${profile.availability ? ` ${profile.availability}.` : ""}`);
  lines.push(profile.tagline);
  lines.push(`Email: ${profile.email} · LinkedIn: ${profile.linkedin} · GitHub: ${profile.github} · dev.to blog: ${profile.devto}`);
  lines.push("\n## Highlights");
  stats.forEach((s) => lines.push(`- ${s.prefix ?? ""}${s.value}${s.suffix ?? ""}: ${s.label}`));
  lines.push("\n## Experience and education");
  timeline.forEach((t) => {
    lines.push(`### ${t.title}, ${t.org} (${t.period}, ${t.place})`);
    t.points.forEach((p) => lines.push(`- ${p}`));
    lines.push(`Tags: ${t.tags.join(", ")}`);
  });
  lines.push("\n## Leadership and community");
  community.forEach((c) => lines.push(`- ${c.role}, ${c.org} (${c.period})`));
  lines.push("\n## Projects");
  projects.forEach((p) => {
    lines.push(`### ${p.title} (${p.period})`);
    lines.push(p.blurb);
    lines.push(`Metrics: ${p.metrics.map((m) => `${m.value} ${m.label}`).join("; ")}. Stack: ${p.tags.join(", ")}`);
    if (p.link) lines.push(`Link: ${p.link.href}`);
  });
  lines.push("\n## Publication");
  lines.push(`${publication.title}. ${publication.authors}. ${publication.venue}, ${publication.date}. ${publication.href}`);
  lines.push(`\n## Articles on dev.to (${articleCount} in total, latest shown)`);
  articles.forEach((a) => lines.push(`- ${a.title} (${a.date}) ${a.href}`));
  lines.push("\n## Case studies");
  CASE_SLUGS.forEach((slug) => {
    const c = CASES.en[slug];
    lines.push(`### ${c.title} (${c.context}) /work/${slug}`);
    c.sections.forEach((s) => lines.push(`- ${s.heading}: ${s.text.join(" ")}${s.table ? ` ${s.table.rows.map((r) => r.join(": ")).join("; ")}.` : ""}`));
  });
  lines.push("\n## On this website");
  lines.push("- Research section: a speculative decoding demo replaying real recorded runs (SmolLM2-1.7B with SmolLM2-135M drafting, on a laptop CPU).");
  lines.push("- Fit check section: paste a job description to compare it with this profile, requirement by requirement.");
  lines.push("\n## Skills");
  skillGroups.forEach((g) => lines.push(`- ${g.name}: ${g.items.join(", ")}`));
  lines.push("\n## Languages");
  languages.forEach((l) => lines.push(`- ${l.name}: ${l.level}`));
  lines.push("\n## Awards and certifications");
  achievements.forEach((a) => lines.push(`- ${a.title}, ${a.org}${a.date !== "—" ? ` (${a.date})` : ""}`));
  return lines.join("\n");
}

// ─── Local answer engine (works with no API key) ───────────────────────────

const work = timeline.filter((t) => t.kind === "work");
const find = (needle: string) => timeline.find((t) => (t.title + t.org).toLowerCase().includes(needle))!;
const proj = (needle: string) => projects.find((p) => p.title.toLowerCase().includes(needle))!;
const bullets = (xs: string[]) => xs.map((x) => `• ${x}`).join("\n");

/** weight < 1 marks a broad intent that should lose to any specific topic. */
type Intent = { keys: string[]; answer: () => string; weight?: number };

const lc1 = (s: string) => s[0].toLowerCase() + s.slice(1);

const INTENTS: Intent[] = [
  {
    keys: ["hi", "hello", "hey", "yo", "good morning", "who are you", "what are you"],
    answer: () =>
      `Hi! I'm the AI guide to ${profile.short}'s work. Ask me about his experience in Japan, his projects, his research, his skills, or how to reach him.`,
  },
  {
    weight: 0.35,
    keys: ["who is", "about him", "about harihara", "summary", "introduce", "tell me about", "background", "overview"],
    answer: () =>
      `**${profile.name}** is a data scientist focused on machine learning and predictive analytics, based in Melbourne. He spent two years at Human Resocia in Japan delivering AI for **Toyota, Denso and NTT Data**: failure-prediction models, LLM chatbots and AI-assistant benchmarks. He's now doing a **Master of Data Science at Monash**.`,
  },
  {
    keys: ["hire", "why should", "why hire", "strength", "strengths", "stand out", "unique", "good fit", "value"],
    answer: () =>
      `Three reasons teams like working with ${profile.short}:\n${bullets([
        "**Shipped, not just studied**: production ML and LLM work for Toyota, Denso and NTT Data.",
        "**Measurable impact**: 30–35% faster developer tasks from his AI-assistant rollout; 85% accuracy on his published speech-emotion model.",
        "**Bilingual communicator**: writes specs and reports in English and Japanese, and wrote technical articles for Turing.",
      ])}`,
  },
  {
    keys: ["available", "availability", "open to", "looking for", "job", "jobs", "role", "roles", "opportunit", "visa", "start date", "full time", "part time", "internship"],
    answer: () =>
      profile.availability
        ? `He's ${lc1(profile.availability)}. For specifics like start dates or work rights, it's best to ask him directly: [${profile.email}](mailto:${profile.email}).`
        : `For questions about roles, availability or work rights, it's best to ask him directly: [${profile.email}](mailto:${profile.email}).`,
  },
  {
    keys: ["contact", "email", "reach", "mail", "get in touch", "connect", "phone", "call"],
    answer: () =>
      `The quickest way is email: [${profile.email}](mailto:${profile.email}). You can also find him on [LinkedIn](${profile.linkedin}), [GitHub](${profile.github}) and [dev.to](${profile.devto}).`,
  },
  {
    weight: 0.5,
    keys: ["experience", "work history", "career", "worked", "jobs history", "companies", "company", "employ", "years", "work in japan", "japan"],
    answer: () =>
      `Here's the main path:\n${bullets(work.map((t) => `**${t.title}**, ${t.org} (${t.period})`))}`,
  },
  {
    keys: ["toyota", "denso", "dad", "failure", "predictive maintenance", "sensor", "warehouse", "automotive", "tokyo", "nagoya", "aichi", "japan work", "human resocia"],
    answer: () => {
      const t = find("dad co");
      return `At **${t.org}** (${t.period}) he worked for DAD Co. on Toyota and Denso projects:\n${bullets(t.points)}`;
    },
  },
  {
    keys: ["ntt", "technocross", "copilot", "cody", "replit", "krugle", "coding assistant", "benchmark", "chain of thought"],
    answer: () => {
      const t = find("ntt");
      return `For **NTT Data and NTT TechnoCross** (${t.period}):\n${bullets(t.points)}`;
    },
  },
  {
    keys: ["turing", "writer", "content writer", "technical writer", "content"],
    answer: () => {
      const t = find("turing");
      return `He's been a **Technical Content Writer at Turing.com** (${t.period}):\n${bullets(t.points)}`;
    },
  },
  {
    keys: ["feynn", "harvestify", "crop", "farm", "agricultur"],
    answer: () => {
      const p = proj("harvestify");
      return `**${p.title}**: ${p.blurb}`;
    },
  },
  {
    keys: ["sparks", "business analytics", "intern", "internships"],
    answer: () =>
      `Earlier internships:\n${bullets(
        timeline.filter((t) => /intern/i.test(t.title)).map((t) => `**${t.title}**, ${t.org} (${t.period})`)
      )}`,
  },
  {
    keys: ["monash", "master", "masters", "study", "studying", "university", "degree", "education", "school", "student", "gpa", "wam", "grades", "marks"],
    answer: () =>
      `He's doing a **Master of Data Science at Monash University** (Feb 2026 to Dec 2027) with a **WAM of 85.75 and a GPA of 3.625**. He's also a Summer Research Intern working on distributed LLM inference, an Academic Progress Committee Rep and on the MNET projects team. Before that: a **B.Tech in Computer Science at VIT** with a 9.09/10 CGPA.`,
  },
  {
    keys: ["vit", "vellore", "btech", "b tech", "undergrad", "bachelor", "cgpa"],
    answer: () => {
      const t = find("vellore");
      return `**${t.title}**, ${t.org} (${t.period}):\n${bullets(t.points)}`;
    },
  },
  {
    keys: ["research", "paper", "publication", "ieee", "speech", "emotion", "published"],
    answer: () =>
      `He co-authored **"${publication.title}"** (${publication.venue}, ${publication.date}): an ensemble Transformer-BiLSTM that reads emotion from voice with 85% accuracy. [Read the paper](${publication.href}). Right now he's a **Summer Research Intern at Monash**, working on **distributed inference** for large language models: speculative decoding, distillation, post-training methods and continual learning.`,
  },
  {
    keys: ["summer research", "current research", "researching", "research now", "inference", "distributed", "speculative", "decoding", "distillation", "continual", "post training", "post-training", "serving", "summer", "currently", "current", "doing now", "working on", "these days", "right now"],
    answer: () =>
      `His current work is a **Summer Research Internship at Monash** on **distributed inference** for large language models: making big models faster and cheaper to serve. He's exploring:\n${bullets([
        "**Speculative decoding**: a small draft model proposes tokens that the large model verifies in parallel.",
        "**Knowledge distillation**: compressing large models into smaller, faster ones.",
        "**Post-training methods** and **continual learning**: improving models after pre-training without forgetting.",
      ])}`,
  },
  {
    weight: 0.6,
    keys: ["project", "projects", "built", "portfolio", "side project", "showcase"],
    answer: () => `Selected projects:\n${bullets(projects.map((p) => `**${p.title}** (${p.period}): ${p.metrics.map((m) => `${m.value} ${m.label}`).join(", ")}`))}`,
  },
  {
    keys: ["medassist", "medical", "health", "chatbot", "llama", "langchain", "rag"],
    answer: () => {
      const p = proj("medassist");
      return `**${p.title}**: ${p.blurb} Stack: ${p.tags.join(", ")}.`;
    },
  },
  {
    keys: ["drowsiness", "driver", "opencv", "computer vision", "camera"],
    answer: () => {
      const p = proj("drowsiness");
      return `**${p.title}**: ${p.blurb} It reached 90% detection accuracy on 8,000 curated images.`;
    },
  },
  {
    keys: ["llm", "llms", "genai", "generative", "gpt", "openai", "ollama", "prompt", "large language"],
    answer: () =>
      `LLMs are a core strength:\n${bullets([
        "Built an LLM chatbot (OpenAI, LLaMA, Ollama) for Toyota/Denso's warehouse simulator.",
        "Benchmarked Copilot, Cody, Replit AI and Krugle for NTT, with Chain-of-Thought prompts at near-100% test coverage.",
        "Built MedAssist, a RAG medical assistant on LLaMA 3 and LangChain.",
        "Now researching distributed LLM inference at Monash: speculative decoding, distillation, post-training and continual learning.",
      ])}`,
  },
  {
    weight: 0.6,
    keys: ["skill", "skills", "stack", "tech", "tools", "technolog", "proficient", "framework"],
    answer: () => `His toolkit:\n${bullets(skillGroups.map((g) => `**${g.name}**: ${g.items.join(", ")}`))}`,
  },
  {
    keys: ["python", "sql", "postgres", "oracle", "pytorch", "tensorflow", "scikit", "pandas", "aws", "sagemaker", "cloud", "r language", "java"],
    answer: () =>
      `Yes. His day-to-day stack is **Python** (pandas, scikit-learn, PyTorch, TensorFlow), **SQL** (Oracle, PostgreSQL) and **AWS SageMaker**, plus R, Java and JavaScript. He's used them in production at Toyota/Denso and NTT.`,
  },
  {
    keys: ["language", "languages", "japanese", "jlpt", "n3", "speak", "tamil", "telugu", "english", "bilingual", "nihongo"],
    answer: () =>
      `He speaks **English** (full professional), **Japanese** (professional working, **JLPT N3** certified in 2024), **Tamil** (native) and **Telugu** (limited working). In Japan he wrote design specs, test plans and client reports in Japanese.`,
  },
  {
    keys: ["hackathon", "melbourne hackathon", "forward business", "won", "win", "prize", "competition"],
    answer: () =>
      `He placed **3rd overall and won his track** at the **AI in Forward Business Hackathon**, run by the University of Melbourne. He was also in the **top 8% of the Amazon ML Challenge**.`,
  },
  {
    keys: ["award", "awards", "achievement", "achievements", "certif", "honor", "honour", "recognition", "kvpy", "amazon"],
    answer: () => `Highlights:\n${bullets(achievements.slice(0, 7).map((a) => `**${a.title}**, ${a.org}`))}`,
  },
  {
    keys: ["lead", "led", "leader", "leadership", "team lead", "manage", "community", "volunteer", "mentor", "open source", "club", "committee", "girlscript", "teach"],
    answer: () => `Beyond work:\n${bullets(community.map((c) => `**${c.role}**, ${c.org} (${c.period})`))}`,
  },
  {
    keys: ["location", "where", "based", "live", "city", "melbourne", "australia", "relocat", "remote"],
    answer: () =>
      `He's based in **Melbourne, Australia**, after two years working in **Japan** (Nagoya and Tokyo).`,
  },
  {
    keys: ["resume", "cv", "résumé", "download"],
    answer: () => `You can grab his résumé [here](${profile.resume}), or see the full history on [LinkedIn](${profile.linkedin}).`,
  },
  {
    keys: ["github", "code", "repo", "repositories"],
    answer: () => `His code lives on [GitHub](${profile.github}).`,
  },
  {
    keys: ["dev to", "devto", "blog", "blogs", "article", "articles", "post", "posts", "writing", "writes", "tutorial"],
    answer: () =>
      `He writes about AI and data science on [dev.to](${profile.devto}): ${articleCount} articles so far. Recent ones:\n${bullets(
        articles.slice(0, 4).map((a) => `[${a.title}](${a.href}) (${a.date})`),
      )}\nHe's also a technical content writer for Turing.com.`,
  },
  {
    keys: ["linkedin"],
    answer: () => `Here's his [LinkedIn](${profile.linkedin}).`,
  },
  {
    keys: ["hobby", "hobbies", "fun", "free time", "interests", "animation", "outside work", "personal"],
    answer: () =>
      `Outside data science he's into animation and visual storytelling: he was on the core committee of the VIT Animation Club, and that storytelling shows up in how he presents data. He also mentors juniors and writes about AI.`,
  },
  {
    keys: ["this site", "this website", "built this", "how was this", "three js", "webgl", "how does this work", "you work"],
    answer: () =>
      `This site is built with Next.js, Three.js and custom GLSL shaders. Scrolling flies you through the layers of a neural network, and I'm the assistant: I answer from the same content you see on the page.`,
  },
  {
    keys: ["salary", "pay", "rate", "compensation"],
    answer: () => `That's one for him directly. Drop him a line at [${profile.email}](mailto:${profile.email}).`,
  },
  {
    keys: ["thanks", "thank you", "cheers", "great", "awesome", "cool"],
    answer: () => `Anytime! If you'd like to talk to the human, he's at [${profile.email}](mailto:${profile.email}).`,
  },
];

const norm = (s: string) =>
  " " +
  s
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9%+ ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim() +
  " ";

export const SUGGESTIONS = [
  "Why should we hire him?",
  "What did he build for Toyota & Denso?",
  "Tell me about the hackathon win",
  "Does he speak Japanese?",
  "What's his LLM experience?",
  "How do I contact him?",
];

/** Keyword-scored answer from the knowledge above. Longer key matches count more. */
function bestIntent(question: string): Intent | null {
  const q = norm(question);
  let best: Intent | null = null;
  let bestScore = 0;
  for (const intent of INTENTS) {
    let score = 0;
    for (const k of intent.keys) {
      const key = k.toLowerCase();
      // whole-word match for short keys, prefix match for stems like "certif"
      const hit = key.length <= 3 ? q.includes(` ${key} `) : q.includes(` ${key}`);
      if (hit) score += 1 + key.split(" ").length * 0.5 + key.length * 0.02;
    }
    score *= intent.weight ?? 1;
    if (score > bestScore) {
      bestScore = score;
      best = intent;
    }
  }
  return best;
}

// "tell me more", "what else?", "go on", "anything else", "elaborate"...
const FOLLOW_UP =
  /^(and|so|ok(ay)?|cool|nice|great|interesting)?[\s,.!]*(tell me |say |share |any(thing)? )?(more|else|go on|continue|elaborate|expand|details?|keep going|what else|anything else|and then|next)\b|\b(tell me more|what else|anything else|more about (that|this|it|him))\b|^(and|then|so)$/;

/** Topics to walk through, in order, when the visitor just says "more". */
const TOUR_KEYS = ["toyota", "ntt", "inference", "medassist", "hackathon", "skills", "japanese", "monash", "leadership", "hire"];
const TOUR = TOUR_KEYS.map((k) => INTENTS.find((i) => i.keys.includes(k))).filter(Boolean) as Intent[];

/**
 * @param previous earlier visitor questions in this chat (oldest first), used for follow-ups
 */
export function localAnswer(question: string, previous: string[] = []) {
  const best = bestIntent(question);
  if (best) return best.answer(); // a named topic always wins ("tell me more about his projects")

  if (FOLLOW_UP.test(norm(question).trim())) {
    const isFollow = (x: string) => !bestIntent(x) && FOLLOW_UP.test(norm(x).trim());
    const seen = new Set(previous.map(bestIntent).filter(Boolean));
    const fresh = TOUR.filter((t) => !seen.has(t));
    const n = previous.filter(isFollow).length; // follow-ups already answered from the tour
    const pool = fresh.length ? fresh : TOUR;
    const next = pool[n % pool.length];
    return `Here's more:\n\n${next.answer()}`;
  }
  return `I'm the offline guide, so I only know what's on this site. Try asking about his **experience in Japan**, **current research**, **projects**, **skills**, **languages** or **awards**. For anything else, [${profile.email}](mailto:${profile.email}) reaches him directly.`;
}
