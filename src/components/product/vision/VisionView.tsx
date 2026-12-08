"use client";

import { Readex_Pro } from "next/font/google";
import { useRef, useState } from "react";
import { Media } from "@/components/Media";
import type { ProductContent, Section } from "@/lib/content-types";
import { fieldMaxLength } from "@/lib/order";
import { trackAddToCart } from "@/lib/pixel-events";
import type { Product } from "@/lib/products";
import { useOrderForm } from "../useOrderForm";
import "./vision.css";

// Design « Vision » (noir, blanc, gris : technologie premium) pour les objets high-tech.
// Textes, offres, photos et sections viennent du dashboard ; seuls ces textes fixes appartiennent au design.
const FORM_TITLE = "اطلب دابا، وخلّص فاش توصلك";
const SUBMIT = "اشتري الآن";
/** Engagements réels de la boutique (paiement à la livraison, livraison gratuite, appel de confirmation) */
const TRUST = [
  { ico: "💵", title: "الدفع عند الاستلام", text: "ما كاين حتى دفع مسبق" },
  { ico: "🚚", title: "توصيل مجاني", text: "لجميع مدن المغرب" },
  { ico: "📞", title: "تأكيد بالهاتف", text: "كنعيطو ليك قبل الإرسال" },
  { ico: "🔁", title: "استبدال سهل", text: "إلا وصلك فيه شي عيب" },
];
const PLACEHOLDERS: Record<string, string> = {
  name: "الاسم الكامل",
  phone: "06 00 00 00 00",
  city: "المدينة",
  address: "العنوان",
};
const ICONS = ["◐", "➤", "◉", "⏺", "⌖", "⚡"];

const readex = Readex_Pro({ subsets: ["arabic"], weight: ["400", "500", "600", "700"], variable: "--font-vision", preload: false });

const dh = (n: number) => `${n} درهم`;

type Art = React.ComponentProps<typeof Media>["art"];
type Go = (e?: React.MouseEvent) => void;

