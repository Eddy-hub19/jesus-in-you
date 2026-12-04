import { NextResponse } from "next/server"
import { getQuizzes } from "@/lib/quizzes"

// Публичный список викторин для игры в браузере. Кэшируется на минуту; после сохранения в админке сбрасывается.
export async function GET() {
  return NextResponse.json(await getQuizzes(), { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } })
}
