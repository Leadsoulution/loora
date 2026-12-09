"use client";

import { useEffect, useRef, useState } from "react";
import { Media } from "@/components/Media";
import type { ProductContent, Section } from "@/lib/content-types";
import { fieldMaxLength } from "@/lib/order";
import { trackAddToCart } from "@/lib/pixel-events";
import type { Product } from "@/lib/products";
import { useOrderForm } from "../useOrderForm";
import "./sweet.css";

// Design « Sweet » (rose fraise et crème) : reprend la structure d'une page de parfum solide.
// Titre, prix, photos, offres et questions viennent du dashboard ; les grandes sections
// illustrées plus bas (onglets, vitrine, frise, mode d'emploi, comparatif…) sont fixes.
const S = "/sweet";

const MARQUEE = ["SWEET SPOT BY SWEETUMS", "فراولة وكريمة", "عطر صلب بلا كحول", "ريحة كتخلّيه يقرّب", "15 غ · ساهل تحمليه"];
const VIDEOS = ["v1", "v2", "v3"];
const BENEFIT_ICONS = [
  "M12 2C9 6 5 9.5 5 14a7 7 0 0014 0c0-4.5-4-8-7-12zm0 17a5 5 0 01-5-5c0-2.5 2.5-5.5 5-8.5 2.5 3 5 6 5 8.5a5 5 0 01-5 5z",
  "M12 2a10 10 0 100 20 10 10 0 000-20zm0 2a8 8 0 110 16 8 8 0 010-16zm-4 5h8v2H8zm0 4h8v2H8z",
  "M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z",
  "M19 6h-2V4a2 2 0 00-2-2H9a2 2 0 00-2 2v2H5a2 2 0 00-2 2v12a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2zM9 4h6v2H9zm10 16H5V8h14z",
];
const OFFER_SUBS: Record<number, [string, string]> = {
  1: ["Sweet Spot · 15 غ", "باش تكتشفي الريحة"],
  2: ["Sweet Spot · 30 غ", "أكثر بثمن أقل"],
  3: ["Sweet Spot · 45 غ", "أحسن ثمن للقطعة"],
};

const TABS = [
  {
    tab: "قريب منك",
    img: "t1",
    tag: "باش تبقاي فالبال",
    num: "01 / لعبة الجاذبية",
    title: "ديك اللحظة اللي كيقرّب فيها شي حد لعنقك…",
    text: "كاينين تفاصيل كتكون جزء من الكيمياء بين جوج. Sweet Spot كيرافق هاد اللقاءات بريحة حلوة ودافئة، مثالية باش تحسي براسك مميزة فمناسبة مختلفة.",
    note: "تفصيل صغير كيرافق لحظاتك الخاصة",
  },
  {
    tab: "فراولة وكريمة",
    img: "t2",
    tag: "خليط حلو وكريمي",
    num: "02 / تركيبة لذيذة",
    title: "بحال فراولة طرية مغطية بالكريمة",
    text: "الريحة ديالو كتجمع بين انتعاش الفراولة ونعومة الكريمة المخفوقة. عطر غورماند بطابع حلو، أنثوي ومرح.",
    note: "نوتات حلوة كتصحّي الحواس",
  },
  {
    tab: "لحظات خاصة",
    img: "t3",
    tag: "الجانب الجذاب ديالك",
    num: "03 / أحلى جزء",
    title: "موعد، جوج أشخاص، وحتى واحد ما بغا يودّع",
    text: "قبل عشاء، ليلة خاصة ولا لقاء ما كان فالبال، حطي شوية من عطرك المفضل. طقس التوجاد حتى هو جزء من اللحظة.",
    note: "لمسة خاصة لخرجاتكم بجوج",
  },
  {
    tab: "طريقة الاستعمال",
    img: "t4",
    tag: "بلا رشاش وبلا تعقيد",
    num: "04 / الطقس ديالك",
    title: "مسحة وحدة وأنت واجدة تخرجي",
    text: "دوزي البارة مباشرة على البشرة فبلايص بحال العنق والمعصم. الشكل الصلب كيخليك تحطي القدر اللي بغيتي، بلا ما ترشي العطر فكل بلاصة.",
    note: "استعمال مباشر وعملي",
  },
  {
    tab: "ساهل تحمليه",
    img: "g3",
    tag: "15 غرام ديال الحلاوة",
    num: "05 / ديما معاك",
    title: "الصاك ديالك فيه بلاصة لهاد السر الصغير",
    text: "ما بقاش خاصك تهزي قراعي كبار. Sweet Spot جاي فبارة صغيرة ديال 15 غ، كتخبيها بسهولة وكتهزيها معاك باش تجددي ريحتك فاش ما بغيتي.",
    note: "صغير، خفيف وساهل فالحمل",
  },
];

