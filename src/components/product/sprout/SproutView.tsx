"use client";

import { Baloo_Bhaijaan_2 } from "next/font/google";
import { useEffect, useState } from "react";
import { Media } from "@/components/Media";
import type { ProductContent, Section } from "@/lib/content-types";
import { fieldMaxLength } from "@/lib/order";
import { trackAddToCart } from "@/lib/pixel-events";
import type { Product } from "@/lib/products";
import { useOrderForm } from "../useOrderForm";
import "./sprout.css";

// Design « Sprout » (clair, menthe, joyeux) pour les objets qui « parlent » : le pot qui montre
// l'humeur de la plante (capteur planté dans la terre). Textes, offres, photos et sections viennent du dashboard ;
// seuls ces textes fixes et les 4 statuts animés appartiennent au design.
const TEXT = {
  ar: {
    top: "🌱 توصيل مجاني لجميع المدن · الدفع عند الاستلام",
    formTitle: "اطلب دابا وخلّص فاش توصلك",
    submit: "تأكيد الطلب",
    sending: "جاري تسجيل الطلب...",
    trust: ["💵 الدفع عند الاستلام", "🚚 توصيل مجاني", "🔁 استبدال سهل"],
    placeholders: { name: "الاسم الكامل", phone: "06 00 00 00 00", city: "المدينة", address: "العنوان" } as Record<string, string>,
    photo: "صورة",
    moodsPill: "4 حالات",
    moodsTitle: "النبتة ديالك",
    moodsHighlight: "كتقول ليك شنو بغات",
    moodsText: "الشاشة كتبدّل الوجه حسب الحالة: ما بقيتيش تخمّن واش خاصها الما ولا الضو.",
    moodsCta: "بغيتها لنبتتي 🌿",
    moods: {
      soif: ["عطشانة", "التربة ناشفة: الوقت باش تسقيها."],
      sombre: ["محتاجة الضو", "البلاصة مظلمة بزاف: قرّبها من الشرجم."],
      froid: ["بردانة", "الجو بارد عليها: بعّدها من البرد والكليماتيزور."],
      content: ["فرحانة", "كلشي مزيان: الما والضو والحرارة مناسبين."],
    } as Record<string, [string, string]>,
    dh: (n: number) => `${n} درهم`,
  },
  fr: {
    top: "🌱 Livraison gratuite partout au Maroc · Paiement à la livraison",
    formTitle: "Commandez maintenant, payez à la livraison",
    submit: "Confirmer la commande",
    sending: "Enregistrement de la commande...",
    trust: ["💵 Paiement à la livraison", "🚚 Livraison gratuite", "🔁 Échange facile"],
    placeholders: { name: "Nom complet", phone: "06 00 00 00 00", city: "Ville", address: "Adresse" } as Record<string, string>,
    photo: "Photo",
    moodsPill: "4 humeurs",
    moodsTitle: "Votre plante",
    moodsHighlight: "vous dit ce qu'elle veut",
    moodsText: "L'écran change de visage selon son état : plus besoin de deviner si elle a besoin d'eau ou de lumière.",
    moodsCta: "Je le veux pour ma plante 🌿",
    moods: {
      soif: ["Assoiffée", "La terre est sèche : c'est le moment de l'arroser."],
      sombre: ["Manque de lumière", "L'endroit est trop sombre : rapprochez-la de la fenêtre."],
      froid: ["A froid", "Il fait trop froid pour elle : éloignez-la du froid et de la clim."],
      content: ["Heureuse", "Tout va bien : l'eau, la lumière et la température sont parfaites."],
    } as Record<string, [string, string]>,
    dh: (n: number) => `${n} DH`,
  },
};
type Text = (typeof TEXT)["ar"];
const CARD_ICONS = ["💧", "☀️", "🌡️", "😊", "🔋", "🎁"];

/** Les 4 humeurs que le capteur affiche, avec leur animation (nom et conseil dans TEXT) */
const MOODS = [
  { id: "soif", color: "#ff8a3d", soft: "#fff1e6" },
  { id: "sombre", color: "#7c4ddb", soft: "#f1eafd" },
  { id: "froid", color: "#3b7bf0", soft: "#e8f0fe" },
  { id: "content", color: "#2fb37f", soft: "#e4f7ef" },
];

