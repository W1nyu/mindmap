import Link from "next/link";
import { HomeSwitch } from "@/components/home/home-dashboard";
import { MindMap } from "@/components/home/mind-map";

function Landing() {
  return <>
    <section className="home-head" aria-labelledby="home-title">
      <h1 id="home-title">내 마음의 지도</h1>
      <div className="action-row">
        <Link className="btn btn-primary" href="/questions">검사 시작하기</Link>
        <Link className="text-action" href="/results?example=1">예시 결과 보기</Link>
      </div>
    </section>
    <MindMap />
  </>;
}

export default function HomePage() {
  return <HomeSwitch landing={<Landing />} />;
}
