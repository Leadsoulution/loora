"use client";

import { El_Messiri, IBM_Plex_Sans_Arabic } from "next/font/google";
import { useEffect, useRef, useState } from "react";
import { Media } from "@/components/Media";
import type { ProductContent, Section } from "@/lib/content-types";
import { fieldMaxLength } from "@/lib/order";
import { trackAddToCart } from "@/lib/pixel-events";
import type { Product } from "@/lib/products";
import { useOrderForm } from "../useOrderForm";
import "./lilac.css";

// Design « Lilas » (lavande et blanc) : reprend la structure d'une page de brosse autonettoyante.
// Titre, prix, photos, offres et questions viennent du dashboard ; les sections illustrées
// plus bas (présentation, avantages, comparatif, mode d'emploi…) sont fixes.
const L = "/brush";
const display = El_Messiri({ subsets: ["arabic", "latin"], weight: ["500", "600", "700"], variable: "--font-lilac-display", preload: false });
const body = IBM_Plex_Sans_Arabic({ subsets: ["arabic", "latin"], weight: ["400", "500", "600", "700"], variable: "--font-lilac", preload: false });

const MARQUEE = ["كتنقّي راسها بلوية وحدة", "والو ما كيبقى محبوس", "لجميع أنواع الشعر", "زوينة وصغيرة", "شعر ناعم وبلا تنفّاش"];

const dh = (n: number) => `${n} درهم`;
// Carrousel « en action » : 5 vidéos de démonstration puis les photos des clientes
const CAROUSEL = [
  ...Array.from({ length: 5 }, (_, i) => ({ video: `${L}/v${i + 1}.mp4`, src: `${L}/v${i + 1}.webp` })),
  ...Array.from({ length: 11 }, (_, i) => ({ video: "", src: `${L}/c${String(i + 1).padStart(2, "0")}.webp` })),
];

const ICONS = {
  heart: "M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0112 7.2a4.3 4.3 0 017.5 2.6C19.5 15.4 12 20 12 20z",
  twist: "M7 10.5L3.5 7 7 3.5M3.5 7h10a5 5 0 010 10H7",
  check: "M8 12.5l2.5 2.5L16 9.5M12 21a9 9 0 100-18 9 9 0 000 18z",
  drop: "M12 2.5S5.5 9 5.5 14a6.5 6.5 0 0013 0C18.5 9 12 2.5 12 2.5zM6 13h12M7 16h10",
  spark: "M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7z",
  shield: "M12 3L5 5.8v5.7c0 4.4 3 7.6 7 9.5 4-1.9 7-5.1 7-9.5V5.8L12 3zM9 12l2.2 2.2L15.5 10",
  bag: "M4.5 8h15l-1 12.5h-13L4.5 8zM8.5 10V6.5a3.5 3.5 0 017 0V10",
  bristles: "M3 9.5h18v3H3zM5 12.5v6M8 12.5v6M11 12.5v6M14 12.5v6M17 12.5v6M20 12.5v4",
};
const BENEFIT_ICONS = [ICONS.heart, ICONS.twist, ICONS.check, ICONS.drop];

