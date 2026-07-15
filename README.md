# RecipeProMax

Your kitchen, beautifully organized — a self-hosted recipe library that turns scattered bookmarks, scribbled notes, and half-remembered dishes into one stunning, searchable collection you’ll actually want to cook from.

RecipeProMax is built for home cooks who love food but hate the chaos of managing recipes across a dozen apps and browser tabs. It pairs a clean, card-based interface with smart AI helpers that can pull recipes straight from the web, dream up brand-new dishes on demand, and suggest ideas the moment you describe what you’re craving. Everything lives on your own server, behind a single password, with images stored locally so nothing ever goes missing when a blog disappears.

## Feature Highlights

1. **Build a recipe library that feels like yours**
   Create, edit, and organize recipes in a polished card grid that makes browsing feel like flipping through a beautifully designed cookbook. Every recipe gets its own rich detail page with ingredients, steps, images, and metadata, so the experience of revisiting an old favorite is just as enjoyable as discovering a new one. Whether you’re adding a family heirloom recipe passed down through generations or just tonight’s quick dinner idea, your collection stays tidy, visual, and a genuine pleasure to navigate — no more digging through endless notes apps or lost browser tabs.

2. **Import recipes from the web in seconds**
   Found a recipe on a blog that’s buried under pop-ups, life stories, and autoplaying videos? Just paste the URL and let AI do the heavy lifting. RecipeProMax reads the page, extracts the title, ingredients, step-by-step instructions, and hero image, and hands you back a clean, structured recipe ready to save to your library. No more copy-pasting between tabs, no more losing track of where you saw that perfect pasta, and no more wrestling with messy formatting — the entire web becomes your personal recipe box, ready to be organized and revisited whenever hunger strikes.

3. **Generate original recipes with AI**
   When you want something new but don’t know where to start, ask the AI to invent a recipe from scratch. Give it a prompt — “a cozy one-pot mushroom risotto for a rainy night” or “a spicy noodle dish using what’s left in my fridge” — and it’ll craft a complete recipe with ingredients, measurements, and method. It’s like having a creative sous-chef on call around the clock, ready to remix classics, invent weeknight dinners, accommodate dietary preferences, or help you cook through what you already have on hand instead of ordering takeout again.

4. **Discover your next meal with AI search and the gacha randomizer**
   Can’t decide what to cook? Describe what you’re craving in plain words — “something warm and comforting” or “a light summer dinner” — and let AI suggest recipe ideas that match your mood, or pull the lever on the gacha randomizer for a playful slot-machine spin that lands on a surprise pick from your library. It turns the nightly “what’s for dinner?” question into something genuinely fun, and you might just rediscover a forgotten favorite buried in your collection, or stumble onto the perfect dish for the moment when you’d otherwise default to the same three meals on rotation.

5. **Keep everything organized, personal, and private**
   Heart the recipes you love and filter your library to show only your favorites, so your most-loved dishes are always one tap away. Add free-form tags to group dishes by mood, season, ingredient, or occasion, and mark each recipe with its country of origin or flag it as “inspired by” a cuisine when it’s a creative twist rather than the traditional dish. Every ingredient can even list local Indonesian substitutes, so cooking stays practical no matter where you shop or what’s in stock. Images are downloaded and stored locally — no broken links when sites go down — and the whole library sits behind a single shared password, keeping your collection truly yours and yours alone.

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
