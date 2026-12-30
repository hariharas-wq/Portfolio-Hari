// Case studies at /work/<slug> and /ja/work/<slug>, linked from the project cards
// (`caseStudy` in content.ts). The AI assistant and fit check read the English text.

import type { Lang } from "./i18n";

export type CaseStudy = {
  title: string;
  context: string;
  sections: { heading: string; text: string[]; table?: { head: [string, string]; rows: [string, string][] } }[];
};

export const CASE_SLUGS = ["denso-fault-prediction", "ai-assistant-benchmark"] as const;
export type CaseSlug = (typeof CASE_SLUGS)[number];
export const isCase = (s: string): s is CaseSlug => (CASE_SLUGS as readonly string[]).includes(s);

export const CASES: Record<Lang, Record<CaseSlug, CaseStudy>> = {
  en: {
    "denso-fault-prediction": {
      title: "Finding the part that caused a car fault",
      context: "Denso · Data Scientist at DAD Co. · Jul 2024 — Jan 2026",
      sections: [
        { heading: "The problem", text: ["When a car comes in with a fault, the first question is which part caused it. I built a machine learning model that predicts the likely cause, so engineers know where to look first."] },
        { heading: "The data", text: ["I worked with two sources: sensor readings, and records of past faults and repairs. The readings needed preprocessing before a model could learn from them."] },
        {
          heading: "What I tried",
          text: [
            "I started with decision trees. The accuracy was too low to be useful.",
            "Next I trained a random forest and a support vector machine (SVM) and compared them. The SVM performed best.",
          ],
        },
        { heading: "The result", text: ["The system classifies the likely cause of a failure, and supports preventive maintenance and quality control."] },
      ],
    },
    "ai-assistant-benchmark": {
      title: "Which AI coding assistant is best at what?",
      context: "NTT Data & NTT TechnoCross · AI Engineer · Jan 2024 — Jun 2024",
      sections: [
        { heading: "The problem", text: ["Before rolling out AI coding assistants, the company needed evidence: which ones help, with what kind of work, and are they safe to use?"] },
        {
          heading: "How I tested them",
          text: [
            "I designed a framework that gave the assistants the same kinds of work developers do: reverse engineering existing code, writing unit tests and generating new code.",
            "I scored them on correctness, understanding of the surrounding code, response time and compliance with enterprise security rules.",
          ],
        },
        {
          heading: "What I found",
          text: ["No single assistant won everything. The best choice depended on the task."],
          table: { head: ["Task", "Best performer"], rows: [["Unit testing", "GitHub Copilot"], ["Code generation", "Replit AI"], ["Reverse engineering", "Cody"]] },
        },
        {
          heading: "The result",
          text: [
            "Developers finished tasks 30–35% faster with an assistant, and their documentation improved. Tuning Chain-of-Thought prompts, which ask the model to reason in steps, brought test coverage close to 100%.",
            "I turned the findings into guidelines for adopting these tools securely, and reported them in Japanese and English.",
          ],
        },
      ],
    },
  },
  ja: {
    "denso-fault-prediction": {
      title: "車の不具合、原因の部品を突き止める",
      context: "デンソー · DAD社 データサイエンティスト · 2024年7月 — 2026年1月",
      sections: [
        { heading: "課題", text: ["車に不具合が見つかったとき、最初に知りたいのは「どの部品が原因か」です。エンジニアがどこから確認すべきか分かるように、原因を予測する機械学習モデルを開発しました。"] },
        { heading: "データ", text: ["センサーの計測値と、過去の不具合・修理の記録の2種類を使いました。計測値は、モデルが学習できるように前処理を行いました。"] },
        { heading: "試したこと", text: ["最初に決定木を試しましたが、精度が低く、実用には足りませんでした。", "次に、ランダムフォレストとサポートベクターマシン（SVM）を学習させて比較しました。最も良い結果を出したのはSVMでした。"] },
        { heading: "結果", text: ["故障の原因を分類するシステムとして、予防保全と品質管理を支援しています。"] },
      ],
    },
    "ai-assistant-benchmark": {
      title: "AIコーディングアシスタント、得意な作業はどれ？",
      context: "NTTデータ、NTTテクノクロス · AIエンジニア · 2024年1月 — 2024年6月",
      sections: [
        { heading: "課題", text: ["AIコーディングアシスタントを導入する前に、判断の根拠が必要でした。どのツールが、どんな作業に役立ち、安全に使えるのか、という点です。"] },
        { heading: "評価方法", text: ["既存コードのリバースエンジニアリング、単体テストの作成、新しいコードの生成という、開発者が実際に行う作業で評価するフレームワークを設計しました。", "正確性、周辺コードの理解、応答時間、企業のセキュリティ基準への適合性で採点しました。"] },
        {
          heading: "分かったこと",
          text: ["すべてで一番のツールはありませんでした。最適なツールは作業によって異なります。"],
          table: { head: ["作業", "最も優れていたツール"], rows: [["単体テスト", "GitHub Copilot"], ["コード生成", "Replit AI"], ["リバースエンジニアリング", "Cody"]] },
        },
        { heading: "結果", text: ["アシスタントを使うとタスクの完了が30〜35%速くなり、ドキュメントの品質も向上しました。段階的に考えさせるChain-of-Thoughtプロンプトを最適化し、テストカバレッジはほぼ100%に達しました。", "結果をもとに、安全に導入するためのガイドラインを作成し、日本語と英語で報告しました。"] },
      ],
    },
  },
};