function Ico({ d, className = "" }: { d: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

const ACCORDIONS = [
  {
    title: "المميزات",
    items: [
      ["كتنقّي راسها بلوية وحدة", "السنان كيدخلو لداخل والشعر والوسخ كيطلعو دغيا."],
      ["نقية وساهلة فالعناية", "كتمنع تجمع الشعر والزيوت وبقايا المنتوجات فالفرشاة."],
      ["رطبة على الشعر وفروة الراس", "السنان الناعمين كيفكّو العقد بلا ما يجبدو ولا يقصفو الشعر."],
      ["كتربحك الوقت", "كتنقّيها فثواني، وما بقاش غادي تمشطي بفرشاة موسخة."],
      ["لجميع أنواع الشعر", "مسبوط، مموّج ولا مجعّد."],
      ["خفيفة وزوينة", "زوينة على الكوافوز وكتدخل بسهولة فالصاك ديالك."],
    ],
  },
  {
    title: "علاش درنا هاد الفرشاة؟",
    text: [
      "بصراحة، أغلب الفرشات كيكونو موسخين. الشعر كيتجمع، والغبرة وبقايا المنتوجات كيتحبسو لتحت، والتنقية ديالهم كتكون صعيبة بزاف.",
      "هكا كيبقى الوسخ، وحنا كنكملو نمشطو بيها، وداكشي كامل كيرجع لشعرنا. حاجة كلنا عارفينها ماشي صحية… ولكن كنتجاهلوها.",
      "على هادشي درنا هاد الفرشاة: لوية وحدة والشعر المحبوس كيطلع، وحاجة كانت موسخة كتولّي نقية.",
    ],
  },
  {
    title: "التوصيل",
    text: ["التوصيل مجاني لجميع مدن المغرب. كنعيطو ليك باش نأكدو الطلب، والطرد كيوصل عادة بين 24 و72 ساعة حسب المدينة، وكتخلّصي عند الاستلام."],
  },
];

const MEET_POINTS = [
  { d: ICONS.bristles, title: "تنقية بلوية وحدة", text: "الشعر كيطلع فثواني." },
  { d: ICONS.shield, title: "والو ما كيبقى محبوس", text: "السنان كيدخلو كاملين، حتى شعرة ما كتبقى لداخل." },
  { d: ICONS.heart, title: "لجميع أنواع الشعر", text: "مسبوط، مموّج ولا مجعّد، بلا ما يتشد." },
];

const FEATURES = [
  { d: ICONS.spark, title: "نقية فثواني", text: "لوية وحدة والفرشاة رجعات نقية" },
  { d: ICONS.shield, title: "والو ما كيتحبس", text: "السنان كيدخلو كاملين والشعر كيطلع" },
  { d: ICONS.heart, title: "لجميع أنواع الشعر", text: "مسبوط، مموّج ولا مجعّد، بلا ما يتشد" },
  { d: ICONS.bag, title: "زوينة وصغيرة", text: "كتهزيها معاك فين ما مشيتي" },
];

const COMPARE = [
  ["التنقية", "لوية وحدة والشعر كيطلع فثواني", "كتحيدي الشعر بيديك"],
  ["النظافة", "ساهلة تنقّيها كل مرة، والوسخ ما كيبقاش", "كتجمع الشعر والزيوت والغبرة"],
  ["الشعر المحبوس", "السنان كيدخلو كاملين، والو ما كيبقى لداخل", "الشعر كيتلف على القاعدة"],
  ["أنواع الشعر", "كتخدم مزيان على جميع أنواع الشعر", "تقدر تشد وتجبد الشعر"],
];

const STEPS = [
  { title: "مشطي شعرك عادي", text: "فوضعية التمشيط السنان خارجين، رطبين على الشعر وعلى فروة الراس." },
  { title: "لوّي اليد ديال الفرشاة", text: "السنان كيدخلو لداخل، والشعر المحبوس كيبقى فوق الفرشاة." },
  { title: "مسحي الشعر بحركة وحدة", text: "الشعر كيطيح كامل. رجعي اللوية والفرشاة واجدة للمرة الجاية." },
];

type Art = React.ComponentProps<typeof Media>["art"];
type Go = (e?: React.MouseEvent) => void;

export function LilacView({ product, content }: { product: Product; content: ProductContent }) {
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
    document.getElementById("liOrder")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <div className={`lilac-page ${display.variable} ${body.variable}`} dir="rtl" lang="ar">
      {/* ============ Achat ============ */}
      <section className="li-main">
        <div className="li-main-grid">
          <Gallery images={images} art={art} alt={title} />

          <div className="li-info">
            <div className="li-badges">
              <span className="li-badge li-badge--dark">عرض لمدة محدودة</span>
              {discount > 0 && <span className="li-badge li-badge--grad">تخفيض {discount}%</span>}
            </div>
            <h1 className="li-title">{title}</h1>
            {content.tagline && <p className="li-tagline">{content.tagline}</p>}
            {content.description && <p className="li-desc">{content.description}</p>}

            {features.length > 0 && (
              <ul className="li-benefits">
                {features.map((f, i) => (
                  <li key={i}>
                    <Ico d={BENEFIT_ICONS[i % BENEFIT_ICONS.length]} />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="li-price">
              <b>{dh(content.price)}</b>
              {content.compareAt > content.price && <s>{dh(content.compareAt)}</s>}
            </div>

            <div className="li-deals-title">اختاري العرض ديالك</div>
            <div className="li-deals" role="radiogroup" aria-label="العرض">
              {offers.map((o) => {
                const full = content.compareAt * o.qty;
                const save = full > o.price ? full - o.price : 0;
                const on = o.id === offer.id;
                return (
                  <button key={o.id} type="button" role="radio" aria-checked={on} className={`li-deal ${on ? "on" : ""}`} onClick={() => setOfferId(o.id)}>
                    {o.tag && <span className="li-deal-flag">{o.tag}</span>}
                    <span className="li-deal-main">
                      <span className="li-radio" aria-hidden />
                      <span className="li-deal-txt">
                        <span className="li-deal-line">
                          <b>{o.label}</b>
                          {save > 0 && <em>وفّري {dh(save)}</em>}
                        </span>
                        <small>{o.note || (o.qty > 1 ? `${dh(Math.round(o.price / o.qty))} للفرشاة` : "فرشاة وحدة")}</small>
                      </span>
                      <span className="li-deal-price">
                        <b>{dh(o.price)}</b>
                        {save > 0 && <s>{dh(full)}</s>}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <LilacOrderForm product={product} content={content} offerId={offer.id} total={offer.price} />

            <div className="li-edd">
              <div>
                <Ico d="M2.5 6.5h11v9h-11zM13.5 9.5h4l3 3v3h-7M6.5 17a1.6 1.6 0 100 .1M17 17a1.6 1.6 0 100 .1" />
                <span>
                  <small>التوصيل</small>
                  <b>مجاني لجميع المدن</b>
                </span>
              </div>
              <i aria-hidden />
              <div>
                <Ico d="M3.5 5h17v15h-17zM3.5 9.5h17M8 3v4M16 3v4" />
                <span>
                  <small>مدة التوصيل</small>
                  <b>بين 24 و72 ساعة</b>
                </span>
              </div>
            </div>

            <div className="li-acc-list">
              {ACCORDIONS.map((a) => (
                <details key={a.title} className="li-acc">
                  <summary>
                    <span>{a.title}</span>
                    <i aria-hidden />
                  </summary>
                  <div className="li-acc-body">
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
      <div className="li-marquee" aria-hidden>
        <div className="li-marquee-track">
          {[0, 1].map((k) => (
            <div key={k} className="li-marquee-content">
              {MARQUEE.map((m) => (
                <span key={m}>
                  {m}
                  <em>✦</em>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <Carousel name={content.name} />

      {/* ============ Présentation ============ */}
      <section className="li-sec">
        <div className="li-wrap li-mt">
          <div className="li-mt-media li-mt-media--tall">
            <LazyVideo src={`${L}/meet.mp4`} poster={`${L}/meet.webp`} label={title} />
          </div>
          <div className="li-mt-body">
            <p className="li-eyebrow">تعرّفي على الفرشاة</p>
            <h2 className="li-h2">
              الفرشاة اللي <em>كتنقّي</em> راسها
            </h2>
            <p className="li-text">لوّي اليد ديال الفرشاة والسنان كيدخلو لداخل، والشعر المحبوس كيطلع كامل فطبقة وحدة. مسحيه، رجعي اللوية، وسالينا.</p>
            <ul className="li-points">
              {MEET_POINTS.map((p) => (
                <li key={p.title}>
                  <span className="li-point-ico">
                    <Ico d={p.d} />
                  </span>
                  <span>
                    <b>{p.title}</b>
                    <small>{p.text}</small>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ============ Intro + avantages ============ */}
      <section className="li-sec li-sec--intro">
        <div className="li-wrap li-center">
          <h2 className="li-h2 li-h2--xl">
            مرحبا بمرحلة <em>شعر صحي</em> أكثر
          </h2>
          <p className="li-text li-text--center">نقية وساهلة فالعناية. الفرشاة كتمنع تجمع الشعر والزيوت وبقايا المنتوجات، وهكا كتنقّص من طيحان وتقصاف الشعر.</p>
        </div>
        <div className="li-wrap li-feat">
          {[0, 1].map((col) => (
            <div key={col} className="li-feat-col">
              {FEATURES.slice(col * 2, col * 2 + 2).map((f) => (
                <div key={f.title} className="li-feat-item">
                  <span className="li-feat-ico">
                    <Ico d={f.d} />
                  </span>
                  <b>{f.title}</b>
                  <small>{f.text}</small>
                </div>
              ))}
            </div>
          ))}
          <div className="li-feat-media">
            {/* eslint-disable-next-line @next/next/no-img-element -- image fixe du design */}
            <img src={`${L}/hero.webp`} alt={title} loading="lazy" decoding="async" />
          </div>
        </div>
      </section>

      {/* ============ Comparatif ============ */}
      <section className="li-sec">
        <div className="li-wrap">
          <div className="li-cmp">
            <div className="li-center">
              <p className="li-eyebrow">علاش كتستاهل</p>
              <h2 className="li-h2">ماشي جميع الفرشات بحال بحال</h2>
            </div>
            <div className="li-cmp-table" role="table" aria-label="مقارنة">
              <div className="li-cmp-row li-cmp-row--head" role="row">
                <span role="columnheader" />
                <span role="columnheader" className="li-cmp-brand">فرشاتنا</span>
                <span role="columnheader">فرشاة عادية</span>
              </div>
              {COMPARE.map(([label, yes, no]) => (
                <div key={label} className="li-cmp-row" role="row">
                  <span role="rowheader" className="li-cmp-label">{label}</span>
                  <span role="cell" className="li-cmp-yes">
                    <Ico d="M4 12.5l5 5 11-11" />
                    {yes}
                  </span>
                  <span role="cell" className="li-cmp-no">
                    <Ico d="M6 6l12 12M18 6L6 18" />
                    {no}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============ Mode d'emploi ============ */}
      <section className="li-sec li-sec--how">
        <div className="li-wrap">
          <div className="li-center">
            <p className="li-eyebrow">ساهلة بزاف</p>
            <h2 className="li-h2">كيفاش كتخدم؟</h2>
          </div>
          <div className="li-steps">
            {STEPS.map((s, i) => (
              <div key={s.title} className="li-step">
                <span className="li-step-num">{i + 1}</span>
                <b>{s.title}</b>
                <small>{s.text}</small>
              </div>
            ))}
          </div>
          <div className="li-modes">
            <div className="li-mode">
              <span className="li-mode-tag">وضعية التمشيط</span>
              <p>رطبة على شعرك، كتنقّص من الطيحان</p>
            </div>
            <span className="li-mode-arrow" aria-hidden>
              <Ico d={ICONS.twist} />
              لوية
            </span>
            <div className="li-mode li-mode--alt">
              <span className="li-mode-tag">وضعية التنقية</span>
              <p>حيّدي الشعر المحبوس فثواني</p>
            </div>
          </div>
        </div>
      </section>

      {/* ============ Média + texte ============ */}
      <section className="li-sec">
        <div className="li-wrap li-mt li-mt--rev">
          <div className="li-mt-media">
            <LazyVideo src={`${L}/dirty.mp4`} poster={`${L}/dirty.webp`} label={title} />
          </div>
          <div className="li-mt-body">
            <h2 className="li-h2">فرشاة موسخة = شعر عيان</h2>
            <p className="li-text">هاد الفرشاة كتعاونك تنقّصي من التقصاف وتحافظي على فروة راس صحية، حيت كتبقى نقية كل مرة.</p>
            <a href="#liOrder" className="li-btn" onClick={goToOrder}>
              طلبي ديالك اليوم
            </a>
          </div>
        </div>
      </section>

      {/* ============ Carte promo ============ */}
      <section className="li-sec">
        <div className="li-wrap">
          <div className="li-promo">
            <div className="li-promo-media">
              {/* eslint-disable-next-line @next/next/no-img-element -- image fixe du design */}
              <img src={`${L}/c07.webp`} alt={title} loading="lazy" decoding="async" />
            </div>
            <div className="li-promo-body">
              <p className="li-eyebrow">للعناية اليومية بالشعر</p>
              <h2 className="li-h2">
                أنقى روتين <em>لشعرك</em>
              </h2>
              <p className="li-text">بلا تحياد بيديك، بلا وسخ، بلا تراكم. لوّي، نقّي وخرجي. تفصيل صغير كيخلّي كل نهار ديال الشعر أحسن.</p>
              <ul className="li-chips">
                <li>كتنقّي راسها</li>
                <li>لجميع أنواع الشعر</li>
                <li>زوينة وصغيرة</li>
              </ul>
              <a href="#liOrder" className="li-btn" onClick={goToOrder}>
                طلبي ديالك اليوم
              </a>
            </div>
          </div>
        </div>
      </section>

      {faq && (
        <section className="li-sec">
          <div className="li-wrap li-faq-wrap">
            <div className="li-center">
              <p className="li-eyebrow">{faq.eyebrow || "كلشي اللي خاصك تعرفي"}</p>
              <h2 className="li-h2">{faq.title || "أسئلة شائعة"}</h2>
            </div>
            <Faq section={faq} />
          </div>
        </section>
      )}

      <div className="li-foot" />

      {content.sticky.enabled && (
        <div className={`li-sticky ${content.sticky.where === "all" ? "li-sticky--all" : ""}`}>
          <span className="li-sticky-name">{title}</span>
          <a href="#liOrder" onClick={goToOrder}>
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
    <div className="li-gallery">
      {images.length > 1 && (
        <div className="li-thumbs">
          {images.map((src, i) => (
            <button key={`${src}-${i}`} type="button" className={i === index ? "on" : ""} onClick={() => go(i)} aria-label={`صورة ${i + 1}`}>
              <Media src={src} art={art} thumb />
            </button>
          ))}
        </div>
      )}
      <div className="li-stage">
        <div ref={track} className="li-slides" onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
          {images.map((src, i) => (
            <div key={`${src}-${i}`} className="li-slide">
              <Media src={src} art={art} alt={i === 0 ? alt : ""} priority={i === 0} />
            </div>
          ))}
        </div>
        {images.length > 1 && (
          <>
            <button type="button" className="li-arrow li-arrow--prev" onClick={() => go(Math.max(0, index - 1))} disabled={index === 0} aria-label="الصورة السابقة">
              ‹
            </button>
            <button type="button" className="li-arrow li-arrow--next" onClick={() => go(Math.min(images.length - 1, index + 1))} disabled={index === images.length - 1} aria-label="الصورة التالية">
              ›
            </button>
          </>
        )}
      </div>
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

/* ------------------------------------------------------------ Photos et vidéos en carrousel */

function Carousel({ name }: { name: string }) {
  const track = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) => {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * (el.clientWidth * 0.8), behavior: "smooth" });
  };
  return (
    <section className="li-sec li-sec--car">
      <div className="li-wrap">
        <div className="li-car-head">
          <h2 className="li-h3">شوفيها فالاستعمال</h2>
          <div className="li-car-nav">
            <button type="button" onClick={() => scroll(1)} aria-label="رجوع">
              →
            </button>
            <button type="button" onClick={() => scroll(-1)} aria-label="التالي">
              ←
            </button>
          </div>
        </div>
      </div>
      <div ref={track} className="li-car-track">
        {CAROUSEL.map((c, i) => (
          <div key={c.src} className="li-car-card">
            {c.video ? (
              <LazyVideo src={c.video} poster={c.src} label={`${name} ${i + 1}`} />
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element -- photos fixes du design */
              <img src={c.src} alt={`${name} ${i + 1}`} loading="lazy" decoding="async" />
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ Formulaire (à la place du bouton « acheter ») */

function LilacOrderForm({ product, content, offerId, total }: { product: Product; content: ProductContent; offerId: string; total: number }) {
  const form = useOrderForm(product, content, offerId);
  const { errors } = form;
  return (
    <div className="li-form-box" id="liOrder">
      <div className="li-form-head">اطلبي دابا وخلّصي فاش يوصلك</div>
      <form className="li-form" onSubmit={form.submit} noValidate>
        {content.sizes.length > 0 && (
          <div className="li-field">
            <label>{content.sizeTitle}</label>
            <div className="li-sizes" role="radiogroup">
              {content.sizes.map((s) => (
                <button key={s} type="button" role="radio" aria-checked={form.size === s} className={form.size === s ? "on" : ""} onClick={() => form.setSize(s)}>
                  {s}
                </button>
              ))}
            </div>
            {errors.size && <span className="li-err">{errors.size}</span>}
          </div>
        )}
        {content.fields.map((f) => {
          const id = `li-${f.id}`;
          const props = {
            id,
            name: f.id,
            value: form.values[f.id] ?? "",
            placeholder: f.label,
            maxLength: fieldMaxLength(f),
            className: errors[f.id] ? "li-invalid" : "",
            "aria-invalid": !!errors[f.id],
          };
          return (
            <div key={f.id} className="li-field">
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
              {errors[f.id] && <span className="li-err">{errors[f.id]}</span>}
            </div>
          );
        })}
        {/* Champ piège anti-robot, invisible pour les clientes */}
        <input type="text" name="website" value={form.honeypot} onChange={(e) => form.setHoneypot(e.target.value)} tabIndex={-1} autoComplete="off" className="li-hp" aria-hidden />
        <div className="li-total">
          <span>المجموع</span>
          <b>{dh(total)}</b>
        </div>
        {errors.form && <span className="li-err">{errors.form}</span>}
        <button type="submit" className="li-submit" disabled={form.sending}>
          {form.sending ? "جاري تسجيل الطلب..." : "اطلبي دابا · الدفع عند الاستلام"}
        </button>
        <p className="li-form-note">🔒 معلوماتك محمية · ما كتخلّصي والو دابا</p>
      </form>
    </div>
  );
}

function Faq({ section: s }: { section: Section }) {
  return (
    <div className="li-faq">
      {s.items.map((item, i) => (
        <details key={i} className="li-acc">
          <summary>
            <span>{item.title}</span>
            <i aria-hidden />
          </summary>
          <div className="li-acc-body">
            <p>{item.text}</p>
          </div>
        </details>
      ))}
    </div>
  );
}
