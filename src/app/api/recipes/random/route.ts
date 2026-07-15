import { NextRequest, NextResponse } from "next/server";
import { randomRecipe } from "@/lib/repo";

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const q = params.get("q") || undefined;
  const tagsParam = params.get("tags");
  const tags = tagsParam ? tagsParam.split(",").filter(Boolean) : undefined;
  const country = params.get("country") || undefined;
  const inspiredOnly = params.get("inspiredOnly") === "true";
  const favoritesOnly = params.get("favoritesOnly") === "true";

  const recipe = randomRecipe({ q, tags, country, inspiredOnly, favoritesOnly });
  if (!recipe) return NextResponse.json({ error: "No recipes found" }, { status: 404 });
  return NextResponse.json(recipe);
}
