"use client";

import { Cairo, Tajawal } from "next/font/google";
import { useEffect, useRef, useState } from "react";
import { Media } from "@/components/Media";
import type { ProductContent, Section } from "@/lib/content-types";
import { fieldMaxLength } from "@/lib/order";
import { trackAddToCart } from "@/lib/pixel-events";
import type { Product } from "@/lib/products";
import { useOrderForm } from "../useOrderForm";
import "./oto.css";

// Design « Oto » (bleu nuit, blanc et rouge lumière) pour l'appareil à lumière rouge des oreilles.
// Titre, prix, photos, offres et questions viennent du dashboard ; les sections illustrées
// plus bas (problème, vidéos, fonctionnement, mode d'emploi…) sont fixes.
// Textes volontairement prudents : bien-être et confort, sans promesse de guérison.
const O = "/oto";
const display = Cairo({ subsets: ["arabic", "latin"], weight: ["600", "700", "800"], variable: "--font-oto-display", preload: false });
const body = Tajawal({ subsets: ["arabic", "latin"], weight: ["400", "500", "700"], variable: "--font-oto", preload: false });

const MARQUEE = ["ضوء أحمر 650nm", "10 حتى 15 دقيقة فالنهار", "بلا دوا وبلا عملية", "كيتشارجا بـ USB-C", "خفيف وساهل الاستعمال"];

const dh = (n: number) => `${n} درهم`;
const VIDEOS = Array.from({ length: 5 }, (_, i) => ({ video: `${O}/v${i + 1}.mp4`, poster: `${O}/v${i + 1}.webp` }));

const ICONS = {
  ear: "M8 9a4 4 0 118 0c0 2.5-2 3.2-2.6 5-.5 1.6-1.4 3.5-3.4 3.5A2.5 2.5 0 017.5 15M10.5 9.5a1.5 1.5 0 013 0",
  moon: "M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z",
  light: "M12 3v2M5.6 5.6L7 7M3 12h2M18.4 5.6L17 7M21 12h-2M8.5 15.5a4.5 4.5 0 117 0c-.8.8-1 1.5-1 2.5h-5c0-1-.2-1.7-1-2.5zM10 21h4",
  clock: "M12 21a9 9 0 100-18 9 9 0 000 18zM12 7.5V12l3 2",
  leaf: "M5 19c0-8 5-13 14-14 0 9-5 14-13 14M5 19l7-7",
  battery: "M3.5 8h14v8h-14zM17.5 10.5H20v3h-2.5M7 11v2M10 11v2",
  shield: "M12 3L5 5.8v5.7c0 4.4 3 7.6 7 9.5 4-1.9 7-5.1 7-9.5V5.8L12 3zM9 12l2.2 2.2L15.5 10",
  bag: "M4.5 8h15l-1 12.5h-13L4.5 8zM8.5 10V6.5a3.5 3.5 0 017 0V10",
};
const BENEFIT_ICONS = [ICONS.light, ICONS.moon, ICONS.leaf, ICONS.battery];

