import Link from "next/link";
import { QuadrantMark } from "@/components/quadrant-mark";
import { assessmentModules, moduleIds } from "@/data/modules";
import type { ModuleResults } from "@/lib/integration";
import { typeCard, type TypeCard } from "@/lib/profile-types";

/** 검사 결과 머리의 유형 요약: 지금 응답이 놓인 자리를 이름 · 학술 명칭 · 한 줄 해석 · 정한 기준으로 보여줍니다. */
export function TypeSummary({ card }: { card: TypeCard }) {
  return <section className="type-summary" aria-labelledby="type-summary-title">
    <p className="type-summary-label">지금의 유형</p>
    <h2 id="type-summary-title" className="type-summary-name"><i className="here-dot" aria-hidden="true" /><strong>{card.name}</strong><span>{card.academic}</span></h2>
    <p className="type-summary-text">{card.summary}</p>
    <p className="type-summary-basis">{card.basis}</p>
  </section>;
}

/** 네 검사의 지금 유형을 지도와 같은 사분면 자리에 둡니다. 마치지 않은 검사는 시작 링크를 둡니다. */
export function TypeGrid({ results, example }: { results: ModuleResults; example: boolean }) {
  const suffix = example ? "?example=1" : "";
  return <section className="quad-grid" aria-label="검사별 지금의 유형">{moduleIds.map((id) => {
    const result = results[id];
    const card = result ? typeCard(result) : null;
    const title = assessmentModules[id].title;
    return <article key={id} className="quad-cell">
      <div className="quad-head"><QuadrantMark id={id} /><h2>{title}</h2>{card && <Link className="text-action" href={`/results/${id}${suffix}`} aria-label={`${title} 결과 자세히`}>자세히</Link>}</div>
      {card ? <>
        <p className="quad-type"><i className="here-dot" aria-hidden="true" /><strong>{card.name}</strong><span>{card.academic}</span></p>
        <p>{card.summary}</p>
      </> : <div className="action-row"><Link className="text-action" href={`/questions/${id}`}>{title} 검사하기</Link></div>}
    </article>;
  })}</section>;
}
