import type { Metadata } from "next";
import PlayPage from "@/components/game/PlayPage";
import { GAME } from "@/lib/game";

export const metadata: Metadata = {
  title: GAME.en.title,
  description: "Travel through a language model as a token and discover Harihara Sudhan's work, layer by layer.",
  alternates: { canonical: "/play", languages: { en: "/play", ja: "/ja/play" } },
};

export default function Page() {
  return <PlayPage lang="en" />;
}
