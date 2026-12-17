"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LikertInput } from "@/components/likert-input";
import { useBooleanPreference } from "@/components/use-preference";
import { assessmentModules, type FormId, type ModuleId } from "@/data/modules";
import { isLikertValue, scoreLikertInstrument } from "@/lib/likert-engine";
import { moduleStores } from "@/lib/module-stores";
import { createInstrumentSession, instrumentResponses } from "@/lib/session";

export function Questionnaire({ moduleId, form }: { moduleId: ModuleId; form: FormId }) {
  const assessment = assessmentModules[moduleId];
  const { instrument, hint } = assessment.forms[form];
  const store = moduleStores[moduleId][form];
  const items = instrument.items;
  const router = useRouter();
  const state = store.useSession();
  const [reviewing, setReviewing] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [autoAdvance, setAutoAdvance] = useBooleanPreference("selfmap.pref.autoAdvance", true);
  const [error, setError] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);

  const session = state.session ?? createInstrumentSession(instrument);
  const question = items[session.currentQuestionIndex];
  const selected = session.answers[question.id];
  const answeredCount = instrumentResponses(instrument, session).length;
  const complete = answeredCount === items.length;
  const isLast = session.currentQuestionIndex === items.length - 1;

  function focusHeading() {
    requestAnimationFrame(() => headingRef.current?.focus());
  }

  function goTo(index: number) {
    store.save({ ...session, currentQuestionIndex: index });
    setReviewing(false);
    setError("");
    focusHeading();
  }

  function answer(value: number) {
    if (!isLikertValue(value, instrument.points)) return;
    const answers = { ...session.answers, [question.id]: value };
    const advance = autoAdvance && !isLast;
    store.save({ ...session, answers, completed: false, currentQuestionIndex: advance ? session.currentQuestionIndex + 1 : session.currentQuestionIndex });
    setError("");
    if (advance) focusHeading();
  }

  function next() {
    if (!isLast) goTo(session.currentQuestionIndex + 1);
    else {
      setReviewing(true);
      focusHeading();
    }
  }

  function submit() {
    try {
      scoreLikertInstrument(instrument, instrumentResponses(instrument, session));
      store.save({ ...session, completed: true });
      router.push(`/results/${moduleId}?form=${form}`);
    } catch {
      setError(`${items.length}개 문항에 모두 응답한 뒤 결과를 볼 수 있어요.`);
    }
  }

  // 숫자 키 1–(선택지 수)로 응답, Enter로 다음 문항. 입력란·버튼에서 누른 키는 기본 동작을 지킵니다.
  const keyHandler = useRef<(event: KeyboardEvent) => void>(() => {});
  useEffect(() => {
    keyHandler.current = (event: KeyboardEvent) => {
      if (reviewing || confirmReset || event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "TEXTAREA" || target.tagName === "BUTTON" || target.tagName === "A" || (target.tagName === "INPUT" && (target as HTMLInputElement).type !== "radio"))) return;
      const value = Number(event.key) - instrument.origin;
      if (/^[0-9]$/.test(event.key) && value >= 0 && value < instrument.points) {
        event.preventDefault();
        answer(value);
      } else if (event.key === "Enter" && selected !== undefined) {
        event.preventDefault();
        next();
      }
    };
  });
  useEffect(() => {
    const listener = (event: KeyboardEvent) => keyHandler.current(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  if (!state.ready) return <p className="sr-only" role="status">저장된 응답을 확인하고 있어요.</p>;
  const display = (value: number | undefined) => (value === undefined ? "—" : String(value + instrument.origin));

  return <>
    {!state.storageAvailable && <p className="alert" role="status" style={{ marginTop: 24 }}>저장할 수 없는 환경이라 새로고침하면 응답이 사라져요.</p>}
    {state.invalidSavedSession && <p className="alert" role="status" style={{ marginTop: 24 }}>저장된 응답의 형식이 달라 복원하지 않았어요. 처음부터 응답해 주세요.</p>}
    <div className="q-progress" role="progressbar" aria-label="응답 진행률" aria-valuemin={0} aria-valuemax={items.length} aria-valuenow={answeredCount}><span style={{ width: `${answeredCount / items.length * 100}%` }} /></div>
    <div className="q-count"><span>{reviewing ? "응답 확인" : `${session.currentQuestionIndex + 1} / ${items.length}`}</span><span>{answeredCount}개 응답</span></div>
    {reviewing ? <>
      <h2 ref={headingRef} tabIndex={-1} className="q-text">응답 확인</h2>
      <div className="review-grid" aria-label="문항별 응답">{items.map((item, index) => <button key={item.id} type="button" onClick={() => goTo(index)} aria-label={`${index + 1}번 문항 수정, 응답 ${display(session.answers[item.id])}`}><span>{index + 1}번</span><strong>{display(session.answers[item.id])}</strong></button>)}</div>
      <div className="q-nav"><button type="button" className="text-action" onClick={() => goTo(session.currentQuestionIndex)}>문항으로</button><button type="button" className="btn btn-primary" disabled={!complete} onClick={submit}>결과 보기</button></div>
    </> : <>
      <p className="q-hint" id="question-hint">{hint ?? assessment.questionHint}</p>
      <h2 ref={headingRef} tabIndex={-1} id="question-label" className="q-text">{question.text}</h2>
      <div aria-labelledby="question-label"><LikertInput key={question.id} questionId={question.id} options={instrument.options} origin={instrument.origin} value={selected} onChange={answer} /></div>
      <div className="q-nav"><button type="button" className="text-action" disabled={session.currentQuestionIndex === 0} onClick={() => goTo(session.currentQuestionIndex - 1)}>이전</button><button type="button" className="btn btn-primary" disabled={selected === undefined} onClick={next}>{isLast ? "응답 확인" : "다음"}</button></div>
    </>}
    {error && <p className="alert" role="alert" style={{ marginTop: 16 }}>{error}</p>}
    <div className="q-tools">
      <label className="toggle"><input type="checkbox" checked={autoAdvance} onChange={(event) => setAutoAdvance(event.target.checked)} />고르면 바로 다음 문항</label>
      {complete && !reviewing && <button type="button" className="text-action quiet" onClick={() => setReviewing(true)}>전체 응답 확인</button>}
      <button type="button" className="text-action quiet" onClick={() => setConfirmReset(true)}>응답 삭제</button>
    </div>
    {confirmReset && <div className="confirm-box" role="group" aria-label="응답 삭제 확인"><p>이 검사의 응답을 모두 지우고 처음부터 시작할까요?</p><div className="action-row"><button type="button" className="btn btn-danger" onClick={() => {
      store.clear(); setReviewing(false); setConfirmReset(false); setError("");
    }}>삭제하고 다시 시작</button><button type="button" className="text-action" onClick={() => setConfirmReset(false)}>계속 응답하기</button></div></div>}
  </>;
}
