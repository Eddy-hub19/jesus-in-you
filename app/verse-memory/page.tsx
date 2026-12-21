import type { Metadata } from "next";
import { VerseMemoryPage } from "@/components/VerseFavorites";
export const metadata: Metadata = { title: "Запоминание Писания — Христос в тебе", description: "Карточки для запоминания Библии с личным прогрессом и избранными стихами." };
export default function Page() { return <VerseMemoryPage />; }
