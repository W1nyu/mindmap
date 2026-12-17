"use client";

import { useEffect, useRef, useState } from "react";
import { wellbeingBands, wellbeingItems, wellbeingOptions, type WellbeingValue } from "@/data/wellbeing";
import type { WellbeingPoint } from "@/lib/wellbeing";

const bandLabel = (id: string) => wellbeingBands.find((band) => band.id === id)!.label;
const shortDate = (iso: string) => new Date(iso).toLocaleDateString("ko-KR", { month: "numeric", day: "numeric" });

/** 0–100 위의 지금 위치(나의 위치 점). 띠는 해석 구간(≤28, 29–50, 51–100), 빈 원은 직전 체크예요. */
export function WellbeingGauge({ point, previous }: { point: WellbeingPoint; previous: WellbeingPoint | null }) {
  return <div className="gauge">
    <div className="gauge-track" aria-hidden="true">
      <span className="zone very-low" style={{ width: "28%" }} />
      <span className="zone low" style={{ width: "22%" }} />
      <span className="zone steady" style={{ width: "50%" }} />
      {previous && <i className="gauge-prev" style={{ left: `${previous.score}%` }} />}
      <i className="gauge-now" style={{ left: `${point.score}%` }} />
    </div>
    <div className="gauge-scale" aria-hidden="true"><span style={{ left: 0 }}>0</span><span style={{ left: "28%" }}>28</span><span style={{ left: "50%" }}>50</span><span style={{ left: "100%" }}>100</span></div>
    <p className="sr-only">0–100 중 {point.score}. {bandLabel(point.band)} 구간.{previous ? ` 직전 체크는 ${previous.score}.` : ""}</p>
  </div>;
}

/** 다섯 문장별 응답(0–5). 여러 번 체크했다면 평균 위치를 세로 표시로 함께 둡니다. */
export function ItemProfile({ answers, averages }: { answers: readonly WellbeingValue[]; averages: readonly { id: string; mean: number }[] | null }) {
  return <ul className="result-rows">
    {wellbeingItems.map((item, index) => {
      const value = answers[index];
      const mean = averages?.find((entry) => entry.id === item.id)?.mean;
      return <li key={item.id} className="steps-row">
        <span>{item.short}</span>
        <span className="steps" aria-hidden="true">
          {[1, 2, 3, 4, 5].map((step) => <i key={step} className={step <= value ? "on" : ""} />)}
          {mean !== undefined && <b style={{ left: `${(mean / 5) * 100}%` }} />}
        </span>
        <span className="steps-value">{wellbeingOptions.find((option) => option.value === value)!.label}</span>
        <span className="sr-only">{`${item.text} ${value}/5${mean !== undefined ? `, 평균 ${mean}` : ""}`}</span>
      </li>;
    })}
  </ul>;
}

const PAD = { left: 34, right: 24, top: 18, bottom: 30 };

/** 그래프를 놓을 칸의 실제 너비. 글자가 화면 크기와 상관없이 같은 크기로 보이도록 viewBox를 이 너비에 맞춥니다. */
function useWidth(fallback: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(fallback);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}

/** 시간에 따른 점수. 옅은 바탕은 해석 구간, 10점 이상 움직인 체크에는 변화 폭을 적어요. */
export function WellbeingTrend({ points }: { points: readonly WellbeingPoint[] }) {
  const [ref, width] = useWidth(640);
  const W = Math.max(280, width);
  const H = W < 520 ? 190 : 230;
  const shown = points.slice(-24);
  const times = shown.map((point) => Date.parse(point.takenAt));
  const min = Math.min(...times);
  const span = Math.max(...times) - min;
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const x = (index: number) => PAD.left + (shown.length === 1 ? innerW / 2 : span === 0 ? (index / (shown.length - 1)) * innerW : ((times[index] - min) / span) * innerW);
  const y = (score: number) => PAD.top + (1 - score / 100) * innerH;
  const path = shown.map((point, index) => `${index ? "L" : "M"}${x(index).toFixed(1)},${y(point.score).toFixed(1)}`).join(" ");
  const labelEvery = Math.max(1, Math.ceil(shown.length / Math.max(3, Math.floor(innerW / 80))));
  const describe = shown.map((point) => `${shortDate(point.takenAt)} ${point.score}`).join(", ");

  return <div ref={ref}><svg className="trend" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`최근 체크 점수 변화: ${describe}`}>
    <rect className="zone low" x={PAD.left} y={y(50)} width={innerW} height={y(28) - y(50)} />
    <rect className="zone very-low" x={PAD.left} y={y(28)} width={innerW} height={y(0) - y(28)} />
    {[0, 28, 50, 100].map((tick) => <g key={tick}><line className="grid" x1={PAD.left} x2={W - PAD.right} y1={y(tick)} y2={y(tick)} /><text className="axis" x={PAD.left - 8} y={y(tick)} textAnchor="end" dominantBaseline="middle">{tick}</text></g>)}
    {shown.length > 1 && <path className="line" d={path} />}
    {shown.map((point, index) => <g key={point.id}>
      <circle className={`dot ${index === shown.length - 1 ? "last" : ""}`} cx={x(index)} cy={y(point.score)} r={index === shown.length - 1 ? 6 : 4.5}><title>{`${shortDate(point.takenAt)} · ${point.score}${point.change !== null ? ` (${point.change > 0 ? "+" : ""}${point.change})` : ""}`}</title></circle>
      {point.meaningful && (() => {
        // 바로 앞 점과 가까우면 변화 폭을 점 오른쪽에 적어 겹치지 않게 합니다.
        const crowded = index > 0 && x(index) - x(index - 1) < 40;
        return <text className="change" x={x(index) + (crowded ? 10 : 0)} y={y(point.score) + (crowded ? 4 : point.change! > 0 ? -12 : 20)} textAnchor={crowded ? "start" : "middle"}>{point.change! > 0 ? "+" : ""}{point.change}</text>;
      })()}
      {(index % labelEvery === 0 || index === shown.length - 1) && <text className="axis" x={x(index)} y={H - 8} textAnchor="middle">{shortDate(point.takenAt)}</text>}
    </g>)}
  </svg></div>;
}
