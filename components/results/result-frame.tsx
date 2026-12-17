"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Icon } from "@/components/icon";
import { QuadrantMark } from "@/components/quadrant-mark";
import { assessmentModules, formLabels, type FormId, type ModuleId } from "@/data/modules";
import { moduleStores } from "@/lib/module-stores";
import type { ResponseQuality } from "@/types/assessment";

export function ResultEmptyState({ id, failed }: { id: ModuleId; failed: boolean }) {
  const assessment = assessmentModules[id];
  return <section className="empty-result" aria-labelledby="empty-title">
    <h1 id="empty-title">{assessment.title}</h1>
    {failed && <p>저장된 응답을 읽지 못했어요. 다시 응답해 주세요.</p>}
    <div className="action-row">
      <Link href={`/questions/${id}`} className="btn btn-primary">검사 시작하기</Link>
      <Link href={`/results/${id}?example=1`} className="text-action">예시 결과 보기</Link>
    </div>
  </section>;
}

export function QualityNote({ quality }: { quality: ResponseQuality }) {
  const notes = [
    quality.allIdentical && "모든 문항에 같은 답을 골랐어요. 문항 간 차이가 드러나지 않아 결과를 해석하기 어려울 수 있어요.",
    quality.highAgreement && "대부분의 문항에 가장 높은 쪽으로 답했어요. 전반적으로 높게 답하는 응답 스타일이 점수를 함께 올렸을 수 있어요.",
    quality.lowAgreement && "대부분의 문항에 동의하지 않았어요. 전반적으로 낮게 답하는 응답 스타일이 점수를 함께 낮췄을 수 있어요.",
    quality.inconsistentReverse && `같은 내용을 반대 방향으로 물은 문항에 비슷하게 답한 경우가 많았어요(불일치 지수 ${quality.reverseGap?.toFixed(2)}, 0–1). 문항을 빠르게 읽었거나, 상황에 따라 양쪽 모두 맞다고 느꼈을 수 있어요.`,
  ].filter(Boolean) as string[];
  if (notes.length === 0) return null;
  return <div className="notice" role="note"><Icon name="spark" size={17} /><div><strong>응답 패턴</strong>{notes.map((note) => <p key={note}>{note}</p>)}</div></div>;
}

/** 검사 결과 화면의 머리말과 응답 수정·삭제 동작입니다. */
export function ResultFrame({ id, form, example, switcher, storageAvailable, hero, children }: {
  id: ModuleId;
  form: FormId;
  example: boolean;
  switcher: ReactNode;
  storageAvailable: boolean;
  /** 머리말 아래 유형 요약 */
  hero?: ReactNode;
  children: ReactNode;
}) {
  const [confirmReset, setConfirmReset] = useState(false);
  const assessment = assessmentModules[id];
  return <>
    <header className="result-head">
      <Link href={`/results${example ? "?example=1" : ""}`} className="back-link no-print"><Icon name="chevron" size={16} style={{ transform: "rotate(180deg)" }} />전체 결과</Link>
      <div className="result-title"><QuadrantMark id={id} size={26} /><h1>{assessment.title}</h1>{example && <span className="tag">예시 응답</span>}</div>
      <p className="result-meta"><span>{formLabels[form]} · {assessment.forms[form].name}</span>{switcher}</p>
    </header>
    {!example && !storageAvailable && <p className="storage-warning" role="status">저장할 수 없는 환경이라 새로고침하면 응답과 결과가 사라져요.</p>}
    {hero}
    {children}
    <div className="result-end no-print">
      <div className="action-row">
        <Link className="btn btn-secondary" href={`/questions/${id}?form=${form}`}>{example ? "직접 검사하기" : "응답 수정하기"}</Link>
        {!example && <button type="button" className="text-action quiet" onClick={() => setConfirmReset(true)}>이 {formLabels[form]} 응답 삭제</button>}
      </div>
      {confirmReset && <div className="confirm-box" role="group" aria-label="응답과 결과 삭제 확인">
        <p>{assessment.title} {formLabels[form]} 응답과 결과를 지울까요?</p>
        <div className="action-row">
          <button type="button" className="btn btn-danger" onClick={() => { moduleStores[id][form].clear(); setConfirmReset(false); }}>삭제</button>
          <button type="button" className="text-action" onClick={() => setConfirmReset(false)}>취소</button>
        </div>
      </div>}
    </div>
  </>;
}
