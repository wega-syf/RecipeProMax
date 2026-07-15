"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { UtensilsCrossed, Plus, Sparkles, Search, Link2, Dices, LogOut, Loader2, Sun, Moon, Languages } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useApp } from "@/components/AppProvider";

export function Navbar() {
  const router = useRouter();
  const { t, lang, toggleLang, theme, toggleTheme } = useApp();
  const [scrapeOpen, setScrapeOpen] = useState(false);
  const [scrapeUrl, setScrapeUrl] = useState("");
  const [scraping, setScraping] = useState(false);

  const [generateOpen, setGenerateOpen] = useState(false);
  const [genPrompt, setGenPrompt] = useState("");
  const [generating, setGenerating] = useState(false);

  async function handleScrape(autoSave: boolean) {
    if (!scrapeUrl.trim()) return;
    setScraping(true);
    try {
      const res = await fetch("/api/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: scrapeUrl, autoSave, lang }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t("failedScrape"));

      if (autoSave) {
        toast.success(t("recipeSaved"));
        setScrapeOpen(false);
        setScrapeUrl("");
        router.push(`/recipes/${data.id}`);
      } else {
        setScrapeOpen(false);
        setScrapeUrl("");
        sessionStorage.setItem("recipeDraft", JSON.stringify(data.draft));
        router.push("/recipes/new?source=scrape");
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t("failedScrape"));
    } finally {
      setScraping(false);
    }
  }

  async function handleGenerate(autoSave: boolean) {
    setGenerating(true);
    try {
      const res = await fetch("/api/ai-generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: genPrompt, autoSave, lang }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t("failedGenerate"));

      if (autoSave) {
        toast.success(t("recipeGenerated"));
        setGenerateOpen(false);
        setGenPrompt("");
        router.push(`/recipes/${data.id}`);
      } else {
        setGenerateOpen(false);
        sessionStorage.setItem("recipeDraft", JSON.stringify(data.draft));
        router.push("/recipes/new?source=generate");
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t("failedGenerate"));
    } finally {
      setGenerating(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-2 px-4">
        <Link href="/" className="flex items-center gap-2 font-bold">
          <UtensilsCrossed className="h-5 w-5" />
          <span className="hidden sm:inline">{t("appName")}</span>
        </Link>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <Link href="/recipes/new" className={buttonVariants({ size: "sm", variant: "ghost" })}>
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">{t("new")}</span>
          </Link>

          <Button size="sm" variant="ghost" onClick={() => setGenerateOpen(true)}>
            <Sparkles className="h-4 w-4" />
            <span className="hidden sm:inline">{t("aiGenerate")}</span>
          </Button>

          <Link href="/search" className={buttonVariants({ size: "sm", variant: "ghost" })}>
            <Search className="h-4 w-4" />
            <span className="hidden sm:inline">{t("aiSearch")}</span>
          </Link>

          <Button size="sm" variant="ghost" onClick={() => setScrapeOpen(true)}>
            <Link2 className="h-4 w-4" />
            <span className="hidden sm:inline">{t("scrape")}</span>
          </Button>

          <Link href="/gacha" className={buttonVariants({ size: "sm", variant: "ghost" })}>
            <Dices className="h-4 w-4" />
            <span className="hidden sm:inline">{t("gacha")}</span>
          </Link>

          {/* Language toggle */}
          <Button size="sm" variant="ghost" onClick={toggleLang} title="Switch language">
            <Languages className="h-4 w-4" />
            <span className="text-xs font-semibold">{lang.toUpperCase()}</span>
          </Button>

          {/* Theme toggle */}
          <Button size="sm" variant="ghost" onClick={toggleTheme} title="Toggle dark mode">
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>

          <Button size="sm" variant="ghost" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Scrape Dialog */}
      <Dialog open={scrapeOpen} onOpenChange={setScrapeOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("scrapeTitle")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="scrape-url">{t("recipeUrl")}</Label>
            <Input
              id="scrape-url"
              placeholder={t("recipeUrlPlaceholder")}
              value={scrapeUrl}
              onChange={(e) => setScrapeUrl(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => handleScrape(false)} disabled={scraping || !scrapeUrl.trim()}>
              {scraping ? <Loader2 className="h-4 w-4 animate-spin" /> : t("previewEdit")}
            </Button>
            <Button onClick={() => handleScrape(true)} disabled={scraping || !scrapeUrl.trim()}>
              {scraping ? <Loader2 className="h-4 w-4 animate-spin" /> : t("saveDirectly")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Generate Dialog */}
      <Dialog open={generateOpen} onOpenChange={setGenerateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("generateTitle")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="gen-prompt">{t("generatePrompt")}</Label>
            <Textarea
              id="gen-prompt"
              placeholder={t("generatePlaceholder")}
              value={genPrompt}
              onChange={(e) => setGenPrompt(e.target.value)}
              rows={3}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => handleGenerate(false)} disabled={generating}>
              {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : t("previewEdit")}
            </Button>
            <Button onClick={() => handleGenerate(true)} disabled={generating}>
              {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : t("generateSave")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </header>
  );
}
