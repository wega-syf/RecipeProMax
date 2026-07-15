import { NextRequest, NextResponse } from "next/server";
import { searchRecipes } from "@/lib/ai";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const query = body?.query as string | undefined;
  const lang = (body?.lang as "en" | "id") || "en";

  if (!query) {
    return NextResponse.json({ error: "Query is required" }, { status: 400 });
  }

  try {
    const suggestions = await searchRecipes(query, lang);
    return NextResponse.json({ suggestions });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "AI search failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
