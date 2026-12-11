"use client";

import { Readex_Pro, Tajawal } from "next/font/google";
import { useEffect, useRef, useState } from "react";
import { Media } from "@/components/Media";
import type { ProductContent, Section } from "@/lib/content-types";
import { fieldMaxLength } from "@/lib/order";
import { trackAddToCart } from "@/lib/pixel-events";
import type { Product } from "@/lib/products";
import { useOrderForm } from "../useOrderForm";
import "./silk.css";

// Design « Silk » (sable, pêche et violet, assorti au flacon) pour la mousse épilatoire.
// Titre, prix, photos, offres et questions viennent du dashboard ; les sections illustrées
// plus bas (problème, vidéos, mode d'emploi, zones, avantages…) sont fixes.
// Textes prudents : pas de promesse « définitive » ni « sans aucune douleur », test sur une petite zone conseillé.
const S = "/silk";
const display = Readex_Pro({ subsets: ["arabic", "latin"], weight: ["500", "600", "700"], variable: "--font-silk-display", preload: false });
const body = Tajawal({ subsets: ["arabic", "latin"], weight: ["400", "500", "700"], variable: "--font-silk", preload: false });

const MARQUEE = ["8 حتى 10 دقائق", "بلا شفرة وبلا جروح", "بالألوفيرا والسنتيلا", "ريحة خفيفة", "للرجال والنساء"];

const dh = (n: number) => `${n} درهم`;
const VIDEOS = Array.from({ length: 8 }, (_, i) => ({ video: `${S}/v${i + 1}.mp4`, poster: `${S}/v${i + 1}.webp` }));

const ICONS = {
  clock: "M12 21a9 9 0 100-18 9 9 0 000 18zM12 7.5V12l3 2",
  leaf: "M5 19c0-8 5-13 14-14 0 9-5 14-13 14M5 19l7-7",
  drop: "M12 3.5c3 4 6 7.2 6 10.5a6 6 0 01-12 0c0-3.3 3-6.5 6-10.5z",
  sparkle: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3zM18.5 16l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z",
  shield: "M12 3L5 5.8v5.7c0 4.4 3 7.6 7 9.5 4-1.9 7-5.1 7-9.5V5.8L12 3zM9 12l2.2 2.2L15.5 10",
  wind: "M3 9h11a3 3 0 10-3-3M3 15h15a3 3 0 11-3 3M3 12h8",
  x: "M6 6l12 12M18 6L6 18",
};
const BENEFIT_ICONS = [ICONS.clock, ICONS.shield, ICONS.leaf, ICONS.wind];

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
      ["قرعة الموس", "كتعطي رغوة خفيفة كتحطها مباشرة على الجلد."],
      ["ملعقة المسح", "باش تحيّد الموس والشعر بسهولة."],
    ],
  },
  {
    title: "كيفاش كيتستعمل؟",
    text: [
      "حط طبقة متساوية من الموس على جلد نقي وناشف، خلّيها بين 8 و10 دقائق، ومن بعد مسح بالملعقة فالعكس ديال الشعر وغسل بالما.",
      "أول مرة جرّب على بلاصة صغيرة وتسنا 24 ساعة. ما تخلّيش الموس أكثر من 10 دقائق.",
    ],
  },
  {
    title: "التوصيل والدفع",
    text: ["التوصيل مجاني لجميع مدن المغرب. كنعيطو ليك باش نأكدو الطلب، والطرد كيوصل عادة بين 24 و72 ساعة حسب المدينة، وكتخلّص نقداً عند الاستلام."],
  },
];

const PAINS = [
  { title: "جروح الشفرة", text: "حلاقة بالزربة وجرح صغير فكل مرة." },
  { title: "الحبوب والحكّة", text: "حمورية وحبوب من بعد الحلاقة." },
  { title: "الشعر كيرجع خشين", text: "يومين ولا ثلاثة وكيبان من جديد." },
  { title: "وجع الشمع", text: "سخانة، وجع، ووسخ فالحمام." },
];

