import { NextRequest, NextResponse } from "next/server";
import { listRecipes, createRecipe, getAllTags, getAllCountries } from "@/lib/repo";
import { recipeInputSchema } from "@/lib/schemas";
import { saveImageFromUrl } from "@/lib/images";

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const q = params.get("q") || undefined;
  const tagsParam = params.get("tags");
  const tags = tagsParam ? tagsParam.split(",").filter(Boolean) : undefined;
  const country = params.get("country") || undefined;
  const inspiredOnly = params.get("inspiredOnly") === "true";
  const favoritesOnly = params.get("favoritesOnly") === "true";

  const recipes = listRecipes({ q, tags, country, inspiredOnly, favoritesOnly });
  return NextResponse.json({
    recipes,
    allTags: getAllTags(),
    allCountries: getAllCountries(),
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = recipeInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const input = parsed.data;

  // If a sourceImageUrl is provided and no imagePath yet, download it
  if (input.sourceImageUrl && !input.imagePath) {
    const local = await saveImageFromUrl(input.sourceImageUrl);
    if (local) input.imagePath = local;
  }

  const recipe = createRecipe(input);
  return NextResponse.json(recipe, { status: 201 });
}
