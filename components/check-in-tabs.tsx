"use client";

import { useState } from "react";
import { EmotionStateCheckApp } from "@/components/emotion-state/emotion-state-check";
import { WellbeingCheckApp } from "@/components/wellbeing/wellbeing-check";

const tabs = [
  { id: "wellbeing", label: "오늘의 웰빙", scale: "WHO-5" },
  { id: "emotion", label: "지금의 정서조절", scale: "S-DERS" },
] as const;

export function CheckInTabs() {
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("wellbeing");
  return <>
    <header className="page-head">
      <h1>상태 체크</h1>
    </header>
    <div className="tabs" role="group" aria-label="체크 종류" style={{ marginTop: 24 }}>{tabs.map((item) => <button key={item.id} type="button" aria-pressed={tab === item.id} onClick={() => setTab(item.id)}>
      {item.label}<small>{item.scale}</small>
    </button>)}</div>
    {tab === "wellbeing" ? <WellbeingCheckApp /> : <EmotionStateCheckApp />}
  </>;
}
