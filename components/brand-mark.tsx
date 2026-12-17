/** mindmap 로고: 네 사분면으로 나뉜 원(네 검사)과 가운데 찍힌 나의 위치. */
export function BrandMark({ size = 24 }: { size?: number }) {
  return <svg className="site-mark" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="11" fill="var(--text)" />
    <path d="M12 0v24M0 12h24" stroke="var(--bg)" strokeWidth="1.6" />
    <circle cx="12" cy="12" r="4.2" fill="var(--here)" stroke="var(--bg)" strokeWidth="2" />
  </svg>;
}
