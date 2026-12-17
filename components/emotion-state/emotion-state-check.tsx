"use client";

import { useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import { createLocalStore } from "@/lib/local-store";
import { sders, stateEmotionMeta, stateEmotionOptions } from "@/data/emotion-state";
import { createEmotionStateCheck, EMOTION_STATE_STORAGE_KEY, emotionStateTrend, normalizeEmotionStateChecks, parseEmotionStateChecks, type EmotionStateCheck, type EmotionStatePoint } from "@/lib/emotion-state";

/** 지금 이 순간의 정서조절 기록. 변화를 보려는 것이라 이 기기(localStorage)에 남깁니다. */
const emotionStateStore = createLocalStore<EmotionStateCheck[]>(EMOTION_STATE_STORAGE_KEY, parseEmotionStateChecks, []);

const dateTime = (iso: string) => new Date(iso).toLocaleString("ko-KR", { month: "long", day: "numeric", weekday: "short", hour: "numeric", minute: "2-digit" });
const shortDate = (iso: string) => new Date(iso).toLocaleDateString("ko-KR", { month: "numeric", day: "numeric" });
const metaOf = (id: string) => stateEmotionMeta.find((meta) => meta.id === id)!;

function CheckForm({ onDone, onCancel }: { onDone: (check: EmotionStateCheck) => void; onCancel: (() => void) | null }) {
  const [answers, setAnswers] = useState<(number | null)[]>(() => sders.items.map(() => null));
  const answered = answers.filter((value) => value !== null).length;
  const complete = answered === sders.items.length;
  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!complete) return;
    onDone(createEmotionStateCheck(answers as number[], new Date(), `s-${crypto.randomUUID()}`));
  }
  return <form className="check-form" onSubmit={submit} aria-labelledby="sd-form-title">
    <div className="section-head"><h2 id="sd-form-title">지금 이 순간 내 감정에 얼마나 해당하나요?</h2><span className="section-side">{answered} / {sders.items.length}</span></div>
    <p className="small-text">‘이런 감정’은 지금 느끼는 감정을 말해요.</p>
    <ol className="check-questions">
      {sders.items.map((item, index) => <li key={item.id}>
        <fieldset>
          <legend><span>{index + 1}</span>{item.text}</legend>
          <div className="radio-chips">
            {stateEmotionOptions.map((option) => <label key={option.value} className={answers[index] === option.value ? "selected" : ""}>
              <input type="radio" name={item.id} value={option.value} checked={answers[index] === option.value} onChange={() => setAnswers((list) => list.map((value, at) => (at === index ? option.value : value)))} />
              <b>{option.value + 1}</b><small>{option.label}</small>
            </label>)}
          </div>
        </fieldset>
      </li>)}
    </ol>
    <div className="action-row">
      <button type="submit" className="btn btn-primary" disabled={!complete}>{complete ? "저장" : `${sders.items.length - answered}문장 남았어요`}</button>
      {onCancel && <button type="button" className="text-action" onClick={onCancel}>취소</button>}
    </div>
  </form>;
}

/** 하위척도 평균(1–5). 높을수록 지금 그 부분이 어렵다는 뜻이에요. 세로 표시는 지금까지의 평균. */
function SubscaleRows({ point, averages }: { point: EmotionStatePoint; averages: Record<string, number> | null }) {
  return <ol className="result-rows">
    {point.subscales.map((scale) => {
      const meta = metaOf(scale.id);
      const average = averages?.[scale.id];
      return <li key={scale.id} className="result-row single">
        <div>
          <div className="row-head"><h3>{meta.shortName}</h3><span className="row-score">{scale.mean.toFixed(1)}<small>/ 5</small></span></div>
          <p className="row-sub">{meta.description}</p>
          <div className="bar" aria-hidden="true"><span style={{ width: `${Math.max(1, scale.score)}%` }} />{average !== undefined && <i className="bar-ref" style={{ left: `${((average - 1) / 4) * 100}%` }} />}</div>
          <span className="sr-only">{`${meta.name} 평균 ${scale.mean.toFixed(1)} / 5${average !== undefined ? `, 지금까지 평균 ${average.toFixed(1)}` : ""}`}</span>
        </div>
      </li>;
    })}
  </ol>;
}

