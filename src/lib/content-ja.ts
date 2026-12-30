// ─────────────────────────────────────────────────────────────
//  Japanese version of the site content (served at /ja).
//  Same shape as content.ts: entries line up by index, so when you add or
//  remove an item in content.ts, do the same here.
//  Tech names (PyTorch, LangChain…) and dev.to article titles stay in English.
// ─────────────────────────────────────────────────────────────

import * as en from "./content";
import type { Project, TimelineItem } from "./content";

export const profile = {
  ...en.profile,
  name: "ハリハラ・スダン・シヴァックマール",
  role: "データサイエンティスト",
  headline: "データサイエンティスト · 機械学習・予測分析",
  location: "オーストラリア・メルボルン",
  roles: ["データサイエンティスト", "機械学習エンジニア", "LLM開発者", "予測分析"],
  tagline:
    "データから学ぶAIをつくっています。LLMアシスタント、故障予測モデル、ディープラーニングシステムを、日本でトヨタ・デンソー・NTTデータのプロジェクト向けに開発してきました。現在はメルボルン在住。",
};

export const stats = [
  { value: 2, suffix: "年+", label: "日本でエンタープライズAIを開発" },
  { value: 3, suffix: "位", label: "総合3位 + トラック優勝、AI in Forward Business Hackathon（メルボルン大学）" },
  { value: 8, prefix: "上位 ", suffix: "%", label: "Amazon ML Challenge" },
  { value: 35, suffix: "%", label: "AIコーディングアシスタントによる開発タスクの高速化（30〜35%）" },
  { value: 85, suffix: "%", label: "音声感情認識Transformerの精度（IEEE）" },
  { value: 85.75, decimals: 2, label: "WAM（GPA 3.625）、モナッシュ大学 データサイエンス修士" },
];

export const languages = [
  { name: "英語", level: "ビジネス上級" },
  { name: "日本語", level: "ビジネス会話 · JLPT N3" },
  { name: "タミル語", level: "ネイティブ" },
  { name: "テルグ語", level: "日常会話" },
];

