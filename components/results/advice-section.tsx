"use client";

import { useState } from "react";
import { adviceSituations, type AdviceSituationId } from "@/data/advice";
import { adviceFor } from "@/lib/advice";
import type { ModuleResults } from "@/lib/integration";

/** 마음 프로필 점수로 고른 상황별 조언. 맞춤 조언을 먼저, 누구에게나 맞는 기본 조언을 뒤에 보여 줍니다. */
export function AdviceSection({ results }: { results: ModuleResults }) {
  const [situation, setSituation] = useState<AdviceSituationId>("anger");
  const advice = adviceFor(results).find((item) => item.situation === situation)!;
  const meta = adviceSituations.find((item) => item.id === situation)!;
  return <section className="result-section" aria-labelledby="advice-title">
    <h2 id="advice-title">상황별 조언</h2>
    <div className="tabs" role="group" aria-label="상황">{adviceSituations.map((item) => <button key={item.id} type="button" aria-pressed={situation === item.id} onClick={() => setSituation(item.id)}>{item.title}</button>)}</div>
    <p className="advice-prompt">{meta.prompt}</p>
    <ol className="advice-list">
      {advice.items.map((item) => <li key={item.id}>
        <div className="advice-head"><h3>{item.title}</h3><span className="tag">{item.personal ? "내 결과 기반" : "누구에게나"}</span></div>
        <ol className="advice-steps">{item.steps.map((step) => <li key={step}>{step}</li>)}</ol>
        <p className="advice-basis">{item.evidence.length > 0 && <b>{item.evidence.join(" · ")}</b>}{item.basis}</p>
      </li>)}
    </ol>
  </section>;
}
