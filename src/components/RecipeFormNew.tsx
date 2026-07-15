"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { RecipeForm, draftToInput } from "@/components/RecipeForm";
import type { AiRecipeDraft } from "@/lib/schemas";

export function RecipeFormNew() {
  const searchParams = useSearchParams();
  const source = searchParams.get("source");
  const [draft, setDraft] = useState<AiRecipeDraft | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (source === "scrape" || source === "generate") {
      const raw = sessionStorage.getItem("recipeDraft");
      if (raw) {
        try {
          setDraft(JSON.parse(raw) as AiRecipeDraft);
        } catch { /* ignore */ }
      }
    }
    setLoaded(true);
  }, [source]);

  if (!loaded) return null;

  return <RecipeForm initialData={draft ? draftToInput(draft) : undefined} />;
}
