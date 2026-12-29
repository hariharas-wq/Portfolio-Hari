import {
  achievements,
  community,
  languages,
  profile,
  projects,
  publication,
  sections,
  skillGroups,
  stats,
  timeline,
  articles,
  articleCount,
} from "@/lib/content";
import Image from "next/image";
import portrait from "@/assets/harihara.jpg";
import AskButton, { TravelButton } from "./AskButton";
import LocalTime from "./LocalTime";
import Split from "./Split";

const layerOf = (id: string) => {
  const i = sections.findIndex((s) => s.id === id);
  return { n: `L${i}`, name: sections[i]?.layer ?? "" };
};

const Label = ({ id, children }: { id: string; children: React.ReactNode }) => {
  const l = layerOf(id);
  return (
    <p className="label mono" data-reveal>
      <span>{l.n}</span> {l.name} <b aria-hidden>/</b> {children}
    </p>
  );
};

/** A layer boundary between sections: the line draws as you pass, and the scene warps. */
export function Gate({ from, to }: { from: string; to: string }) {
  const a = layerOf(from);
  const b = layerOf(to);
  return (
    <div className="gate mono" aria-hidden>
      <span>{a.n} · {a.name}</span>
      <i className="gate__line"><b /></i>
      <span>{b.n} · {b.name}</span>
    </div>
  );
}

export function Hero() {
  return (
    <section id="home" className="hero" data-morph="0">
      <div className="hero__inner">
        <div className="hero__copy">
        {profile.availability && (
          <p className="hero__status mono" data-hero-fade>
            <i /> {profile.availability}
          </p>
        )}
        <p className="hero__eyebrow" data-hero-fade>
          Melbourne, <em>previously Tokyo</em>
        </p>
        <h1 className="hero__name">
          <Split text={`${profile.first} ${profile.last}`} className="hero__line" />
          <Split text={profile.surname} className="hero__line hero__line--outline" />
        </h1>
        <div className="hero__bottom">
          <p className="roles" data-hero-fade aria-label={profile.roles.join(", ")}>
            <span className="roles__sizer" aria-hidden>
              {profile.roles.reduce((a, b) => (b.length > a.length ? b : a))}
            </span>
            {profile.roles.map((r) => (
              <span key={r} className="roles__item" aria-hidden>{r}</span>
            ))}
          </p>
          <div className="hero__side" data-hero-fade>
            <p className="hero__tagline">{profile.tagline}</p>
            <div className="hero__ctas">
              <AskButton className="btn btn--glow">
                <span className="btn__orb" aria-hidden /> Ask my AI anything
              </AskButton>
              <TravelButton to="about">Begin the journey ↓</TravelButton>
            </div>
          </div>
        </div>
        </div>
        <figure className="portrait" data-hero-fade data-tilt>
          <div className="portrait__frame">
            <Image
              src={portrait}
              alt="Harihara Sudhan Sivakkumar"
              priority
              placeholder="blur"
              sizes="(max-width: 899px) 70vw, 30vw"
            />
            <span className="portrait__grade" aria-hidden />
            <span className="portrait__scan" aria-hidden />
            <span className="portrait__corners" aria-hidden><i /><i /><i /><i /></span>
            <span className="portrait__tag mono" aria-hidden>HS-01 · subject</span>
          </div>
          <figcaption className="mono">
            <span>Data Scientist</span>
            <span>Melbourne · ex-Tokyo</span>
          </figcaption>
        </figure>
      </div>
      <div className="hero__scroll mono" data-hero-fade>
        <span>Scroll to travel</span>
        <i />
      </div>
    </section>
  );
}