const tl: Omit<TimelineItem, "kind">[] = [
  {
    period: "2026年10月 — 現在",
    title: "サマーリサーチインターン",
    org: "モナッシュ大学 情報技術学部",
    place: "豪州・クレイトン",
    points: [
      "大規模言語モデルの分散推論を研究。大きなモデルをより速く、より低コストで提供するための手法に取り組んでいます。",
      "投機的デコーディング、知識蒸留、ポストトレーニング手法、継続学習を探究しています。",
    ],
    tags: ["分散推論", "投機的デコーディング", "蒸留", "継続学習", "ポストトレーニング"],
  },
  {
    period: "2026年2月 — 現在",
    title: "データサイエンス修士課程",
    org: "モナッシュ大学",
    place: "豪州・メルボルン",
    points: [
      "WAM 85.75 · GPA 3.625。統計モデリング、機械学習、大規模データ分析を深めています。",
      "Academic Progress Committee の学生代表、Monash Nexus for Emerging Technologies（MNET）のプロジェクトチームメンバー。",
    ],
    tags: ["WAM 85.75", "GPA 3.625", "統計学", "機械学習"],
  },
  {
    period: "2024年7月 — 2026年1月",
    title: "データサイエンティスト · DAD社（トヨタ、デンソー）",
    org: "ヒューマンリソシア株式会社",
    place: "愛知県名古屋市",
    points: [
      "センサーデータからデンソーの車載電子部品の故障原因を分類するAI故障予測システムを構築し、予防保全と品質管理を支援しました。",
      "OpenAI・LLaMA・Ollamaを用いたLLMチャットボットを開発。プロンプトワークフローと意図判定を設計し、ユーザーを案内して問い合わせ件数を削減しました。",
      "自動倉庫のレイアウトを設計するWebシミュレーター向けに、ラック・棚のリアルタイム3D可視化を実装。計算書を実際に動くアルゴリズムへ落とし込みました。",
      "11名のアジャイルチームで、設計書・計算ロジック・テスト計画を日本語と英語で作成しました。",
    ],
    tags: ["LLM", "予測モデル", "3D Web", "Python", "JavaScript"],
  },
  {
    period: "2024年1月 — 2024年6月",
    title: "AIエンジニア · NTTデータ、NTTテクノクロス",
    org: "ヒューマンリソシア株式会社",
    place: "東京・横浜",
    points: [
      "AIコーディングアシスタント（GitHub Copilot、Cody、Replit AI、Krugle）を、コードの正確性・文脈理解・レイテンシ・企業のセキュリティ基準への適合性で比較評価するフレームワークを設計しました。",
      "タスク完了が30〜35%速くなり、ドキュメント品質も向上することを実証。安全な社内活用の方針となるAI導入ガイドラインを作成しました。",
      "Chain-of-Thoughtプロンプトを最適化してテストカバレッジをほぼ100%まで高め、出力の一貫性を統計的に分析しました。",
      "日英バイリンガルの評価レポートとQCD報告を作成。Python、Node.js、AWS SageMaker、TensorFlow、scikit-learnを使用。",
    ],
    tags: ["LLM評価", "プロンプトエンジニアリング", "SageMaker", "統計学"],
  },
  {
    period: "2022年11月 — 2026年2月",
    title: "テクニカルコンテンツライター",
    org: "Turing.com",
    place: "リモート · 米国",
    points: [
      "機械学習、生成AI、ニューラルネットワーク、MLOpsについての詳しい記事やチュートリアルを、世界中の開発者向けに執筆しました。",
      "複雑なアルゴリズムを具体例を交えて分かりやすく解説。編集者やデータの専門家と技術的な正確性をレビューしました。",
    ],
    tags: ["テクニカルライティング", "生成AI", "MLOps"],
  },
  {
    period: "2022年5月 — 2022年7月",
    title: "機械学習エンジニア インターン",
    org: "Feynn Labs",
    place: "リモート · インド",
    points: [
      "土壌・気象・環境データから最適な作物を推薦するMLウェブアプリ「Harvestify」を開発しました。",
      "K-Meansと階層的クラスタリングでヘルスケア分野の消費者をセグメント化し、医療製品のターゲティングに活用しました。",
    ],
    tags: ["教師あり学習", "クラスタリング", "EDA"],
  },
  {
    period: "2021年7月 — 2022年11月",
    title: "データサイエンス・ビジネスアナリティクス インターン",
    org: "The Sparks Foundation",
    place: "リモート · インド",
    points: [
      "pandas、NumPy、scikit-learnで回帰・分類モデルを構築し、K-Meansで顧客をセグメント化しました。",
      "分析結果を、技術者以外の関係者にも伝わるレポートやダッシュボードにまとめました。",
    ],
    tags: ["回帰", "K-Means", "ダッシュボード"],
  },
  {
    period: "2019年7月 — 2023年4月",
    title: "工学士（B.Tech） コンピューターサイエンス・エンジニアリング",
    org: "ヴェールール工科大学（VIT）",
    place: "インド・ヴェールール",
    points: [
      "CGPA 9.09 / 10 で卒業。チームリーダーを務め、将来性の高いエンジニアとして評価されました。",
      "主な履修分野：人工知能、画像処理、応用線形代数、統計学、データ可視化。",
    ],
    tags: ["CGPA 9.09", "チームリーダー"],
  },
];
export const timeline: TimelineItem[] = en.timeline.map((t, i) => ({ ...t, ...tl[i] }));

const now = (p: string) => p.replace("Now", "現在");
const cm = [
  { role: "プロジェクトチームメンバー" },
  { role: "Academic Progress Committee 学生代表", org: "モナッシュ大学" },
  { role: "ボランティア" },
  { role: "TeamWork インターン", org: "モナッシュ大学" },
  { role: "ウィンターインターン" },
  { role: "オープンソースコントリビューター" },
  { role: "ソフトウェア技術リード · 後輩200名以上を指導" },
  { role: "コア委員" },
];
export const community = en.community.map((c, i) => ({ ...c, ...cm[i], period: now(c.period) }));

