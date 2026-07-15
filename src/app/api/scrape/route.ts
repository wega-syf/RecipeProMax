import { NextRequest, NextResponse } from "next/server";
import { scrapeRecipeFromUrl } from "@/lib/ai";
import { createRecipe } from "@/lib/repo";
import { recipeInputSchema, type RecipeInput } from "@/lib/schemas";
import { saveImageFromUrl } from "@/lib/images";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const url = body?.url as string | undefined;
  const autoSave = body?.autoSave === true;
  const lang = (body?.lang as "en" | "id") || "en";

  if (!url) {
    return NextResponse.json({ error: "URL is required" }, { status: 400 });
  }

  try {
    const draft = await scrapeRecipeFromUrl(url, lang);

    if (autoSave) {
      const input: RecipeInput = {
        title: draft.title,
        description: draft.description,
        imagePath: null,
        sourceImageUrl: draft.sourceImageUrl,
        servings: draft.servings,
        prepTime: draft.prepTime,
        cookTime: draft.cookTime,
        difficulty: draft.difficulty,
        cuisine: draft.cuisine,
        rating: draft.rating,
        sourceUrl: draft.sourceUrl,
        nutrition: draft.nutrition,
        tags: draft.tags,
        country: draft.country,
        isInspired: draft.isInspired,
        inspiredByCountry: draft.inspiredByCountry,
        isFavorite: false,
        ingredients: draft.ingredients,
        steps: draft.steps,
      };
      const parsed = recipeInputSchema.parse(input);
      if (parsed.sourceImageUrl) {
        const local = await saveImageFromUrl(parsed.sourceImageUrl);
        if (local) parsed.imagePath = local;
      }
      const recipe = createRecipe(parsed);
      return NextResponse.json(recipe, { status: 201 });
    }

    return NextResponse.json({ draft });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Failed to scrape recipe";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
