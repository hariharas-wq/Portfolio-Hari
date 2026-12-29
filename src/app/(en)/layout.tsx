import type { Metadata, Viewport } from "next";
import { mono, sans, serif, SITE } from "@/lib/fonts";
import "../globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: "Harihara Sudhan · Data Scientist",
  description:
    "Data Scientist building LLM chatbots, predictive models and deep-learning systems. Formerly in Japan (Toyota, Denso, NTT Data), now Melbourne.",
  alternates: { canonical: "/", languages: { en: "/", ja: "/ja" } },
  openGraph: {
    title: "Harihara Sudhan · Data Scientist",
    description: "LLMs, predictive ML and deep learning, from Japan to Melbourne.",
    type: "website",
    locale: "en_AU",
  },
};

export const viewport: Viewport = { themeColor: "#05060a" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${serif.variable}`}>
      <body>{children}</body>
    </html>
  );
}