export function VisionView({ product, content }: { product: Product; content: ProductContent }) {
  const art = { category: product.category, metal: product.metal, stone: product.stone };
  const images = content.images.length > 0 ? content.images : ["jewel"];
  const { offers } = content;
  const [offerId, setOfferId] = useState(offers[0].id);
  const offer = offers.find((o) => o.id === offerId) ?? offers[0];
  const discount = content.compareAt > content.price ? Math.round((1 - content.price / content.compareAt) * 100) : 0;
  const features = content.features.filter(Boolean);

  const goToOrder: Go = (e) => {
    e?.preventDefault();
    trackAddToCart();
    document.getElementById("vsOrder")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const blocks = groupSections(content.sections);

  return (
    <div className={`vision-page ${readex.variable}`} dir="rtl" lang="ar">
      {/* ============ Achat ============ */}
      <section className="vs-hero">
        <div className="vs-wrap vs-hero-grid">
          <Gallery images={images} art={art} alt={`${content.type} ${content.name}`} discount={discount} />

          <div className="vs-buy">
            <span className="vs-kicker">{content.type}</span>
            <h1>{content.name}</h1>
            {content.tagline && <p className="vs-sub">{content.tagline}</p>}

            <div className="vs-price">
              <b>{dh(offer.price)}</b>
              {discount > 0 && offer.qty === 1 && <s>{dh(content.compareAt)}</s>}
              {offer.qty > 1 && offer.qty * content.price > offer.price && <s>{dh(offer.qty * content.price)}</s>}
              {discount > 0 && <em>−{discount}%</em>}
            </div>

            {features.length > 0 && (
              <ul className="vs-points">
                {features.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            )}

            <VisionOrderForm product={product} content={content} offerId={offer.id} total={offer.price}>
              <div className="vs-bundles" role="radiogroup" aria-label="العرض">
                {offers.map((o) => {
                  const was = o.qty * content.price;
                  return (
                    <button
                      key={o.id}
                      type="button"
                      role="radio"
                      aria-checked={o.id === offer.id}
                      className={`vs-bundle ${o.id === offer.id ? "on" : ""}`}
                      onClick={() => setOfferId(o.id)}
                    >
                      <span className="vs-radio" />
                      <span className="vs-bundle-txt">
                        <b>{o.label}</b>
                        {o.note ? <small>{o.note}</small> : o.qty > 1 && <small>{dh(Math.round(o.price / o.qty))} للوحدة</small>}
                      </span>
                      {o.tag && <span className="vs-bundle-tag">{o.tag}</span>}
                      <span className="vs-bundle-price">
                        <b>{dh(o.price)}</b>
                        {o.qty > 1 && was > o.price && <s>{dh(was)}</s>}
                      </span>
                    </button>
                  );
                })}
              </div>
            </VisionOrderForm>
          </div>
        </div>
      </section>

      {/* ============ Confiance ============ */}
      <section className="vs-trust">
        <div className="vs-wrap vs-trust-grid">
          {TRUST.map((t) => (
            <div key={t.title}>
              <span>{t.ico}</span>
              <b>{t.title}</b>
              <small>{t.text}</small>
            </div>
          ))}
        </div>
      </section>

      {blocks.map((block, i) =>
        Array.isArray(block) ? (
          <Features key={block[0].id} items={block} art={art} />
        ) : (
          <VisionSection
            key={block.id}
            section={block}
            art={art}
            onCta={goToOrder}
            flip={i % 2 === 1}
            heroImage={images[0]}
            price={content.price}
            compareAt={content.compareAt}
            features={features}
          />
        ),
      )}

      {content.sticky.enabled && (
        <div className={`vs-sticky ${content.sticky.where === "all" ? "vs-sticky--all" : ""}`}>
          {content.sticky.showImage && (
            <span className="vs-sticky-pic">
              <Media src={images[0]} art={art} thumb />
            </span>
          )}
          {content.sticky.showText && (
            <span className="vs-sticky-txt">
              <b>{content.name}</b>
              {dh(offer.price)}
            </span>
          )}
          <a href="#vsOrder" onClick={goToOrder}>
            {content.sticky.button}
          </a>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------ Galerie (glisser au doigt) */

function Gallery({ images, art, alt, discount }: { images: string[]; art: Art; alt: string; discount: number }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const go = (i: number) => {
    const el = track.current;
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
    setIndex(i);
  };
  return (
    <div className="vs-gallery">
      <div className="vs-stage">
        <div
          ref={track}
          className="vs-slides"
          onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        >
          {images.map((src, i) => (
            <div key={`${src}-${i}`} className="vs-slide">
              <Media src={src} art={art} alt={i === 0 ? alt : ""} priority={i === 0} />
            </div>
          ))}
        </div>
        {discount > 0 && <span className="vs-badge">−{discount}%</span>}
        {images.length > 1 && (
          <div className="vs-dots">
            {images.map((_, i) => (
              <button key={i} type="button" className={i === index ? "on" : ""} onClick={() => go(i)} aria-label={`صورة ${i + 1}`} />
            ))}
          </div>
        )}
      </div>
      {images.length > 1 && (
        <div className="vs-thumbs">
          {images.map((src, i) => (
            <button key={`${src}-${i}`} type="button" className={i === index ? "on" : ""} onClick={() => go(i)} aria-label={`صورة ${i + 1}`}>
              <Media src={src} art={art} thumb />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------ Formulaire */

function VisionOrderForm({
  product,
  content,
  offerId,
  total,
  children,
}: {
  product: Product;
  content: ProductContent;
  offerId: string;
  total: number;
  /** Choix de l'offre (lots), en tête du formulaire */
  children: React.ReactNode;
}) {
  const form = useOrderForm(product, content, offerId);
  const { errors } = form;
  return (
    <div className="vs-form-box" id="vsOrder">
      <form className="vs-form" onSubmit={form.submit} noValidate>
        {children}
        <p className="vs-form-title">{FORM_TITLE}</p>
        {content.sizes.length > 0 && (
          <div className="vs-field">
            <label>{content.sizeTitle}</label>
            <div className="vs-sizes" role="radiogroup">
              {content.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  role="radio"
                  aria-checked={form.size === s}
                  name="size"
                  className={form.size === s ? "on" : ""}
                  onClick={() => form.setSize(s)}
                >
                  {s}
                </button>
              ))}
            </div>
            {errors.size && <span className="vs-err">{errors.size}</span>}
          </div>
        )}
        {content.fields.map((f) => {
          const id = `vs-${f.id}`;
          const props = {
            id,
            name: f.id,
            value: form.values[f.id] ?? "",
            placeholder: PLACEHOLDERS[f.id] ?? f.label,
            maxLength: fieldMaxLength(f),
            className: errors[f.id] ? "vs-invalid" : "",
            "aria-invalid": !!errors[f.id],
          };
          return (
            <div key={f.id} className="vs-field">
              <label htmlFor={id}>{f.label}</label>
              {f.kind === "long" ? (
                <textarea {...props} rows={3} onChange={(e) => form.update(f, e.target.value)} />
              ) : (
                <input
                  {...props}
                  type={f.kind === "phone" ? "tel" : "text"}
                  inputMode={f.kind === "phone" ? "tel" : f.kind === "number" ? "numeric" : undefined}
                  dir={f.kind === "phone" ? "ltr" : undefined}
                  onChange={(e) => form.update(f, e.target.value)}
                  onBlur={(e) => form.checkPhone(f, e.target.value)}
                />
              )}
              {errors[f.id] && <span className="vs-err">{errors[f.id]}</span>}
            </div>
          );
        })}
        {/* Champ piège anti-robot, invisible pour les clients */}
        <input
          type="text"
          name="website"
          value={form.honeypot}
          onChange={(e) => form.setHoneypot(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          className="vs-hp"
          aria-hidden
        />
        {errors.form && <span className="vs-err">{errors.form}</span>}
        <button type="submit" className="vs-submit" disabled={form.sending}>
          {form.sending ? "جاري تسجيل الطلب..." : `${SUBMIT} · ${dh(total)}`}
        </button>
        <p className="vs-form-note">الدفع نقداً عند الاستلام · توصيل مجاني</p>
      </form>
    </div>
  );
}

/* ------------------------------------------------------------ Sections */

const isFeature = (s: Section) => s.layout === "text" && !!s.image;

/** Les sections « texte + image » qui se suivent forment la grille des fonctions */
function groupSections(sections: Section[]) {
  const blocks: (Section | Section[])[] = [];
  for (const s of sections) {
    const last = blocks[blocks.length - 1];
    if (isFeature(s) && Array.isArray(last)) last.push(s);
    else blocks.push(isFeature(s) ? [s] : s);
  }
  return blocks;
}

function Head({ section: s }: { section: Section }) {
  return (
    <div className="vs-head">
      {s.eyebrow && <span className="vs-kicker">{s.eyebrow}</span>}
      {(s.title || s.highlight) && (
        <h2>
          {s.title} {s.highlight && <span>{s.highlight}</span>}
        </h2>
      )}
      {s.layout !== "text" && s.text && <p>{s.text}</p>}
    </div>
  );
}

/** Grille des fonctions : une carte par fonction, photo verticale, titre et texte (défile au doigt sur téléphone) */
function Features({ items, art }: { items: Section[]; art: Art }) {
  return (
    <section className="vs-sec vs-features">
      <div className="vs-wrap">
        <div className="vs-head">
          <span className="vs-kicker">{items.length} مميزات</span>
          <h2>
            كلشي قدّام عينيك <span>بلا ما تحيدهم من الطريق</span>
          </h2>
        </div>
      </div>
      <div className="vs-feature-track">
        {items.map((s, i) => (
          <article key={s.id} className="vs-feature">
            <div className="vs-feature-pic">
              <Media src={s.image} art={art} alt={[s.title, s.highlight].filter(Boolean).join(" ")} />
              <span>{String(i + 1).padStart(2, "0")}</span>
            </div>
            <div className="vs-feature-txt">
              {s.eyebrow && <small>{s.eyebrow}</small>}
              <h3>{[s.title, s.highlight].filter(Boolean).join(" ")}</h3>
              {s.text && <p>{s.text}</p>}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function VisionSection({
  section: s,
  art,
  onCta,
  flip,
  heroImage,
  price,
  compareAt,
  features,
}: {
  section: Section;
  art: Art;
  onCta: Go;
  flip: boolean;
  heroImage: string;
  price: number;
  compareAt: number;
  features: string[];
}) {
  if (s.layout === "faq") {
    return (
      <section className="vs-sec vs-sec--gray">
        <div className="vs-wrap vs-narrow">
          <Head section={s} />
          <div className="vs-faq">
            {s.items.map((item, i) => (
              <details key={i}>
                <summary>{item.title}</summary>
                <p>{item.text}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // Dernier appel : photo du produit, points forts, prix et bouton
  if (s.layout === "text") {
    return (
      <section className="vs-sec">
        <div className="vs-wrap">
          <div className="vs-final">
            <div className="vs-final-pic">
              <Media src={heroImage} art={art} />
            </div>
            <div className="vs-final-txt">
              <Head section={s} />
              {s.text && <p className="vs-final-lead">{s.text}</p>}
              {features.length > 0 && (
                <ul className="vs-points vs-points--light">
                  {features.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              )}
              <div className="vs-price vs-price--light">
                <b>{dh(price)}</b>
                {compareAt > price && <s>{dh(compareAt)}</s>}
              </div>
              {s.button.trim() && (
                <a className="vs-btn vs-btn--light" href="#vsOrder" onClick={onCta}>
                  {s.button}
                </a>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Liste (contenu de la boîte, situations d'usage) et cartes (avantages) : photo à côté
  const list = s.layout === "list";
  return (
    <section className={`vs-sec ${flip ? "vs-sec--gray" : ""}`}>
      <div className={`vs-wrap ${s.image ? "vs-split" : ""} ${flip ? "vs-split--flip" : ""}`}>
        {s.image && (
          <div className="vs-split-pic">
            <Media src={s.image} art={art} alt={[s.title, s.highlight].filter(Boolean).join(" ")} />
          </div>
        )}
        <div>
          <Head section={s} />
          {list ? (
            <ul className="vs-check">
              {s.items.map((item, i) => (
                <li key={i}>
                  <b>{item.title}</b>
                  {item.text && <span>{item.text}</span>}
                </li>
              ))}
            </ul>
          ) : (
            <div className={`vs-cards ${s.layout === "steps" ? "vs-cards--steps" : ""}`}>
              {s.items.map((item, i) => (
                <div key={i} className="vs-card">
                  <span className="vs-card-ico">{s.layout === "steps" ? i + 1 : ICONS[i % ICONS.length]}</span>
                  <h4>{item.title}</h4>
                  {item.text && <p>{item.text}</p>}
                </div>
              ))}
            </div>
          )}
          {s.button.trim() && (
            <a className="vs-btn" href="#vsOrder" onClick={onCta}>
              {s.button}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