const baloo = Baloo_Bhaijaan_2({ subsets: ["arabic", "latin"], weight: ["500", "700", "800"], variable: "--font-sprout", preload: false });

type Art = React.ComponentProps<typeof Media>["art"];
type Go = (e?: React.MouseEvent) => void;

export function SproutView({ product, content }: { product: Product; content: ProductContent }) {
  const art = { category: product.category, metal: product.metal, stone: product.stone };
  const images = content.images.length > 0 ? content.images : ["jewel"];
  const [view, setView] = useState(0);
  const current = Math.min(view, images.length - 1);
  const { offers } = content;
  const [offerId, setOfferId] = useState(offers[0].id);
  const offer = offers.find((o) => o.id === offerId) ?? offers[0];
  const discount = content.compareAt > content.price ? Math.round((1 - content.price / content.compareAt) * 100) : 0;
  const t = TEXT[content.lang] ?? TEXT.ar;
  const { dh } = t;

  const goToOrder: Go = (e) => {
    e?.preventDefault();
    trackAddToCart();
    document.getElementById("spOrder")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <div className={`sprout-page ${baloo.variable}`} dir={content.lang === "fr" ? "ltr" : "rtl"} lang={content.lang}>
      <div className="sp-top">{t.top}</div>

      <section className="sp-hero">
        <div className="sp-wrap sp-hero-grid">
          <div className="sp-gallery">
            <div className="sp-main">
              <Media src={images[current]} art={art} alt={`${content.type} ${content.name}`} priority />
              {discount > 0 && <span className="sp-sale">−{discount}%</span>}
            </div>
            {images.length > 1 && (
              <div className="sp-thumbs">
                {images.map((src, i) => (
                  <button
                    key={`${src}-${i}`}
                    type="button"
                    className={current === i ? "on" : ""}
                    onClick={() => setView(i)}
                    aria-label={`${t.photo} ${i + 1}`}
                  >
                    <Media src={src} art={art} thumb />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="sp-buy">
            {content.tagline && <span className="sp-pill">{content.tagline}</span>}
            <h1>
              {content.type} <span>{content.name}</span>
            </h1>
            <div className="sp-faces" aria-hidden>
              {MOODS.map((m) => (
                // eslint-disable-next-line @next/next/no-img-element -- petites animations fixes du design
                <img key={m.id} src={`/plant/${m.id}.webp`} alt="" width={44} height={44} />
              ))}
            </div>
            {content.description && <p className="sp-lead">{content.description}</p>}
            <div className="sp-price">
              <b>{dh(content.price)}</b>
              {discount > 0 && <s>{dh(content.compareAt)}</s>}
            </div>
            {content.features.some(Boolean) && (
              <ul className="sp-feats">
                {content.features.filter(Boolean).map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            )}

            <SproutOrderForm product={product} content={content} offerId={offer.id} total={offer.price} t={t}>
              <div className={`sp-offers ${offers.length === 3 ? "sp-offers--3" : ""}`} role="radiogroup">
                {offers.map((o) => {
                  const was = o.qty * content.price;
                  return (
                    <button
                      key={o.id}
                      type="button"
                      role="radio"
                      aria-checked={o.id === offer.id}
                      className={`sp-offer ${o.id === offer.id ? "on" : ""}`}
                      onClick={() => setOfferId(o.id)}
                    >
                      {o.tag && <span className="sp-offer-tag">{o.tag}</span>}
                      <span className="sp-offer-label">{o.label}</span>
                      <b>{dh(o.price)}</b>
                      {o.qty > 1 && was > o.price ? <s>{dh(was)}</s> : o.note ? <small>{o.note}</small> : null}
                    </button>
                  );
                })}
              </div>
            </SproutOrderForm>
            {content.video && (
              <div className="sp-video">
                <Media src={content.video} art={art} alt={`${content.type} ${content.name}`} />
              </div>
            )}
          </div>
        </div>
      </section>

      <MoodBoard onCta={goToOrder} t={t} />

      {groupSections(content.sections).map((block, i) =>
        Array.isArray(block) ? (
          <Stories key={block[0].id} stories={block} art={art} onCta={goToOrder} />
        ) : (
          <SproutSection key={block.id} section={block} art={art} onCta={goToOrder} tint={i % 2 === 0} />
        ),
      )}

      {content.sticky.enabled && (
        <div className={`sp-sticky ${content.sticky.where === "all" ? "sp-sticky--all" : ""}`}>
          {content.sticky.showText && (
            <span className="sp-sticky-txt">
              <b>
                {content.type} {content.name}
              </b>
              {dh(offer.price)}
            </span>
          )}
          <a href="#spOrder" onClick={goToOrder}>
            {content.sticky.button}
          </a>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------ Les 4 humeurs */

function MoodBoard({ onCta, t }: { onCta: Go; t: Text }) {
  const [index, setIndex] = useState(0);
  const [touched, setTouched] = useState(false);
  const mood = MOODS[index];

  // Tant que le client ne choisit pas, les humeurs défilent toutes seules
  useEffect(() => {
    if (touched || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % MOODS.length), 3200);
    return () => window.clearInterval(timer);
  }, [touched]);

  return (
    <section className="sp-moods" style={{ "--c": mood.color, "--soft": mood.soft } as React.CSSProperties}>
      <div className="sp-wrap">
        <div className="sp-head">
          <span className="sp-pill">{t.moodsPill}</span>
          <h2>
            {t.moodsTitle} <span>{t.moodsHighlight}</span>
          </h2>
          <p>{t.moodsText}</p>
        </div>

        <div className="sp-mood-grid">
          <div className="sp-mood-stage">
            {MOODS.map((m, i) => (
              // eslint-disable-next-line @next/next/no-img-element -- animations fixes du design
              <img
                key={m.id}
                src={`/plant/${m.id}.webp`}
                alt={i === index ? t.moods[m.id][0] : ""}
                className={i === index ? "on" : ""}
                width={360}
                height={360}
                loading="lazy"
                decoding="async"
              />
            ))}
          </div>
          <div className="sp-mood-side">
            <div className="sp-mood-tabs" role="tablist">
              {MOODS.map((m, i) => (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  className={i === index ? "on" : ""}
                  style={{ "--c": m.color, "--soft": m.soft } as React.CSSProperties}
                  onClick={() => {
                    setTouched(true);
                    setIndex(i);
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- animations fixes du design */}
                  <img src={`/plant/${m.id}.webp`} alt="" width={56} height={56} loading="lazy" />
                  <span>{t.moods[m.id][0]}</span>
                </button>
              ))}
            </div>
            <div className="sp-mood-tip" aria-live="polite">
              <b>{t.moods[mood.id][0]}</b>
              <p>{t.moods[mood.id][1]}</p>
            </div>
            <a className="sp-cta" href="#spOrder" onClick={onCta}>
              {t.moodsCta}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ Formulaire */

function SproutOrderForm({
  product,
  content,
  offerId,
  total,
  t,
  children,
}: {
  product: Product;
  content: ProductContent;
  offerId: string;
  total: number;
  t: Text;
  /** Choix de l'offre, en tête du formulaire */
  children: React.ReactNode;
}) {
  const form = useOrderForm(product, content, offerId);
  const { errors } = form;

  return (
    <div className="sp-form-box" id="spOrder">
      <div className="sp-form-head">
        <span>{t.formTitle}</span>
        <b>{t.dh(total)}</b>
      </div>
      <form className="sp-form" onSubmit={form.submit} noValidate>
        {children}
        {content.sizes.length > 0 && (
          <div className="sp-field">
            <label>{content.sizeTitle}</label>
            <div className="sp-sizes" role="radiogroup">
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
            {errors.size && <span className="sp-err">{errors.size}</span>}
          </div>
        )}

        {content.fields.map((f) => {
          const id = `sp-${f.id}`;
          const props = {
            id,
            name: f.id,
            value: form.values[f.id] ?? "",
            placeholder: t.placeholders[f.id] ?? f.label,
            maxLength: fieldMaxLength(f),
            className: errors[f.id] ? "sp-invalid" : "",
            "aria-invalid": !!errors[f.id],
          };
          return (
            <div key={f.id} className="sp-field">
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
              {errors[f.id] && <span className="sp-err">{errors[f.id]}</span>}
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
          className="sp-hp"
          aria-hidden
        />

        {errors.form && <span className="sp-err">{errors.form}</span>}
        <button type="submit" className="sp-submit" disabled={form.sending}>
          {form.sending ? t.sending : `${t.submit} · ${t.dh(total)}`}
        </button>
        <ul className="sp-trust">
          {t.trust.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </form>
    </div>
  );
}

/* ------------------------------------------------------------ Sections */

const isStory = (s: Section) => s.layout === "text" && !!s.image;

function groupSections(sections: Section[]) {
  const blocks: (Section | Section[])[] = [];
  for (const s of sections) {
    const last = blocks[blocks.length - 1];
    if (isStory(s) && Array.isArray(last)) last.push(s);
    else blocks.push(isStory(s) ? [s] : s);
  }
  return blocks;
}

function Title({ section: s, as: Tag = "h2" }: { section: Section; as?: "h2" | "h3" }) {
  if (!s.title && !s.highlight) return null;
  return (
    <Tag>
      {s.title} {s.highlight && <span>{s.highlight}</span>}
    </Tag>
  );
}

function Stories({ stories, art, onCta }: { stories: Section[]; art: Art; onCta: Go }) {
  return (
    <section className="sp-sec">
      <div className="sp-wrap sp-stories">
        {stories.map((s, i) => (
          <article key={s.id} className={`sp-story ${i % 2 ? "sp-story--flip" : ""}`}>
            <div className="sp-story-pic">
              <Media src={s.image} art={art} alt={[s.title, s.highlight].filter(Boolean).join(" ")} />
            </div>
            <div className="sp-story-txt">
              {s.eyebrow && <span className="sp-pill">{s.eyebrow}</span>}
              <Title section={s} as="h3" />
              {s.text.split(/\n\s*\n/).map((p, k) => p.trim() && <p key={k}>{p}</p>)}
              {s.button.trim() && (
                <a className="sp-cta sp-cta--small" href="#spOrder" onClick={onCta}>
                  {s.button}
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function SproutSection({ section: s, art, onCta, tint }: { section: Section; art: Art; onCta: Go; tint: boolean }) {
  const head = (
    <div className="sp-head">
      {s.eyebrow && <span className="sp-pill">{s.eyebrow}</span>}
      <Title section={s} />
      {s.layout !== "text" && s.text && <p>{s.text}</p>}
    </div>
  );

  if (s.layout === "faq") {
    return (
      <section className={`sp-sec ${tint ? "sp-sec--tint" : ""}`}>
        <div className="sp-wrap sp-narrow">
          {head}
          <div className="sp-faq">
            {s.items.map((item, i) => (
              <details key={i} open={i === 0}>
                <summary>{item.title}</summary>
                <p>{item.text}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (s.layout === "text") {
    return (
      <section className="sp-sec">
        <div className="sp-wrap">
          <div className="sp-final">
            {head}
            {s.text && <p>{s.text}</p>}
            {s.button.trim() && (
              <a className="sp-cta" href="#spOrder" onClick={onCta}>
                {s.button}
              </a>
            )}
          </div>
        </div>
      </section>
    );
  }

  const steps = s.layout === "steps";
  return (
    <section className={`sp-sec ${tint ? "sp-sec--tint" : ""}`}>
      <div className="sp-wrap">
        {head}
        <div className={`sp-cards ${steps ? "sp-cards--steps" : ""} ${s.items.length === 4 ? "sp-cards--4" : ""}`}>
          {s.items.map((item, i) => (
            <div key={i} className="sp-card">
              <span className="sp-card-ico">{steps ? i + 1 : CARD_ICONS[i % CARD_ICONS.length]}</span>
              <h4>{item.title}</h4>
              {item.text && <p>{item.text}</p>}
            </div>
          ))}
        </div>
        {s.image && (
          <div className="sp-wide-pic">
            <Media src={s.image} art={art} />
          </div>
        )}
        {s.button.trim() && (
          <div className="sp-center">
            <a className="sp-cta" href="#spOrder" onClick={onCta}>
              {s.button}
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
