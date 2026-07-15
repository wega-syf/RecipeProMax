"use client";

import Link from "next/link";
import { useState } from "react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Heart, Clock, Users, Star, Sparkles } from "lucide-react";
import type { Recipe } from "@/lib/schemas";
import { useApp } from "@/components/AppProvider";

function imageUrl(imagePath: string | null): string | null {
  if (!imagePath) return null;
  return `/api/images/${imagePath}`;
}

function formatTime(min: number | null): string {
  if (min == null) return "";
  if (min < 60) return `${min}m`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}

export function RecipeCard({ recipe }: { recipe: Recipe }) {
  const { t } = useApp();
  const [favorite, setFavorite] = useState(recipe.isFavorite);

  async function toggleFav(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const res = await fetch(`/api/recipes/${recipe.id}/favorite`, { method: "PATCH" });
    if (res.ok) {
      const data = await res.json();
      setFavorite(data.isFavorite);
    }
  }

  const img = imageUrl(recipe.imagePath);

  return (
    <Link href={`/recipes/${recipe.id}`} className="block group">
      <Card className="overflow-hidden transition-all hover:shadow-lg hover:-translate-y-0.5 p-0 gap-0">
        <div className="relative aspect-[4/3] bg-muted overflow-hidden">
          {img ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={img}
              alt={recipe.title}
              className="h-full w-full object-cover transition-transform group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted-foreground">
              <span className="text-sm">{t("noImage")}</span>
            </div>
          )}
          <button
            onClick={toggleFav}
            className="absolute right-2 top-2 rounded-full bg-background/80 p-1.5 backdrop-blur-sm transition-colors hover:bg-background"
          >
            <Heart
              className={`h-4 w-4 ${favorite ? "fill-red-500 text-red-500" : "text-muted-foreground"}`}
            />
          </button>
        </div>

        <CardContent className="p-3 space-y-2">
          <h3 className="font-semibold leading-tight line-clamp-2 group-hover:text-primary transition-colors">
            {recipe.title}
          </h3>

          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="secondary" className="text-xs">
              {recipe.isInspired && recipe.inspiredByCountry
                ? `${recipe.inspiredByCountry}-inspired`
                : recipe.country}
            </Badge>
            {recipe.isInspired && (
              <Badge variant="outline" className="text-xs gap-0.5">
                <Sparkles className="h-3 w-3" />
                Inspired
              </Badge>
            )}
            {recipe.difficulty && (
              <Badge variant="outline" className="text-xs">{recipe.difficulty}</Badge>
            )}
          </div>

          {recipe.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {recipe.tags.slice(0, 3).map((t) => (
                <span key={t} className="text-xs text-muted-foreground">#{t}</span>
              ))}
              {recipe.tags.length > 3 && (
                <span className="text-xs text-muted-foreground">+{recipe.tags.length - 3}</span>
              )}
            </div>
          )}
        </CardContent>

        <CardFooter className="px-3 pb-3 pt-0 flex items-center gap-3 text-xs text-muted-foreground">
          {recipe.prepTime != null || recipe.cookTime != null ? (
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {formatTime((recipe.prepTime || 0) + (recipe.cookTime || 0))}
            </span>
          ) : null}
          {recipe.servings != null && (
            <span className="flex items-center gap-1">
              <Users className="h-3 w-3" />
              {recipe.servings}
            </span>
          )}
          {recipe.rating != null && recipe.rating > 0 && (
            <span className="flex items-center gap-0.5 ml-auto">
              <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
              {recipe.rating}
            </span>
          )}
        </CardFooter>
      </Card>
    </Link>
  );
}
