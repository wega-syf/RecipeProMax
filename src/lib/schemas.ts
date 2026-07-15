import { z } from "zod";

// --- Ingredient / Step sub-objects ---

export const ingredientSchema = z.object({
  name: z.string().min(1),
  quantity: z.string().default(""),
  unit: z.string().default(""),
  notes: z.string().default(""),
  alternatives: z.array(z.string()).default([]), // Indonesian substitutes
});

export const stepSchema = z.object({
  text: z.string().min(1),
});

export const nutritionSchema = z.object({
  calories: z.number().nullable().default(null),
  protein: z.string().nullable().default(null),
  carbs: z.string().nullable().default(null),
  fat: z.string().nullable().default(null),
});

const defaultNutrition = { calories: null, protein: null, carbs: null, fat: null };

// --- Full recipe (API input for create/update) ---

export const recipeInputSchema = z.object({
  title: z.string().min(1).max(300),
  description: z.string().default(""),
  imagePath: z.string().nullable().default(null),
  sourceImageUrl: z.string().nullable().default(null),
  servings: z.number().int().positive().nullable().default(null),
  prepTime: z.number().int().min(0).nullable().default(null),
  cookTime: z.number().int().min(0).nullable().default(null),
  difficulty: z.string().default(""),
  cuisine: z.string().default(""),
  rating: z.number().min(0).max(5).nullable().default(null),
  sourceUrl: z.string().nullable().default(null),
  nutrition: nutritionSchema.default(defaultNutrition),
  tags: z.array(z.string()).default([]),
  country: z.string().min(1),
  isInspired: z.boolean().default(false),
  inspiredByCountry: z.string().nullable().default(null),
  isFavorite: z.boolean().default(false),
  ingredients: z.array(ingredientSchema).default([]),
  steps: z.array(stepSchema).default([]),
});

export type RecipeInput = z.infer<typeof recipeInputSchema>;
export type Ingredient = z.infer<typeof ingredientSchema>;
export type Step = z.infer<typeof stepSchema>;
export type Nutrition = z.infer<typeof nutritionSchema>;

// --- Recipe as stored / returned by API ---

export interface Recipe extends Omit<RecipeInput, "ingredients" | "steps" | "nutrition" | "tags"> {
  id: string;
  ingredients: Ingredient[];
  steps: Step[];
  nutrition: Nutrition;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

// --- List filters ---

export const listFiltersSchema = z.object({
  q: z.string().optional(),
  tags: z.array(z.string()).optional(),
  country: z.string().optional(),
  inspiredOnly: z.boolean().optional(),
  favoritesOnly: z.boolean().optional(),
});

export type ListFilters = z.infer<typeof listFiltersSchema>;

// --- AI extraction / generation output ---

export const aiRecipeDraftSchema = z.object({
  title: z.string(),
  description: z.string(),
  sourceImageUrl: z.string().nullable().default(null),
  servings: z.number().nullable().default(null),
  prepTime: z.number().nullable().default(null),
  cookTime: z.number().nullable().default(null),
  difficulty: z.string().default(""),
  cuisine: z.string().default(""),
  rating: z.number().nullable().default(null),
  sourceUrl: z.string().nullable().default(null),
  nutrition: nutritionSchema.default(defaultNutrition),
  tags: z.array(z.string()).default([]),
  country: z.string(),
  isInspired: z.boolean().default(false),
  inspiredByCountry: z.string().nullable().default(null),
  ingredients: z.array(ingredientSchema).default([]),
  steps: z.array(stepSchema).default([]),
});

export type AiRecipeDraft = z.infer<typeof aiRecipeDraftSchema>;

export const aiSearchSuggestionSchema = z.object({
  title: z.string(),
  description: z.string(),
  country: z.string(),
  keyIngredients: z.array(z.string()).default([]),
  why: z.string().default(""),
  sourceUrl: z.string().nullable().default(null),
});

export type AiSearchSuggestion = z.infer<typeof aiSearchSuggestionSchema>;
