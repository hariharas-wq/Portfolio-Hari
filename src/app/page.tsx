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
  Gate,
  Hero,
  Projects,
  Research,
  Skills,
} from "@/components/Sections";
import SmoothScroll from "@/components/SmoothScroll";

export default function Page() {
  return (
    <>
      <Loader />
      <SceneLoader />
      <div className="grain" aria-hidden />
      <div className="vignette" aria-hidden />
      <SmoothScroll />
      <Cursor />
      <Nav />
      <Journey />
      <main>
        <Hero />
        <About />
        <Gate from="about" to="experience" />
        <Experience />
        <Gate from="experience" to="work" />
        <Projects />
        <Research />
        <Gate from="research" to="skills" />
        <Skills />
        <Achievements />
        <Gate from="recognition" to="contact" />
        <Contact />
      </main>
      <Chat />
      <Animations />
    </>
  );
}