function Ico({ d, className = "" }: { d: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

const ACCORDIONS = [
  {
    title: "شنو كاين فالعلبة؟",
    items: [
      ["الجهاز", "قابل للشحن، فيه ضوء أحمر 650nm."],
      ["رؤوس سيليكون", "بقياسات مختلفة باش يجي مريح فالودن."],
      ["كابل USB-C", "باش تشارجي الجهاز."],
      ["دليل الاستعمال", "خطوة بخطوة."],
    ],
  },
  {
    title: "كيفاش كيتستعمل؟",
    text: [
      "ركّب رأس السيليكون اللي جا معاك مزيان، دخّلو بشوية فمدخل الودن بلا ما تزيّر، شعّل الجهاز وخلّيه بين 10 و15 دقيقة. عاود نهار من بعد.",
      "الاستعمال المنتظم كل نهار هو اللي كيخليك تحس بالفرق مع الوقت.",
    ],
  },
  {
    title: "التوصيل والدفع",
    text: ["التوصيل مجاني لجميع مدن المغرب. كنعيطو ليك باش نأكدو الطلب، والطرد كيوصل عادة بين 24 و72 ساعة حسب المدينة، وكتخلّص نقداً عند الاستلام."],
  },
];

const HOW_POINTS = [
  { d: ICONS.light, title: "ضوء أحمر 650nm", text: "موجّه مباشرة لمدخل الودن، فين كتحتاجو." },
  { d: ICONS.clock, title: "10 حتى 15 دقيقة", text: "جلسة قصيرة فالنهار، وانت مرتاح فدارك." },
  { d: ICONS.shield, title: "بلا ألم وبلا مواد كيماوية", text: "ما فيه لا حرارة لا حبوب، غير الضوء." },
];

const FEATURES = [
  { d: ICONS.light, title: "ضوء أحمر 650nm", text: "تكنولوجيا ضوء معروفة فالعناية" },
  { d: ICONS.ear, title: "مريح فالودن", text: "رؤوس سيليكون رطبة بقياسات مختلفة" },
  { d: ICONS.battery, title: "كيتشارجا", text: "بلا خيوط، شارجيه بكابل USB-C" },
  { d: ICONS.bag, title: "صغير ومحمول", text: "كيتهز معاك فالسفر وفالخدمة" },
];

const MOMENTS = [
  { video: `${O}/w1.mp4`, poster: `${O}/w1.webp`, title: "لحظات ديال الراحة", text: "جلسة قصيرة فالنهار كتولّي جزء من الروتين ديالك." },
  { video: `${O}/w4.mp4`, poster: `${O}/w4.webp`, title: "وقت ليك فالهدوء", text: "قراية، تفرّج ولا غير ترتاح، وانت مركّز فاللي كتدير." },
  { video: `${O}/w8.mp4`, poster: `${O}/w8.webp`, title: "مع العائلة", text: "تبقى حاضر فالجلسات والهضرة مع اللي كتبغيهم." },
];

const COMPARE = [
  ["الاستعمال", "10 حتى 15 دقيقة فالدار", "مواعيد وتنقل"],
  ["المكونات", "غير الضوء، بلا مواد كيماوية", "حبوب وقطرات"],
  ["الثمن", "كتشريه مرة وحدة", "مصاريف كل شهر"],
  ["التنقل", "صغير وكيتشارجا، كيتهز معاك", "ما كيتهزش معاك"],
];

const STEPS = [
  { title: "ركّب رأس السيليكون", text: "ختار القياس اللي جا مريح لودنك." },
  { title: "دخّلو بشوية", text: "فمدخل الودن فقط، بلا ما تزيّر." },
  { title: "شعّل الجهاز", text: "وخلّيه بين 10 و15 دقيقة وانت مرتاح." },
  { title: "عاود كل نهار", text: "الانتظام هو السر باش تحس بالفرق." },
];

type Art = React.ComponentProps<typeof Media>["art"];
type Go = (e?: React.MouseEvent) => void;

export function OtoView({ product, content }: { product: Product; content: ProductContent }) {
  const art = { category: product.category, metal: product.metal, stone: product.stone };
  const images = content.images.length > 0 ? content.images : ["jewel"];
  const { offers } = content;
  const [offerId, setOfferId] = useState(offers[0].id);
  const offer = offers.find((o) => o.id === offerId) ?? offers[0];
  const discount = content.compareAt > content.price ? Math.round((1 - content.price / content.compareAt) * 100) : 0;
  const features = content.features.filter(Boolean);
  const faq = content.sections.find((s) => s.layout === "faq");
  const title = [content.type, content.name].filter(Boolean).join(" ");

  const goToOrder: Go = (e) => {
    e?.preventDefault();
    trackAddToCart();
    document.getElementById("otOrder")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <div className={`oto-page ${display.variable} ${body.variable}`} dir="rtl" lang="ar">
      {/* ============ Achat ============ */}
      <section className="ot-main">
        <div className="ot-main-grid">
          <Gallery images={images} art={art} alt={title} />

          <div className="ot-info">
            <div className="ot-badges">
              <span className="ot-badge ot-badge--dark">عرض لمدة محدودة</span>
              {discount > 0 && <span className="ot-badge ot-badge--red">تخفيض {discount}%</span>}
            </div>
            <h1 className="ot-title">{title}</h1>
            {content.tagline && <p className="ot-tagline">{content.tagline}</p>}
            {content.description && <p className="ot-desc">{content.description}</p>}

            {features.length > 0 && (
              <ul className="ot-benefits">
                {features.map((f, i) => (
                  <li key={i}>
                    <Ico d={BENEFIT_ICONS[i % BENEFIT_ICONS.length]} />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="ot-price">
              <b>{dh(content.price)}</b>
              {content.compareAt > content.price && <s>{dh(content.compareAt)}</s>}
            </div>

            <div className="ot-deals-title">ختار العرض ديالك</div>
            <div className="ot-deals" role="radiogroup" aria-label="العرض">
              {offers.map((o) => {
                const full = content.compareAt * o.qty;
                const save = full > o.price ? full - o.price : 0;
                const on = o.id === offer.id;
                return (
                  <button key={o.id} type="button" role="radio" aria-checked={on} className={`ot-deal ${on ? "on" : ""}`} onClick={() => setOfferId(o.id)}>
                    {o.tag && <span className="ot-deal-flag">{o.tag}</span>}
                    <span className="ot-radio" aria-hidden />
                    <span className="ot-deal-txt">
                      <span className="ot-deal-line">
                        <b>{o.label}</b>
                        {save > 0 && <em>وفّر {dh(save)}</em>}
                      </span>
                      <small>{o.note || (o.qty > 1 ? `${dh(Math.round(o.price / o.qty))} للجهاز` : "جهاز واحد")}</small>
                    </span>
                    <span className="ot-deal-price">
                      <b>{dh(o.price)}</b>
                      {save > 0 && <s>{dh(full)}</s>}
                    </span>
                  </button>
                );
              })}
            </div>

            <OtoOrderForm product={product} content={content} offerId={offer.id} total={offer.price} />

            <div className="ot-edd">
              <div>
                <Ico d="M2.5 6.5h11v9h-11zM13.5 9.5h4l3 3v3h-7M6.5 17a1.6 1.6 0 100 .1M17 17a1.6 1.6 0 100 .1" />
                <span>
                  <small>التوصيل</small>
                  <b>مجاني لجميع المدن</b>
                </span>
              </div>
              <i aria-hidden />
              <div>
                <Ico d="M4 7h16v10H4zM4 10.5h16M8 14h3" />
                <span>
                  <small>الدفع</small>
                  <b>عند الاستلام</b>
                </span>
              </div>
            </div>

            <div className="ot-acc-list">
              {ACCORDIONS.map((a) => (
                <details key={a.title} className="ot-acc">
                  <summary>
                    <span>{a.title}</span>
                    <i aria-hidden />
                  </summary>
                  <div className="ot-acc-body">
                    {a.items?.map(([b, t]) => (
                      <p key={b}>
                        • <strong>{b}:</strong> {t}
                      </p>
                    ))}
                    {a.text?.map((t) => <p key={t}>{t}</p>)}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============ Bandeau défilant ============ */}
      <div className="ot-marquee" aria-hidden>
        <div className="ot-marquee-track">
          {[0, 1].map((k) => (
            <div key={k} className="ot-marquee-content">
              {MARQUEE.map((m) => (
                <span key={m}>
                  {m}
                  <em>●</em>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ============ Le problème ============ */}
      <section className="ot-sec">
        <div className="ot-wrap ot-mt">
          <div className="ot-mt-media">
            {/* eslint-disable-next-line @next/next/no-img-element -- image fixe du design */}
            <img src={`${O}/night.webp`} alt="" loading="lazy" decoding="async" />
          </div>
          <div className="ot-mt-body">
            <p className="ot-eyebrow">عارفين شنو كدوز</p>
            <h2 className="ot-h2">
              داك <em>الطنين</em> ما كيخليكش ترتاح
            </h2>
            <p className="ot-text">
              بدا بصفير خفيف، ومن بعد ولّا ديما معاك: فالخدمة، فالماكلة، وخصوصاً فالليل فاش كتبغي تنعس. سواء بدا من الصداع، من السماعات، من التهاب فالودن ولا غير مع العمر، النتيجة وحدة: صوت ما طلبتيهش وما بغاش يمشي.
            </p>
            <p className="ot-text">جرّبتي الموسيقى، الصمّامات ولا الحبوب، وما لقيتيش راحتك؟ هاد الجهاز كيعطيك روتين بسيط فالدار، كتخصص ليه دقائق فالنهار.</p>
          </div>
        </div>
      </section>

      {/* ============ Vidéos ============ */}
      <Carousel name={content.name} />

      {/* ============ Fonctionnement ============ */}
      <section className="ot-sec ot-sec--dark">
        <div className="ot-wrap ot-mt ot-mt--rev">
          <div className="ot-mt-media ot-mt-media--square">
            <LazyVideo src={`${O}/how.mp4`} poster={`${O}/how.webp`} label={title} />
          </div>
          <div className="ot-mt-body">
            <p className="ot-eyebrow ot-eyebrow--light">كيفاش كيخدم</p>
            <h2 className="ot-h2 ot-h2--light">
              الضوء الأحمر، <em>فين كتحتاجو</em>
            </h2>
            <p className="ot-text ot-text--light">
              الجهاز كيبعث ضوء أحمر بطول موجة 650nm مباشرة فمدخل الودن. هاد النوع ديال الضوء معروف فالعناية بالجسم، والجهاز كيخليك تستعملو بسهولة فدارك، بلا مواعيد وبلا تنقل.
            </p>
            <ul className="ot-points">
              {HOW_POINTS.map((p) => (
                <li key={p.title}>
                  <span className="ot-point-ico">
                    <Ico d={p.d} />
                  </span>
                  <span>
                    <b>{p.title}</b>
                    <small>{p.text}</small>
                  </span>
                </li>
              ))}
            </ul>
            <a href="#otOrder" className="ot-btn" onClick={goToOrder}>
              اطلب ديالك دابا
            </a>
          </div>
        </div>
      </section>

      {/* ============ Avantages ============ */}
      <section className="ot-sec ot-sec--tint">
        <div className="ot-wrap ot-center">
          <p className="ot-eyebrow">علاش غادي يعجبك</p>
          <h2 className="ot-h2">
            صغير فالحجم، <em>كبير فالراحة</em>
          </h2>
        </div>
        <div className="ot-wrap ot-feat">
          <div className="ot-feat-media">
            {/* eslint-disable-next-line @next/next/no-img-element -- image fixe du design */}
            <img src={`${O}/hero.webp`} alt={title} loading="lazy" decoding="async" />
          </div>
          <div className="ot-feat-grid">
            {FEATURES.map((f) => (
              <div key={f.title} className="ot-feat-item">
                <span className="ot-feat-ico">
                  <Ico d={f.d} />
                </span>
                <b>{f.title}</b>
                <small>{f.text}</small>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ Moments ============ */}
      <section className="ot-sec">
        <div className="ot-wrap ot-center">
          <p className="ot-eyebrow">رجّع الهدوء لنهارك</p>
          <h2 className="ot-h2">دقائق فالنهار، وانت مرتاح</h2>
        </div>
        <div className="ot-wrap ot-moments">
          {MOMENTS.map((m) => (
            <article key={m.title} className="ot-moment">
              <div className="ot-moment-media">
                <LazyVideo src={m.video} poster={m.poster} label={m.title} />
              </div>
              <b>{m.title}</b>
              <small>{m.text}</small>
            </article>
          ))}
        </div>
      </section>

      {/* ============ Mode d'emploi ============ */}
      <section className="ot-sec ot-sec--tint">
        <div className="ot-wrap">
          <div className="ot-center">
            <p className="ot-eyebrow">ساهل بزاف</p>
            <h2 className="ot-h2">4 خطوات صغار</h2>
          </div>
          <div className="ot-steps">
            {STEPS.map((s, i) => (
              <div key={s.title} className="ot-step">
                <span className="ot-step-num">{i + 1}</span>
                <b>{s.title}</b>
                <small>{s.text}</small>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ Comparatif ============ */}
      <section className="ot-sec">
        <div className="ot-wrap">
          <div className="ot-cmp">
            <div className="ot-center">
              <p className="ot-eyebrow ot-eyebrow--light">المقارنة</p>
              <h2 className="ot-h2 ot-h2--light">علاش هاد الجهاز؟</h2>
            </div>
            <div className="ot-cmp-table" role="table" aria-label="مقارنة">
              <div className="ot-cmp-row ot-cmp-row--head" role="row">
                <span role="columnheader" />
                <span role="columnheader" className="ot-cmp-brand">جهازنا</span>
                <span role="columnheader">الحلول الأخرى</span>
              </div>
              {COMPARE.map(([label, yes, no]) => (
                <div key={label} className="ot-cmp-row" role="row">
                  <span role="rowheader" className="ot-cmp-label">{label}</span>
                  <span role="cell" className="ot-cmp-yes">
                    <Ico d="M4 12.5l5 5 11-11" />
                    {yes}
                  </span>
                  <span role="cell" className="ot-cmp-no">
                    <Ico d="M6 6l12 12M18 6L6 18" />
                    {no}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============ Carte promo ============ */}
      <section className="ot-sec">
        <div className="ot-wrap">
          <div className="ot-promo">
            <div className="ot-promo-media">
              {/* eslint-disable-next-line @next/next/no-img-element -- image fixe du design */}
              <img src={`${O}/box.webp`} alt={title} loading="lazy" decoding="async" />
            </div>
            <div className="ot-promo-body">
              <p className="ot-eyebrow ot-eyebrow--light">هدية زوينة للوالدين</p>
              <h2 className="ot-h2 ot-h2--light">
                عطي لراسك ولا لوالديك <em>شوية ديال الهدوء</em>
              </h2>
              <p className="ot-text ot-text--light">كتخلّص غير فاش يوصلك، والتوصيل مجاني لجميع المدن. كنعيطو ليك قبل ما نصيفطو الطلب.</p>
              <ul className="ot-chips">
                <li>الدفع عند الاستلام</li>
                <li>توصيل مجاني</li>
                <li>تأكيد بالهاتف</li>
              </ul>
              <a href="#otOrder" className="ot-btn ot-btn--light" onClick={goToOrder}>
                اطلب ديالك دابا · {dh(content.price)}
              </a>
            </div>
          </div>
        </div>
      </section>

      {faq && (
        <section className="ot-sec">
          <div className="ot-wrap ot-faq-wrap">
            <div className="ot-center">
              <p className="ot-eyebrow">{faq.eyebrow || "كلشي اللي خاصك تعرف"}</p>
              <h2 className="ot-h2">{faq.title || "أسئلة شائعة"}</h2>
            </div>
            <Faq section={faq} />
          </div>
        </section>
      )}

      <p className="ot-note">
        هاد الجهاز منتوج ديال الراحة والعناية، ماشي دوا وما كيعوّضش الطبيب. إلا كان عندك ألم قوي، دوخة، سيلان من الودن ولا نقص مفاجئ فالسمع، شوف طبيب مختص.
      </p>

      <div className="ot-foot" />

      {content.sticky.enabled && (
        <div className={`ot-sticky ${content.sticky.where === "all" ? "ot-sticky--all" : ""}`}>
          <span className="ot-sticky-name">{title}</span>
          <a href="#otOrder" onClick={goToOrder}>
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
    <div className="ot-gallery">
      <div className="ot-stage">
        <div ref={track} className="ot-slides" onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
          {images.map((src, i) => (
            <div key={`${src}-${i}`} className="ot-slide">
              <Media src={src} art={art} alt={i === 0 ? alt : ""} priority={i === 0} />
            </div>
          ))}
        </div>
        {images.length > 1 && (
          <>
            <button type="button" className="ot-arrow ot-arrow--prev" onClick={() => go(Math.max(0, index - 1))} disabled={index === 0} aria-label="الصورة السابقة">
              ‹
            </button>
            <button type="button" className="ot-arrow ot-arrow--next" onClick={() => go(Math.min(images.length - 1, index + 1))} disabled={index === images.length - 1} aria-label="الصورة التالية">
              ›
            </button>
          </>
        )}
      </div>
      {images.length > 1 && (
        <div className="ot-thumbs">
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

/* ------------------------------------------------------------ Vidéo muette en boucle, chargée et lue seulement à l'écran */

function LazyVideo({ src, poster, label }: { src: string; poster: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [load, setLoad] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setLoad(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setLoad(true);
          el.play().catch(() => {});
        } else {
          el.pause();
        }
      },
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <video ref={ref} src={load ? src : undefined} poster={poster} muted loop playsInline autoPlay={load} preload="none" aria-label={label} />;
}

/* ------------------------------------------------------------ Vidéos en carrousel */

function Carousel({ name }: { name: string }) {
  const track = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) => {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * (el.clientWidth * 0.8), behavior: "smooth" });
  };
  return (
    <section className="ot-sec ot-sec--car">
      <div className="ot-wrap">
        <div className="ot-car-head">
          <div>
            <p className="ot-eyebrow">فالاستعمال</p>
            <h2 className="ot-h3">شوف كيفاش كيتستعمل</h2>
          </div>
          <div className="ot-car-nav">
            <button type="button" onClick={() => scroll(1)} aria-label="رجوع">
              →
            </button>
            <button type="button" onClick={() => scroll(-1)} aria-label="التالي">
              ←
            </button>
          </div>
        </div>
      </div>
      <div ref={track} className="ot-car-track">
        {VIDEOS.map((c, i) => (
          <div key={c.video} className="ot-car-card">
            <LazyVideo src={c.video} poster={c.poster} label={`${name} ${i + 1}`} />
          </div>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ Formulaire (à la place du bouton « acheter ») */

function OtoOrderForm({ product, content, offerId, total }: { product: Product; content: ProductContent; offerId: string; total: number }) {
  const form = useOrderForm(product, content, offerId);
  const { errors } = form;
  return (
    <div className="ot-form-box" id="otOrder">
      <div className="ot-form-head">اطلب دابا وخلّص فاش يوصلك</div>
      <form className="ot-form" onSubmit={form.submit} noValidate>
        {content.sizes.length > 0 && (
          <div className="ot-field">
            <label>{content.sizeTitle}</label>
            <div className="ot-sizes" role="radiogroup">
              {content.sizes.map((s) => (
                <button key={s} type="button" role="radio" aria-checked={form.size === s} className={form.size === s ? "on" : ""} onClick={() => form.setSize(s)}>
                  {s}
                </button>
              ))}
            </div>
            {errors.size && <span className="ot-err">{errors.size}</span>}
          </div>
        )}
        {content.fields.map((f) => {
          const id = `ot-${f.id}`;
          const props = {
            id,
            name: f.id,
            value: form.values[f.id] ?? "",
            placeholder: f.label,
            maxLength: fieldMaxLength(f),
            className: errors[f.id] ? "ot-invalid" : "",
            "aria-invalid": !!errors[f.id],
          };
          return (
            <div key={f.id} className="ot-field">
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
              {errors[f.id] && <span className="ot-err">{errors[f.id]}</span>}
            </div>
          );
        })}
        {/* Champ piège anti-robot, invisible pour les clients */}
        <input type="text" name="website" value={form.honeypot} onChange={(e) => form.setHoneypot(e.target.value)} tabIndex={-1} autoComplete="off" className="ot-hp" aria-hidden />
        <div className="ot-total">
          <span>المجموع</span>
          <b>{dh(total)}</b>
        </div>
        {errors.form && <span className="ot-err">{errors.form}</span>}
        <button type="submit" className="ot-submit" disabled={form.sending}>
          {form.sending ? "جاري تسجيل الطلب..." : "اطلب دابا · الدفع عند الاستلام"}
        </button>
        <p className="ot-form-note">🔒 معلوماتك محمية · ما كتخلّص والو دابا</p>
      </form>
    </div>
  );
}

function Faq({ section: s }: { section: Section }) {
  return (
    <div className="ot-faq">
      {s.items.map((item, i) => (
        <details key={i} className="ot-acc">
          <summary>
            <span>{item.title}</span>
            <i aria-hidden />
          </summary>
          <div className="ot-acc-body">
            <p>{item.text}</p>
          </div>
        </details>
      ))}
    </div>
  );
}
