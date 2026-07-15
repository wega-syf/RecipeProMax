"use client";

import { Suspense } from "react";
import { Navbar } from "@/components/Navbar";
import { RecipeFormNew } from "@/components/RecipeFormNew";
import { useApp } from "@/components/AppProvider";

function NewRecipeContent() {
  const { t } = useApp();
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-6">
        <h1 className="text-2xl font-bold tracking-tight mb-6">{t("newRecipe")}</h1>
        <Suspense fallback={null}>
          <RecipeFormNew />
        </Suspense>
      </main>
    </>
  );
}

export default function NewRecipePage() {
  return (
    <Suspense fallback={null}>
      <NewRecipeContent />
    </Suspense>
  );
}
