import { NextResponse } from "next/server"
import { getQuizzes } from "@/lib/quizzes"

export async function GET() {
  return NextResponse.json(await getQuizzes(), { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } })
}
