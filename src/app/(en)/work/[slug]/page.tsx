import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CaseStudyPage from "@/components/CaseStudyPage";
import { CASE_SLUGS, CASES, isCase } from "@/lib/cases";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => CASE_SLUGS.map((slug) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (!isCase(slug)) return {};
  const c = CASES.en[slug];
  const title = `${c.title} · Harihara Sudhan`;
  const description = c.sections[0].text[0];
  return {
    title,
    description,
    alternates: { canonical: `/work/${slug}`, languages: { en: `/work/${slug}`, ja: `/ja/work/${slug}` } },
    openGraph: { title, description, type: "article" },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  if (!isCase(slug)) notFound();
  return <CaseStudyPage lang="en" slug={slug} />;
}
