import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { AppShell } from "@/components/app-shell";
import { ServiceWorker } from "@/components/service-worker";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "mindmap · 내 마음의 지도", template: "%s · mindmap" },
  description: "정서조절, 방어기제, 성격 5요인, 성인 애착을 공인 심리 척도로 살펴보는 마음 지도.",
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  colorScheme: "light",
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="ko">
    <head>
      {/* 오픈 폰트 Pretendard. 받지 못하면 시스템 폰트로 보입니다. */}
      <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="" />
      <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css" />
    </head>
    <body><ServiceWorker /><AppShell>{children}</AppShell></body>
  </html>;
}
