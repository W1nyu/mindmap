import { DefenseLadder, DmrsHierarchy, TierSummary } from "@/components/charts/defense-charts";
import { defenseMeta, tierMeta } from "@/data/defense-mechanisms";
import { HIGHLIGHT_MIN_SCORE, type DefenseProfile } from "@/lib/defense-analysis";
import { bandLabels, scoreBand } from "@/lib/interpretation";
import { QualityNote } from "./result-frame";

/** 자주 꺼내는 방어: 지켜 주는 것(강점)과 생길 수 있는 비용(어려움)을 나란히. */
function Highlights({ profile }: { profile: DefenseProfile }) {
  const max = profile.result.origin + profile.result.points - 1;
  return <section className="result-section" aria-labelledby="highlight-title">
    <h2 id="highlight-title">자주 꺼내는 방어</h2>
    {profile.highlights.length === 0 ? <p className="plain-text">{HIGHLIGHT_MIN_SCORE}점 이상으로 두드러진 방어기제는 없었어요.</p>
      : <ol className="result-rows">{profile.highlights.map((item) => {
        const meta = defenseMeta(item.defense);
        return <li key={item.defense} className="result-row">
          <div>
            <div className="row-head"><h3>{meta.name}<small>{meta.englishName}</small></h3><span className="row-score">{item.mean.toFixed(1)}<small>/ {max}</small></span></div>
            <p className="row-sub">{tierMeta(item.tier).name} · {bandLabels[scoreBand(item.score)]}{item.closeToPrevious ? " · 앞의 방어와 비슷한 수준" : ""}</p>
            <p className="row-body">{meta.summary}</p>
          </div>
          <dl className="row-notes">
            <div><dt>지켜 주는 것</dt><dd>{meta.protects}</dd></div>
            <div><dt>생길 수 있는 비용</dt><dd>{meta.cost}</dd></div>
          </dl>
        </li>;
      })}</ol>}
  </section>;
}

/** 이미 가진 자원: 성숙한 방어 가운데 기준 이상인 것. */
function Resources({ profile }: { profile: DefenseProfile }) {
  return <section className="result-section" aria-labelledby="resource-title">
    <h2 id="resource-title">이미 가진 자원</h2>
    {profile.resources.length > 0
      ? <ul className="chips">{profile.resources.map((id) => <li key={id}>{defenseMeta(id).name} <b>{profile.result.scales.find((scale) => scale.scale === id)!.mean.toFixed(1)}</b></li>)}</ul>
      : <p className="plain-text">아직 {HIGHLIGHT_MIN_SCORE}점 이상인 성숙한 대처는 없었어요. 부족하다는 뜻이 아니라 앞으로 늘려 갈 여지예요.</p>}
  </section>;
}

export function DefenseResult({ profile }: { profile: DefenseProfile }) {
  return <>
    <QualityNote quality={profile.quality} />
    <Highlights profile={profile} />
    <Resources profile={profile} />
    <TierSummary profile={profile} />
    <DefenseLadder profile={profile} />
    <DmrsHierarchy profile={profile} />
  </>;
}
