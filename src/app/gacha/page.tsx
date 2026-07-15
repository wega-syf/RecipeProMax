import { Suspense } from "react";
import { Navbar } from "@/components/Navbar";
import { GachaClient } from "@/components/GachaClient";

export default function GachaPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-2xl px-4 py-6">
        <Suspense fallback={null}>
          <GachaClient />
        </Suspense>
      </main>
    </>
  );
}
