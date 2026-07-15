import { randomUUID } from "node:crypto";
import { getDb } from "./db";
import { deleteImage } from "./images";
import type { Recipe, RecipeInput, Ingredient, Step, Nutrition, ListFilters } from "./schemas";

// --- Row types (raw DB) ---

interface RecipeRow {
  id: string;
  title: string;
  description: string;
  imagePath: string | null;
  sourceImageUrl: string | null;
  servings: number | null;
  prepTime: number | null;
  cookTime: number | null;
  difficulty: string;
  cuisine: string;
  rating: number | null;
  sourceUrl: string | null;
  nutritionJson: string;
  tagsJson: string;
  country: string;
  isInspired: number;
  inspiredByCountry: string | null;
  isFavorite: number;
  createdAt: string;
  updatedAt: string;
}

interface IngredientRow {
  id: string;
  recipeId: string;
  orderIdx: number;
  name: string;
  quantity: string;
  unit: string;
  notes: string;
  alternativesJson: string;
}

interface StepRow {
  id: string;
  recipeId: string;
  orderIdx: number;
  text: string;
}

// --- Mappers ---

function mapRecipe(row: RecipeRow, ingredients: Ingredient[], steps: Step[]): Recipe {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    imagePath: row.imagePath,
    sourceImageUrl: row.sourceImageUrl,
    servings: row.servings,
    prepTime: row.prepTime,
    cookTime: row.cookTime,
    difficulty: row.difficulty,
    cuisine: row.cuisine,
    rating: row.rating,
    sourceUrl: row.sourceUrl,
    nutrition: JSON.parse(row.nutritionJson) as Nutrition,
    tags: JSON.parse(row.tagsJson) as string[],
    country: row.country,
    isInspired: !!row.isInspired,
    inspiredByCountry: row.inspiredByCountry,
    isFavorite: !!row.isFavorite,
    ingredients,
    steps,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function getChildren(db: ReturnType<typeof getDb>, recipeId: string): { ingredients: Ingredient[]; steps: Step[] } {
  const ingRows = db
    .prepare("SELECT * FROM ingredients WHERE recipeId = ? ORDER BY orderIdx")
    .all(recipeId) as IngredientRow[];

  const stepRows = db
    .prepare("SELECT * FROM steps WHERE recipeId = ? ORDER BY orderIdx")
    .all(recipeId) as StepRow[];

  return {
    ingredients: ingRows.map((r) => ({
      name: r.name,
      quantity: r.quantity,
      unit: r.unit,
      notes: r.notes,
      alternatives: JSON.parse(r.alternativesJson) as string[],
    })),
    steps: stepRows.map((r) => ({ text: r.text })),
  };
}

// --- Public API ---

export function listRecipes(filters: ListFilters = {}): Recipe[] {
  const db = getDb();
  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (filters.q) {
    conditions.push("(title LIKE ? OR description LIKE ?)");
    params.push(`%${filters.q}%`, `%${filters.q}%`);
  }
  if (filters.country) {
    conditions.push("country = ?");
    params.push(filters.country);
  }
  if (filters.inspiredOnly) {
    conditions.push("isInspired = 1");
  }
  if (filters.favoritesOnly) {
    conditions.push("isFavorite = 1");
  }
  if (filters.tags && filters.tags.length > 0) {
    const tagConditions = filters.tags.map(() => "tagsJson LIKE ?");
    conditions.push(`(${tagConditions.join(" OR ")})`);
    for (const t of filters.tags) params.push(`%"${t}"%`);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const rows = db
    .prepare(`SELECT * FROM recipes ${where} ORDER BY createdAt DESC`)
    .all(...params) as RecipeRow[];

  return rows.map((r) => {
    const { ingredients, steps } = getChildren(db, r.id);
    return mapRecipe(r, ingredients, steps);
  });
}

export function getRecipe(id: string): Recipe | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM recipes WHERE id = ?").get(id) as RecipeRow | undefined;
  if (!row) return null;
  const { ingredients, steps } = getChildren(db, id);
  return mapRecipe(row, ingredients, steps);
}

export function createRecipe(input: RecipeInput): Recipe {
  const db = getDb();
  const now = new Date().toISOString();
  const id = randomUUID();

  db.prepare(
    `INSERT INTO recipes (id, title, description, imagePath, sourceImageUrl, servings, prepTime, cookTime, difficulty, cuisine, rating, sourceUrl, nutritionJson, tagsJson, country, isInspired, inspiredByCountry, isFavorite, createdAt, updatedAt)
     VALUES (@id,@title,@description,@imagePath,@sourceImageUrl,@servings,@prepTime,@cookTime,@difficulty,@cuisine,@rating,@sourceUrl,@nutritionJson,@tagsJson,@country,@isInspired,@inspiredByCountry,@isFavorite,@createdAt,@updatedAt)`
  ).run({
    id,
    title: input.title,
    description: input.description,
    imagePath: input.imagePath,
    sourceImageUrl: input.sourceImageUrl,
    servings: input.servings,
    prepTime: input.prepTime,
    cookTime: input.cookTime,
    difficulty: input.difficulty,
    cuisine: input.cuisine,
    rating: input.rating,
    sourceUrl: input.sourceUrl,
    nutritionJson: JSON.stringify(input.nutrition),
    tagsJson: JSON.stringify(input.tags),
    country: input.country,
    isInspired: input.isInspired ? 1 : 0,
    inspiredByCountry: input.inspiredByCountry,
    isFavorite: input.isFavorite ? 1 : 0,
    createdAt: now,
    updatedAt: now,
  });

  insertChildren(db, id, input.ingredients, input.steps);
  return getRecipe(id)!;
}

export function updateRecipe(id: string, input: RecipeInput): Recipe | null {
  const db = getDb();
  const existing = getRecipe(id);
  if (!existing) return null;

  // If image is being replaced, delete the old one
  if (existing.imagePath && input.imagePath !== existing.imagePath) {
    deleteImage(existing.imagePath);
  }

  const now = new Date().toISOString();
  db.prepare(
    `UPDATE recipes SET
       title=@title, description=@description, imagePath=@imagePath, sourceImageUrl=@sourceImageUrl,
       servings=@servings, prepTime=@prepTime, cookTime=@cookTime, difficulty=@difficulty,
       cuisine=@cuisine, rating=@rating, sourceUrl=@sourceUrl, nutritionJson=@nutritionJson,
       tagsJson=@tagsJson, country=@country, isInspired=@isInspired, inspiredByCountry=@inspiredByCountry,
       isFavorite=@isFavorite, updatedAt=@updatedAt
     WHERE id=@id`
  ).run({
    id,
    title: input.title,
    description: input.description,
    imagePath: input.imagePath,
    sourceImageUrl: input.sourceImageUrl,
    servings: input.servings,
    prepTime: input.prepTime,
    cookTime: input.cookTime,
    difficulty: input.difficulty,
    cuisine: input.cuisine,
    rating: input.rating,
    sourceUrl: input.sourceUrl,
    nutritionJson: JSON.stringify(input.nutrition),
    tagsJson: JSON.stringify(input.tags),
    country: input.country,
    isInspired: input.isInspired ? 1 : 0,
    inspiredByCountry: input.inspiredByCountry,
    isFavorite: input.isFavorite ? 1 : 0,
    updatedAt: now,
  });

  // Replace children
  db.prepare("DELETE FROM ingredients WHERE recipeId = ?").run(id);
  db.prepare("DELETE FROM steps WHERE recipeId = ?").run(id);
  insertChildren(db, id, input.ingredients, input.steps);

  return getRecipe(id);
}

export function deleteRecipe(id: string): boolean {
  const db = getDb();
  const existing = getRecipe(id);
  if (!existing) return false;
  if (existing.imagePath) deleteImage(existing.imagePath);
  db.prepare("DELETE FROM recipes WHERE id = ?").run(id);
  return true;
}

export function toggleFavorite(id: string): Recipe | null {
  const db = getDb();
  const row = db.prepare("SELECT isFavorite FROM recipes WHERE id = ?").get(id) as { isFavorite: number } | undefined;
  if (!row) return null;
  const newVal = row.isFavorite ? 0 : 1;
  db.prepare("UPDATE recipes SET isFavorite = ?, updatedAt = ? WHERE id = ?").run(newVal, new Date().toISOString(), id);
  return getRecipe(id);
}

export function randomRecipe(filters: ListFilters = {}): Recipe | null {
  const db = getDb();
  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (filters.q) {
    conditions.push("(title LIKE ? OR description LIKE ?)");
    params.push(`%${filters.q}%`, `%${filters.q}%`);
  }
  if (filters.country) {
    conditions.push("country = ?");
    params.push(filters.country);
  }
  if (filters.inspiredOnly) {
    conditions.push("isInspired = 1");
  }
  if (filters.favoritesOnly) {
    conditions.push("isFavorite = 1");
  }
  if (filters.tags && filters.tags.length > 0) {
    const tagConditions = filters.tags.map(() => "tagsJson LIKE ?");
    conditions.push(`(${tagConditions.join(" OR ")})`);
    for (const t of filters.tags) params.push(`%"${t}"%`);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const row = db.prepare(`SELECT * FROM recipes ${where} ORDER BY RANDOM() LIMIT 1`).get(...params) as RecipeRow | undefined;
  if (!row) return null;
  const { ingredients, steps } = getChildren(db, row.id);
  return mapRecipe(row, ingredients, steps);
}

export function getAllTags(): string[] {
  const db = getDb();
  const rows = db.prepare("SELECT tagsJson FROM recipes").all() as { tagsJson: string }[];
  const set = new Set<string>();
  for (const r of rows) {
    try {
      const tags = JSON.parse(r.tagsJson) as string[];
      tags.forEach((t) => set.add(t));
    } catch { /* ignore */ }
  }
  return [...set].sort();
}

export function getAllCountries(): string[] {
  const db = getDb();
  const rows = db.prepare("SELECT DISTINCT country FROM recipes ORDER BY country").all() as { country: string }[];
  return rows.map((r) => r.country);
}

// --- Helpers ---

function insertChildren(
  db: ReturnType<typeof getDb>,
  recipeId: string,
  ingredients: Ingredient[],
  steps: Step[]
) {
  const ingStmt = db.prepare(
    "INSERT INTO ingredients (id, recipeId, orderIdx, name, quantity, unit, notes, alternativesJson) VALUES (?,?,?,?,?,?,?,?)"
  );
  ingredients.forEach((ing, i) => {
    ingStmt.run(randomUUID(), recipeId, i, ing.name, ing.quantity, ing.unit, ing.notes, JSON.stringify(ing.alternatives));
  });

  const stepStmt = db.prepare("INSERT INTO steps (id, recipeId, orderIdx, text) VALUES (?,?,?,?)");
  steps.forEach((s, i) => {
    stepStmt.run(randomUUID(), recipeId, i, s.text);
  });
}