export function About() {
  return (
    <section id="about" className="section about">
      <Label id="about">About</Label>
      <div className="about__grid">
        <h2 className="statement" data-reveal>
          I turn messy, real-world data into <em>models people trust</em>: from LLM assistants to systems that flag
          automotive failures <em>before they happen</em>.
        </h2>
        <div className="about__side" data-reveal data-delay="0.15">
          <p>
            Data Scientist with two years at Human Resocia in Japan, delivering AI for Toyota, Denso and NTT Data. I build
            predictive models, LLM tools and evaluation frameworks, and I document all of it in Japanese and English.
          </p>
          <p>
            Now in Melbourne doing a Master of Data Science at Monash University, with a WAM of 85.75 (GPA 3.625), and a summer research intern working on distributed LLM inference: speculative decoding, distillation, post-training and continual learning.
            Recently placed 3rd overall and won my track at the University of Melbourne's AI in Forward Business Hackathon.
          </p>
          <ul className="langs" aria-label="Languages">
            {languages.map((l) => (
              <li key={l.name}>
                <strong>{l.name}</strong>
                <span className="mono">{l.level}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="stats">
        {stats.map((s, i) => (
          <div className="stat glass" key={s.label} data-reveal data-delay={(i % 3) * 0.08} data-tilt>
            <div className="stat__num">
              {s.prefix && <span className="stat__prefix">{s.prefix}</span>}
              <span data-count={s.value} data-decimals={s.decimals ?? 0}>0</span>
              {s.suffix && <span className="stat__suffix">{s.suffix}</span>}
            </div>
            <p className="stat__label mono">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Experience() {
  return (
    <section id="experience" className="section experience" data-morph="1">
      <Label id="experience">Experience & Education</Label>
      <h2 className="heading" data-split><Split text="Where I've trained" /></h2>
      <ol className="timeline">
        <span className="timeline__rail"><span className="timeline__progress" /></span>
        {timeline.map((t) => (
          <li className={`tl-item tl-item--${t.kind}`} key={t.title + t.period}>
            <span className="tl-item__node" />
            <div className="tl-item__meta mono" data-reveal>
              <span>{t.period}</span>
              <span>{t.place}</span>
              <span className="tl-item__kind">{t.kind === "work" ? "Industry" : "Academic"}</span>
            </div>
            <div className="tl-item__body glass" data-reveal data-tilt>
              <h3>{t.title}</h3>
              <p className="tl-item__org">{t.org}</p>
              <ul>
                {t.points.map((p) => <li key={p}>{p}</li>)}
              </ul>
              <div className="tags">
                {t.tags.map((g) => <span key={g} className="tag mono">{g}</span>)}
              </div>
            </div>
          </li>
        ))}
      </ol>

      <div className="side">
        <h3 className="side__title" data-reveal>
          Side quests <em>leadership, community & open source</em>
        </h3>
        <ul className="side__grid">
          {community.map((c, i) => (
            <li key={c.role + c.org} className="side__item glass" data-reveal data-delay={(i % 4) * 0.06} data-tilt>
              <span className="mono side__period">{c.period}</span>
              <strong>{c.role}</strong>
              <span className="side__org">{c.org}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Projects() {
  return (
    <section id="work" className="projects" data-morph="2">
      <div className="projects__head">
        <Label id="work">Selected Projects</Label>
        <h2 className="heading" data-split><Split text="Models in the wild" /></h2>
        <div className="projects__meta mono">
          <span className="projects__count">
            <b>01</b> / {String(projects.length).padStart(2, "0")}
          </span>
          <div className="projects__progress"><i /></div>
        </div>
      </div>
      <div className="projects__track">
        {projects.map((p, i) => (
          <article className="card glass" key={p.title} data-tilt data-cursor={p.link ? "Open" : undefined}>
            <div className="card__spot" />
            <div className="card__media">
              {/* eslint-disable-next-line @next/next/no-img-element -- static SVG art, nothing to optimise */}
              <img src={p.image.src} alt={p.image.alt} width={640} height={360} loading="lazy" decoding="async" />
              <span className="card__chip mono card__idx">{String(i + 1).padStart(2, "0")}</span>
              <span className="card__chip card__chip--end mono">{p.period}</span>
            </div>
            <h3 className="card__title">{p.title}</h3>
            <p className="card__blurb">{p.blurb}</p>
            <div className="card__metrics">
              {p.metrics.map((m) => (
                <div key={m.label}>
                  <strong>{m.value}</strong>
                  <span className="mono">{m.label}</span>
                </div>
              ))}
            </div>
            <div className="card__foot">
              <div className="tags">
                {p.tags.map((t) => <span key={t} className="tag mono">{t}</span>)}
              </div>
              {p.link && (
                <a className="card__link mono" href={p.link.href} target="_blank" rel="noreferrer">
                  {p.link.label} <span aria-hidden>↗</span>
                </a>
              )}
            </div>
          </article>
        ))}
        <div className="card card--end glass">
          <p className="card--end__title">More experiments, notebooks and models</p>
          <a href={profile.github} target="_blank" rel="noreferrer" className="btn" data-magnetic>
            View repositories ↗
          </a>
          <AskButton question="What projects has he built?">Ask my AI about them</AskButton>
        </div>
      </div>
    </section>
  );
}

// deterministic pseudo-random waveform for SSR stability
const BARS = Array.from({ length: 64 }, (_, i) => 0.18 + Math.abs(Math.sin(i * 0.47) * Math.cos(i * 0.13 + 1)) * 0.82);

export function Research() {
  return (
    <section id="research" className="section research">
      <Label id="research">Research</Label>
      <a className="paper glass" href={publication.href} target="_blank" rel="noreferrer" data-reveal data-tilt data-cursor="Read">
        <div className="paper__wave" aria-hidden>
          {BARS.map((h, i) => (
            <i key={i} style={{ height: `${h * 100}%`, animationDelay: `${(i % 16) * -0.09}s` }} />
          ))}
        </div>
        <div className="paper__body">
          <p className="mono paper__venue">{publication.venue} · {publication.date}</p>
          <h3>{publication.title}</h3>
          <p className="paper__authors">{publication.authors}</p>
          <span className="mono card__link">Read the paper ↗</span>
        </div>
      </a>

      <div className="writing" data-reveal>
        <div className="writing__head">
          <h3 className="writing__title">Writing</h3>
          <a className="mono card__link writing__all" href={profile.devto} target="_blank" rel="noreferrer">
            All {articleCount} articles on dev.to ↗
          </a>
        </div>
        <ul className="writing__list">
          {articles.map((a) => (
            <li key={a.href}>
              <a href={a.href} target="_blank" rel="noreferrer" data-cursor="Read">
                <span className="mono writing__date">{a.date}</span>
                <span className="writing__name">{a.title}</span>
                <span className="mono writing__tags">{a.tags.map((t) => `#${t}`).join(" ")}</span>
                <span className="mono writing__mins">{a.mins} min ↗</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Skills() {
  const all = skillGroups.flatMap((g) => g.items);
  const rowA = all.slice(0, Math.ceil(all.length / 2));
  const rowB = all.slice(Math.ceil(all.length / 2));
  return (
    <section id="skills" className="section skills" data-morph="3">
      <Label id="skills">Toolkit</Label>
      <h2 className="heading" data-split><Split text="The stack behind the models" /></h2>
      <div className="marquee" aria-hidden>
        {[rowA, rowB].map((row, r) => (
          <div className={`marquee__row ${r ? "marquee__row--rev" : ""}`} key={r}>
            {[...row, ...row].map((s, i) => (
              <span key={i}>{s}<b>✦</b></span>
            ))}
          </div>
        ))}
      </div>
      <div className="skills__grid">
        {skillGroups.map((g, i) => (
          <div className="skill glass" key={g.name} data-reveal data-delay={(i % 3) * 0.08}>
            <h3 className="mono">{g.name}</h3>
            <ul>{g.items.map((s) => <li key={s}>{s}</li>)}</ul>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Achievements() {
  return (
    <section id="recognition" className="section achievements">
      <Label id="recognition">Recognition</Label>
      <ul className="awards">
        {achievements.map((a, i) => (
          <li key={a.title + a.org} data-reveal className={i < 2 ? "is-feature" : ""}>
            <span className="awards__title">{a.title}</span>
            <span className="awards__org">{a.org}</span>
            <span className="awards__date mono">{a.date}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Contact() {
  return (
    <section id="contact" className="section contact">
      <Label id="contact">Contact</Label>
      <h2 className="contact__title" data-split>
        <Split text="Let's build something" />
        <br />
        <em><Split text="intelligent." /></em>
      </h2>
      <div className="contact__actions" data-reveal>
        <a className="btn btn--big" href={`mailto:${profile.email}`} data-magnetic>
          {profile.email}
        </a>
        <div className="contact__links mono">
          <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
          <a href={profile.github} target="_blank" rel="noreferrer">GitHub ↗</a>
          <a href={profile.devto} target="_blank" rel="noreferrer">dev.to ↗</a>
          <a href={profile.resume} target="_blank" rel="noreferrer">Résumé ↗</a>
          <AskButton className="contact__ask" question="How do I contact him?">Ask my AI ↗</AskButton>
        </div>
      </div>
      <footer className="footer mono">
        <span>© {new Date().getFullYear()} {profile.name}</span>
        <span>Melbourne <LocalTime /></span>
        <span>Built with Next.js · Three.js · GLSL · GSAP · Claude</span>
      </footer>
    </section>
  );
}
