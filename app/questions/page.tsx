import type { Metadata } from "next";
import { ModuleHub } from "@/components/module-hub";

export const metadata: Metadata = { title: "검사" };

export default function QuestionsPage() {
  return <>
    <header className="page-head"><h1>검사</h1></header>
    <ModuleHub />
  </>;
}
