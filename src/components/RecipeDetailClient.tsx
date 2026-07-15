"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Heart,
  Clock,
  Users,
  Star,
  Sparkles,
  Pencil,
  Trash2,
  ArrowLeft,
  ExternalLink,
} from "lucide-react";
import type { Recipe } from "@/lib/schemas";
import { toast } from "sonner";
import { useApp } from "@/components/AppProvider";

function imageUrl(imagePath: string | null): string | null {
  if (!imagePath) return null;
  return `/api/images/${imagePath}`;
}

function formatTime(min: number | null): string {
  if (min == null) return "—";
  if (min < 60) return `${min}m`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}

export function RecipeDetailClient({ recipe }: { recipe: Recipe }) {
  const router = useRouter();
  const { t } = useApp();
  const [favorite, setFavorite] = useState(recipe.isFavorite);

  async function toggleFav() {
    const res = await fetch(`/api/recipes/${recipe.id}/favorite`, { method: "PATCH" });
    if (res.ok) {
      const data = await res.json();
      setFavorite(data.isFavorite);
    }
  }

  async function handleDelete() {
    if (!confirm(t("deleteConfirm"))) return;
    const res = await fetch(`/api/recipes/${recipe.id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success(t("recipeDeleted"));
      router.push("/");
      router.refresh();
    } else {
      toast.error(t("failedDelete"));
    }
  }

  const img = imageUrl(recipe.imagePath);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link href="/" className={buttonVariants({ variant: "ghost", size: "sm" })}>
          <ArrowLeft className="h-4 w-4" />
          {t("back")}
        </Link>
        <div className="flex items-center gap-2">
          <Link href={`/recipes/${recipe.id}/edit`} className={buttonVariants({ variant: "outline", size: "sm" })}>
            <Pencil className="h-4 w-4" />
            {t("edit")}
          </Link>
          <Button variant="outline" size="sm" onClick={handleDelete}>
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      </div>

      {/* Hero */}
      <div className="space-y-4">
        {img && (
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img} alt={recipe.title} className="h-full w-full object-cover" />
          </div>
        )}

        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{recipe.title}</h1>
            {recipe.description && (
              <p className="text-muted-foreground">{recipe.description}</p>
            )}
          </div>
          <button
            onClick={toggleFav}
            className="shrink-0 rounded-full border p-2.5 transition-colors hover:bg-accent"
          >
            <Heart className={`h-5 w-5 ${favorite ? "fill-red-500 text-red-500" : ""}`} />
          </button>
        </div>

        {/* Badges */}
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">
            {recipe.isInspired && recipe.inspiredByCountry
              ? `${recipe.inspiredByCountry}-inspired`
              : recipe.country}
          </Badge>
          {recipe.isInspired && (
            <Badge variant="outline" className="gap-0.5">
              <Sparkles className="h-3 w-3" />
              Inspired
            </Badge>
          )}
          {recipe.difficulty && <Badge variant="outline">{recipe.difficulty}</Badge>}
          {recipe.cuisine && <Badge variant="outline">{recipe.cuisine}</Badge>}
          {recipe.tags.map((t) => (
            <Badge key={t} variant="outline" className="text-xs">#{t}</Badge>
          ))}
        </div>

        {/* Meta */}
        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          {recipe.prepTime != null && (
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              {t("prep")}: {formatTime(recipe.prepTime)}
            </span>
          )}
          {recipe.cookTime != null && (
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              {t("cook")}: {formatTime(recipe.cookTime)}
            </span>
          )}
          {recipe.servings != null && (
            <span className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              {recipe.servings} {t("servings")}
            </span>
          )}
          {recipe.rating != null && recipe.rating > 0 && (
            <span className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              {recipe.rating}/5
            </span>
          )}
        </div>

        {recipe.sourceUrl && (
          <a
            href={recipe.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
          >
            <ExternalLink className="h-3 w-3" />
            {t("source")}
          </a>
        )}
      </div>

      {/* Ingredients + Steps */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t("ingredients")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {recipe.ingredients.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t("noIngredients")}</p>
            ) : (
              recipe.ingredients.map((ing, i) => (
                <div key={i} className="border-b pb-2 last:border-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-medium">{ing.name}</span>
                    <span className="text-sm text-muted-foreground">
                      {ing.quantity} {ing.unit}
                    </span>
                  </div>
                  {ing.notes && (
                    <p className="text-xs text-muted-foreground mt-0.5">{ing.notes}</p>
                  )}
                  {ing.alternatives.length > 0 && (
                    <p className="text-xs text-primary mt-0.5">
                      🇮🇩 Alt: {ing.alternatives.join(", ")}
                    </p>
                  )}
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("steps")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {recipe.steps.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t("noSteps")}</p>
            ) : (
              recipe.steps.map((s, i) => (
                <div key={i} className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-medium">
                    {i + 1}
                  </span>
                  <p className="text-sm leading-relaxed pt-0.5">{s.text}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Nutrition */}
      {recipe.nutrition && (recipe.nutrition.calories || recipe.nutrition.protein || recipe.nutrition.carbs || recipe.nutrition.fat) && (
        <Card>
          <CardHeader>
            <CardTitle>{t("nutrition")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {recipe.nutrition.calories != null && (
                <div>
                  <p className="text-xs text-muted-foreground">{t("calories")}</p>
                  <p className="font-medium">{recipe.nutrition.calories}</p>
                </div>
              )}
              {recipe.nutrition.protein && (
                <div>
                  <p className="text-xs text-muted-foreground">{t("protein")}</p>
                  <p className="font-medium">{recipe.nutrition.protein}</p>
                </div>
              )}
              {recipe.nutrition.carbs && (
                <div>
                  <p className="text-xs text-muted-foreground">{t("carbs")}</p>
                  <p className="font-medium">{recipe.nutrition.carbs}</p>
                </div>
              )}
              {recipe.nutrition.fat && (
                <div>
                  <p className="text-xs text-muted-foreground">{t("fat")}</p>
                  <p className="font-medium">{recipe.nutrition.fat}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
