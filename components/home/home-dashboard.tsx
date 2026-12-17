"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { MindMap, type MapRegion } from "@/components/home/mind-map";
import { useAllModuleResults } from "@/components/results/use-module-result";
import { useModuleProgress } from "@/components/use-module-progress";
import { TodayRow } from "@/components/wellbeing/wellbeing-summary";
import { wellbeingStore } from "@/components/wellbeing/wellbeing-store";
import { assessmentModules, type ModuleId } from "@/data/modules";
import { typeCard } from "@/lib/profile-types";

function HomeDashboard() {
  const { modules } = useModuleProgress();
  const { results } = useAllModuleResults(false);
  const next = modules.find((item) => !item.completed && item.answered > 0) ?? modules.find((item) => !item.completed);
  const regions: Partial<Record<ModuleId, MapRegion>> = {};
  for (const item of modules) {
    const result = results[item.id];
    if (result) regions[item.id] = { kind: "done", typeName: typeCard(result).name, href: `/results/${item.id}` };
    else if (item.answered > 0) regions[item.id] = { kind: "partial", answered: item.answered, total: item.total, href: `/questions/${item.id}?form=${item.next.form}` };
  }

  return <>
    <section className="home-head" aria-labelledby="home-title">
      <h1 id="home-title">내 마음의 지도</h1>
      <div className="action-row">
        {next && <Link className="btn btn-primary" href={`/questions/${next.id}?form=${next.next.form}`}>{next.answered > 0 ? "이어서 하기" : "다음 검사"}: {assessmentModules[next.id].title}</Link>}
        <Link className="text-action" href="/results">전체 결과</Link>
      </div>
    </section>
    <MindMap regions={regions} />
    <TodayRow />
  </>;
}

/** 진행 기록이 있으면 채워진 지도, 없으면 빈 지도. 저장소는 브라우저에서만 읽으므로 첫 렌더는 빈 지도입니다. */
export function HomeSwitch({ landing }: { landing: ReactNode }) {
  const { ready, modules } = useModuleProgress();
  const checks = wellbeingStore.useValue();
  const returning = ready && checks.ready && (modules.some((item) => item.answered > 0) || checks.value.length > 0);
  return returning ? <HomeDashboard /> : <>{landing}</>;
}
