import Chat from "@/components/Chat";
import SceneLoader from "@/components/SceneLoader";
import type { Lang } from "@/lib/i18n";
import Game from "./Game";

/** /play and /ja/play: the game over the site's 3D scene, with the AI chat on hand. */
export default function PlayPage({ lang }: { lang: Lang }) {
  return (
    <>
      <SceneLoader />
      <div className="grain" aria-hidden />
      <div className="vignette" aria-hidden />
      <Game lang={lang} />
      <Chat lang={lang} />
    </>
  );
}
