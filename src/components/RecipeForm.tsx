"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Plus, X, Loader2, Heart } from "lucide-react";
import type { RecipeInput, Ingredient, AiRecipeDraft } from "@/lib/schemas";
import { toast } from "sonner";
import { useApp } from "@/components/AppProvider";

interface Props {
  initialData?: Partial<RecipeInput>;
  recipeId?: string;
}

const EMPTY: RecipeInput = {
  title: "",
  description: "",
  imagePath: null,
  sourceImageUrl: null,
  servings: null,
  prepTime: null,
  cookTime: null,
  difficulty: "",
  cuisine: "",
  rating: null,
  sourceUrl: null,
  nutrition: { calories: null, protein: null, carbs: null, fat: null },
  tags: [],
  country: "",
  isInspired: false,
  inspiredByCountry: null,
  isFavorite: false,
  ingredients: [],
  steps: [],
};

export function RecipeForm({ initialData, recipeId }: Props) {
  const router = useRouter();
  const { t } = useApp();
  const [data, setData] = useState<RecipeInput>({ ...EMPTY, ...initialData } as RecipeInput);
  const [saving, setSaving] = useState(false);
  const [newTag, setNewTag] = useState("");

  function update<K extends keyof RecipeInput>(key: K, value: RecipeInput[K]) {
    setData((prev) => ({ ...prev, [key]: value }));
  }

  function addIngredient() {
    update("ingredients", [...data.ingredients, { name: "", quantity: "", unit: "", notes: "", alternatives: [] }]);
  }

  function updateIngredient(i: number, field: keyof Ingredient, value: string) {
    const next = [...data.ingredients];
    if (field === "alternatives") {
      next[i] = { ...next[i], alternatives: value.split(",").map((s) => s.trim()).filter(Boolean) };
    } else {
      next[i] = { ...next[i], [field]: value };
    }
    update("ingredients", next);
  }

  function removeIngredient(i: number) {
    update("ingredients", data.ingredients.filter((_, idx) => idx !== i));
  }

  function addStep() {
    update("steps", [...data.steps, { text: "" }]);
  }

  function updateStep(i: number, text: string) {
    const next = [...data.steps];
    next[i] = { text };
    update("steps", next);
  }

  function removeStep(i: number) {
    update("steps", data.steps.filter((_, idx) => idx !== i));
  }

  function addTag() {
    const t = newTag.trim();
    if (t && !data.tags.includes(t)) {
      update("tags", [...data.tags, t]);
    }
    setNewTag("");
  }

  function removeTag(t: string) {
    update("tags", data.tags.filter((x) => x !== t));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const url = recipeId ? `/api/recipes/${recipeId}` : "/api/recipes";
    const method = recipeId ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (res.ok) {
      const recipe = await res.json();
      toast.success(recipeId ? t("recipeUpdated") : t("recipeCreated"));
      router.push(`/recipes/${recipe.id}`);
      router.refresh();
    } else {
      const err = await res.json();
      toast.error(err.error ? t("validationError") : t("failedSave"));
    }
    setSaving(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic info */}
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="title">{t("titleRequired")}</Label>
          <Input id="title" value={data.title} onChange={(e) => update("title", e.target.value)} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="description">{t("description")}</Label>
          <Textarea id="description" value={data.description} onChange={(e) => update("description", e.target.value)} rows={2} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="sourceImageUrl">{t("imageUrl")}</Label>
          <Input
            id="sourceImageUrl"
            value={data.sourceImageUrl || ""}
            onChange={(e) => update("sourceImageUrl", e.target.value || null)}
            placeholder="https://..."
          />
        </div>
      </div>

      {/* Country + Inspired */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="country">{t("countryRequired")}</Label>
          <Input
            id="country"
            value={data.country}
            onChange={(e) => update("country", e.target.value)}
            placeholder={t("countryPlaceholder")}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="cuisine">{t("cuisine")}</Label>
          <Input
            id="cuisine"
            value={data.cuisine}
            onChange={(e) => update("cuisine", e.target.value)}
            placeholder={t("cuisinePlaceholder")}
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={data.isInspired}
            onChange={(e) => update("isInspired", e.target.checked)}
            className="rounded"
          />
          {t("inspiredDish")}
        </label>
        {data.isInspired && (
          <Input
            value={data.inspiredByCountry || ""}
            onChange={(e) => update("inspiredByCountry", e.target.value || null)}
            placeholder={t("inspiredBy")}
            className="max-w-xs"
          />
        )}
        <label className="flex items-center gap-2 text-sm ml-auto">
          <input
            type="checkbox"
            checked={data.isFavorite}
            onChange={(e) => update("isFavorite", e.target.checked)}
            className="rounded"
          />
          <Heart className={`h-4 w-4 ${data.isFavorite ? "fill-red-500 text-red-500" : ""}`} />
        </label>
      </div>

      {/* Meta */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="servings">{t("servingsLabel")}</Label>
          <Input
            id="servings"
            type="number"
            value={data.servings ?? ""}
            onChange={(e) => update("servings", e.target.value ? Number(e.target.value) : null)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="prepTime">{t("prepTime")}</Label>
          <Input
            id="prepTime"
            type="number"
            value={data.prepTime ?? ""}
            onChange={(e) => update("prepTime", e.target.value ? Number(e.target.value) : null)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="cookTime">{t("cookTime")}</Label>
          <Input
            id="cookTime"
            type="number"
            value={data.cookTime ?? ""}
            onChange={(e) => update("cookTime", e.target.value ? Number(e.target.value) : null)}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="difficulty">{t("difficulty")}</Label>
          <Input
            id="difficulty"
            value={data.difficulty}
            onChange={(e) => update("difficulty", e.target.value)}
            placeholder={t("difficultyPlaceholder")}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="rating">{t("rating")}</Label>
          <Input
            id="rating"
            type="number"
            step="0.5"
            min="0"
            max="5"
            value={data.rating ?? ""}
            onChange={(e) => update("rating", e.target.value ? Number(e.target.value) : null)}
          />
        </div>
      </div>

      {/* Tags */}
      <div className="space-y-2">
        <Label>{t("tagsLabel")}</Label>
        <div className="flex gap-2">
          <Input
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addTag();
              }
            }}
            placeholder={t("addTag")}
            className="max-w-xs"
          />
          <Button type="button" variant="outline" size="sm" onClick={addTag}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        {data.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {data.tags.map((t) => (
              <Badge key={t} variant="secondary" className="gap-1">
                #{t}
                <button onClick={() => removeTag(t)} type="button">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
        )}
      </div>

      {/* Source URL */}
      <div className="space-y-2">
        <Label htmlFor="sourceUrl">{t("sourceUrl")}</Label>
        <Input
          id="sourceUrl"
          value={data.sourceUrl || ""}
          onChange={(e) => update("sourceUrl", e.target.value || null)}
          placeholder="https://..."
        />
      </div>

      {/* Ingredients */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>{t("ingredientsLabel")}</Label>
          <Button type="button" variant="outline" size="sm" onClick={addIngredient}>
            <Plus className="h-4 w-4" />
            {t("add")}
          </Button>
        </div>
        {data.ingredients.map((ing, i) => (
          <div key={i} className="rounded-lg border p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">#{i + 1}</span>
              <Button type="button" variant="ghost" size="sm" onClick={() => removeIngredient(i)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              <Input placeholder={t("name")} value={ing.name} onChange={(e) => updateIngredient(i, "name", e.target.value)} />
              <Input placeholder={t("qty")} value={ing.quantity} onChange={(e) => updateIngredient(i, "quantity", e.target.value)} />
              <Input placeholder={t("unit")} value={ing.unit} onChange={(e) => updateIngredient(i, "unit", e.target.value)} />
            </div>
            <Input
              placeholder={t("indonesianAlt")}
              value={ing.alternatives.join(", ")}
              onChange={(e) => updateIngredient(i, "alternatives", e.target.value)}
            />
            <Input
              placeholder={t("notes")}
              value={ing.notes}
              onChange={(e) => updateIngredient(i, "notes", e.target.value)}
            />
          </div>
        ))}
      </div>

      {/* Steps */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>{t("stepsLabel")}</Label>
          <Button type="button" variant="outline" size="sm" onClick={addStep}>
            <Plus className="h-4 w-4" />
            {t("add")}
          </Button>
        </div>
        {data.steps.map((s, i) => (
          <div key={i} className="flex gap-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-medium mt-1">
              {i + 1}
            </span>
            <Textarea
              value={s.text}
              onChange={(e) => updateStep(i, e.target.value)}
              rows={2}
              className="flex-1"
            />
            <Button type="button" variant="ghost" size="sm" onClick={() => removeStep(i)} className="mt-1">
              <X className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </div>

      {/* Nutrition */}
      <div className="space-y-2">
        <Label>{t("nutritionOptional")}</Label>
        <div className="grid gap-2 sm:grid-cols-4">
          <Input
            placeholder={t("calories")}
            type="number"
            value={data.nutrition.calories ?? ""}
            onChange={(e) =>
              update("nutrition", { ...data.nutrition, calories: e.target.value ? Number(e.target.value) : null })
            }
          />
          <Input
            placeholder={t("protein")}
            value={data.nutrition.protein || ""}
            onChange={(e) => update("nutrition", { ...data.nutrition, protein: e.target.value || null })}
          />
          <Input
            placeholder={t("carbs")}
            value={data.nutrition.carbs || ""}
            onChange={(e) => update("nutrition", { ...data.nutrition, carbs: e.target.value || null })}
          />
          <Input
            placeholder={t("fat")}
            value={data.nutrition.fat || ""}
            onChange={(e) => update("nutrition", { ...data.nutrition, fat: e.target.value || null })}
          />
        </div>
      </div>

      {/* Submit */}
      <div className="flex items-center gap-3">
        <Button type="submit" disabled={saving}>
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : recipeId ? t("updateRecipe") : t("createRecipe")}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          {t("cancel")}
        </Button>
      </div>
    </form>
  );
}

/** Convert an AI draft to RecipeInput for the form. */
export function draftToInput(draft: AiRecipeDraft): Partial<RecipeInput> {
  return {
    title: draft.title,
    description: draft.description,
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
    ingredients: draft.ingredients,
    steps: draft.steps,
  };
}
