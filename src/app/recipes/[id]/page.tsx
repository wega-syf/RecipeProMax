import { notFound } from "next/navigation";
import { getRecipe } from "@/lib/repo";
import { Navbar } from "@/components/Navbar";
import { RecipeDetailClient } from "@/components/RecipeDetailClient";

export default async function RecipeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const recipe = getRecipe(id);
  if (!recipe) notFound();

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-6">
        <RecipeDetailClient recipe={recipe} />
      </main>
    </>
  );
}
