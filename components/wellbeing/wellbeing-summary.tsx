"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Icon } from "@/components/icon";
import { wellbeingBands } from "@/data/wellbeing";
import { wellbeingTrend } from "@/lib/wellbeing";
import { wellbeingStore } from "./wellbeing-store";

/** 첫 화면 한 줄: 최근 상태 체크 점수와 짧은 흐름. */
export function TodayRow() {
  const store = wellbeingStore.useValue();
  const points = useMemo(() => wellbeingTrend(store.value), [store.value]);
  if (!store.ready) return null;
  const latest = points[points.length - 1];
  const recent = points.slice(-8);
  const y = (score: number) => (28 - (score / 100) * 26 - 1).toFixed(1);
  return <Link className="today-row" href="/check-in">
    <span>상태 체크</span>
    {latest && <>
      <strong>{latest.score}</strong>
      <span className="today-band">{wellbeingBands.find((band) => band.id === latest.band)!.label}{latest.change !== null ? ` · 직전보다 ${latest.change > 0 ? "+" : ""}${latest.change}` : ""}</span>
      {recent.length > 1 && <svg className="today-spark" viewBox="0 0 96 28" preserveAspectRatio="none" aria-hidden="true">
        <polyline points={recent.map((point, index) => `${((index / (recent.length - 1)) * 92 + 2).toFixed(1)},${y(point.score)}`).join(" ")} />
        <circle cx="94" cy={y(latest.score)} r="3" />
      </svg>}
    </>}
    <span className="today-go">{latest ? "기록 보기" : "오늘 체크하기"} <Icon name="chevron" size={15} /></span>
  </Link>;
}
