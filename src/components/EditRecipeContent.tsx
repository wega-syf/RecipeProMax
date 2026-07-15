"use client";

import { RecipeForm } from "@/components/RecipeForm";
import { useApp } from "@/components/AppProvider";
import type { RecipeInput } from "@/lib/schemas";

export function EditRecipeContent({
  initialData,
  recipeId,
}: {
  initialData: Partial<RecipeInput>;
  recipeId: string;
}) {
  const { t } = useApp();
  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight mb-6">{t("editRecipe")}</h1>
      <RecipeForm initialData={initialData} recipeId={recipeId} />
    </>
  );
}
