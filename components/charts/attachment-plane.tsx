import { ATTACHMENT_NORMS } from "@/data/attachment";

const SIZE = 240;
const PAD = { left: 44, top: 14, right: 14, bottom: 40 };
/** 원 척도 1–7을 평면 좌표로 옮깁니다. */
const toX = (mean: number) => PAD.left + ((mean - 1) / 6) * SIZE;
const toY = (mean: number) => PAD.top + ((7 - mean) / 6) * SIZE;

const quadrants = [
  { name: "안정형", low: true, left: true },
  { name: "몰입형", low: false, left: true },
  { name: "거부형", low: true, left: false },
  { name: "두려움형", low: false, left: false },
] as const;

/**
 * 애착불안(세로) × 애착회피(가로) 평면(원 척도 1–7) 위의 나의 위치. 점선은 ECR-R 온라인 표본 평균이며,
 * 네 칸에는 Bartholomew & Horowitz(1991)의 유형 이름을 옅게 적었습니다.
 */
export function AttachmentPlane({ anxiety, avoidance }: { anxiety: number; avoidance: number }) {
  const x = toX(avoidance);
  const y = toY(anxiety);
  return <svg className="attachment-plane" viewBox={`0 0 ${PAD.left + SIZE + PAD.right} ${PAD.top + SIZE + PAD.bottom}`} role="img" aria-label={`애착불안 평균 ${anxiety.toFixed(1)}, 애착회피 평균 ${avoidance.toFixed(1)} (1–7)`}>
    <rect x={PAD.left} y={PAD.top} width={SIZE} height={SIZE} className="plane-bg" />
    {[1, 4, 7].map((tick) => <g key={tick}>
      <text x={toX(tick)} y={PAD.top + SIZE + 14} textAnchor="middle" className="plane-tick">{tick}</text>
      <text x={PAD.left - 6} y={toY(tick) + 3} textAnchor="end" className="plane-tick">{tick}</text>
    </g>)}
    <line x1={toX(ATTACHMENT_NORMS.avoidance)} y1={PAD.top} x2={toX(ATTACHMENT_NORMS.avoidance)} y2={PAD.top + SIZE} className="plane-norm" />
    <line x1={PAD.left} y1={toY(ATTACHMENT_NORMS.anxiety)} x2={PAD.left + SIZE} y2={toY(ATTACHMENT_NORMS.anxiety)} className="plane-norm" />
    {quadrants.map((quadrant) => <text key={quadrant.name} x={quadrant.left ? PAD.left + 8 : PAD.left + SIZE - 8} y={quadrant.low ? PAD.top + SIZE - 10 : PAD.top + 18} textAnchor={quadrant.left ? "start" : "end"} className="plane-quadrant">{quadrant.name}</text>)}
    <text x={PAD.left + SIZE / 2} y={PAD.top + SIZE + 32} textAnchor="middle" className="plane-axis">애착회피 →</text>
    <text x={12} y={PAD.top + SIZE / 2} textAnchor="middle" className="plane-axis" transform={`rotate(-90 12 ${PAD.top + SIZE / 2})`}>애착불안 →</text>
    <circle cx={x} cy={y} r={18} className="plane-halo" />
    <circle cx={x} cy={y} r={8} className="plane-point" />
    <text x={x} y={y - 16} textAnchor="middle" className="plane-label">나</text>
  </svg>;
}
