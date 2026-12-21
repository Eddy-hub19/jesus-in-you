import type { Metadata } from "next";
import { FavoriteVersesPage } from "@/components/VerseFavorites";
export const metadata: Metadata = { title: "Избранные стихи — Христос в тебе", description: "Личная коллекция любимых мест Писания." };
export default function Page() { return <FavoriteVersesPage />; }
