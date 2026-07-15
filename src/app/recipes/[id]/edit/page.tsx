import { notFound } from "next/navigation";
import { getRecipe } from "@/lib/repo";
import { Navbar } from "@/components/Navbar";
import { RecipeForm } from "@/components/RecipeForm";
import { EditRecipeContent } from "@/components/EditRecipeContent";
import type { RecipeInput } from "@/lib/schemas";

export default async function EditRecipePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const recipe = getRecipe(id);
  if (!recipe) notFound();

  const initialData: Partial<RecipeInput> = {
    title: recipe.title,
    description: recipe.description,
    imagePath: recipe.imagePath,
    sourceImageUrl: recipe.sourceImageUrl,
    servings: recipe.servings,
    prepTime: recipe.prepTime,
    cookTime: recipe.cookTime,
    difficulty: recipe.difficulty,
    cuisine: recipe.cuisine,
    rating: recipe.rating,
    sourceUrl: recipe.sourceUrl,
    nutrition: recipe.nutrition,
    tags: recipe.tags,
    country: recipe.country,
    isInspired: recipe.isInspired,
    inspiredByCountry: recipe.inspiredByCountry,
    isFavorite: recipe.isFavorite,
    ingredients: recipe.ingredients,
    steps: recipe.steps,
  };

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-6">
        <EditRecipeContent initialData={initialData} recipeId={recipe.id} />
      </main>
    </>
  );
}
