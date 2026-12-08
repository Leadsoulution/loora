import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductPage } from "@/components/product/ProductPage";
import { getPageStore } from "@/lib/content";
import type { ProductContent } from "@/lib/content-types";
import { getProduct, PRODUCTS } from "@/lib/products";

// Page HTML complète générée pour chaque produit avec le contenu en ligne au moment de la compilation.
// Si le contenu a changé depuis, public/api/page.php sert la version /s/<slug>/ à la place.
export const dynamicParams = false;

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/produit/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const content = (await getPageStore()).products[slug];
  return content ? { title: `${content.type} ${content.name}`, description: content.description } : {};
}

const SITE = "https://loora.ma";

/** Fiche « Product » de schema.org : nom, photos, prix en dirhams, pour les résultats Google */
function productJsonLd(slug: string, content: ProductContent) {
  const images = content.images
    .filter((src) => !src.startsWith("jewel"))
    .map((src) => (src.startsWith("/") ? `${SITE}${src}` : src));
  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${content.type} ${content.name}`,
    description: content.description,
    image: images,
    sku: content.sku || slug,
    offers: {
      "@type": "Offer",
      url: `${SITE}/produit/${slug}/`,
      priceCurrency: "MAD",
      price: content.price,
      availability: "https://schema.org/InStock",
    },
  };
  // « < » échappé : aucun texte ne peut fermer la balise script
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export default async function Page({ params }: PageProps<"/produit/[slug]">) {
  const { slug } = await params;
  if (!getProduct(slug)) notFound();
  const { logo, theme, products, pixels } = await getPageStore();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: productJsonLd(slug, products[slug]) }} />
      <ProductPage slug={slug} initial={{ logo, theme, content: products[slug], pixels }} />
    </>
  );
}
