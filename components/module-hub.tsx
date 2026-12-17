"use client";

import Link from "next/link";
import { Icon } from "@/components/icon";
import { QuadrantMark } from "@/components/quadrant-mark";
import { useModuleProgress, type ModuleProgress } from "@/components/use-module-progress";
import { assessmentModules, formIds, formLabels } from "@/data/modules";

/** 검사 하나: 간편·심층 검사지로 바로 들어가는 두 줄과 진행 상태. */
function ModuleCell({ progress }: { progress: ModuleProgress }) {
  const assessment = assessmentModules[progress.id];
  return <article className="quad-cell">
    <div className="quad-head"><QuadrantMark id={progress.id} /><h2>{assessment.title}</h2>{progress.completed && <Link className="text-action" href={`/results/${progress.id}`}>결과</Link>}</div>
    <ul className="form-rows">{formIds.map((form) => {
      const meta = assessment.forms[form];
      const state = progress.forms[form];
      return <li key={form}><Link href={`/questions/${progress.id}?form=${form}`}>
        <span><strong>{formLabels[form]}</strong><small>{meta.name} · {meta.instrument.items.length}문항 · 약 {meta.estimatedMinutes}분</small></span>
        <span className={`form-status ${state.completed ? "done" : ""}`}>
          {state.completed ? <><Icon name="check" size={16} />완료</> : state.answered > 0 ? `${state.answered} / ${state.total}` : null}
          <Icon name="chevron" size={16} />
        </span>
      </Link></li>;
    })}</ul>
  </article>;
}

/** 네 검사를 마음 지도와 같은 사분면 자리에 둡니다. */
export function ModuleHub() {
  const { modules } = useModuleProgress();
  return <div className="quad-grid">{modules.map((progress) => <ModuleCell key={progress.id} progress={progress} />)}</div>;
}
