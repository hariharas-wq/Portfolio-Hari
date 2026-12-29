import type { Metadata } from "next";
import PlayPage from "@/components/game/PlayPage";
import { GAME } from "@/lib/game";

export const metadata: Metadata = {
  title: GAME.ja.title,
  description: "トークンになって言語モデルの中を旅しながら、ハリハラ・スダン・シヴァックマールの仕事をレイヤーごとに知るゲーム。",
  alternates: { canonical: "/ja/play", languages: { en: "/play", ja: "/ja/play" } },
};

export default function Page() {
  return <PlayPage lang="ja" />;
}
