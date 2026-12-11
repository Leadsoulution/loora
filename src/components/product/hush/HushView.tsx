"use client";

import { Alexandria, IBM_Plex_Sans_Arabic } from "next/font/google";
import { useEffect, useRef, useState } from "react";
import { Media } from "@/components/Media";
import type { ProductContent, Section } from "@/lib/content-types";
import { fieldMaxLength } from "@/lib/order";
import { trackAddToCart } from "@/lib/pixel-events";
import type { Product } from "@/lib/products";
import { useOrderForm } from "../useOrderForm";
import "./hush.css";

// Design « Hush » (bleu nuit et bleu électrique, assorti aux voyants de l'appareil) pour le
// bandeau anti-ronflement. Titre, prix, photos, offres et questions viennent du dashboard ;
// les sections illustrées plus bas (problème, vidéos, fonctionnement, niveaux…) sont fixes.
// Textes prudents : pas de promesse de « guérir » le ronflement, ce n'est pas un dispositif médical,
// et les contre-indications des appareils à impulsions électriques sont rappelées en bas de page.
const S = "/hush";
const display = Alexandria({ subsets: ["arabic", "latin"], weight: ["500", "600", "700", "800"], variable: "--font-hush-display", preload: false });
const body = IBM_Plex_Sans_Arabic({ subsets: ["arabic", "latin"], weight: ["400", "500", "700"], variable: "--font-hush", preload: false });

const MARQUEE = ["6 درجات ديال القوة", "كيتشارجا بـ USB-C", "خفيف: 13.7 غرام", "بلا قناع وبلا لصاق", "الدفع عند الاستلام"];

const dh = (n: number) => `${n} درهم`;
const VIDEOS = Array.from({ length: 5 }, (_, i) => ({ video: `${S}/v${i + 1}.mp4`, poster: `${S}/v${i + 1}.webp` }));

const ICONS = {
  moon: "M20 14.5A8 8 0 119.5 4a6.5 6.5 0 0010.5 10.5z",
  wave: "M3 12h2l2-5 3 10 3-12 3 9 2-2h3",
  sliders: "M5 4v16M12 4v16M19 4v16M3 15h4M10 8h4M17 13h4",
  bolt: "M13 3L5 13.5h6L10 21l8-10.5h-6L13 3z",
  battery: "M3 8h15v8H3zM18 11h2v2h-2M6 11v2M9 11v2",
  feather: "M20 4c-7 0-12 5-13 12l-3 4M7 16h6M10 12h6",
  x: "M6 6l12 12M18 6L6 18",
};
const BENEFIT_ICONS = [ICONS.wave, ICONS.sliders, ICONS.feather, ICONS.battery];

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
      ["الجهاز", "صغير وخفيف (13.7 غرام)، كيتحط تحت الذقن."],
      ["الخيط القابل للتعديل", "كيدور مع الراس وكيتزيّر بالحلقة على قدّك."],
      ["كابل الشحن USB-C", "باش تشارجيه من الحاسوب، الباور بانك ولا الشارجور."],
      ["دليل الاستعمال", "فيه طريقة التشغيل والدرجات."],
    ],
  },
  {
    title: "كيفاش كيتستعمل؟",
    text: [
      "حط الجهاز تحت الذقن وزيّر الخيط بلا ما يضغط. ضغطة طويلة (3 ثواني) باش يتشعل، وضغطة قصيرة باش تبدّل الدرجة.",
      "بدا ديما بالدرجة 1 حتى تولف عليها، ومن بعد طلع شوية بشوية إلا بغيتي. ما تستعملش درجة كتوجعك ولا كتقلقك.",
    ],
  },
  {
    title: "المواصفات",
    items: [
      ["القياس", "50 × 20 × 12 ملم"],
      ["الوزن", "13.7 غرام"],
      ["البطارية", "150 mAh، كتشارجا بـ USB-C"],
      ["المادة", "ABS وحديد 304 وخيط مطاطي"],
    ],
  },
  {
    title: "التوصيل والدفع",
    text: ["التوصيل مجاني لجميع مدن المغرب. كنعيطو ليك باش نأكدو الطلب، والطرد كيوصل عادة بين 24 و72 ساعة حسب المدينة، وكتخلّص نقداً عند الاستلام."],
  },
];

const PAINS = [
  { title: "نعاس متقطّع", text: "كتفيق بزاف ديال المرات فالليل." },
  { title: "الشريك ما كيرقدش", text: "الصوت كيفيّق اللي حداك." },
  { title: "عيا فالصباح", text: "كتنوض بحال إلا ما رقدتيش." },
  { title: "حلول مزعجة", text: "القناع واللصاق ما كيرتاحش فيهم بزاف ديال الناس." },
];

