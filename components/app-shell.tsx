"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { BrandMark } from "@/components/brand-mark";
import { isActivePath, mainNav } from "@/components/navigation";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return <>
    <a className="skip-link" href="#main-content">본문으로 이동</a>
    <header className="site-header">
      <div className="site-header-inner">
        <Link href="/" className="site-brand" aria-label="mindmap 홈"><BrandMark /><span className="site-brand-word">mindmap</span></Link>
        <nav className="site-nav" aria-label="주요 메뉴">
          {mainNav.filter((item) => item.href !== "/").map((item) =>
            <Link key={item.href} href={item.href} aria-current={isActivePath(pathname, item.href) ? "page" : undefined}>{item.label}</Link>)}
        </nav>
      </div>
    </header>
    <main id="main-content" className="site-main" tabIndex={-1}>{children}</main>
  </>;
}
