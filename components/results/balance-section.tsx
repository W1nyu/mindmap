import { assessmentModules } from "@/data/modules";
import { strengthsAndCare } from "@/lib/balance";
import type { ModuleResults } from "@/lib/integration";

const sourceName = (source: string) => (source === "cross" ? "검사 사이의 연결" : assessmentModules[source as keyof typeof assessmentModules].title);

/** 강점과 살펴볼 점을 같은 무게로 나란히 보여줍니다. */
export function BalanceSection({ results }: { results: ModuleResults }) {
  const { strengths, care } = strengthsAndCare(results);
  if (strengths.length === 0 && care.length === 0) return null;
  const column = (title: string, items: typeof strengths, empty: string) => <div>
    <h3>{title}</h3>
    {items.length ? <ul>{items.slice(0, 3).map((item) => <li key={item.id}><strong>{item.title}</strong><p>{item.text}</p><small>{sourceName(item.source)}</small></li>)}</ul>
      : <p className="plain-text" style={{ paddingTop: 16 }}>{empty}</p>}
  </div>;
  return <section className="result-section" aria-labelledby="balance-title">
    <h2 id="balance-title">강점과 살펴볼 점</h2>
    <div className="balance">
      {column("강점", strengths, "검사를 더 마치면 이곳이 채워져요.")}
      {column("살펴볼 점", care, "지금 응답에서는 특별히 눈에 띄는 부담 신호가 없어요.")}
    </div>
  </section>;
}
