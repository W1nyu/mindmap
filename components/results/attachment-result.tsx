import { AttachmentPlane } from "@/components/charts/attachment-plane";
import { ATTACHMENT_NORMS, attachmentMeta } from "@/data/attachment";
import type { AttachmentProfile } from "@/lib/attachment-analysis";
import { QualityNote } from "./result-frame";

/** 애착불안 × 애착회피 평면 위의 위치와, 두 축을 표본 평균과 견준 해석. */
export function AttachmentResult({ profile }: { profile: AttachmentProfile }) {
  const axes = [
    { meta: attachmentMeta[0], value: profile.anxiety, norm: ATTACHMENT_NORMS.anxiety },
    { meta: attachmentMeta[1], value: profile.avoidance, norm: ATTACHMENT_NORMS.avoidance },
  ];
  return <>
    <QualityNote quality={profile.quality} />
    <section className="result-section" aria-labelledby="plane-title">
      <h2 id="plane-title">가까운 관계 속 나의 위치</h2>
      <div className="plane-wrap">
        <AttachmentPlane anxiety={profile.anxiety.mean} avoidance={profile.avoidance.mean} />
        <ol className="result-rows">{axes.map(({ meta, value, norm }) => <li key={meta.id} className="result-row single">
          <div>
            <div className="row-head"><h3>{meta.name}<small>표본 평균 {norm}</small></h3><span className="row-score">{value.mean.toFixed(1)}<small>/ 7</small></span></div>
            <div className="spectrum-track" role="img" aria-label={`${meta.name} 평균 ${value.mean.toFixed(1)}점(7점 만점), 표본 평균 ${norm}`}>
              <span className="spectrum-ref" style={{ left: `${((norm - 1) / 6) * 100}%` }} />
              <span className="spectrum-dot" style={{ left: `${value.score}%` }} />
            </div>
            <p className="row-body">{value.mean > norm ? meta.high : meta.low}</p>
          </div>
        </li>)}</ol>
      </div>
    </section>
  </>;
}
