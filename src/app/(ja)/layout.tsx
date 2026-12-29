import type { Metadata, Viewport } from "next";
import { jp, mono, sans, serif, SITE } from "@/lib/fonts";
import "../globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: "ハリハラ・スダン・シヴァックマール · データサイエンティスト",
  description:
    "LLMチャットボット、予測モデル、ディープラーニングシステムを開発するデータサイエンティスト。日本でトヨタ・デンソー・NTTデータのプロジェクトに携わり、現在はメルボルン在住。",
  alternates: { canonical: "/ja", languages: { en: "/", ja: "/ja" } },
  openGraph: {
    title: "ハリハラ・スダン・シヴァックマール · データサイエンティスト",
    description: "LLM、予測モデル、ディープラーニング。日本からメルボルンへ。",
    type: "website",
    locale: "ja_JP",
  },
};

export const viewport: Viewport = { themeColor: "#05060a" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja" className={`${sans.variable} ${mono.variable} ${serif.variable} ${jp.variable}`}>
      <body>{children}</body>
    </html>
  );
}
