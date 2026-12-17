import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icon";
import { QuadrantMark } from "@/components/quadrant-mark";
import { Questionnaire } from "@/components/questionnaire";
import { assessmentModules, formLabels, isFormId, isModuleId, moduleIds } from "@/data/modules";

export const dynamicParams = false;

export function generateStaticParams() {
  return moduleIds.map((id) => ({ module: id }));
}

export async function generateMetadata({ params }: { params: Promise<{ module: string }> }): Promise<Metadata> {
  const { module: id } = await params;
  return { title: isModuleId(id) ? `${assessmentModules[id].title} 검사` : "검사" };
}

export default async function ModuleQuestionsPage({ params, searchParams }: {
  params: Promise<{ module: string }>;
  searchParams: Promise<{ form?: string | string[] }>;
}) {
  const [{ module: id }, query] = await Promise.all([params, searchParams]);
  if (!isModuleId(id)) notFound();
  const form = isFormId(query.form) ? query.form : "brief";
  const assessment = assessmentModules[id];
  const current = assessment.forms[form];
  const other = form === "brief" ? "deep" : "brief";
  return <>
    <header className="q-head">
      <Link href="/questions" className="back-link"><Icon name="chevron" size={16} style={{ transform: "rotate(180deg)" }} />검사 목록</Link>
      <div className="result-title"><QuadrantMark id={id} size={26} /><h1>{assessment.title}</h1></div>
      <p className="result-meta"><span>{formLabels[form]} · {current.name} · {current.instrument.items.length}문항</span><Link className="text-action" href={`/questions/${id}?form=${other}`}>{formLabels[other]} {assessment.forms[other].instrument.items.length}문항</Link></p>
      <p className="q-cite">{current.citation}</p>
    </header>
    <Questionnaire key={form} moduleId={id} form={form} />
  </>;
}