const STEPS = [
  { title: "حط الموس", text: "طبقة متساوية على جلد نقي وناشف." },
  { title: "تسنا 8 حتى 10 دقائق", text: "خلّي الموس يخدم، بلا ما تفوت 10 دقائق." },
  { title: "مسح وغسل", text: "بالملعقة، ومن بعد غسل بالما وحط كريمة مرطبة إلا بغيتي." },
];

const ZONES = ["الرجلين", "الإبطين", "الدراعات", "الصدر", "الظهر", "الكرش"];

const FEATURES = [
  { d: ICONS.clock, title: "8 حتى 10 دقائق", text: "جلسة سريعة فالدار، بلا مواعيد" },
  { d: ICONS.leaf, title: "ألوفيرا وسنتيلا", text: "مكونات معروفة بتهدئة الجلد" },
  { d: ICONS.wind, title: "ريحة خفيفة", text: "ماشي بحال الكريمات القديمة ديال الريحة القوية" },
  { d: ICONS.sparkle, title: "جلد ناعم", text: "بلا خشونة الحلاقة وبلا جروح" },
];

const COMPARE = [
  ["الوقت", "8 حتى 10 دقائق", "وقت طويل ولا موعد"],
  ["الوجع", "بلا شفرة وبلا نتف", "جروح ولا وجع الشمع"],
  ["من بعد", "جلد ناعم ومرتاح", "حبوب وحكّة"],
  ["الوسخ", "كتمسح وكتغسل وصافي", "شمع لاصق ووسخ"],
];

type Art = React.ComponentProps<typeof Media>["art"];
type Go = (e?: React.MouseEvent) => void;

