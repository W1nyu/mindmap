import Link from "next/link";

export default function NotFound() {
  return <section className="empty-result" aria-labelledby="not-found-title">
    <h1 id="not-found-title">없는 페이지예요</h1>
    <div className="action-row">
      <Link href="/" className="btn btn-primary">홈으로</Link>
      <Link href="/questions" className="text-action">검사</Link>
    </div>
  </section>;
}
