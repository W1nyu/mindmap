import type { Metadata } from "next";
import { CheckInTabs } from "@/components/check-in-tabs";

export const metadata: Metadata = { title: "상태 체크" };

export default function CheckInPage() {
  return <CheckInTabs />;
}