const SHOWCASE = [
  { ico: "♥", title: "ريحة حلوة وما كتقاومش", text: "نوتات كريمية ديال الفراولة كتذوب مع دفء بشرتك الطبيعي." },
  { ico: "✦", title: "تركيبة صلبة بلا كحول", text: "كتدوز بنعومة على العنق، المعصم ولا الصدر بلا ما تنشّف ولا تسيل." },
  { ico: "✓", title: "صغير وكتهزيه معاك", text: "كيدخل فأي صاك ولا جيب باش تجددي ريحتك فثواني." },
];

const TIMELINE = [
  { title: "قبل ما تخرجي", text: "لمسة أخيرة فالعنق ولا المعصم باش تكملي التوجاد ديالك." },
  { title: "فموعد", text: "ريحة حلوة كترافق الهضرة ولحظات القرب." },
  { title: "فالخرجات ديالك", text: "عشاء، خرجة مع صاحباتك ولا أي مناسبة باش تحسي براسك مزيانة." },
  { title: "فاش ما بغيتي", text: "الشكل الصلب والصغير كيخليك تهزيه معاك وتجددي ريحتك." },
];

const STEPS = [
  { label: "وجدي بشرتك", title: "ختاري البلايص المفضلة", text: "على بشرة نقية ونشفة، ختاري بلايص بحال العنق والمعصم فين عادة كتحطي العطر.", ico: "♡" },
  { label: "حطي Sweet Spot", title: "لمسة ديال الفراولة والكريمة", text: "دوزي البارة بنعومة على البشرة. الشكل الصلب كيعطيك استعمال مباشر ودقيق.", ico: "✧" },
  { label: "استمتعي باللحظة", title: "خرجي واستمتعي بريحتك", text: "هزيه معاك للمواعيد، الخرجات واللحظات اللي بغيتي تحسي فيها براسك مزيانة.", ico: "♥" },
];

const COMPARE: [string, "check" | string, string][] = [
  ["تركيبة بلا كحول", "check", "حسب التركيبة"],
  ["شكل صلب فبارة", "check", "—"],
  ["استعمال مباشر ودقيق", "check", "بالرشاش"],
  ["ريحة الفراولة والكريمة", "check", "حسب العطر"],
  ["صغير وساهل فالحمل", "check", "حسب الحجم"],
];

const dh = (n: number) => `${n} درهم`;

type Art = React.ComponentProps<typeof Media>["art"];
type Go = (e?: React.MouseEvent) => void;