const STEPS = [
  { title: "كيسمع الشخير", text: "الحساس كيلقط صوت الشخير والاهتزاز ديالو بوحدو." },
  { title: "نبضات خفيفة", text: "كيعطي نبضات صغيرة تحت الذقن، بلا صوت." },
  { title: "كيحرّك العضلات", text: "النبضات كتنبّه عضلات الحنك والحلق شوية." },
  { title: "تنفّس أرطب", text: "عند بزاف ديال الناس الشخير كيخف والنعاس كيولي أهدأ." },
];

const LEVELS = ["1 · خفيف بزاف", "2 · خفيف", "3 · متوسط", "4 · واضح", "5 · قوي", "6 · قوي بزاف"];

const FEATURES = [
  { d: ICONS.wave, title: "كيخدم بوحدو", text: "كيبدا غير فاش كيحس بالشخير" },
  { d: ICONS.bolt, title: "نبضات TENS", text: "خفيفة وبلا صوت، ما كتفيّقش الدار" },
  { d: ICONS.sliders, title: "6 درجات", text: "ختار القوة اللي مرتاح فيها" },
  { d: ICONS.battery, title: "USB-C", text: "كتشارجيه وصافي، بلا بطاريات" },
];

const USES = [
  { img: "couple", title: "للأزواج", text: "بلا صوت، باش يرتاح حتى اللي راقد حداك." },
  { img: "side", title: "اللي كيرقدو على الجنب", text: "خفيف وصغير، ما فيهش قناع ولا حاجة فالفم." },
  { img: "travel", title: "فالسفر", text: "كيدخل فالجيب، وكتشارجيه من الباور بانك." },
];

const COMPARE = [
  ["الراحة", "صغير وخفيف تحت الذقن", "قناع ولا شريط كيضغط"],
  ["الاستعمال", "ضغطة وحدة وكيخدم بوحدو", "كل ليلة لصاق جديد"],
  ["القوة", "6 درجات على حسابك", "قوة وحدة للجميع"],
  ["الصوت", "بلا صوت", "شي أجهزة كيديرو الصداع"],
];

type Art = React.ComponentProps<typeof Media>["art"];
type Go = (e?: React.MouseEvent) => void;

