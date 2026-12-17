"use client";

import Link from "next/link";
import { assessmentModules, formLabels, type FormId, type ModuleId } from "@/data/modules";
import { typeCard } from "@/lib/profile-types";
import { AttachmentResult } from "./attachment-result";
import { DefenseResult } from "./defense-result";
import { EmotionResult } from "./emotion-result";
import { ResultEmptyState, ResultFrame } from "./result-frame";
import { TraitResult } from "./trait-result";
import { TypeSummary } from "./type-card";
import { useModuleResult } from "./use-module-result";

export function ModuleResultView({ id, example, form }: { id: ModuleId; example: boolean; form?: FormId }) {
  const { ready, states, result, failed } = useModuleResult(id, example, form);
  if (!example && !ready) return <p role="status" className="sr-only">응답을 확인하고 있어요.</p>;
  if (!result) return <ResultEmptyState id={id} failed={failed || states.brief.invalidSavedSession || states.deep.invalidSavedSession} />;
  const assessment = assessmentModules[id];
  const other = result.form === "brief" ? "deep" : "brief";
  const otherDone = !example && Boolean(states[other].session?.completed);
  return <ResultFrame id={id} form={result.form} example={example}
    switcher={otherDone ? <Link className="text-action" href={`/results/${id}?form=${other}`}>{formLabels[other]} 결과</Link>
      : !example ? <Link className="text-action" href={`/questions/${id}?form=${other}`}>{formLabels[other]} {assessment.forms[other].instrument.items.length}문항</Link> : null}
    storageAvailable={states[result.form].storageAvailable}
    hero={<TypeSummary card={typeCard(result)} />}>
    {result.module === "emotion" && <EmotionResult profile={result.profile} />}
    {result.module === "defense" && <DefenseResult profile={result.profile} />}
    {result.module === "traits" && <TraitResult profile={result.profile} />}
    {result.module === "attachment" && <AttachmentResult profile={result.profile} />}
  </ResultFrame>;
}
