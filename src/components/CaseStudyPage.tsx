import { CASE_SLUGS, CASES, type CaseSlug } from "@/lib/cases";
import { getContent, HOME, UI, type Lang } from "@/lib/i18n";

const path = (lang: Lang, slug: string) => `${lang === "ja" ? "/ja" : ""}/work/${slug}`;

/** A plain reading page: no scene, no animation, nothing between the reader and the text. */
export default function CaseStudyPage({ lang, slug }: { lang: Lang; slug: CaseSlug }) {
  const c = CASES[lang][slug];
  const t = UI[lang].cases;
  const { profile } = getContent(lang);
  const other: Lang = lang === "en" ? "ja" : "en";
  const next = CASE_SLUGS[(CASE_SLUGS.indexOf(slug) + 1) % CASE_SLUGS.length];
  return (
    <div className="case">
      <header className="case__top">
        <a href={HOME[lang]}>← {profile.name}</a>
        <a href={path(other, slug)} hrefLang={other} lang={other}>{other === "ja" ? "日本語" : "English"}</a>
      </header>
      <main>
        <h1>{c.title}</h1>
        <p className="case__context">{c.context}</p>
        {c.sections.map((s) => (
          <section key={s.heading}>
            <h2>{s.heading}</h2>
            <div>
              {s.text.map((p) => <p key={p}>{p}</p>)}
              {s.table && (
                <table>
                  <thead><tr>{s.table.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
                  <tbody>{s.table.rows.map(([a, b]) => <tr key={a}><th scope="row">{a}</th><td>{b}</td></tr>)}</tbody>
                </table>
              )}
            </div>
          </section>
        ))}
      </main>
      <footer>
        <a href={path(lang, next)}>{t.next}: {CASES[lang][next].title} →</a>
        <a href={`mailto:${profile.email}`}>{profile.email}</a>
      </footer>
    </div>
  );
}
