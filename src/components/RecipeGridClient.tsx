"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RecipeCard } from "@/components/RecipeCard";
import { Search, Heart, Sparkles, Dices, Loader2 } from "lucide-react";
import type { Recipe } from "@/lib/schemas";
import { useApp } from "@/components/AppProvider";

interface Props {
  initialRecipes: Recipe[];
  allTags: string[];
  allCountries: string[];
}

export function RecipeGridClient({ initialRecipes, allTags, allCountries }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useApp();

  const [recipes, setRecipes] = useState(initialRecipes);
  const [loading, setLoading] = useState(false);
  const [q, setQ] = useState(searchParams.get("q") || "");
  const [selectedTags, setSelectedTags] = useState<string[]>(
    searchParams.get("tags")?.split(",").filter(Boolean) || []
  );
  const [country, setCountry] = useState(searchParams.get("country") || "");
  const [inspiredOnly, setInspiredOnly] = useState(searchParams.get("inspiredOnly") === "true");
  const [favoritesOnly, setFavoritesOnly] = useState(searchParams.get("favoritesOnly") === "true");

  const fetchRecipes = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (selectedTags.length) params.set("tags", selectedTags.join(","));
    if (country) params.set("country", country);
    if (inspiredOnly) params.set("inspiredOnly", "true");
    if (favoritesOnly) params.set("favoritesOnly", "true");

    const res = await fetch(`/api/recipes?${params}`);
    if (res.ok) {
      const data = await res.json();
      setRecipes(data.recipes);
    }
    setLoading(false);
  }, [q, selectedTags, country, inspiredOnly, favoritesOnly]);

  // Debounced fetch on filter change
  useEffect(() => {
    const timer = setTimeout(fetchRecipes, 300);
    return () => clearTimeout(timer);
  }, [fetchRecipes]);

  function toggleTag(tag: string) {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }

  function gacha() {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (selectedTags.length) params.set("tags", selectedTags.join(","));
    if (country) params.set("country", country);
    if (inspiredOnly) params.set("inspiredOnly", "true");
    if (favoritesOnly) params.set("favoritesOnly", "true");
    router.push(`/gacha?${params}`);
  }

  return (
    <div className="space-y-4">
      {/* Search + filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder={t("searchRecipes")}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant={favoritesOnly ? "default" : "outline"}
            onClick={() => setFavoritesOnly(!favoritesOnly)}
          >
            <Heart className={`h-4 w-4 ${favoritesOnly ? "fill-current" : ""}`} />
            <span className="hidden sm:inline">{t("favorites")}</span>
          </Button>
          <Button
            size="sm"
            variant={inspiredOnly ? "default" : "outline"}
            onClick={() => setInspiredOnly(!inspiredOnly)}
          >
            <Sparkles className="h-4 w-4" />
            <span className="hidden sm:inline">{t("inspired")}</span>
          </Button>
          <Button size="sm" variant="outline" onClick={gacha}>
            <Dices className="h-4 w-4" />
            <span className="hidden sm:inline">{t("gacha")}</span>
          </Button>
        </div>
      </div>

      {/* Country filter */}
      {allCountries.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-muted-foreground mr-1">{t("country")}</span>
          <button
            onClick={() => setCountry("")}
            className={`text-xs px-2 py-0.5 rounded-full border transition-colors ${
              !country ? "bg-primary text-primary-foreground border-primary" : "hover:bg-accent"
            }`}
          >
            {t("all")}
          </button>
          {allCountries.map((c) => (
            <button
              key={c}
              onClick={() => setCountry(c === country ? "" : c)}
              className={`text-xs px-2 py-0.5 rounded-full border transition-colors ${
                c === country ? "bg-primary text-primary-foreground border-primary" : "hover:bg-accent"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      )}

      {/* Tag filter */}
      {allTags.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-muted-foreground mr-1">{t("tags")}</span>
          {allTags.map((t) => (
            <button
              key={t}
              onClick={() => toggleTag(t)}
              className={`text-xs px-2 py-0.5 rounded-full border transition-colors ${
                selectedTags.includes(t) ? "bg-primary text-primary-foreground border-primary" : "hover:bg-accent"
              }`}
            >
              #{t}
            </button>
          ))}
        </div>
      )}

      {/* Grid */}
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : recipes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-lg font-medium text-muted-foreground">{t("noRecipes")}</p>
          <p className="text-sm text-muted-foreground mt-1">
            {t("noRecipesHint")}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {recipes.map((r) => (
            <RecipeCard key={r.id} recipe={r} />
          ))}
        </div>
      )}
    </div>
  );
}