/** 하위척도마다 한 줄씩, 평균(1–5)이 시간에 따라 움직이는 모습. 마지막 점이 지금이에요. */
function SubscaleSparks({ points }: { points: readonly EmotionStatePoint[] }) {
  const shown = points.slice(-24);
  const x = (index: number) => (shown.length === 1 ? 50 : (index / (shown.length - 1)) * 100);
  const y = (mean: number) => 30 - ((mean - 1) / 4) * 28;
  return <ul className="sparks">
    {stateEmotionMeta.map((meta) => {
      const means = shown.map((point) => point.subscales.find((scale) => scale.id === meta.id)!.mean);
      const last = means[means.length - 1];
      return <li key={meta.id}>
        <span>{meta.shortName}</span>
        <svg viewBox="0 0 100 32" preserveAspectRatio="none" role="img" aria-label={`${meta.shortName} ${means.map((mean, index) => `${shortDate(shown[index].takenAt)} ${mean.toFixed(1)}`).join(", ")}`}>
          <polyline points={means.map((mean, index) => `${x(index).toFixed(1)},${y(mean).toFixed(1)}`).join(" ")} />
        </svg>
        <b>{last.toFixed(1)}</b>
      </li>;
    })}
  </ul>;
}

export function EmotionStateCheckApp() {
  const store = emotionStateStore.useValue();
  const [mode, setMode] = useState<"auto" | "form" | "result">("auto");
  const [confirmDelete, setConfirmDelete] = useState("");
  const go = (next: "form" | "result") => {
    setMode(next);
    window.scrollTo({ top: 0 });
  };
  const checks = store.value;
  const points = useMemo(() => emotionStateTrend(checks), [checks]);
  if (!store.ready) return <p className="sr-only" role="status">저장된 기록을 확인하고 있어요.</p>;

  if (mode === "form" || (mode === "auto" && checks.length === 0)) {
    return <CheckForm onCancel={checks.length > 0 ? () => go("result") : null} onDone={(check) => { emotionStateStore.set(normalizeEmotionStateChecks([check, ...checks])); go("result"); }} />;
  }

  const latest = points[points.length - 1];
  const averages = points.length > 1
    ? Object.fromEntries(stateEmotionMeta.map((meta) => [meta.id, points.reduce((sum, point) => sum + point.subscales.find((scale) => scale.id === meta.id)!.mean, 0) / points.length]))
    : null;
  const sorted = [...latest.subscales].sort((a, b) => a.mean - b.mean);
  const easiest = sorted[0];
  const hardest = sorted[sorted.length - 1];

  return <>
    <section className="score-block" aria-labelledby="sd-now-title">
      <div className="section-head" style={{ paddingBottom: 0 }}><h2 id="sd-now-title" className="type-summary-label">지금의 정서조절 · {dateTime(latest.takenAt)}</h2><button type="button" className="btn btn-secondary" onClick={() => go("form")}>새로 기록하기</button></div>
      <p className="score-line"><strong>{latest.total}</strong><span>/ 105</span></p>
      <dl className="mini-notes">
        <div><dt>지금 잘 되고 있는 부분</dt><dd>{metaOf(easiest.id).shortName} {easiest.mean.toFixed(1)}</dd></div>
        {hardest.mean >= 2.5 && <div><dt>지금 조금 더 버거운 부분</dt><dd>{metaOf(hardest.id).shortName} {hardest.mean.toFixed(1)}</dd></div>}
      </dl>
    </section>

    <section className="result-section" aria-labelledby="sd-scales-title">
      <h2 id="sd-scales-title">네 가지 조절 어려움</h2>
      <SubscaleRows point={latest} averages={averages} />
    </section>

    {points.length > 1 && <section className="result-section" aria-labelledby="sd-trend-title">
      <h2 id="sd-trend-title">변화</h2>
      <SubscaleSparks points={points} />
    </section>}

    <section className="result-section" aria-labelledby="sd-history-title">
      <h2 id="sd-history-title">기록</h2>
      <ul className="history">{[...points].reverse().map((point) => <li key={point.id}>
        <span className="history-date">{dateTime(point.takenAt)}</span>
        <span className="history-score">{point.total}</span>
        {confirmDelete === point.id
          ? <span className="action-row"><button type="button" className="text-action" style={{ color: "var(--danger)" }} onClick={() => { emotionStateStore.set(checks.filter((check) => check.id !== point.id)); setConfirmDelete(""); }}>지우기</button><button type="button" className="text-action quiet" onClick={() => setConfirmDelete("")}>취소</button></span>
          : <button type="button" className="icon-button" aria-label={`${dateTime(point.takenAt)} 기록 지우기`} onClick={() => setConfirmDelete(point.id)}><Icon name="trash" size={17} /></button>}
        <span className="history-note">{point.subscales.map((scale) => `${metaOf(scale.id).shortName} ${scale.mean.toFixed(1)}`).join(" · ")}</span>
      </li>)}</ul>
    </section>
  </>;
}
