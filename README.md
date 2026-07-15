# RecipeProMax

A self-hosted recipe library with AI-powered recipe scraping, generation, search, and a gacha randomizer. Built with Next.js, TypeScript, Tailwind CSS, shadcn/ui, SQLite (better-sqlite3), and OpenRouter for AI.

## Features

- **CRUD recipes** — create, read, update, delete recipes with a clean card-based grid UI
- **AI Scrape** — paste a recipe URL and the AI extracts a structured recipe (title, ingredients, steps, image, etc.)
- **AI Generate** — let the AI invent a complete original recipe from scratch, with an optional prompt
- **AI Search** — describe what you're craving and get AI-suggested recipe ideas
- **Gacha randomizer** — can't decide what to cook? Roll the gacha for a random recipe with a slot-machine animation
- **Favorites** — heart any recipe and filter by favorites
- **Tags** — freely editable tags on every recipe; filter by one or many
- **Country & Inspired** — every recipe has a country of origin; mark dishes as "inspired by" a cuisine without being traditional
- **Indonesian ingredient alternatives** — each ingredient can list local Indonesian substitutes
- **Local image storage** — images are downloaded and stored locally (no broken links when sites go down)
- **Single-password auth** — protect your library with one shared password

## Quick Start (Docker)

1. Copy `.env.example` to `.env` and fill in your values:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env`:
   - `OPENROUTER_API_KEY` — your OpenRouter API key (get one at https://openrouter.ai)
   - `OPENROUTER_MODEL` — the model to use (e.g. `openai/gpt-4o-mini`)
   - `APP_PASSWORD` — the password to access the app
   - `SESSION_SECRET` — a long random string (at least 32 characters)

3. Start the container:
   ```bash
   docker compose up -d
   ```

4. Visit `http://localhost:3000` and log in with your password.

## Quick Start (Node.js)

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy and edit `.env`:
   ```bash
   cp .env.example .env
   ```

3. Build and run:
   ```bash
   npm run build
   npm start
   ```

   Or for development:
   ```bash
   npm run dev
   ```

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `OPENROUTER_API_KEY` | OpenRouter API key (required for AI features) | — |
| `OPENROUTER_MODEL` | Model to use | `openai/gpt-4o-mini` |
| `OPENROUTER_BASE_URL` | Override API base URL | `https://openrouter.ai/api/v1` |
| `APP_PASSWORD` | Password to access the app | `changeme` |
| `SESSION_SECRET` | Secret for session encryption (min 32 chars) | — |
| `DB_PATH` | Path to SQLite database | `./data/recipes.db` |
| `IMAGES_DIR` | Directory for stored images | `./data/images` |
| `PUBLIC_BASE_URL` | Public URL for building absolute links | — |

## Data & Backup

All data is stored in the `data/` directory:
- `data/recipes.db` — SQLite database
- `data/images/` — downloaded recipe images

### Docker backup
The `recipepromax-data` named volume persists across container rebuilds. To back up:
```bash
docker run --rm -v recipepromax-data:/data -v $(pwd):/backup alpine tar czf /backup/recipepromax-backup.tar.gz -C /data .
```

### Node.js backup
Simply copy the `data/` directory.

## Tech Stack

- **Framework**: Next.js 16 (App Router, standalone output)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4 + shadcn/ui
- **Database**: SQLite via better-sqlite3
- **AI**: OpenRouter (OpenAI-compatible API)
- **Auth**: iron-session (single shared password)
- **Animation**: framer-motion (gacha)
- **Icons**: lucide-react
- **Toasts**: sonner

## License

MIT
