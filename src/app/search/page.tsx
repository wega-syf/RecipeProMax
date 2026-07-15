import { Navbar } from "@/components/Navbar";
import { AiSearchClient } from "@/components/AiSearchClient";

export default function SearchPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-6">
        <AiSearchClient />
      </main>
    </>
  );
}
