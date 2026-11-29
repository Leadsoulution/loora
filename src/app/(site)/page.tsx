import type { Metadata } from "next";

// Page d'accueil volontairement vide : un simple message, sans en-tête ni produit.
// Les clients arrivent directement sur les pages produit (/produit/…) depuis les publicités.
export const metadata: Metadata = { title: "LOORA" };

export default function Home() {
  return (
    <main className="flex min-h-screen flex-1 items-center justify-center bg-white px-6">
      <h1 className="text-center text-2xl font-medium tracking-wide text-[#2a211b] sm:text-3xl">Welcome to our website</h1>
    </main>
  );
}
