import { traitMeta } from "@/data/traits";
import type { TraitProfile } from "@/lib/trait-analysis";
import { HIGH_LEANING_MIN, LOW_LEANING_MAX } from "@/lib/trait-analysis";
import type { TraitLeaning } from "@/types/traits";
import { QualityNote } from "./result-frame";

const meta = (id: string) => traitMeta.find((item) => item.id === id)!;

function leaningText(leaning: TraitLeaning, low: string, high: string) {
  if (leaning === "low") return `‘${low}’ 쪽으로 기우는 편이에요.`;
  if (leaning === "high") return `‘${high}’ 쪽으로 기우는 편이에요.`;
  return "상황에 따라 양쪽을 오가는 편이에요.";
}

/**
 * 다섯 성향을 한 줄씩: 왼쪽은 양극 스펙트럼 위 나의 위치, 오른쪽은 강점과 살펴볼 점.
 * 가운데 구간(38–62)은 옅은 띠로만 두고 어느 쪽 끝도 강조하지 않습니다.
 */
export function TraitResult({ profile }: { profile: TraitProfile }) {
  return <>
    <QualityNote quality={profile.quality} />
    <section className="result-section" aria-labelledby="trait-title">
      <h2 id="trait-title">다섯 가지 성향</h2>
      <ol className="result-rows">{profile.leanings.map((item) => {
        const trait = meta(item.trait);
        const leaning = leaningText(item.leaning, trait.lowPole, trait.highPole);
        const strength = item.leaning === "low" ? trait.lowStrength : item.leaning === "high" ? trait.highStrength : `${trait.lowStrength}, 그리고 ${trait.highStrength}을(를) 상황에 맞게 오갈 수 있어요`;
        const challenge = item.leaning === "low" ? trait.lowChallenge : item.leaning === "high" ? trait.highChallenge : "어느 쪽이 더 편한지 스스로도 헷갈리거나, 상황마다 에너지가 다르게 들 수 있어요.";
        const facets = profile.facets.filter((facet) => facet.domain === item.trait);
        return <li key={item.trait} className="result-row">
          <div>
            <div className="row-head"><h3>{trait.name}</h3><span className="row-score">{item.mean.toFixed(1)}<small>/ 5</small></span></div>
            <div className="spectrum-track" role="img" aria-label={`${trait.name} ${item.mean.toFixed(1)}점(5점 만점). ${trait.lowPole}에서 ${trait.highPole} 사이, ${leaning}`}>
              <span className="spectrum-mid" style={{ left: `${LOW_LEANING_MAX + 1}%`, width: `${HIGH_LEANING_MIN - LOW_LEANING_MAX - 2}%` }} />
              <span className="spectrum-dot" style={{ left: `${item.score}%` }} />
            </div>
            <div className="spectrum-poles" aria-hidden="true"><span>{trait.lowPole}</span><span>{trait.highPole}</span></div>
            <p className="row-text">{leaning}</p>
            {facets.length > 0 && <ul className="facet-rows" aria-label={`${trait.name} 하위 측면`}>{facets.map((facet) => <li key={facet.id}>
              <span>{facet.name}</span><span className="facet-bar" aria-hidden="true"><span style={{ width: `${Math.max(2, facet.score)}%` }} /></span><b>{facet.mean.toFixed(1)}</b>
            </li>)}</ul>}
          </div>
          <dl className="row-notes">
            <div><dt>강점</dt><dd>{strength}</dd></div>
            <div><dt>살펴볼 점</dt><dd>{challenge}</dd></div>
          </dl>
        </li>;
      })}</ol>
    </section>
  </>;
}
