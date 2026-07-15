import { Suspense } from "react";
import { listRecipes, getAllTags, getAllCountries } from "@/lib/repo";
import { Navbar } from "@/components/Navbar";
import { RecipeGridClient } from "@/components/RecipeGridClient";

export default async function HomePage() {
  const recipes = listRecipes();
  const allTags = getAllTags();
  const allCountries = getAllCountries();

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-6">
        <Suspense fallback={null}>
          <RecipeGridClient
            initialRecipes={recipes}
            allTags={allTags}
            allCountries={allCountries}
          />
        </Suspense>
      </main>
    </>
  );
}
