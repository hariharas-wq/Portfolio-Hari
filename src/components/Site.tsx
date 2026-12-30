import Animations from "@/components/Animations";
import Chat from "@/components/Chat";
import Cursor from "@/components/Cursor";
import Journey from "@/components/Journey";
import Loader from "@/components/Loader";
import Nav from "@/components/Nav";
import SceneLoader from "@/components/SceneLoader";
import {
  About,
  Achievements,
  Contact,
  Experience,
  Fit,
  Gate,
  Hero,
  Projects,
  Research,
  Skills,
} from "@/components/Sections";
import SmoothScroll from "@/components/SmoothScroll";
import type { Lang } from "@/lib/i18n";

/** The whole one-page site, in either language. */
export default function Site({ lang }: { lang: Lang }) {
  return (
    <>
      <Loader lang={lang} />
      <SceneLoader />
      <div className="grain" aria-hidden />
      <div className="vignette" aria-hidden />
      <SmoothScroll />
      <Cursor />
      <Nav lang={lang} />
      <Journey lang={lang} />
      <main>
        <Hero lang={lang} />
        <About lang={lang} />
        <Gate from="about" to="experience" />
        <Experience lang={lang} />
        <Gate from="experience" to="work" />
        <Projects lang={lang} />
        <Research lang={lang} />
        <Gate from="research" to="skills" />
        <Skills lang={lang} />
        <Achievements lang={lang} />
        <Fit lang={lang} />
        <Gate from="fit" to="contact" />
        <Contact lang={lang} />
      </main>
      <Chat lang={lang} />
      <Animations />
    </>
  );
}
