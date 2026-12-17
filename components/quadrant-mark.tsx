import type { ModuleId } from "@/data/modules";

/** 마음 지도에서 각 검사가 놓이는 사분면. 검사는 색 대신 이 자리로 구분합니다. */
export type Quadrant = "tl" | "tr" | "bl" | "br";
export const moduleQuadrant: Record<ModuleId, Quadrant> = { emotion: "tl", defense: "tr", traits: "bl", attachment: "br" };

/** 중심에서 한 사분면을 채우는 부채꼴(시계 방향). */
const wedges: Record<Quadrant, string> = {
  tl: "M10 10H1.5A8.5 8.5 0 0 1 10 1.5Z",
  tr: "M10 10V1.5A8.5 8.5 0 0 1 18.5 10Z",
  br: "M10 10H18.5A8.5 8.5 0 0 1 10 18.5Z",
  bl: "M10 10V18.5A8.5 8.5 0 0 1 1.5 10Z",
};

export function QuadrantMark({ id, size = 20 }: { id: ModuleId; size?: number }) {
  return <svg className="quad-mark" width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
    <circle cx="10" cy="10" r="8.5" />
    <path d={wedges[moduleQuadrant[id]]} />
  </svg>;
}
