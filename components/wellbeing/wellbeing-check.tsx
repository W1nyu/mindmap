"use client";

import { useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import { wellbeingBands, wellbeingItems, wellbeingOptions, wellbeingPeriods, type WellbeingPeriod, type WellbeingValue } from "@/data/wellbeing";
import { addCheck, createCheck, itemAverages, wellbeingTrend, type WellbeingCheck } from "@/lib/wellbeing";
import { ItemProfile, WellbeingGauge, WellbeingTrend } from "./wellbeing-charts";
import { wellbeingStore } from "./wellbeing-store";

const longDate = (date: Date) => date.toLocaleDateString("ko-KR", { month: "long", day: "numeric", weekday: "short" });
/** 체크는 ‘오늘’ 하루 단위로만 받습니다. 이전에 저장된 이번 주·지난 2주 기록은 기록과 추이에서 그대로 보여요. */
function CheckForm({ onDone, onCancel }: { onDone: (check: WellbeingCheck) => void; onCancel: (() => void) | null }) {
  const [answers, setAnswers] = useState<(WellbeingValue | null)[]>(() => wellbeingItems.map(() => null));
  const answered = answers.filter((value) => value !== null).length;
  const complete = answered === wellbeingItems.length;
  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!complete) return;
    onDone(createCheck(answers as WellbeingValue[], new Date(), `w-${crypto.randomUUID()}`, "day"));
  }
  return <form className="check-form" onSubmit={submit} aria-labelledby="wb-form-title">
    <div className="section-head"><h2 id="wb-form-title">{wellbeingPeriods.day.heading}</h2><span className="section-side">{answered} / {wellbeingItems.length}</span></div>
    <ol className="check-questions">
      {wellbeingItems.map((item, index) => <li key={item.id}>
        <fieldset>
          <legend><span>{index + 1}</span>{item.text}</legend>
          <div className="radio-chips">
            {wellbeingOptions.map((option) => <label key={option.value} className={answers[index] === option.value ? "selected" : ""}>
              <input type="radio" name={item.id} value={option.value} checked={answers[index] === option.value} onChange={() => setAnswers((list) => list.map((value, at) => (at === index ? option.value : value)))} />
              {option.label}
            </label>)}
          </div>
        </fieldset>
      </li>)}
    </ol>
    <div className="action-row">
      <button type="submit" className="btn btn-primary" disabled={!complete}>{complete ? "저장" : `${wellbeingItems.length - answered}문장 남았어요`}</button>
      {onCancel && <button type="button" className="text-action" onClick={onCancel}>취소</button>}
    </div>
  </form>;
}

export function WellbeingCheckApp() {
  const store = wellbeingStore.useValue();
  const [mode, setMode] = useState<"auto" | "form" | "result">("auto");
  const [filter, setFilter] = useState<WellbeingPeriod | "all">("all");
  const [confirmDelete, setConfirmDelete] = useState("");
  const go = (next: "form" | "result") => {
    setMode(next);
    window.scrollTo({ top: 0 });
  };
  const checks = store.value;
  const allPoints = useMemo(() => wellbeingTrend(checks), [checks]);
  const periodsUsed = useMemo(() => [...new Set(checks.map((check) => check.period))], [checks]);
  const trendPoints = useMemo(() => wellbeingTrend(checks, filter === "all" ? undefined : filter), [checks, filter]);
  if (!store.ready) return <p className="sr-only" role="status">저장된 체크를 확인하고 있어요.</p>;

  const latest = allPoints[allPoints.length - 1];
  const showForm = mode === "form" || (mode === "auto" && checks.length === 0);
  if (showForm) {
    return <CheckForm onCancel={checks.length > 0 ? () => go("result") : null} onDone={(check) => { wellbeingStore.set(addCheck(checks, check)); go("result"); }} />;
  }

  const samePeriod = wellbeingTrend(checks, latest.period);
  const previous = samePeriod.length > 1 ? samePeriod[samePeriod.length - 2] : null;
  const change = samePeriod[samePeriod.length - 1];
  const band = wellbeingBands.find((item) => item.id === latest.band)!;
  const averages = checks.length > 1 ? itemAverages(checks) : null;
  const strongest = wellbeingItems[latest.answers.indexOf(Math.max(...latest.answers) as WellbeingValue)];
  const showStrongest = latest.answers[wellbeingItems.indexOf(strongest)] >= 3;

  return <>
    <section className="score-block" aria-labelledby="wb-score-title">
      <div className="section-head" style={{ paddingBottom: 0 }}><h2 id="wb-score-title" className="type-summary-label">{wellbeingPeriods[latest.period].label}의 상태 · {longDate(new Date(latest.takenAt))}</h2><button type="button" className="btn btn-secondary" onClick={() => go("form")}>새로 체크하기</button></div>
      <p className="score-line"><strong>{latest.score}</strong><span>/ 100</span>{change.change !== null && <em>직전보다 {change.change > 0 ? "+" : ""}{change.change}{change.meaningful ? " · 큰 변화" : ""}</em>}</p>
      <WellbeingGauge point={latest} previous={previous} />
      <h3>{band.label}</h3>
      <p>{band.text}</p>
    </section>

    <section className="result-section" aria-labelledby="wb-items-title">
      <h2 id="wb-items-title">다섯 영역</h2>
      <ItemProfile answers={latest.answers} averages={averages} />
      {(showStrongest || latest.lowItems.length > 0) && <dl className="mini-notes">
        {showStrongest && <div><dt>받쳐 주는 영역</dt><dd>{strongest.short}</dd></div>}
        {latest.lowItems.length > 0 && <div><dt>조금 더 돌봐 줄 영역</dt><dd>{latest.lowItems.map((id) => wellbeingItems.find((item) => item.id === id)!.short).join(", ")}</dd></div>}
      </dl>}
    </section>

    {trendPoints.length > 1 && <section className="result-section" aria-labelledby="wb-trend-title">
      <h2 id="wb-trend-title">변화</h2>
      {periodsUsed.length > 1 && <div className="tabs" role="group" aria-label="보는 기간" style={{ marginBottom: 16 }}>{(["all", ...periodsUsed] as const).map((id) => <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>{id === "all" ? "전체" : wellbeingPeriods[id].label}</button>)}</div>}
      <WellbeingTrend points={trendPoints} />
    </section>}

    <section className="result-section" aria-labelledby="wb-history-title">
      <h2 id="wb-history-title">기록</h2>
      <ul className="history">{[...allPoints].reverse().map((point) => <li key={point.id}>
        <span className="history-date">{longDate(new Date(point.takenAt))}<small>{wellbeingBands.find((item) => item.id === point.band)!.label}</small></span>
        <span className="history-score">{point.score}</span>
        {confirmDelete === point.id
          ? <span className="action-row"><button type="button" className="text-action" style={{ color: "var(--danger)" }} onClick={() => { wellbeingStore.set(checks.filter((check) => check.id !== point.id)); setConfirmDelete(""); }}>지우기</button><button type="button" className="text-action quiet" onClick={() => setConfirmDelete("")}>취소</button></span>
          : <button type="button" className="icon-button" aria-label={`${longDate(new Date(point.takenAt))} 체크 지우기`} onClick={() => setConfirmDelete(point.id)}><Icon name="trash" size={17} /></button>}
      </li>)}</ul>
    </section>
  </>;
}