export function SilkView({ product, content }: { product: Product; content: ProductContent }) {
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
    document.getElementById("skOrder")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <div className={`silk-page ${display.variable} ${body.variable}`} dir="rtl" lang="ar">
      {/* ============ Achat ============ */}
      <section className="sk-main">
        <div className="sk-main-grid">
          <Gallery images={images} art={art} alt={title} />

          <div className="sk-info">
            <div className="sk-badges">
              <span className="sk-badge sk-badge--dark">عرض لمدة محدودة</span>
              {discount > 0 && <span className="sk-badge sk-badge--red">تخفيض {discount}%</span>}
            </div>
            <h1 className="sk-title">{title}</h1>
            {content.tagline && <p className="sk-tagline">{content.tagline}</p>}
            {content.description && <p className="sk-desc">{content.description}</p>}

            {features.length > 0 && (
              <ul className="sk-benefits">
                {features.map((f, i) => (
                  <li key={i}>
                    <Ico d={BENEFIT_ICONS[i % BENEFIT_ICONS.length]} />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="sk-price">
              <b>{dh(content.price)}</b>
              {content.compareAt > content.price && <s>{dh(content.compareAt)}</s>}
            </div>

            <div className="sk-deals-title">ختار العرض ديالك</div>
            <div className="sk-deals" role="radiogroup" aria-label="العرض">
              {offers.map((o) => {
                const full = content.compareAt * o.qty;
                const save = full > o.price ? full - o.price : 0;
                const on = o.id === offer.id;
                return (
                  <button key={o.id} type="button" role="radio" aria-checked={on} className={`sk-deal ${on ? "on" : ""}`} onClick={() => setOfferId(o.id)}>
                    {o.tag && <span className="sk-deal-flag">{o.tag}</span>}
                    <span className="sk-radio" aria-hidden />
                    <span className="sk-deal-txt">
                      <span className="sk-deal-line">
                        <b>{o.label}</b>
                        {save > 0 && <em>وفّر {dh(save)}</em>}
                      </span>
                      <small>{o.note || (o.qty > 1 ? `${dh(Math.round(o.price / o.qty))} للقرعة` : "قرعة وحدة")}</small>
                    </span>
                    <span className="sk-deal-price">
                      <b>{dh(o.price)}</b>
                      {save > 0 && <s>{dh(full)}</s>}
                    </span>
                  </button>
                );
              })}
            </div>

            <SilkOrderForm product={product} content={content} offerId={offer.id} total={offer.price} />

            <div className="sk-edd">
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

            <div className="sk-acc-list">
              {ACCORDIONS.map((a) => (
                <details key={a.title} className="sk-acc">
                  <summary>
                    <span>{a.title}</span>
                    <i aria-hidden />
                  </summary>
                  <div className="sk-acc-body">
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
      <div className="sk-marquee" aria-hidden>
        <div className="sk-marquee-track">
          {[0, 1].map((k) => (
            <div key={k} className="sk-marquee-content">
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
      <section className="sk-sec">
        <div className="sk-wrap sk-mt">
          <div className="sk-mt-media">
            {/* eslint-disable-next-line @next/next/no-img-element -- image fixe du design */}
            <img src={`${S}/under.webp`} alt="" loading="lazy" decoding="async" />
          </div>
          <div className="sk-mt-body">
            <p className="sk-eyebrow">عيّيتي من الشفرة؟</p>
            <h2 className="sk-h2">
              الحلاقة كل يومين <em>ماشي حل</em>
            </h2>
            <p className="sk-text">الشفرة كتجرح وكتخلّي الحبوب، والشمع كيوجع وكياخد الوقت. هاد الموس كيعطيك طريقة ساهلة فالدار: كتحطو، كتسنا شوية، وكتمسح الشعر.</p>
            <ul className="sk-pains">
              {PAINS.map((p) => (
                <li key={p.title}>
                  <Ico d={ICONS.x} />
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

      {/* ============ Vidéos ============ */}
      <Carousel name={content.name} />

      {/* ============ Mode d'emploi ============ */}
      <section className="sk-sec sk-sec--dark">
        <div className="sk-wrap sk-mt sk-mt--rev">
          <div className="sk-mt-media">
            {/* eslint-disable-next-line @next/next/no-img-element -- image fixe du design */}
            <img src={`${S}/steps.webp`} alt={title} loading="lazy" decoding="async" />
          </div>
          <div className="sk-mt-body">
            <p className="sk-eyebrow sk-eyebrow--light">كيفاش كيتستعمل</p>
            <h2 className="sk-h2 sk-h2--light">
              3 خطوات، <em>وجلد ناعم</em>
            </h2>
            <p className="sk-text sk-text--light">الموس كيضعّف الشعر من فوق الجلد، وفاش كتمسح بالملعقة كيتحيّد معاه. بلا شفرة، بلا نتف، وبلا وسخ فالحمام.</p>
            <ul className="sk-points">
              {STEPS.map((p, i) => (
                <li key={p.title}>
                  <span className="sk-point-ico">{i + 1}</span>
                  <span>
                    <b>{p.title}</b>
                    <small>{p.text}</small>
                  </span>
                </li>
              ))}
            </ul>
            <a href="#skOrder" className="sk-btn" onClick={goToOrder}>
              اطلب ديالك دابا
            </a>
          </div>
        </div>
      </section>

      {/* ============ Zones ============ */}
      <section className="sk-sec sk-sec--tint">
        <div className="sk-wrap sk-mt">
          <div className="sk-mt-media">
            {/* eslint-disable-next-line @next/next/no-img-element -- image fixe du design */}
            <img src={`${S}/zones.webp`} alt="" loading="lazy" decoding="async" />
          </div>
          <div className="sk-mt-body">
            <p className="sk-eyebrow">للرجال والنساء</p>
            <h2 className="sk-h2">
              قرعة وحدة <em>لبزاف ديال البلايص</em>
            </h2>
            <p className="sk-text">كيخدم حتى على الشعر الخشين ديال الجسم. ختار البلاصة، حط الموس، وفـ 10 دقائق كتكون سالي.</p>
            <ul className="sk-zones">
              {ZONES.map((z) => (
                <li key={z}>{z}</li>
              ))}
            </ul>
            <p className="sk-zone-note">ماشي للوجه وماشي لداخل البلايص الحساسة. على جلد مجروح ولا محمّر، تسنا حتى يبرا.</p>
          </div>
        </div>
      </section>

      {/* ============ Avantages ============ */}
      <section className="sk-sec">
        <div className="sk-wrap sk-center">
          <p className="sk-eyebrow">علاش غادي يعجبك</p>
          <h2 className="sk-h2">
            ساهل، سريع، <em>وناعم على الجلد</em>
          </h2>
        </div>
        <div className="sk-wrap sk-feat">
          <div className="sk-feat-media">
            {/* eslint-disable-next-line @next/next/no-img-element -- image fixe du design */}
            <img src={`${S}/hero.webp`} alt={title} loading="lazy" decoding="async" />
          </div>
          <div className="sk-feat-grid">
            {FEATURES.map((f) => (
              <div key={f.title} className="sk-feat-item">
                <span className="sk-feat-ico">
                  <Ico d={f.d} />
                </span>
                <b>{f.title}</b>
                <small>{f.text}</small>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ Comparatif ============ */}
      <section className="sk-sec">
        <div className="sk-wrap">
          <div className="sk-cmp">
            <div className="sk-center">
              <p className="sk-eyebrow sk-eyebrow--light">المقارنة</p>
              <h2 className="sk-h2 sk-h2--light">الموس ولا الشفرة والشمع؟</h2>
            </div>
            <div className="sk-cmp-table" role="table" aria-label="مقارنة">
              <div className="sk-cmp-row sk-cmp-row--head" role="row">
                <span role="columnheader" />
                <span role="columnheader" className="sk-cmp-brand">الموس</span>
                <span role="columnheader">الشفرة والشمع</span>
              </div>
              {COMPARE.map(([label, yes, no]) => (
                <div key={label} className="sk-cmp-row" role="row">
                  <span role="rowheader" className="sk-cmp-label">{label}</span>
                  <span role="cell" className="sk-cmp-yes">
                    <Ico d="M4 12.5l5 5 11-11" />
                    {yes}
                  </span>
                  <span role="cell" className="sk-cmp-no">
                    <Ico d={ICONS.x} />
                    {no}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============ Carte promo ============ */}
      <section className="sk-sec">
        <div className="sk-wrap">
          <div className="sk-promo">
            <div className="sk-promo-media">
              {/* eslint-disable-next-line @next/next/no-img-element -- image fixe du design */}
              <img src={`${S}/box.webp`} alt={title} loading="lazy" decoding="async" />
            </div>
            <div className="sk-promo-body">
              <p className="sk-eyebrow sk-eyebrow--light">عرض لمدة محدودة</p>
              <h2 className="sk-h2 sk-h2--light">
                ودّع الشفرة، <em>ومرحبا بالجلد الناعم</em>
              </h2>
              <p className="sk-text sk-text--light">كتخلّص غير فاش يوصلك، والتوصيل مجاني لجميع المدن. كنعيطو ليك قبل ما نصيفطو الطلب.</p>
              <ul className="sk-chips">
                <li>الدفع عند الاستلام</li>
                <li>توصيل مجاني</li>
                <li>تأكيد بالهاتف</li>
              </ul>
              <a href="#skOrder" className="sk-btn sk-btn--light" onClick={goToOrder}>
                اطلب ديالك دابا · {dh(content.price)}
              </a>
            </div>
          </div>
        </div>
      </section>

      {faq && (
        <section className="sk-sec sk-sec--tint">
          <div className="sk-wrap sk-faq-wrap">
            <div className="sk-center">
              <p className="sk-eyebrow">{faq.eyebrow || "كلشي اللي خاصك تعرف"}</p>
              <h2 className="sk-h2">{faq.title || "أسئلة شائعة"}</h2>
            </div>
            <Faq section={faq} />
          </div>
        </section>
      )}

      <p className="sk-note">
        للاستعمال الخارجي فقط. جرّب أول مرة على بلاصة صغيرة وتسنا 24 ساعة، وما تخلّيش الموس أكثر من 10 دقائق. ما تستعملوش على الوجه، على جلد مجروح ولا محمّر، ولا لداخل البلايص الحساسة. إلا حسّيتي بحريق قوي، غسل دغيا بالما.
      </p>

      <div className="sk-foot" />

      {content.sticky.enabled && (
        <div className={`sk-sticky ${content.sticky.where === "all" ? "sk-sticky--all" : ""}`}>
          <span className="sk-sticky-name">{title}</span>
          <a href="#skOrder" onClick={goToOrder}>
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
    <div className="sk-gallery">
      <div className="sk-stage">
        <div ref={track} className="sk-slides" onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
          {images.map((src, i) => (
            <div key={`${src}-${i}`} className="sk-slide">
              <Media src={src} art={art} alt={i === 0 ? alt : ""} priority={i === 0} />
            </div>
          ))}
        </div>
        {images.length > 1 && (
          <>
            <button type="button" className="sk-arrow sk-arrow--prev" onClick={() => go(Math.max(0, index - 1))} disabled={index === 0} aria-label="الصورة السابقة">
              ‹
            </button>
            <button type="button" className="sk-arrow sk-arrow--next" onClick={() => go(Math.min(images.length - 1, index + 1))} disabled={index === images.length - 1} aria-label="الصورة التالية">
              ›
            </button>
          </>
        )}
      </div>
      {images.length > 1 && (
        <div className="sk-thumbs">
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
    <section className="sk-sec sk-sec--car">
      <div className="sk-wrap">
        <div className="sk-car-head">
          <div>
            <p className="sk-eyebrow">بالتصويرة</p>
            <h2 className="sk-h3">شوف كيفاش كيتمسح الشعر</h2>
          </div>
          <div className="sk-car-nav">
            <button type="button" onClick={() => scroll(1)} aria-label="رجوع">
              →
            </button>
            <button type="button" onClick={() => scroll(-1)} aria-label="التالي">
              ←
            </button>
          </div>
        </div>
      </div>
      <div ref={track} className="sk-car-track">
        {VIDEOS.map((c, i) => (
          <div key={c.video} className="sk-car-card">
            <LazyVideo src={c.video} poster={c.poster} label={`${name} ${i + 1}`} />
          </div>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ Formulaire (à la place du bouton « acheter ») */

function SilkOrderForm({ product, content, offerId, total }: { product: Product; content: ProductContent; offerId: string; total: number }) {
  const form = useOrderForm(product, content, offerId);
  const { errors } = form;
  return (
    <div className="sk-form-box" id="skOrder">
      <div className="sk-form-head">اطلب دابا وخلّص فاش يوصلك</div>
      <form className="sk-form" onSubmit={form.submit} noValidate>
        {content.sizes.length > 0 && (
          <div className="sk-field">
            <label>{content.sizeTitle}</label>
            <div className="sk-sizes" role="radiogroup">
              {content.sizes.map((s) => (
                <button key={s} type="button" role="radio" aria-checked={form.size === s} className={form.size === s ? "on" : ""} onClick={() => form.setSize(s)}>
                  {s}
                </button>
              ))}
            </div>
            {errors.size && <span className="sk-err">{errors.size}</span>}
          </div>
        )}
        {content.fields.map((f) => {
          const id = `sk-${f.id}`;
          const props = {
            id,
            name: f.id,
            value: form.values[f.id] ?? "",
            placeholder: f.label,
            maxLength: fieldMaxLength(f),
            className: errors[f.id] ? "sk-invalid" : "",
            "aria-invalid": !!errors[f.id],
          };
          return (
            <div key={f.id} className="sk-field">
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
              {errors[f.id] && <span className="sk-err">{errors[f.id]}</span>}
            </div>
          );
        })}
        {/* Champ piège anti-robot, invisible pour les clients */}
        <input type="text" name="website" value={form.honeypot} onChange={(e) => form.setHoneypot(e.target.value)} tabIndex={-1} autoComplete="off" className="sk-hp" aria-hidden />
        <div className="sk-total">
          <span>المجموع</span>
          <b>{dh(total)}</b>
        </div>
        {errors.form && <span className="sk-err">{errors.form}</span>}
        <button type="submit" className="sk-submit" disabled={form.sending}>
          {form.sending ? "جاري تسجيل الطلب..." : "اطلب دابا · الدفع عند الاستلام"}
        </button>
        <p className="sk-form-note">🔒 معلوماتك محمية · ما كتخلّص والو دابا</p>
      </form>
    </div>
  );
}

function Faq({ section: s }: { section: Section }) {
  return (
    <div className="sk-faq">
      {s.items.map((item, i) => (
        <details key={i} className="sk-acc">
          <summary>
            <span>{item.title}</span>
            <i aria-hidden />
          </summary>
          <div className="sk-acc-body">
            <p>{item.text}</p>
          </div>
        </details>
      ))}
    </div>
  );
}
