import Link from "next/link";
import { moduleQuadrant } from "@/components/quadrant-mark";
import { attachmentMeta } from "@/data/attachment";
import { defenseTiers } from "@/data/defense-mechanisms";
import { emotionMeta } from "@/data/emotion";
import { assessmentModules, moduleIds, type ModuleId } from "@/data/modules";
import { traitMeta } from "@/data/traits";

/** 각 검사가 재는 지표: 지도 위의 지명처럼 사분면 안에 적습니다. */
const places: Record<ModuleId, readonly string[]> = {
  emotion: emotionMeta.map((item) => item.shortName),
  defense: defenseTiers.map((item) => item.name),
  traits: traitMeta.map((item) => item.shortName),
  attachment: attachmentMeta.map((item) => item.shortName),
};

/** 사분면 하나의 상태. 없으면 아직 시작하지 않은 검사로 그립니다. */
export type MapRegion =
  | { kind: "partial"; answered: number; total: number; href: string }
  | { kind: "done"; typeName: string; href: string };

/**
 * 마음 지도: 가운데의 나를 등고선 세 겹이 두르고, 네 검사가 사분면 하나씩을 차지합니다.
 * 마친 검사는 그 사분면에 지금의 유형을 나의 위치 점과 함께 적습니다.
 */
export function MindMap({ regions = {} }: { regions?: Partial<Record<ModuleId, MapRegion>> }) {
  return <nav className="mind-map" aria-label="네 검사">
    <div className="mm-rings" aria-hidden="true"><i /><i /><i /></div>
    {moduleIds.map((id) => {
      const assessment = assessmentModules[id];
      const region = regions[id];
      const brief = assessment.forms.brief;
      return <Link key={id} href={region?.href ?? `/questions/${id}`} className={`mm-quad ${moduleQuadrant[id]}`}>
        <span className="mm-name">{assessment.title}</span>
        {region?.kind === "done" ? <><span className="mm-state"><i className="here-dot" aria-hidden="true" />{region.typeName}</span><span className="mm-meta">결과 보기</span></>
          : region?.kind === "partial" ? <><span className="mm-state partial">{region.answered} / {region.total} 응답</span><span className="mm-meta">이어서 하기</span></>
          : <>
            <ul className="mm-places">{places[id].map((name) => <li key={name}>{name}</li>)}</ul>
            <span className="mm-meta">{brief.instrument.items.length}문항 · 약 {brief.estimatedMinutes}분</span>
          </>}
      </Link>;
    })}
    <div className="mm-me" aria-hidden="true"><span>나</span></div>
  </nav>;
}
