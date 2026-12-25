import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Школа для новообращённых",
  description: "Восемь бесплатных уроков о следовании Иисусу Христу, с библейскими заданиями, молитвами и сохранением прогресса.",
  alternates: { canonical: "/discipleship" },
};

export default function DiscipleshipLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