const pj: Partial<Project>[] = [
  {
    title: "MedAssist — 医療LLMチャットボット",
    blurb:
      "LLaMA 3とLangChainで構築した、文脈を理解する医療アシスタント。健康に関する質問への回答や症状チェックを行い、医療データベースやAPIの情報に基づいて答えます。",
    metrics: [
      { value: "LLaMA 3", label: "ベースモデル" },
      { value: "RAG", label: "根拠に基づく回答" },
    ],
    image: { src: "/projects/medassist.svg", alt: "イラスト：医療文書に基づいて答えるチャットの吹き出し" },
  },
  {
    title: "自動車部品の故障予測",
    blurb:
      "デンソー向けの産業用機械学習。車載部品のセンサーデータを前処理して故障原因を分類し、部品が壊れる前にエンジニアが対処できるようにしました。",
    metrics: [
      { value: "デンソー", label: "クライアント" },
      { value: "予防保全", label: "目的" },
    ],
    image: { src: "/projects/automotive.svg", alt: "イラスト：異常値が強調されたセンサー信号と歯車" },
  },
  {
    title: "企業向けAIコパイロット評価",
    blurb:
      "NTTテクノクロス向けに、Copilot・Cody・Replit AI・Krugleを、正確性、コードベースの理解、レイテンシ、セキュリティ基準への適合性で体系的に評価し、導入ガイドラインにまとめました。",
    metrics: [
      { value: "30–35%", label: "タスク高速化" },
      { value: "4", label: "評価したツール" },
    ],
    image: { src: "/projects/benchmark.svg", alt: "イラスト：コードエディタと4本の評価スコアのグラフ" },
  },
  {
    title: "音声感情認識",
    blurb:
      "MFCC特徴量を使い、生の音声から感情を読み取る独自のTransformer-BiLSTMアンサンブルモデル。IEEE国際会議で発表しました。",
    metrics: [
      { value: "85%", label: "精度" },
      { value: "IEEE", label: "論文掲載" },
    ],
    link: { label: "論文を読む", href: "https://ieeexplore.ieee.org/document/10307561" },
    image: { src: "/projects/speech.svg", alt: "イラスト：音声波形がMFCCヒートマップと感情クラスに変わる様子" },
  },
  {
    title: "居眠り運転検知",
    blurb: "カメラで目と顔の状態をリアルタイムに追跡し、ドライバーが眠り込む前に警告を出す事故防止システム。",
    metrics: [
      { value: "90%", label: "検知精度" },
      { value: "8,000", label: "収集・整備した画像" },
    ],
    image: { src: "/projects/drowsiness.svg", alt: "イラスト：顔のランドマークで追跡される目と疲労アラート" },
  },
  {
    title: "Harvestify — 作物インテリジェンス",
    blurb:
      "土壌の栄養素、気象、環境条件から、畑に最適な作物を推薦する農家向けのMLウェブアプリ。Feynn Labsで開発しました。",
    metrics: [
      { value: "Agri-AI", label: "分野" },
      { value: "Webアプリ", label: "農家向け" },
    ],
    image: { src: "/projects/harvestify.svg", alt: "イラスト：畑の畝、葉、土壌の栄養素データ" },
  },
];
export const projects: Project[] = en.projects.map((p, i) => ({
  ...p,
  ...pj[i],
  period: p.period,
  link: pj[i].link ?? p.link,
}));

const MONTHS: Record<string, string> = {
  Jan: "1", Feb: "2", Mar: "3", Apr: "4", May: "5", Jun: "6",
  Jul: "7", Aug: "8", Sep: "9", Oct: "10", Nov: "11", Dec: "12",
};
/** "Oct 2025" → "2025年10月" */
const jaDate = (d: string) => d.replace(/^(\w{3}) (\d{4})$/, (_, m: string, y: string) => `${y}年${MONTHS[m] ?? m}月`);

export const articles = en.articles.map((a) => ({ ...a, date: jaDate(a.date) }));
export const articleCount = en.articleCount;

export const publication = { ...en.publication, date: jaDate(en.publication.date) };

const SKILL_JA: Record<string, string> = {
  "Transfer Learning": "転移学習",
  "Prompt Engineering": "プロンプトエンジニアリング",
  "LLM Evaluation": "LLM評価",
  Statistics: "統計学",
  "Data Visualisation": "データ可視化",
  "Data Engineering": "データエンジニアリング",
  "Parallel Computing": "並列計算",
};
const GROUP_JA: Record<string, string> = {
  LLMs: "LLM",
  Data: "データ",
  Engineering: "エンジニアリング",
  "Cloud & Web": "クラウド & Web",
  Tools: "ツール",
};
export const skillGroups = en.skillGroups.map((g) => ({
  name: GROUP_JA[g.name] ?? g.name,
  items: g.items.map((s) => SKILL_JA[s] ?? s),
}));

const aw = [
  { title: "総合3位 + トラック優勝、AI in Forward Business Hackathon", org: "メルボルン大学" },
  { title: "日本語能力試験（JLPT）N3", org: "国際交流基金" },
  { title: "Amazon ML Challenge 上位8%" },
  { title: "IEEE論文掲載：音声感情認識" },
  { title: "KVPYフェローシップ（Kishore Vaigyanik Protsahan Yojana）", org: "インド政府" },
  { title: "大学ランク192位 · Amazon採用ランク1503位" },
  { title: "PythonとJavaで5つ星" },
  { title: "年間トップコントリビューター" },
  { title: "Artificial Intelligence Foundations" },
  { title: "資格：機械学習 · Rプログラミング · Bootstrap 4", org: "オンライン" },
  { title: "バーチャルインターンシップ" },
];
export const achievements = en.achievements.map((a, i) => ({ ...a, ...aw[i] }));

const SECTION_JA: Record<string, string> = {
  home: "ホーム",
  about: "自己紹介",
  experience: "経歴",
  work: "プロジェクト",
  research: "研究",
  skills: "スキル",
  recognition: "受賞・実績",
  fit: "適合チェック",
  contact: "連絡先",
};
export const sections = en.sections.map((s) => ({ ...s, label: SECTION_JA[s.id] ?? s.label }));
