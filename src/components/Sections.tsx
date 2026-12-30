import { getContent, HOME, UI, type Lang } from "@/lib/i18n";
import Image from "next/image";
import portrait from "@/assets/harihara.jpg";
import AskButton, { TravelButton } from "./AskButton";
import FitCheck from "./FitCheck";
import LocalTime from "./LocalTime";
import SpecDemo from "./SpecDemo";
import Split from "./Split";

type P = { lang: Lang };
const use = (lang: Lang) => ({ ...getContent(lang), t: UI[lang] });

// layer names (Input, Embedding…) are the same in both languages
const { sections } = getContent("en");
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

export function Hero({ lang }: P) {
  const { profile, t } = use(lang);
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
          {t.hero.eyebrow} <em>{t.hero.eyebrowEm}</em>
        </p>
        <h1 className="hero__name">
          <Split text={`${profile.first} ${profile.last}`} className="hero__line" />
          <Split text={profile.surname} className="hero__line hero__line--outline" />
          {t.hero.kana && <span className="hero__kana" data-hero-fade>{t.hero.kana}</span>}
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
                <span className="btn__orb" aria-hidden /> {t.hero.ask}
              </AskButton>
              <TravelButton to="about">{t.hero.begin}</TravelButton>
            </div>
          </div>
        </div>
        </div>
        <figure className="portrait" data-hero-fade data-tilt>
          <svg className="portrait__pin" viewBox="0 0 24 44" aria-hidden>
            <defs>
              <linearGradient id="pin-red" x1="0" x2="1">
                <stop offset="0" stopColor="#ff6b6b" />
                <stop offset="0.35" stopColor="#e63946" />
                <stop offset="1" stopColor="#8e1b25" />
              </linearGradient>
              <linearGradient id="pin-steel" x1="0" x2="1">
                <stop offset="0" stopColor="#f4f6fa" />
                <stop offset="0.5" stopColor="#b9c0cc" />
                <stop offset="1" stopColor="#6b7280" />
              </linearGradient>
            </defs>
            {/* needle */}
            <path d="M11.2 25 h1.6 v13 L12 43 L11.2 38 Z" fill="url(#pin-steel)" />
            {/* flared base */}
            <path d="M5.5 22.2 h13 v1.6 c0 1.8 -13 1.8 -13 0 Z" fill="url(#pin-red)" />
            <ellipse cx="12" cy="22.2" rx="6.5" ry="1.9" fill="#ff7b84" />
            {/* waist */}
            <path d="M8.6 9.5 L10.3 22 h3.4 L15.4 9.5 Z" fill="url(#pin-red)" />
            {/* cap */}
            <path d="M4.5 4 h15 v5 c0 2.2 -15 2.2 -15 0 Z" fill="url(#pin-red)" />
            <ellipse cx="12" cy="4" rx="7.5" ry="2.4" fill="#ff8a8f" />
            <ellipse cx="9.6" cy="3.6" rx="2.6" ry="0.8" fill="#fff" opacity="0.7" />
          </svg>
          <div className="portrait__frame">
            <Image
              src={portrait}
              alt={profile.name}
              priority
              placeholder="blur"
              sizes="(max-width: 899px) 70vw, 30vw"
            />
            <span className="portrait__grade" aria-hidden />
            <span className="portrait__scan" aria-hidden />
            <span className="portrait__corners" aria-hidden><i /><i /><i /><i /></span>
            <span className="portrait__tag mono" aria-hidden>{t.hero.tag}</span>
          </div>
          <figcaption className="mono">
            <span>{t.hero.caption[0]}</span>
            <span>{t.hero.caption[1]}</span>
          </figcaption>
        </figure>
      </div>
      <div className="hero__scroll mono" data-hero-fade>
        <span>{t.hero.scroll}</span>
        <i />
      </div>
    </section>
  );
}

