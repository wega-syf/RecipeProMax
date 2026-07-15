import Database from "better-sqlite3";
import path from "node:path";
import fs from "node:fs";

const DB_PATH = process.env.DB_PATH || "./data/recipes.db";

let dbInstance: Database.Database | null = null;

function ensureDir(filePath: string) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

export function getDb(): Database.Database {
  if (dbInstance) return dbInstance;

  ensureDir(DB_PATH);
  const db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  migrate(db);
  dbInstance = db;
  return db;
}

function migrate(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS recipes (
      id              TEXT PRIMARY KEY,
      title           TEXT NOT NULL,
      description     TEXT NOT NULL DEFAULT '',
      imagePath       TEXT,
      sourceImageUrl  TEXT,
      servings        INTEGER,
      prepTime        INTEGER,
      cookTime        INTEGER,
      difficulty      TEXT NOT NULL DEFAULT '',
      cuisine         TEXT NOT NULL DEFAULT '',
      rating          REAL,
      sourceUrl       TEXT,
      nutritionJson   TEXT NOT NULL DEFAULT '{}',
      tagsJson        TEXT NOT NULL DEFAULT '[]',
      country         TEXT NOT NULL,
      isInspired      INTEGER NOT NULL DEFAULT 0,
      inspiredByCountry TEXT,
      isFavorite      INTEGER NOT NULL DEFAULT 0,
      createdAt       TEXT NOT NULL,
      updatedAt       TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ingredients (
      id              TEXT PRIMARY KEY,
      recipeId        TEXT NOT NULL,
      orderIdx        INTEGER NOT NULL,
      name            TEXT NOT NULL,
      quantity        TEXT NOT NULL DEFAULT '',
      unit            TEXT NOT NULL DEFAULT '',
      notes           TEXT NOT NULL DEFAULT '',
      alternativesJson TEXT NOT NULL DEFAULT '[]',
      FOREIGN KEY (recipeId) REFERENCES recipes(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS steps (
      id              TEXT PRIMARY KEY,
      recipeId        TEXT NOT NULL,
      orderIdx        INTEGER NOT NULL,
      text            TEXT NOT NULL,
      FOREIGN KEY (recipeId) REFERENCES recipes(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_recipes_title      ON recipes(title);
    CREATE INDEX IF NOT EXISTS idx_recipes_country    ON recipes(country);
    CREATE INDEX IF NOT EXISTS idx_recipes_favorite   ON recipes(isFavorite);
    CREATE INDEX IF NOT EXISTS idx_ingredients_recipe ON ingredients(recipeId);
    CREATE INDEX IF NOT EXISTS idx_steps_recipe      ON steps(recipeId);
  `);
}
