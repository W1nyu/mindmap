import { emotionMeta } from "@/data/emotion";
import type { EmotionProfile } from "@/lib/emotion-analysis";
import { QualityNote } from "./result-frame";

const meta = (id: string) => emotionMeta.find((item) => item.id === id)!;

/** DERS 여섯 영역. 점수가 높을수록 그 영역의 조절이 어렵다는 뜻이며, 낮은 영역은 강점으로 함께 보여줍니다. */
export function EmotionResult({ profile }: { profile: EmotionProfile }) {
  const scales = [...profile.result.scales].sort((a, b) => b.score - a.score);
  return <>
    <QualityNote quality={profile.quality} />
    <section className="result-section" aria-labelledby="emotion-title">
      <div className="section-head"><h2 id="emotion-title">여섯 영역의 조절 어려움</h2><span className="section-side">총점 {profile.total.sum} / {profile.total.max}</span></div>
      <ol className="result-rows">{scales.map((scale) => {
        const item = meta(scale.scale);
        const hard = scale.score >= 50;
        return <li key={scale.scale} className="result-row">
          <div>
            <div className="row-head"><h3>{item.shortName}</h3><span className="row-score">{scale.mean.toFixed(1)}<small>/ 5</small></span></div>
            <p className="row-sub">{item.name}</p>
            <div className="bar" role="img" aria-label={`${item.name} 평균 ${scale.mean.toFixed(1)}점(5점 만점)`}><span style={{ width: `${Math.max(1, scale.score)}%` }} /></div>
          </div>
          <dl className="row-notes"><div><dt>{hard ? "살펴볼 점" : "강점"}</dt><dd>{hard ? item.difficulty : item.strength}</dd></div></dl>
        </li>;
      })}</ol>
    </section>
  </>;
}