export function About({ lang }: P) {
  const { languages, stats, t } = use(lang);
  const [s1, em1, s2, em2, s3] = t.about.statement;
  return (
    <section id="about" className="section about">
      <Label id="about">{t.about.label}</Label>
      <div className="about__grid">
        <h2 className="statement" data-reveal>
          {s1}<em>{em1}</em>{s2}<em>{em2}</em>{s3}
        </h2>
        <div className="about__side" data-reveal data-delay="0.15">
          <p>{t.about.p1}</p>
          <p>{t.about.p2}</p>
          <ul className="langs" aria-label={t.about.langs}>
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

export function Experience({ lang }: P) {
  const { timeline, community, t } = use(lang);
  const ui = t; // `t` is reused below as the timeline item
  return (
    <section id="experience" className="section experience" data-morph="1">
      <Label id="experience">{t.exp.label}</Label>
      <h2 className="heading" data-split><Split text={t.exp.heading} /></h2>
      <ol className="timeline">
        <span className="timeline__rail"><span className="timeline__progress" /></span>
        {timeline.map((t) => (
          <li className={`tl-item tl-item--${t.kind}`} key={t.title + t.period}>
            <span className="tl-item__node" />
            <div className="tl-item__meta mono" data-reveal>
              <span>{t.period}</span>
              <span>{t.place}</span>
              <span className="tl-item__kind">{t.kind === "work" ? ui.exp.work : ui.exp.edu}</span>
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
          {t.exp.side} <em>{t.exp.sideEm}</em>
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

export function Projects({ lang }: P) {
  const { projects, profile, t } = use(lang);
  return (
    <section id="work" className="projects" data-morph="2">
      <div className="projects__head">
        <Label id="work">{t.work.label}</Label>
        <h2 className="heading" data-split><Split text={t.work.heading} /></h2>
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
                {p.tags.map((g) => <span key={g} className="tag mono">{g}</span>)}
              </div>
              {p.caseStudy && (
                <a className="card__link mono" href={`${HOME[lang].replace(/\/$/, "")}/work/${p.caseStudy}`}>
                  {t.cases.read} <span aria-hidden>→</span>
                </a>
              )}
              {p.link && (
                <a className="card__link mono" href={p.link.href} target="_blank" rel="noreferrer">
                  {p.link.label} <span aria-hidden>↗</span>
                </a>
              )}
            </div>
          </article>
        ))}
        <div className="card card--end glass">
          <p className="card--end__title">{t.work.more}</p>
          <a href={profile.github} target="_blank" rel="noreferrer" className="btn" data-magnetic>
            {t.work.repos}
          </a>
          <AskButton question={t.work.askQ}>{t.work.ask}</AskButton>
        </div>
      </div>
    </section>
  );
}

// deterministic pseudo-random waveform for SSR stability
const BARS = Array.from({ length: 64 }, (_, i) => 0.18 + Math.abs(Math.sin(i * 0.47) * Math.cos(i * 0.13 + 1)) * 0.82);

export function Research({ lang }: P) {
  const { publication, profile, articles, articleCount, t } = use(lang);
  return (
    <section id="research" className="section research">
      <Label id="research">{t.research.label}</Label>
      <div className="spec-block">
        <h2 className="spec__title" data-reveal>{t.spec.title}</h2>
        <p className="spec__intro" data-reveal>{t.spec.intro}</p>
        <SpecDemo lang={lang} />
      </div>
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
          <span className="mono card__link">{t.research.read}</span>
        </div>
      </a>

      <div className="writing" data-reveal>
        <div className="writing__head">
          <h3 className="writing__title">{t.research.writing}</h3>
          <a className="mono card__link writing__all" href={profile.devto} target="_blank" rel="noreferrer">
            {t.research.all(articleCount)}
          </a>
        </div>
        <ul className="writing__list">
          {articles.map((a) => (
            <li key={a.href}>
              <a href={a.href} target="_blank" rel="noreferrer" data-cursor="Read">
                <span className="mono writing__date">{a.date}</span>
                <span className="writing__name">{a.title}</span>
                <span className="mono writing__tags">{a.tags.map((g) => `#${g}`).join(" ")}</span>
                <span className="mono writing__mins">{a.mins} {t.research.min} ↗</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Skills({ lang }: P) {
  const { skillGroups, t } = use(lang);
  const all = skillGroups.flatMap((g) => g.items);
  const rowA = all.slice(0, Math.ceil(all.length / 2));
  const rowB = all.slice(Math.ceil(all.length / 2));
  return (
    <section id="skills" className="section skills" data-morph="3">
      <Label id="skills">{t.skills.label}</Label>
      <h2 className="heading" data-split><Split text={t.skills.heading} /></h2>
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

export function Achievements({ lang }: P) {
  const { achievements, t } = use(lang);
  return (
    <section id="recognition" className="section achievements">
      <Label id="recognition">{t.recognition.label}</Label>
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

export function Fit({ lang }: P) {
  const t = UI[lang].fit;
  return (
    <section id="fit" className="section fit">
      <Label id="fit">{t.label}</Label>
      <h2 className="fit__heading" data-reveal>{t.heading}</h2>
      <p className="fit__intro" data-reveal>{t.intro}</p>
      <FitCheck lang={lang} />
    </section>
  );
}

export function Contact({ lang }: P) {
  const { profile, t } = use(lang);
  return (
    <section id="contact" className="section contact">
      <Label id="contact">{t.contact.label}</Label>
      <h2 className="contact__title" data-split>
        <Split text={t.contact.title} />
        <br />
        <em><Split text={t.contact.titleEm} /></em>
      </h2>
      <div className="contact__actions" data-reveal>
        <a className="btn btn--big" href={`mailto:${profile.email}`} data-magnetic>
          {profile.email}
        </a>
        <div className="contact__links mono">
          <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
          <a href={profile.github} target="_blank" rel="noreferrer">GitHub ↗</a>
          <a href={profile.devto} target="_blank" rel="noreferrer">dev.to ↗</a>
          <a href={profile.resume} target="_blank" rel="noreferrer">{t.contact.resume} ↗</a>
          <AskButton className="contact__ask" question={t.contact.askQ}>{t.contact.ask}</AskButton>
        </div>
      </div>
      <footer className="footer mono">
        <span>© {new Date().getFullYear()} {profile.name}</span>
        <span>{t.contact.city} <LocalTime /></span>
        <span>{t.contact.built}</span>
      </footer>
    </section>
  );
}
