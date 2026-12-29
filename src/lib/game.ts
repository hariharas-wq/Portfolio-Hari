// ─────────────────────────────────────────────────────────────
//  Text for the "Token Run" game at /play and /ja/play.
//  Attention rounds: `answers` must be keys that appear in `keys`.
//  `reveal` lists the timeline items (by index in content.ts) a round unlocks.
// ─────────────────────────────────────────────────────────────

import type { Lang } from "./i18n";

export type Round = { question: string; keys: string[]; answers: string[]; reveal: number[] };

export const GAME = {
  en: {
    title: "Token Run · Harihara Sudhan",
    exit: "Exit to profile",
    skip: "Skip intro",
    next: "Next layer →",
    tapToContinue: "click or press Enter to continue",
    stages: ["Welcome", "Tokenizer", "Attention", "Output"],
    loss: "loss",
    intro: [
      "Hey, welcome! I'm Hari 👋",
      "You're about to step inside a language model, the kind of AI I build and research.",
      "You'll travel through it as a token, layer by layer. Every layer shows you a piece of my story.",
      "Ready? Let's run the forward pass.",
    ],
    start: "Enter the model ▶",
    tok: {
      layer: "L0 · Tokenizer",
      lesson: "Language models don't read words. They read tokens: small chunks of text, each with an ID number.",
      prompt: "Type your name, or any word, to tokenize it",
      placeholder: "e.g. recruiter",
      fallback: "recruiter",
      button: "Tokenize",
      pick: "Pick the token you'll travel as:",
      you: "You are token",
      who: "Meet the model's author",
    },
    att: {
      layer: "L3 · Attention",
      lesson:
        "Attention is how a model decides which tokens matter for the question at hand. Your token is the query: click the keys it should attend to.",
      find: (n: number) => `Find the ${n} keys that answer it`,
      miss: "low attention: not relevant",
      done: "Attention weights",
      unlocked: "Unlocked",
      rounds: [
        {
          question: "Where did Hari ship enterprise AI in Japan?",
          keys: ["Toyota", "Pizza", "Denso", "Weather", "NTT Data", "Cats"],
          answers: ["Toyota", "Denso", "NTT Data"],
          reveal: [2, 3],
        },
        {
          question: "What is he researching right now?",
          keys: ["Distillation", "Knitting", "Speculative decoding", "Football", "Continual learning", "Tea"],
          answers: ["Distillation", "Speculative decoding", "Continual learning"],
          reveal: [0],
        },
        {
          question: "Where is he studying?",
          keys: ["Pancakes", "Monash", "Opera", "Data Science", "Melbourne", "Volcanoes"],
          answers: ["Monash", "Data Science", "Melbourne"],
          reveal: [1],
        },
      ] as Round[],
    },
    out: {
      layer: "L7 · Output",
      lesson: "Last step: the model decodes its answer one token at a time.",
      generating: "decoding…",
      card: "Model card",
      name: "Name",
      role: "Role",
      trained: "Trained on",
      best: "Best at",
      bestValue: "LLM assistants, predictive ML, LLM evaluation, distributed inference",
      trainedValue: "Toyota · Denso · NTT Data · Monash University · VIT",
      metrics: "Metrics",
      metricsValue: "WAM 85.75 · 3rd + track winner, UniMelb hackathon · Top 8% Amazon ML · 85% accuracy (IEEE)",
      bye: "Thanks for playing! Now you know my story. Let's build something together.",
      email: "Email me",
      resume: "Résumé",
      ask: "Ask my AI",
      again: "Play again",
    },
  },
  ja: {
    title: "トークン・ラン · ハリハラ・スダン・シヴァックマール",
    exit: "プロフィールに戻る",
    skip: "イントロをスキップ",
    next: "次のレイヤーへ →",
    tapToContinue: "クリックまたはEnterで続ける",
    stages: ["ようこそ", "トークナイザー", "アテンション", "出力"],
    loss: "損失",
    intro: [
      "ようこそ！ハリハラです 👋",
      "これから、言語モデルの中に入ります。僕が開発し、研究しているAIです。",
      "あなたはトークンになって、レイヤーを一つずつ進みます。各レイヤーで、僕のストーリーが少しずつ見えてきます。",
      "準備はいいですか？フォワードパスを始めましょう。",
    ],
    start: "モデルの中へ ▶",
    tok: {
      layer: "L0 · トークナイザー",
      lesson: "言語モデルは単語をそのまま読むのではなく、「トークン」という小さな文字のかたまりを、それぞれのID番号で読みます。",
      prompt: "名前や好きな言葉を入力して、トークンに分けてみましょう",
      placeholder: "例：recruiter",
      fallback: "recruiter",
      button: "トークン化",
      pick: "旅をするトークンを選んでください：",
      you: "あなたのトークン",
      who: "このモデルの作者",
    },
    att: {
      layer: "L3 · アテンション",
      lesson:
        "アテンションは、質問に対してどのトークンが重要かをモデルが判断する仕組みです。あなたのトークンがクエリです。注目すべきキーをクリックしてください。",
      find: (n: number) => `答えになるキーを${n}つ見つけよう`,
      miss: "アテンション低：関係なし",
      done: "アテンションの重み",
      unlocked: "解放",
      rounds: [
        {
          question: "ハリハラが日本でAIを提供した企業は？",
          keys: ["トヨタ", "ピザ", "デンソー", "天気", "NTTデータ", "ネコ"],
          answers: ["トヨタ", "デンソー", "NTTデータ"],
          reveal: [2, 3],
        },
        {
          question: "いま研究しているテーマは？",
          keys: ["知識蒸留", "編み物", "投機的デコーディング", "サッカー", "継続学習", "お茶"],
          answers: ["知識蒸留", "投機的デコーディング", "継続学習"],
          reveal: [0],
        },
        {
          question: "どこで学んでいる？",
          keys: ["パンケーキ", "モナッシュ大学", "オペラ", "データサイエンス", "メルボルン", "火山"],
          answers: ["モナッシュ大学", "データサイエンス", "メルボルン"],
          reveal: [1],
        },
      ] as Round[],
    },
    out: {
      layer: "L7 · 出力",
      lesson: "最後のステップ：モデルは答えを1トークンずつデコードします。",
      generating: "デコード中…",
      card: "モデルカード",
      name: "名前",
      role: "職種",
      trained: "学習データ",
      best: "得意分野",
      bestValue: "LLMアシスタント、予測モデル、LLM評価、分散推論",
      trainedValue: "トヨタ · デンソー · NTTデータ · モナッシュ大学 · VIT",
      metrics: "指標",
      metricsValue: "WAM 85.75 · メルボルン大学ハッカソン総合3位 + トラック優勝 · Amazon ML 上位8% · 精度85%（IEEE）",
      bye: "遊んでくれてありがとう！これで僕のストーリーが分かりましたね。一緒に何かつくりましょう。",
      email: "メールする",
      resume: "履歴書（英語）",
      ask: "AIに聞く",
      again: "もう一度プレイ",
    },
  },
} satisfies Record<Lang, unknown>;

export type GameText = (typeof GAME)["en"];
