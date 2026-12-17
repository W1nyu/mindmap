"use client";

import Link from "next/link";
import { ProfileMap } from "@/components/charts/profile-map";
import { moduleIds } from "@/data/modules";
import { AdviceSection } from "./advice-section";
import { BalanceSection } from "./balance-section";
import { TypeGrid } from "./type-card";
import { useAllModuleResults } from "./use-module-result";

export function ResultsOverview({ example }: { example: boolean }) {
  const { ready, results } = useAllModuleResults(example);
  if (!ready) return <p role="status" className="sr-only">응답을 확인하고 있어요.</p>;
  const empty = moduleIds.every((id) => !results[id]) && !example;
  if (empty) {
    return <section className="empty-result" aria-labelledby="results-title">
      <h1 id="results-title">전체 결과</h1>
      <div className="action-row">
        <Link className="btn btn-primary" href="/questions">검사 시작하기</Link>
        <Link className="text-action" href="/results?example=1">예시 결과 보기</Link>
      </div>
    </section>;
  }
  return <>
    <header className="page-head">
      <div className="result-title"><h1 id="results-title">전체 결과</h1>{example && <span className="tag">예시 응답</span>}</div>
    </header>
    <TypeGrid results={results} example={example} />
    <section className="result-section" aria-labelledby="profile-title">
      <h2 id="profile-title">마음 지도</h2>
      <ProfileMap results={results} />
    </section>
    <BalanceSection results={results} />
    <AdviceSection results={results} />
  </>;
}
