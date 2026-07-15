"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dices, Loader2, RefreshCw, ChefHat } from "lucide-react";
import type { Recipe } from "@/lib/schemas";
import { toast } from "sonner";
import { useApp } from "@/components/AppProvider";

function imageUrl(imagePath: string | null): string | null {
  if (!imagePath) return null;
  return `/api/images/${imagePath}`;
}

export function GachaClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useApp();
  const [rolling, setRolling] = useState(false);
  const [result, setResult] = useState<Recipe | null>(null);
  const [flickerRecipes, setFlickerRecipes] = useState<Recipe[]>([]);
  const [error, setError] = useState("");

  const buildParams = useCallback(() => {
    const params = new URLSearchParams();
    const q = searchParams.get("q");
    const tags = searchParams.get("tags");
    const country = searchParams.get("country");
    const inspiredOnly = searchParams.get("inspiredOnly");
    const favoritesOnly = searchParams.get("favoritesOnly");
    if (q) params.set("q", q);
    if (tags) params.set("tags", tags);
    if (country) params.set("country", country);
    if (inspiredOnly === "true") params.set("inspiredOnly", "true");
    if (favoritesOnly === "true") params.set("favoritesOnly", "true");
    return params;
  }, [searchParams]);

  async function roll() {
    setRolling(true);
    setError("");
    setResult(null);

    // First, fetch a batch of recipes for the flicker animation
    const listParams = buildParams();
    let pool: Recipe[] = [];
    try {
      const listRes = await fetch(`/api/recipes?${listParams}`);
      if (listRes.ok) {
        const data = await listRes.json();
        pool = data.recipes || [];
      }
    } catch { /* ignore */ }

    if (pool.length === 0) {
      setRolling(false);
      setError(t("noRecipesFound"));
      return;
    }

    // Flicker animation: cycle through random recipes rapidly
    const flickerCount = 15;
    let i = 0;
    const flickerInterval = setInterval(() => {
      const random = pool[Math.floor(Math.random() * pool.length)];
      setFlickerRecipes((prev) => [...prev.slice(-4), random]);
      i++;
      if (i >= flickerCount) {
        clearInterval(flickerInterval);
        // Fetch the final random recipe
        fetchRandom();
      }
    }, 100);

    async function fetchRandom() {
      try {
        const randomParams = buildParams();
        const res = await fetch(`/api/recipes/random?${randomParams}`);
        if (!res.ok) {
          setError(t("noRecipesFound"));
          setRolling(false);
          return;
        }
        const recipe = await res.json();
        setResult(recipe);
      } catch {
        setError(t("somethingWrong"));
      } finally {
        setRolling(false);
      }
    }
  }

  // Auto-roll on mount
  useEffect(() => {
    roll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const displayRecipe = rolling
    ? flickerRecipes[flickerRecipes.length - 1]
    : result;

  return (
    <div className="flex flex-col items-center space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-bold tracking-tight flex items-center justify-center gap-2">
          <Dices className="h-6 w-6" />
          {t("gachaTitle")}
        </h1>
        <p className="text-sm text-muted-foreground">
          {t("gachaSubtitle")}
        </p>
      </div>

      {/* Gacha display */}
      <div className="w-full max-w-sm">
        <AnimatePresence mode="wait">
          {displayRecipe ? (
            <motion.div
              key={rolling ? `flicker-${flickerRecipes.length}` : `result-${result?.id}`}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{
                opacity: 1,
                scale: rolling ? [1, 1.05, 1] : 1,
                rotate: rolling ? [0, -2, 2, 0] : 0,
              }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: rolling ? 0.1 : 0.4 }}
            >
              <Card className="overflow-hidden p-0 gap-0">
                <div className="relative aspect-[4/3] bg-muted overflow-hidden">
                  {imageUrl(displayRecipe.imagePath) ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={imageUrl(displayRecipe.imagePath)!}
                      alt={displayRecipe.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <ChefHat className="h-12 w-12 text-muted-foreground" />
                    </div>
                  )}
                </div>
                <div className="p-4 space-y-2">
                  <h3 className="font-semibold text-lg">{displayRecipe.title}</h3>
                  <div className="flex flex-wrap gap-1.5">
                    <Badge variant="secondary">
                      {displayRecipe.isInspired && displayRecipe.inspiredByCountry
                        ? `${displayRecipe.inspiredByCountry}-inspired`
                        : displayRecipe.country}
                    </Badge>
                    {displayRecipe.difficulty && (
                      <Badge variant="outline">{displayRecipe.difficulty}</Badge>
                    )}
                  </div>
                </div>
              </Card>
            </motion.div>
          ) : rolling ? (
            <motion.div
              key="loading"
              className="flex h-64 items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      {/* Actions */}
      <div className="flex items-center gap-3">
        {result && !rolling && (
          <Button onClick={() => router.push(`/recipes/${result.id}`)}>
            <ChefHat className="h-4 w-4" />
            {t("cookThis")}
          </Button>
        )}
        <Button variant="outline" onClick={roll} disabled={rolling}>
          {rolling ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          {t("rollAgain")}
        </Button>
      </div>
    </div>
  );
}