export function SweetView({ product, content }: { product: Product; content: ProductContent }) {
  const art = { category: product.category, metal: product.metal, stone: product.stone };
  const images = content.images.length > 0 ? content.images : ["jewel"];
  const { offers } = content;
  const [offerId, setOfferId] = useState(offers[0].id);
  const offer = offers.find((o) => o.id === offerId) ?? offers[0];
  const discount = content.compareAt > content.price ? Math.round((1 - content.price / content.compareAt) * 100) : 0;
  const features = content.features.filter(Boolean);
  const faq = content.sections.find((s) => s.layout === "faq");

  const goToOrder: Go = (e) => {
    e?.preventDefault();
    trackAddToCart();
    document.getElementById("swOrder")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <div className="sweet-page" dir="rtl" lang="ar">
      {/* ============ Achat ============ */}
      <section className="sw-main">
        <div className="sw-main-grid">
          <Gallery images={images} art={art} alt={`${content.type} ${content.name}`} />

          <div className="sw-info">
            <div className="sw-badges">
              <div className="sw-badge">
                <div className="sw-badge-num">{discount > 0 ? `−${discount}%` : "#1"}</div>
                <div className="sw-badge-info">
                  <b>{discount > 0 ? `تخفيض لحد ${discount}%` : "عرض خاص"}</b>
                  <small>أحسن عرض هاد العام</small>
                </div>
              </div>
              <div className="sw-badge">
                <div className="sw-badge-num sw-badge-num--sm">عطر صلب</div>
                <div className="sw-badge-info">
                  <b>{content.name}</b>
                  <small>ريحة الفراولة والكريمة</small>
                </div>
              </div>
            </div>

            {content.tagline && <div className="sw-pre">{content.tagline}</div>}
            <h1 className="sw-title">
              وإلا ولّات ريحتك جزء من <span>ذكرياته؟</span>
            </h1>
            <hr className="sw-hr" />
            {content.description && <p className="sw-desc">{content.description}</p>}

            {features.length > 0 && (
              <div className="sw-benefits">
                {features.map((f, i) => (
                  <div key={i} className="sw-benefit">
                    <span className="sw-benefit-ico">
                      <svg viewBox="0 0 24 24" aria-hidden>
                        <path d={BENEFIT_ICONS[i % BENEFIT_ICONS.length]} />
                      </svg>
                    </span>
                    <span>{f}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="sw-offers-head">
              <span>العروض المتاحة</span>
            </div>
            <div className="sw-offers" role="radiogroup" aria-label="العرض">
              {offers.map((o) => {
                const [sub, pill] = OFFER_SUBS[o.qty] ?? [`${o.qty} قطع`, ""];
                return (
                  <button
                    key={o.id}
                    type="button"
                    role="radio"
                    aria-checked={o.id === offer.id}
                    className={`sw-offer ${o.id === offer.id ? "on" : ""}`}
                    onClick={() => setOfferId(o.id)}
                  >
                    {o.tag && <span className="sw-offer-flag">{o.tag}</span>}
                    <span className="sw-offer-left">
                      <b>{o.label}</b>
                      <small>{o.note || sub}</small>
                      {pill && <i>{pill}</i>}
                    </span>
                    {o.image && (
                      <span className="sw-offer-img">
                        <Media src={o.image} art={art} thumb />
                      </span>
                    )}
                    <span className="sw-offer-right">
                      <b>{dh(o.price)}</b>
                      <small>{o.qty > 1 ? `${dh(Math.round(o.price / o.qty))} للقطعة` : "قطعة وحدة"}</small>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="sw-ship">
              <div className="sw-ship-bar">
                <div className="sw-ship-text">
                  <strong>ريحة كتخلّيه يقرّب</strong>
                  <small>فراولة وكريمة فبارة صلبة</small>
                </div>
                {offers[0].image && (
                  <span className="sw-ship-img">
                    <Media src={offers[0].image} art={art} thumb />
                  </span>
                )}
              </div>
              <div className="sw-ship-status">
                <span className="sw-dot" />
                توصيل مجاني لجميع مدن المغرب
              </div>
            </div>

            <SweetOrderForm product={product} content={content} offerId={offer.id} total={offer.price} />

            {faq && <Faq section={faq} />}
          </div>
        </div>
      </section>

      {/* ============ Bandeau défilant ============ */}
      <div className="sw-marquee" aria-hidden>
        <div className="sw-marquee-track">
          {[0, 1].map((k) => (
            <div key={k} className="sw-marquee-content">
              {MARQUEE.map((m, i) => (
                <span key={m} className={i === 1 ? "sw-hl" : ""}>
                  {m}
                  <em>{i % 2 ? "✦" : "♥"}</em>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ============ Vidéos ============ */}
      <section className="sw-ugc">
        <div className="sw-ugc-track">
          {VIDEOS.map((v) => (
            <div key={v} className="sw-ugc-card">
              {/* eslint-disable-next-line @next/next/no-img-element -- vidéos animées fixes du design */}
              <img src={`${S}/${v}.webp`} alt={content.name} loading="lazy" decoding="async" />
              <span className="sw-play" aria-hidden>
                <svg viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
            </div>
          ))}
        </div>
      </section>

      <Experience />
      <Showcase />
      <Timeline />
      <Usage />
      <Compare name={content.name} />

      {/* ============ Dernier appel ============ */}
      <section className="sw-aroma">
        <div className="sw-narrow sw-center">
          <div className="sw-glow" />
          <h2 className="sw-h2">
            واجدة تشعلي <span>فضوله؟</span>
          </h2>
          <p className="sw-lead">فراولة وكريمة فعطر حميمي وأنثوي، مثالي يرافقك فمواعيدك ولحظاتك الخاصة.</p>
          <div className="sw-aroma-media">
            {/* eslint-disable-next-line @next/next/no-img-element -- image fixe du design */}
            <img src={`${S}/ar.webp`} alt={content.name} loading="lazy" decoding="async" />
            <span>فراولة وكريمة · 15 غ</span>
          </div>
          <p className="sw-small">للاستعمال الخارجي فقط. ما يتّاكلش.</p>
        </div>
      </section>

      <Stories />

      <section className="sw-trust">
        <div className="sw-narrow sw-center">
          <div className="sw-glow" />
          <div className="sw-heart" aria-hidden>
            <svg viewBox="0 0 32 32" fill="none">
              <path
                d="M16 27C16 27 3.5 19.5 3.5 11.5C3.5 7.8 6.3 5 9.8 5C12.4 5 14.5 6.5 16 8.5C17.5 6.5 19.6 5 22.2 5C25.7 5 28.5 7.8 28.5 11.5C28.5 19.5 16 27 16 27Z"
                stroke="#fff"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <h2 className="sw-h2">
            لمسة أنوثة
            <br />
            <span>للحظات القرب.</span>
          </h2>
          <p className="sw-lead">Sweet Spot كيجمع الفراولة والكريمة فتجربة مصممة باش ترافق مواعيدك ولقاءاتك ولحظاتك الخاصة.</p>
          <a href="#swOrder" className="sw-pill" onClick={goToOrder}>
            <small>اطلبي Sweet Spot اليوم</small>
            <b>توصيل مجاني لجميع مدن المغرب</b>
          </a>
          <div className="sw-checks">
            <span>✓ كتخلّصي فالدار</span>
            <span>✓ توصيل مجاني</span>
            <span>✓ شراء ساهل ومضمون</span>
          </div>
        </div>
      </section>

      <div className="sw-waves" aria-hidden>
        <svg viewBox="0 24 150 28" preserveAspectRatio="none">
          <defs>
            <path id="sw-wave" d="M-160 44c30 0 58-18 88-18s58 18 88 18 58-18 88-18 58 18 88 18v44h-352z" />
          </defs>
          <g className="sw-p1">
            <use href="#sw-wave" x="50" y="3" />
          </g>
          <g className="sw-p2">
            <use href="#sw-wave" x="50" y="0" />
          </g>
          <g className="sw-p3">
            <use href="#sw-wave" x="50" y="9" />
          </g>
        </svg>
      </div>
      <div className="sw-foot" />

      {content.sticky.enabled && (
        <div className={`sw-sticky ${content.sticky.where === "all" ? "sw-sticky--all" : ""}`}>
          <a href="#swOrder" onClick={goToOrder}>
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M7 18a2 2 0 100 4 2 2 0 000-4zm10 0a2 2 0 100 4 2 2 0 000-4zM5.2 4l.6 3H21l-2 8H7.4L5 2H1v2h4.2z" />
            </svg>
            {content.sticky.button} · {dh(offer.price)}
          </a>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------ Galerie */

function Gallery({ images, art, alt }: { images: string[]; art: Art; alt: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const go = (i: number) => {
    const el = track.current;
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
    setIndex(i);
  };
  return (
    <div className="sw-gallery">
      <div className="sw-stage">
        <div ref={track} className="sw-slides" onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
          {images.map((src, i) => (
            <div key={`${src}-${i}`} className="sw-slide">
              <Media src={src} art={art} alt={i === 0 ? alt : ""} priority={i === 0} />
            </div>
          ))}
        </div>
        {images.length > 1 && (
          <div className="sw-dots">
            {images.map((_, i) => (
              <button key={i} type="button" className={i === index ? "on" : ""} onClick={() => go(i)} aria-label={`صورة ${i + 1}`} />
            ))}
          </div>
        )}
      </div>
      {images.length > 1 && (
        <div className="sw-thumbs">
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

/* ------------------------------------------------------------ Formulaire (à la place du bouton « acheter ») */

function SweetOrderForm({ product, content, offerId, total }: { product: Product; content: ProductContent; offerId: string; total: number }) {
  const form = useOrderForm(product, content, offerId);
  const { errors } = form;
  return (
    <div className="sw-form-box" id="swOrder">
      <div className="sw-form-head">
        <svg viewBox="0 0 24 24" aria-hidden>
          <path d="M3 4h11v9H3zM14 8h4l3 3v2h-7zM6.5 16a1.5 1.5 0 100 3 1.5 1.5 0 000-3zm11 0a1.5 1.5 0 100 3 1.5 1.5 0 000-3z" />
        </svg>
        كتخلّصي فاش يوصلك الطلب
      </div>
      <form className="sw-form" onSubmit={form.submit} noValidate>
        <p className="sw-form-sub">دخلي معلومات التوصيل ديالك</p>
        {content.sizes.length > 0 && (
          <div className="sw-field">
            <label>{content.sizeTitle}</label>
            <div className="sw-sizes" role="radiogroup">
              {content.sizes.map((s) => (
                <button key={s} type="button" role="radio" aria-checked={form.size === s} name="size" className={form.size === s ? "on" : ""} onClick={() => form.setSize(s)}>
                  {s}
                </button>
              ))}
            </div>
            {errors.size && <span className="sw-err">{errors.size}</span>}
          </div>
        )}
        {content.fields.map((f) => {
          const id = `sw-${f.id}`;
          const props = {
            id,
            name: f.id,
            value: form.values[f.id] ?? "",
            placeholder: f.label,
            maxLength: fieldMaxLength(f),
            className: errors[f.id] ? "sw-invalid" : "",
            "aria-invalid": !!errors[f.id],
          };
          return (
            <div key={f.id} className="sw-field">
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
              {errors[f.id] && <span className="sw-err">{errors[f.id]}</span>}
            </div>
          );
        })}
        {/* Champ piège anti-robot, invisible pour les clientes */}
        <input type="text" name="website" value={form.honeypot} onChange={(e) => form.setHoneypot(e.target.value)} tabIndex={-1} autoComplete="off" className="sw-hp" aria-hidden />
        <div className="sw-total">
          <span>المجموع</span>
          <b>{dh(total)}</b>
        </div>
        {errors.form && <span className="sw-err">{errors.form}</span>}
        <button type="submit" className="sw-submit" disabled={form.sending}>
          {form.sending ? "جاري تسجيل الطلب..." : "اطلبي وخلّصي عند الاستلام"}
        </button>
      </form>
    </div>
  );
}

function Faq({ section: s }: { section: Section }) {
  return (
    <div className="sw-faq">
      {s.items.map((item, i) => (
        <details key={i}>
          <summary>
            <span>{item.title}</span>
            <i aria-hidden />
          </summary>
          <p>{item.text}</p>
        </details>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------ Sections fixes */

function Experience() {
  const [active, setActive] = useState(0);
  const t = TABS[active];
  return (
    <section className="sw-exp">
      <div className="sw-narrow">
        <div className="sw-center">
          <span className="sw-chip">Sweet Spot by Sweetums</span>
          <h2 className="sw-h2">
            ماشي ديما خاصك تقولي كلشي. أحياناً كتكفي <span className="sw-it">ريحة.</span>
          </h2>
          <p className="sw-lead">ريحة حلوة، لمسة على بشرتك وديك التفصيلة الصغيرة اللي تقدر تبدّل الجو ديال موعد.</p>
        </div>
        <div className="sw-tabs" role="tablist">
          {TABS.map((x, i) => (
            <button key={x.tab} type="button" role="tab" aria-selected={i === active} className={i === active ? "on" : ""} onClick={() => setActive(i)}>
              {x.tab}
            </button>
          ))}
        </div>
        <div className="sw-exp-card" role="tabpanel">
          <div className="sw-exp-img" key={t.img}>
            {/* eslint-disable-next-line @next/next/no-img-element -- images fixes du design */}
            <img src={`${S}/${t.img}.webp`} alt={t.title} loading="lazy" decoding="async" />
            <span>{t.tag}</span>
          </div>
          <div className="sw-exp-body" key={`b${active}`}>
            <small>{t.num}</small>
            <h3>{t.title}</h3>
            <p>{t.text}</p>
            <div className="sw-exp-note">
              <span>✦</span>
              {t.note}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Showcase() {
  const [open, setOpen] = useState(0);
  return (
    <section className="sw-show-wrap">
      <div className="sw-show">
        <div className="sw-center">
          <span className="sw-show-label">
            <i />
            فراولة بالكريمة على بشرتك
          </span>
          <h2 className="sw-show-title">
            ريحتك الحلوة المفضلة، <span>فبارة.</span>
          </h2>
          <p className="sw-show-desc">لمسة ناعمة، كريمية ومغرية، مصممة باش ترافقك فاش بغيتي تخلي أثر من قريب.</p>
        </div>
        <div className="sw-show-img">
          {/* eslint-disable-next-line @next/next/no-img-element -- image fixe du design */}
          <img src={`${S}/sc.webp`} alt="Sweet Spot" loading="lazy" decoding="async" />
          <span>✦ عطر صلب • 15 غ</span>
        </div>
        <div className="sw-show-opts">
          {SHOWCASE.map((o, i) => (
            <button key={o.title} type="button" className={i === open ? "on" : ""} aria-expanded={i === open} onClick={() => setOpen(i === open ? -1 : i)}>
              <span className="sw-show-ico">{o.ico}</span>
              <span className="sw-show-txt">
                <b>{o.title}</b>
                <small>{o.text}</small>
              </span>
              <span className="sw-show-arrow">⌄</span>
            </button>
          ))}
        </div>
        <div className="sw-show-foot">سر صغير باش تحسي براسك مميزة ✦</div>
      </div>
    </section>
  );
}

function Timeline() {
  return (
    <section className="sw-tl-wrap">
      <div className="sw-tl">
        <div className="sw-center">
          <span className="sw-chip sw-chip--line">لمسة لكل لحظة</span>
          <h2 className="sw-h2">كاينين روائح كترافق اللحظات الخاصة</h2>
          <p className="sw-lead">من وقت ما كتوجدي باش تخرجي حتى للخرجات اللي كتجي بلا موعد.</p>
        </div>
        <div className="sw-tl-img">
          {/* eslint-disable-next-line @next/next/no-img-element -- image fixe du design */}
          <img src={`${S}/tl.webp`} alt="Sweet Spot" loading="lazy" decoding="async" />
          <span>فراولة وكريمة · 15 غ</span>
        </div>
        <div className="sw-tl-list">
          {TIMELINE.map((x, i) => (
            <div key={x.title} className="sw-tl-item">
              <span className="sw-tl-dot">{String(i + 1).padStart(2, "0")}</span>
              <h3>{x.title}</h3>
              <p>{x.text}</p>
            </div>
          ))}
        </div>
        <div className="sw-tl-end">✦ وجدي راسك… ما غاديش يبغي يبعد عليك ✦</div>
      </div>
    </section>
  );
}

function Usage() {
  return (
    <section className="sw-usage">
      <div className="sw-usage-in">
        <div className="sw-center">
          <span className="sw-chip">الطقس الصغير ديالك</span>
          <h2 className="sw-h2">
            3 خطوات باش تولّي ريحتك
            <span className="sw-block">جزء من لحظة خاصة</span>
          </h2>
          <p className="sw-lead">لمسة ديال الفراولة والكريمة قبل ما تخرجي تقدر تولّي ديك التفصيلة اللي كترافق لقاءاتك.</p>
        </div>
        <div className="sw-usage-media">
          {/* eslint-disable-next-line @next/next/no-img-element -- animation fixe du design */}
          <img src={`${S}/us.webp`} alt="Sweet Spot" loading="lazy" decoding="async" />
          <span>ريحة حلوة للحظات الخاصة</span>
        </div>
        <div className="sw-steps">
          {STEPS.map((s, i) => (
            <div key={s.title} className="sw-step">
              <div className="sw-step-num">{String(i + 1).padStart(2, "0")}</div>
              <div className="sw-step-txt">
                <small>{s.label}</small>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
              <div className="sw-step-ico">{s.ico}</div>
            </div>
          ))}
        </div>
        <div className="sw-closing">
          <div>✦</div>
          <h3>فراولة، كريمة ولمسة ديال الأنوثة.</h3>
          <p>Sweet Spot: تفصيل صغير باش تحسي براسك واثقة، أنثوية وواجدة تستمتعي.</p>
        </div>
      </div>
    </section>
  );
}

function Compare({ name }: { name: string }) {
  return (
    <section className="sw-cmp">
      <div className="sw-cmp-in">
        <h2 className="sw-cmp-title">
          شنو اللي كيخلّي
          <br />
          <span>{name} مختلف؟</span>
        </h2>
        <table className="sw-cmp-table">
          <thead>
            <tr>
              <th className="sw-cf" />
              <th className="sw-ch">
                <div className="sw-ch-card">
                  <span className="sw-ch-thumb">
                    {/* eslint-disable-next-line @next/next/no-img-element -- image fixe du design */}
                    <img src={`${S}/t2.webp`} alt={name} loading="lazy" />
                  </span>
                  <b>SWEET SPOT</b>
                  <i>اختيارك</i>
                </div>
              </th>
              <th className="sw-co">
                <span>
                  عطر
                  <br />
                  عادي
                </span>
              </th>
            </tr>
          </thead>
          <tbody>
            {COMPARE.map(([feature, , other]) => (
              <tr key={feature}>
                <td className="sw-cf">
                  <em>♡</em>
                  {feature}
                </td>
                <td className="sw-ch">
                  <span className="sw-ok">✓</span>
                </td>
                <td className="sw-co">{other === "—" ? <span className="sw-no">—</span> : <span className="sw-other">{other}</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="sw-small">خصائص العطور العادية كتختلف حسب التركيبة والحجم.</p>
      </div>
    </section>
  );
}

function Stories() {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const touched = useRef(false);

  // Défilement automatique toutes les 5 s, en pause dès que la cliente touche le carrousel
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      const el = track.current;
      if (!el || touched.current) return;
      const cards = el.querySelectorAll<HTMLElement>(".sw-st-card");
      setActive((i) => {
        const next = (i + 1) % cards.length;
        const card = cards[next];
        if (card) el.scrollTo({ left: card.offsetLeft - cards[0].offsetLeft, behavior: "smooth" });
        return next;
      });
    }, 5000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="sw-st">
      <div className="sw-st-in">
        <div
          ref={track}
          className="sw-st-track"
          onPointerDown={() => (touched.current = true)}
          onScroll={(e) => {
            const el = e.currentTarget;
            const card = el.querySelector<HTMLElement>(".sw-st-card");
            if (card) setActive(Math.round(Math.abs(el.scrollLeft) / (card.offsetWidth + 12)));
          }}
        >
          {Array.from({ length: 10 }, (_, i) => (
            <div key={i} className="sw-st-card">
              {/* eslint-disable-next-line @next/next/no-img-element -- photos fixes du design */}
              <img src={`${S}/s${String(i + 1).padStart(2, "0")}.webp`} alt={`Sweet Spot ${i + 1}`} loading="lazy" decoding="async" />
            </div>
          ))}
        </div>
        <div className="sw-center sw-st-foot">
          <h2 className="sw-h2">
            Sweet Spot
            <br />
            <span>فالصور</span>
          </h2>
          <div className="sw-st-dots">
            {Array.from({ length: 10 }, (_, i) => (
              <span key={i} className={i === active ? "on" : ""} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