export function HushView({ product, content }: { product: Product; content: ProductContent }) {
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
    document.getElementById("hsOrder")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <div className={`hush-page ${display.variable} ${body.variable}`} dir="rtl" lang="ar">
      {/* ============ Achat ============ */}
      <section className="hs-main">
        <div className="hs-main-grid">
          <Gallery images={images} art={art} alt={title} />

          <div className="hs-info">
            <div className="hs-badges">
              <span className="hs-badge hs-badge--dark">عرض لمدة محدودة</span>
              {discount > 0 && <span className="hs-badge hs-badge--red">تخفيض {discount}%</span>}
            </div>
            <h1 className="hs-title">{title}</h1>
            {content.tagline && <p className="hs-tagline">{content.tagline}</p>}
            {content.description && <p className="hs-desc">{content.description}</p>}

            {features.length > 0 && (
              <ul className="hs-benefits">
                {features.map((f, i) => (
                  <li key={i}>
                    <Ico d={BENEFIT_ICONS[i % BENEFIT_ICONS.length]} />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="hs-price">
              <b>{dh(content.price)}</b>
              {content.compareAt > content.price && <s>{dh(content.compareAt)}</s>}
            </div>

            <div className="hs-deals-title">ختار العرض ديالك</div>
            <div className="hs-deals" role="radiogroup" aria-label="العرض">
              {offers.map((o) => {
                const full = content.compareAt * o.qty;
                const save = full > o.price ? full - o.price : 0;
                const on = o.id === offer.id;
                return (
                  <button key={o.id} type="button" role="radio" aria-checked={on} className={`hs-deal ${on ? "on" : ""}`} onClick={() => setOfferId(o.id)}>
                    {o.tag && <span className="hs-deal-flag">{o.tag}</span>}
                    <span className="hs-radio" aria-hidden />
                    <span className="hs-deal-txt">
                      <span className="hs-deal-line">
                        <b>{o.label}</b>
                        {save > 0 && <em>وفّر {dh(save)}</em>}
                      </span>
                      <small>{o.note || (o.qty > 1 ? `${dh(Math.round(o.price / o.qty))} للجهاز` : "جهاز واحد")}</small>
                    </span>
                    <span className="hs-deal-price">
                      <b>{dh(o.price)}</b>
                      {save > 0 && <s>{dh(full)}</s>}
                    </span>
                  </button>
                );
              })}
            </div>

            <HushOrderForm product={product} content={content} offerId={offer.id} total={offer.price} />

            <div className="hs-edd">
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

            <div className="hs-acc-list">
              {ACCORDIONS.map((a) => (
                <details key={a.title} className="hs-acc">
                  <summary>
                    <span>{a.title}</span>
                    <i aria-hidden />
                  </summary>
                  <div className="hs-acc-body">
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
      <div className="hs-marquee" aria-hidden>
        <div className="hs-marquee-track">
          {[0, 1].map((k) => (
            <div key={k} className="hs-marquee-content">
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
      <section className="hs-sec">
        <div className="hs-wrap hs-mt">
          <div className="hs-mt-media">
            {/* eslint-disable-next-line @next/next/no-img-element -- image fixe du design */}
            <img src={`${S}/problem.webp`} alt="" loading="lazy" decoding="async" />
          </div>
          <div className="hs-mt-body">
            <p className="hs-eyebrow">الشخير كيفيّق الدار؟</p>
            <h2 className="hs-h2">
              ليلة بلا نعاس <em>كتخلّص فيها النهار كامل</em>
            </h2>
            <p className="hs-text">فاش كنرقدو، عضلات الحلق كترتاح وكتضيّق الطريق ديال الهوا، ومن تما كيجي الشخير. النتيجة: نعاس متقطّع ليك وللي حداك.</p>
            <ul className="hs-pains">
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

      {/* ============ Fonctionnement ============ */}
      <section className="hs-sec hs-sec--dark">
        <div className="hs-wrap hs-mt hs-mt--rev">
          <div className="hs-mt-media">
            {/* eslint-disable-next-line @next/next/no-img-element -- image fixe du design */}
            <img src={`${S}/steps.webp`} alt={title} loading="lazy" decoding="async" />
          </div>
          <div className="hs-mt-body">
            <p className="hs-eyebrow hs-eyebrow--light">كيفاش كيخدم</p>
            <h2 className="hs-h2 hs-h2--light">
              كيحس بالشخير <em>وكيتصرّف بوحدو</em>
            </h2>
            <p className="hs-text hs-text--light">كتشعلو قبل ما ترقد وكتنسا. الجهاز كيبقى ساكت حتى كيحس بالشخير، عاد كيعطي نبضات خفيفة تحت الذقن.</p>
            <ul className="hs-points">
              {STEPS.map((p, i) => (
                <li key={p.title}>
                  <span className="hs-point-ico">{i + 1}</span>
                  <span>
                    <b>{p.title}</b>
                    <small>{p.text}</small>
                  </span>
                </li>
              ))}
            </ul>
            <a href="#hsOrder" className="hs-btn" onClick={goToOrder}>
              اطلب ديالك دابا
            </a>
          </div>
        </div>
      </section>

      {/* ============ 6 niveaux ============ */}
      <section className="hs-sec hs-sec--tint">
        <div className="hs-wrap hs-mt">
          <div className="hs-mt-media">
            {/* eslint-disable-next-line @next/next/no-img-element -- image fixe du design */}
            <img src={`${S}/levels.webp`} alt="" loading="lazy" decoding="async" />
          </div>
          <div className="hs-mt-body">
            <p className="hs-eyebrow">على قدّك</p>
            <h2 className="hs-h2">
              6 درجات <em>ختار اللي مرتاح فيها</em>
            </h2>
            <p className="hs-text">ضغطة قصيرة على الزر باش تبدّل الدرجة، والضوء كيوريك فين واصل. كل واحد كيحس بالنبضات بطريقة، لهذا القوة فيدك.</p>
            <ul className="hs-zones">
              {LEVELS.map((z) => (
                <li key={z}>{z}</li>
              ))}
            </ul>
            <p className="hs-zone-note">بدا ديما بالدرجة 1 أول ليلة. ما تستعملش درجة كتوجعك ولا كتقلقك.</p>
          </div>
        </div>
      </section>

      {/* ============ Avantages ============ */}
      <section className="hs-sec">
        <div className="hs-wrap hs-center">
          <p className="hs-eyebrow">علاش غادي يعجبك</p>
          <h2 className="hs-h2">
            صغير، ساكت، <em>وساهل فالاستعمال</em>
          </h2>
        </div>
        <div className="hs-wrap hs-feat">
          <div className="hs-feat-media">
            {/* eslint-disable-next-line @next/next/no-img-element -- image fixe du design */}
            <img src={`${S}/tech.webp`} alt={title} loading="lazy" decoding="async" />
          </div>
          <div className="hs-feat-grid">
            {FEATURES.map((f) => (
              <div key={f.title} className="hs-feat-item">
                <span className="hs-feat-ico">
                  <Ico d={f.d} />
                </span>
                <b>{f.title}</b>
                <small>{f.text}</small>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ Pour qui ============ */}
      <section className="hs-sec hs-sec--tint">
        <div className="hs-wrap hs-center">
          <p className="hs-eyebrow">لمن هاد الجهاز؟</p>
          <h2 className="hs-h2">
            فالدار <em>ولا فالسفر</em>
          </h2>
        </div>
        <div className="hs-wrap hs-moments">
          {USES.map((u) => (
            <div key={u.title} className="hs-moment">
              <div className="hs-moment-media">
                {/* eslint-disable-next-line @next/next/no-img-element -- image fixe du design */}
                <img src={`${S}/${u.img}.webp`} alt="" loading="lazy" decoding="async" />
              </div>
              <b>{u.title}</b>
              <small>{u.text}</small>
            </div>
          ))}
        </div>
      </section>

      {/* ============ Comparatif ============ */}
      <section className="hs-sec">
        <div className="hs-wrap">
          <div className="hs-cmp">
            <div className="hs-center">
              <p className="hs-eyebrow hs-eyebrow--light">المقارنة</p>
              <h2 className="hs-h2 hs-h2--light">الجهاز ولا القناع واللصاق؟</h2>
            </div>
            <div className="hs-cmp-table" role="table" aria-label="مقارنة">
              <div className="hs-cmp-row hs-cmp-row--head" role="row">
                <span role="columnheader" />
                <span role="columnheader" className="hs-cmp-brand">الجهاز</span>
                <span role="columnheader">الحلول العادية</span>
              </div>
              {COMPARE.map(([label, yes, no]) => (
                <div key={label} className="hs-cmp-row" role="row">
                  <span role="rowheader" className="hs-cmp-label">{label}</span>
                  <span role="cell" className="hs-cmp-yes">
                    <Ico d="M4 12.5l5 5 11-11" />
                    {yes}
                  </span>
                  <span role="cell" className="hs-cmp-no">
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
      <section className="hs-sec">
        <div className="hs-wrap">
          <div className="hs-promo">
            <div className="hs-promo-media">
              {/* eslint-disable-next-line @next/next/no-img-element -- image fixe du design */}
              <img src={`${S}/promo.webp`} alt={title} loading="lazy" decoding="async" />
            </div>
            <div className="hs-promo-body">
              <p className="hs-eyebrow hs-eyebrow--light">عرض لمدة محدودة</p>
              <h2 className="hs-h2 hs-h2--light">
                ليالي أهدأ <em>ليك وللي حداك</em>
              </h2>
              <p className="hs-text hs-text--light">كتخلّص غير فاش يوصلك، والتوصيل مجاني لجميع المدن. كنعيطو ليك قبل ما نصيفطو الطلب.</p>
              <ul className="hs-chips">
                <li>الدفع عند الاستلام</li>
                <li>توصيل مجاني</li>
                <li>تأكيد بالهاتف</li>
              </ul>
              <a href="#hsOrder" className="hs-btn hs-btn--light" onClick={goToOrder}>
                اطلب ديالك دابا · {dh(content.price)}
              </a>
            </div>
          </div>
        </div>
      </section>

      {faq && (
        <section className="hs-sec hs-sec--tint">
          <div className="hs-wrap hs-faq-wrap">
            <div className="hs-center">
              <p className="hs-eyebrow">{faq.eyebrow || "كلشي اللي خاصك تعرف"}</p>
              <h2 className="hs-h2">{faq.title || "أسئلة شائعة"}</h2>
            </div>
            <Faq section={faq} />
          </div>
        </section>
      )}

      <p className="hs-note">
        هاد الجهاز ماشي دواء وماشي علاج طبي، والنتيجة كتختلف من شخص لآخر. ما تستعملوش إلا كان عندك جهاز فالقلب (pacemaker) ولا أي جهاز إلكتروني مزروع، مرض القلب، الصرع، إلا كنتي حاملة، ولا على جلد مجروح. ماشي للدراري الصغار. إلا كان الشخير قوي مع توقّف فالتنفس ولا عيا كبير فالنهار، شوف الطبيب.
      </p>

      <div className="hs-foot" />

      {content.sticky.enabled && (
        <div className={`hs-sticky ${content.sticky.where === "all" ? "hs-sticky--all" : ""}`}>
          <span className="hs-sticky-name">{title}</span>
          <a href="#hsOrder" onClick={goToOrder}>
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
    <div className="hs-gallery">
      <div className="hs-stage">
        <div ref={track} className="hs-slides" onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
          {images.map((src, i) => (
            <div key={`${src}-${i}`} className="hs-slide">
              <Media src={src} art={art} alt={i === 0 ? alt : ""} priority={i === 0} />
            </div>
          ))}
        </div>
        {images.length > 1 && (
          <>
            <button type="button" className="hs-arrow hs-arrow--prev" onClick={() => go(Math.max(0, index - 1))} disabled={index === 0} aria-label="الصورة السابقة">
              ‹
            </button>
            <button type="button" className="hs-arrow hs-arrow--next" onClick={() => go(Math.min(images.length - 1, index + 1))} disabled={index === images.length - 1} aria-label="الصورة التالية">
              ›
            </button>
          </>
        )}
      </div>
      {images.length > 1 && (
        <div className="hs-thumbs">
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
    <section className="hs-sec hs-sec--car">
      <div className="hs-wrap">
        <div className="hs-car-head">
          <div>
            <p className="hs-eyebrow">بالتصويرة</p>
            <h2 className="hs-h3">شوف كيفاش كيتحط وكيخدم</h2>
          </div>
          <div className="hs-car-nav">
            <button type="button" onClick={() => scroll(1)} aria-label="رجوع">
              →
            </button>
            <button type="button" onClick={() => scroll(-1)} aria-label="التالي">
              ←
            </button>
          </div>
        </div>
      </div>
      <div ref={track} className="hs-car-track">
        {VIDEOS.map((c, i) => (
          <div key={c.video} className="hs-car-card">
            <LazyVideo src={c.video} poster={c.poster} label={`${name} ${i + 1}`} />
          </div>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ Formulaire (à la place du bouton « acheter ») */

function HushOrderForm({ product, content, offerId, total }: { product: Product; content: ProductContent; offerId: string; total: number }) {
  const form = useOrderForm(product, content, offerId);
  const { errors } = form;
  return (
    <div className="hs-form-box" id="hsOrder">
      <div className="hs-form-head">اطلب دابا وخلّص فاش يوصلك</div>
      <form className="hs-form" onSubmit={form.submit} noValidate>
        {content.sizes.length > 0 && (
          <div className="hs-field">
            <label>{content.sizeTitle}</label>
            <div className="hs-sizes" role="radiogroup">
              {content.sizes.map((s) => (
                <button key={s} type="button" role="radio" aria-checked={form.size === s} className={form.size === s ? "on" : ""} onClick={() => form.setSize(s)}>
                  {s}
                </button>
              ))}
            </div>
            {errors.size && <span className="hs-err">{errors.size}</span>}
          </div>
        )}
        {content.fields.map((f) => {
          const id = `hs-${f.id}`;
          const props = {
            id,
            name: f.id,
            value: form.values[f.id] ?? "",
            placeholder: f.label,
            maxLength: fieldMaxLength(f),
            className: errors[f.id] ? "hs-invalid" : "",
            "aria-invalid": !!errors[f.id],
          };
          return (
            <div key={f.id} className="hs-field">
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
              {errors[f.id] && <span className="hs-err">{errors[f.id]}</span>}
            </div>
          );
        })}
        {/* Champ piège anti-robot, invisible pour les clients */}
        <input type="text" name="website" value={form.honeypot} onChange={(e) => form.setHoneypot(e.target.value)} tabIndex={-1} autoComplete="off" className="hs-hp" aria-hidden />
        <div className="hs-total">
          <span>المجموع</span>
          <b>{dh(total)}</b>
        </div>
        {errors.form && <span className="hs-err">{errors.form}</span>}
        <button type="submit" className="hs-submit" disabled={form.sending}>
          {form.sending ? "جاري تسجيل الطلب..." : "اطلب دابا · الدفع عند الاستلام"}
        </button>
        <p className="hs-form-note">🔒 معلوماتك محمية · ما كتخلّص والو دابا</p>
      </form>
    </div>
  );
}

function Faq({ section: s }: { section: Section }) {
  return (
    <div className="hs-faq">
      {s.items.map((item, i) => (
        <details key={i} className="hs-acc">
          <summary>
            <span>{item.title}</span>
            <i aria-hidden />
          </summary>
          <div className="hs-acc-body">
            <p>{item.text}</p>
          </div>
        </details>
      ))}
    </div>
  );
}
