"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, Loader2, Sparkles, Plus } from "lucide-react";
import type { AiSearchSuggestion } from "@/lib/schemas";
import { toast } from "sonner";
import { useApp } from "@/components/AppProvider";

export function AiSearchClient() {
  const router = useRouter();
  const { t, lang } = useApp();
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<AiSearchSuggestion[]>([]);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setSuggestions([]);

    try {
      const res = await fetch("/api/ai-search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, lang }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Search failed");
      setSuggestions(data.suggestions);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Search failed");
    } finally {
      setLoading(false);
    }
  }

  async function saveSuggestion(s: AiSearchSuggestion) {
    if (s.sourceUrl) {
      toast.loading(t("scraping"), { id: "save" });
      const res = await fetch("/api/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: s.sourceUrl, autoSave: true, lang }),
      });
      if (res.ok) {
        const recipe = await res.json();
        toast.success(t("recipeSaved"), { id: "save" });
        router.push(`/recipes/${recipe.id}`);
      } else {
        toast.error(t("failedSave"), { id: "save" });
      }
    } else {
      toast.loading(t("generating"), { id: "save" });
      const res = await fetch("/api/ai-generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: s.title, autoSave: true, lang }),
      });
      if (res.ok) {
        const recipe = await res.json();
        toast.success(t("recipeSaved"), { id: "save" });
        router.push(`/recipes/${recipe.id}`);
      } else {
        toast.error(t("failedSave"), { id: "save" });
      }
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">{t("aiSearchTitle")}</h1>
      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder={t("aiSearchPlaceholder")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button type="submit" disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : t("search")}
        </Button>
      </form>

      {loading && (
        <div className="flex flex-col items-center py-12 gap-2">
          <Sparkles className="h-8 w-8 animate-pulse text-primary" />
          <p className="text-sm text-muted-foreground">{t("cookingUp")}</p>
        </div>
      )}

      {suggestions.length > 0 && (
        <div className="space-y-3">
          {suggestions.map((s, i) => (
            <Card key={i}>
              <CardContent className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <h3 className="font-semibold">{s.title}</h3>
                    <p className="text-sm text-muted-foreground">{s.description}</p>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => saveSuggestion(s)}>
                    <Plus className="h-4 w-4" />
                    {t("save")}
                  </Button>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge variant="secondary" className="text-xs">{s.country}</Badge>
                  {s.keyIngredients.map((ing) => (
                    <span key={ing} className="text-xs text-muted-foreground">{ing}</span>
                  ))}
                </div>
                {s.why && <p className="text-xs text-primary italic">{s.why}</p>}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
