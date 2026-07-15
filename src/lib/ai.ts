import OpenAI from "openai";
import * as cheerio from "cheerio";
import { z } from "zod";
import {
  aiRecipeDraftSchema,
  aiSearchSuggestionSchema,
  type AiRecipeDraft,
  type AiSearchSuggestion,
} from "./schemas";
import type { Lang } from "./i18n";

let _client: OpenAI | null = null;

function getClient(): OpenAI {
  if (!_client) {
    _client = new OpenAI({
      baseURL: process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1",
      apiKey: process.env.OPENROUTER_API_KEY || "missing-key",
      defaultHeaders: {
        "HTTP-Referer": process.env.PUBLIC_BASE_URL || "http://localhost:3000",
        "X-Title": "RecipeProMax",
      },
    });
  }
  return _client;
}

const MODEL = process.env.OPENROUTER_MODEL || "openai/gpt-4o-mini";

const SYSTEM_PROMPT = `You are a recipe extraction and generation assistant. You always respond with valid JSON only — no markdown, no code fences, no commentary.`;

function langInstruction(lang: Lang): string {
  return lang === "id"
    ? `IMPORTANT: Write the "title", "description", "difficulty", "cuisine", "tags", ingredient "name"/"notes", and step "text" in Indonesian (Bahasa Indonesia). Keep "country" as the English country name. Keep "inspiredByCountry" as the English country name.`
    : `Write all text fields in English.`;
}

const RECIPE_JSON_INSTRUCTIONS = `Return a JSON object with exactly these fields:
{
  "title": string,
  "description": string (short summary, 1-2 sentences),
  "sourceImageUrl": string | null (the main recipe image URL from the page, or null),
  "servings": number | null,
  "prepTime": number | null (in minutes),
  "cookTime": number | null (in minutes),
  "difficulty": string ("Easy" | "Medium" | "Hard" | ""),
  "cuisine": string (e.g. "Italian", "Japanese"),
  "rating": number | null (0-5, null if unknown),
  "nutrition": { "calories": number|null, "protein": string|null, "carbs": string|null, "fat": string|null },
  "tags": string[] (free-form short tags like "spicy", "vegetarian", "quick"),
  "country": string (the country of origin, e.g. "Italy", "Japan", "Indonesia"),
  "isInspired": boolean (true if this dish is inspired by a country's cuisine but not traditional),
  "inspiredByCountry": string | null (the inspiring country if isInspired is true),
  "ingredients": [{ "name": string, "quantity": string, "unit": string, "notes": string, "alternatives": string[] }],
  "steps": [{ "text": string }]
}

For each ingredient, "alternatives" should list Indonesian-local substitutes when the original ingredient may be hard to find in Indonesia (e.g. "sage" → ["daun salam", "bay leaf"]). Leave empty if no substitute is needed.`;

/** Fetch and trim HTML to main content for the AI. */
async function fetchAndTrimHtml(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: { "User-Agent": "RecipeProMax/1.0 (+https://github.com/recipepromax)" },
    redirect: "follow",
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Failed to fetch URL: ${res.status}`);

  const html = await res.text();
  const $ = cheerio.load(html);

  // Remove non-content noise
  $("script, style, nav, footer, header, aside, iframe, noscript").remove();

  // Try to find recipe-relevant content
  const recipeSelectors = [
    '[itemtype*="Recipe"]',
    '[class*="recipe"]',
    "article",
    "main",
  ];
  for (const sel of recipeSelectors) {
    const el = $(sel);
    if (el.length && el.text().trim().length > 200) {
      return el.text().trim().slice(0, 12000);
    }
  }

  return $("body").text().trim().slice(0, 12000);
}

/** Scrape a recipe from a URL: fetch HTML, ask AI to extract structured JSON. */
export async function scrapeRecipeFromUrl(url: string, lang: Lang = "en"): Promise<AiRecipeDraft> {
  const html = await fetchAndTrimHtml(url);

  const completion = await getClient().chat.completions.create({
    model: MODEL,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: `Extract a recipe from the following web page content. Source URL: ${url}\n\n${RECIPE_JSON_INSTRUCTIONS}\n\n${langInstruction(lang)}\n\nPage content:\n${html}`,
      },
    ],
    response_format: { type: "json_object" },
    temperature: 0.3,
  });

  const raw = completion.choices[0]?.message?.content || "{}";
  const parsed = JSON.parse(raw);
  const draft = aiRecipeDraftSchema.parse(parsed);
  draft.sourceUrl = url;
  return draft;
}

/** Generate a complete original recipe from scratch. */
export async function generateRecipe(prompt?: string, lang: Lang = "en"): Promise<AiRecipeDraft> {
  const userPrompt = prompt?.trim()
    ? `Create a complete, original recipe based on this request: "${prompt}". ${RECIPE_JSON_INSTRUCTIONS}\n\n${langInstruction(lang)}`
    : `Create a complete, original recipe — surprise me with something delicious and interesting. ${RECIPE_JSON_INSTRUCTIONS}\n\n${langInstruction(lang)}`;

  const completion = await getClient().chat.completions.create({
    model: MODEL,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userPrompt },
    ],
    response_format: { type: "json_object" },
    temperature: 0.8,
  });

  const raw = completion.choices[0]?.message?.content || "{}";
  const parsed = JSON.parse(raw);
  return aiRecipeDraftSchema.parse(parsed);
}

/** Search for recipe ideas by natural-language query. */
export async function searchRecipes(query: string, lang: Lang = "en"): Promise<AiSearchSuggestion[]> {
  const langInstr = lang === "id"
    ? `Write "title", "description", "keyIngredients", and "why" in Indonesian (Bahasa Indonesia). Keep "country" as the English country name.`
    : `Write all text in English.`;

  const completion = await getClient().chat.completions.create({
    model: MODEL,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: `The user is looking for recipe ideas. Suggest 3-6 recipes that match this query: "${query}".
${langInstr}
Return a JSON object: { "suggestions": [{ "title": string, "description": string, "country": string, "keyIngredients": string[], "why": string, "sourceUrl": string|null }] }
"why" should explain in one sentence why this recipe matches the query. "sourceUrl" can be a known recipe URL or null.`,
      },
    ],
    response_format: { type: "json_object" },
    temperature: 0.7,
  });

  const raw = completion.choices[0]?.message?.content || '{"suggestions":[]}';
  const parsed = JSON.parse(raw);
  const suggestions = z.array(aiSearchSuggestionSchema).parse(parsed.suggestions);
  return suggestions;
}
