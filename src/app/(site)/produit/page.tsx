import type { Metadata } from "next";
import Link from "next/link";
import { LogoHeader } from "@/components/LogoHeader";
import { Media } from "@/components/Media";
import { getPageStore } from "@/lib/content";
import { PRODUCTS } from "@/lib/products";

// Catalogue : tous les produits du site, avec photo, nom et prix, chacun menant à sa fiche.
// Généré à la compilation avec le contenu en ligne (reconstruit toutes les 6 heures).
export const metadata: Metadata = { title: "منتجاتنا · LOORA" };

const dh = (n: number) => `${n} درهم`;

export default async function Catalogue() {
  const { logo, products } = await getPageStore();
  // Les fiches en français doublent la même fiche en arabe : une seule carte par produit
  const items = PRODUCTS.filter((p) => products[p.slug] && products[p.slug].lang !== "fr");

  return (
    <>
      <LogoHeader logo={logo} />
      <main dir="rtl" lang="ar" className="flex-1 bg-[#faf7f4] px-4 pb-16 pt-8 text-right sm:px-6">
        <div className="mx-auto max-w-6xl">
          <h1 className="text-center text-2xl font-bold text-[#2a211b] sm:text-3xl">منتجاتنا</h1>
          <p className="mt-2 text-center text-sm text-[#74585a]">الدفع عند الاستلام · توصيل مجاني لجميع المدن</p>

          <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {items.map((p, i) => {
              const c = products[p.slug];
              const title = [c.type, c.name].filter(Boolean).join(" ");
              const discount = c.compareAt > c.price ? Math.round((1 - c.price / c.compareAt) * 100) : 0;
              const art = { category: p.category, metal: p.metal, stone: p.stone };
              return (
                <li key={p.slug}>
                  <Link
                    href={`/produit/${p.slug}/`}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-black/5 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <span className="relative block aspect-square overflow-hidden bg-[#f3eee8]">
                      <Media
                        src={c.images[0] ?? "jewel"}
                        art={art}
                        alt={title}
                        priority={i < 4}
                        className="h-full w-full transition duration-300 group-hover:scale-105"
                      />
                      {discount > 0 && (
                        <span className="absolute right-2 top-2 rounded-full bg-[#8c1c2c] px-2 py-0.5 text-xs font-bold text-white">
                          −{discount}%
                        </span>
                      )}
                    </span>
                    <span className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
                      <span className="line-clamp-2 text-sm font-bold leading-6 text-[#2a211b] sm:text-base">{title}</span>
                      <span className="mt-auto flex flex-wrap items-baseline gap-2">
                        <b className="text-base text-[#8c1c2c] sm:text-lg">{dh(c.price)}</b>
                        {discount > 0 && <s className="text-xs text-[#9a8a85]">{dh(c.compareAt)}</s>}
                      </span>
                      <span className="rounded-xl bg-[#2a211b] py-2 text-center text-sm font-bold text-white transition group-hover:bg-[#8c1c2c]">
                        اطلب الآن
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </main>
    </>
  );
}
