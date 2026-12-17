import { dmrsLevels } from "@/data/defense-levels";
import { defenseMeta, tierMeta } from "@/data/defense-mechanisms";
import type { DefenseProfile } from "@/lib/defense-analysis";
import { dmrsProfile } from "@/lib/defense-levels";
import { bandLabels, scoreBand } from "@/lib/interpretation";
import type { DefenseTierId } from "@/types/defense";

const tierClass = (tier: DefenseTierId) => `tier-${tier}`;

/** 세 스타일의 평균과 상대 구성비(합 100) 막대. 색 외에 이름과 수치를 항상 함께 적습니다. */
export function TierSummary({ profile }: { profile: DefenseProfile }) {
  const max = profile.result.origin + profile.result.points - 1;
  return <section className="result-section" aria-labelledby="tier-title">
    <h2 id="tier-title">세 가지 방어 스타일</h2>
    {profile.composition && <div className="composition">
      <div className="composition-bar" role="img" aria-label={`상대 비중: ${profile.composition.map((item) => `${tierMeta(item.tier).name} ${item.share}%`).join(", ")}`}>
        {profile.composition.filter((item) => item.share > 0).map((item) => <span key={item.tier} className={tierClass(item.tier)} style={{ flexGrow: item.share }}>{item.share >= 12 ? `${item.share}%` : ""}</span>)}
      </div>
      <ul className="legend">{profile.composition.map((item) => <li key={item.tier} className={tierClass(item.tier)}><i aria-hidden="true" />{tierMeta(item.tier).name} {item.share}%</li>)}</ul>
    </div>}
    <ol className="result-rows" style={{ marginTop: 20 }}>{profile.tiers.map((tier) => {
      const meta = tierMeta(tier.tier);
      return <li key={tier.tier} className="result-row">
        <div>
          <div className="row-head"><h3>{meta.name}<small>{meta.academicName}</small></h3><span className="row-score">{tier.mean.toFixed(1)}<small>/ {max}</small></span></div>
          <div className="bar" aria-hidden="true"><span style={{ width: `${Math.max(1, tier.score)}%` }} /></div>
          <p className="row-sub" style={{ marginTop: 12 }}>{tier.defenses.map((id) => defenseMeta(id).name).join(" · ")}</p>
        </div>
        <p className="row-body" style={{ marginTop: 0 }}>{meta.description}</p>
      </li>;
    })}</ol>
  </section>;
}

/** 방어기제를 스타일별로 묶은 사다리. 스타일 안에서는 점수 내림차순(동점은 기본 순서)입니다. */
export function DefenseLadder({ profile }: { profile: DefenseProfile }) {
  return <section className="result-section" aria-labelledby="ladder-title">
    <h2 id="ladder-title">{profile.result.scales.length}가지 방어기제</h2>
    {profile.tiers.map((tier) => {
      const rows = profile.result.scales.filter((scale) => tier.defenses.includes(scale.scale))
        .map((scale, index) => ({ scale, index })).sort((a, b) => b.scale.score - a.scale.score || a.index - b.index).map(({ scale }) => scale);
      return <div key={tier.tier} className="ladder-group">
        <h3>{tierMeta(tier.tier).name} <small>{tier.mean.toFixed(1)}</small></h3>
        <ul className="ladder-rows">{rows.map((scale) => {
          const meta = defenseMeta(scale.scale);
          const band = bandLabels[scoreBand(scale.score)];
          return <li key={scale.scale}>
            <span>{meta.name}</span>
            <span className="bar" aria-hidden="true"><span style={{ width: `${Math.max(1, scale.score)}%` }} /></span>
            <span className="ladder-value">{scale.mean.toFixed(1)}<small>{band}</small></span>
            <span className="sr-only">{`${meta.name} 평균 ${scale.mean.toFixed(1)}, ${band}`}</span>
          </li>;
        })}</ul>
      </div>;
    })}
  </section>;
}

/** DMRS 7단계 위계(위가 7, 고적응). 막대는 전체 방어 점수 중 그 단계의 몫, 칩은 그 단계의 방어와 점수입니다. */
export function DmrsHierarchy({ profile }: { profile: DefenseProfile }) {
  const dmrs = dmrsProfile(profile.result.scales);
  const metaOf = new Map(dmrsLevels.map((meta) => [meta.level, meta]));
  const top = [...dmrs.levels].filter((level) => level.measured).sort((a, b) => b.share - a.share || b.level - a.level)[0];
  return <section className="result-section" aria-labelledby="dmrs-title">
    <h2 id="dmrs-title">방어 위계 7단계</h2>
    {dmrs.index !== null && top && <p className="dmrs-summary"><span>전반 방어 기능(ODF)</span><strong>{dmrs.index.toFixed(2)}</strong><span>/ 7 · 가장 큰 몫은 {top.level}단계 {metaOf.get(top.level)!.name}({top.share}%)</span></p>}
    <ol className="dmrs-levels">
      {dmrs.levels.map((level) => {
        const meta = metaOf.get(level.level)!;
        return <li key={level.level} className={`dmrs-level ${level.measured ? "" : "unmeasured"}`}>
          <span className="dmrs-badge" aria-hidden="true">{level.level}</span>
          <div>
            <h3>{meta.name}<small>{meta.academicName}</small></h3>
            {level.measured && <span className="bar" aria-hidden="true"><span style={{ width: `${Math.max(1, level.share)}%` }} /></span>}
          </div>
          <div className="dmrs-value">{level.measured ? <>{level.share}%<small>평균 {level.score}</small></> : <small>묻지 않음</small>}</div>
          {level.measured && <ul className="chips">{[...level.defenses].sort((a, b) => b.score - a.score).map((item) => <li key={item.defense}>{defenseMeta(item.defense).name} <b>{item.score}</b></li>)}</ul>}
          <span className="sr-only">{level.measured ? `${level.level}단계 ${meta.name}: 전체 몫 ${level.share}%, 평균 ${level.score}점` : `${level.level}단계 ${meta.name}: 이 검사지에서 묻지 않는 단계`}</span>
        </li>;
      })}
    </ol>
  </section>;
}
