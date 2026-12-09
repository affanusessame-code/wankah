import { ArrowRight, Check, Instagram, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { SmartImage } from '../components/SmartImage';
import { BUSINESS_CONFIG } from '../config/business';
import {
  CATALOG_PRODUCTS,
  GIFT_COLLECTIONS,
  IMAGES,
  OCCASION_LIST,
} from '../data/catalog';
import { UI_COPY } from '../data/translations';
import { useWanzahStore } from '../store/useStore';

export function HomePage() {
  const { language } = useWanzahStore();
  const [showAllOccasions, setShowAllOccasions] = useState(false);

  const isAr = language === 'ar';
  const copy = UI_COPY[language];

  const curatedSignatures = CATALOG_PRODUCTS.filter((p) => p.isFeaturedCurated).slice(0, 6);
  const luxuryItems = CATALOG_PRODUCTS.filter((p) => p.isSignatureLuxury).slice(0, 3);
  const visibleOccasions = showAllOccasions
    ? OCCASION_LIST
    : OCCASION_LIST.filter((o) => o.featuredHome);

  const galleryFrames = [
    { src: IMAGES.heroAtelier, labelEn: 'Parisian Linen Wrap', labelAr: 'تنسيق الكتان الباريسي', tall: true },
    { src: IMAGES.crimsonHatbox, labelEn: 'Velvet Crimson Box', labelAr: 'صندوق المخمل الأحمر', tall: false },
    { src: IMAGES.ivoryOrchid, labelEn: 'Stoneware Orchids', labelAr: 'أوركيد الخزف', tall: false },
    { src: IMAGES.blushPeony, labelEn: 'Peony & Juliet', labelAr: 'بيوني وجولييت', tall: true },
    { src: IMAGES.luxuryHamper, labelEn: 'Artisanal Hampers', labelAr: 'سلال الهدايا الفاخرة', tall: false },
    { src: IMAGES.celebrationArch, labelEn: 'Villa Installations', labelAr: 'تنسيقات الفلل والاحتفالات', tall: false },
  ];

  return (
    <div className="bg-[#FAF7F2]">
      {/* 1. CINEMATIC HERO */}
      <section className="max-w-[1440px] mx-auto px-6 lg:px-10 pt-8 pb-16 lg:py-16">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-center py-4 lg:py-10">
            <p className="text-xs tracking-[0.18em] uppercase text-[#5C5954] mb-4">
              {copy.hero.kicker}
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[62px] font-semibold leading-[1.06] text-[#252525] text-balance mb-6">
              {copy.hero.headline}
            </h1>
            <p className="text-base sm:text-lg text-[#5C5954] leading-relaxed max-w-md mb-8">
              {copy.hero.supporting}
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#263D32] text-[#FAF7F2] text-xs font-medium tracking-wider uppercase hover:bg-[#1B2C24] transition-colors whitespace-nowrap shrink-0"
              >
                <span>{copy.hero.primaryCta}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </Link>
              <Link
                to="/build-bouquet"
                className="inline-flex items-center gap-2 px-7 py-3.5 border border-[#263D32] text-[#263D32] text-xs font-medium tracking-wider uppercase hover:bg-[#263D32]/5 transition-colors whitespace-nowrap shrink-0"
              >
                <span>{copy.hero.secondaryCta}</span>
              </Link>
            </div>

            <div className="mt-10 pt-6 border-t border-[#263D32]/12 grid grid-cols-3 gap-4 text-xs text-[#5C5954]">
              <div>
                <span className="block font-semibold text-[#252525] mb-0.5">
                  {isAr ? 'أبها - المحالة' : 'Al Mahalah, Abha'}
                </span>
                <span>{isAr ? 'أتيليه محلي' : 'Local Atelier'}</span>
              </div>
              <div>
                <span className="block font-semibold text-[#252525] mb-0.5">
                  {isAr ? 'بدون تسجيل' : 'Guest Checkout'}
                </span>
                <span>{isAr ? 'مباشرة عبر واتساب' : 'Direct via WhatsApp'}</span>
              </div>
              <div>
                <span className="block font-semibold text-[#252525] mb-0.5">
                  {isAr ? 'تغليف فاخر' : 'Signature Wrap'}
                </span>
                <span>{isAr ? 'بطاقة إهداء خاصة' : 'Handwritten Card'}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 relative aspect-[16/10] lg:aspect-auto lg:min-h-[540px] overflow-hidden bg-[#EFE9DF]">
            <SmartImage
              src={IMAGES.heroAtelier}
              alt={isAr ? 'تنسيق زهور فاخر من ونزة' : 'Wanzah luxury floral boutique bouquet on travertine plinth'}
              loading="eager"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-black/85 via-black/45 to-transparent text-[#FAF7F2] flex items-end justify-between gap-4">
              <div>
                <p className="text-xs text-[#FAF7F2]/85">
                  {isAr ? 'باقة الصباح الباريسي' : 'Atelier Spotlight · FLR-004'}
                </p>
                <p className="font-editorial text-2xl font-medium">
                  {isAr ? 'تنسيق يومي من الورود الموسمية' : 'Parisian Morning Linen Bouquet'}
                </p>
              </div>
              <Link
                to="/product/flr-004"
                className="px-4 py-2 bg-[#FAF7F2] text-[#252525] text-xs font-medium hover:bg-[#F2ECE2] whitespace-nowrap shrink-0"
              >
                {copy.common.viewDetails}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SHOP BY OCCASION (20 OCCASIONS) */}
      <section className="max-w-[1440px] mx-auto px-6 lg:px-10 py-16 border-t border-[#263D32]/12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#252525] mb-2">
              {copy.sections.occasionsTitle}
            </h2>
            <p className="text-sm text-[#5C5954] max-w-xl">
              {copy.sections.occasionsSub}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAllOccasions((v) => !v)}
            className="text-xs font-medium text-[#263D32] underline underline-offset-4 hover:text-[#B79A68] self-start md:self-auto cursor-pointer"
          >
            {showAllOccasions
              ? isAr
                ? 'عرض المناسبات المختارة'
                : 'Show Featured Occasions'
              : copy.sections.viewAllOccasions}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
          {visibleOccasions.map((occ) => (
            <Link
              key={occ.id}
              to={`/shop?occasion=${encodeURIComponent(occ.id)}`}
              className="group relative aspect-[4/3] overflow-hidden bg-[#EFE9DF]"
            >
              <SmartImage
                src={occ.image}
                alt={isAr ? occ.labelAr : occ.labelEn}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 flex items-center justify-between text-[#FAF7F2]">
                <span className="font-editorial text-xl font-medium">
                  {isAr ? occ.labelAr : occ.labelEn}
                </span>
                <ArrowRight className="w-4 h-4 opacity-80 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 rtl:rotate-180 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. CURATED SIGNATURES / BEST SELLERS */}
      <section className="max-w-[1440px] mx-auto px-6 lg:px-10 py-16 border-t border-[#263D32]/12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#252525] mb-2">
              {copy.sections.curatedTitle}
            </h2>
            <p className="text-sm text-[#5C5954] max-w-xl">
              {copy.sections.curatedSub}
            </p>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#263D32] underline underline-offset-4 hover:text-[#B79A68]"
          >
            <span>{isAr ? 'تصفح الكل (٣٢ تنسيقاً)' : 'View All 32 Arrangements'}</span>
            <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {curatedSignatures.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 4. SIGNATURE LUXURY COLLECTION (DARK BOTANICAL GREEN & GOLD) */}
      <section className="bg-[#263D32] text-[#FAF7F2] py-20">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
          <div className="grid lg:grid-cols-12 gap-10 items-center mb-14">
            <div className="lg:col-span-6">
              <p className="text-xs tracking-[0.2em] uppercase text-[#B79A68] mb-3">
                {isAr ? 'إصدارات الصالون الملكي' : 'Maison Wanzah · Haute Floristry'}
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl font-semibold leading-tight text-balance mb-4">
                {copy.sections.luxuryTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#FAF7F2]/80 leading-relaxed max-w-xl mb-6">
                {copy.sections.luxurySub}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-2 text-xs text-[#B79A68] mb-8">
                {[
                  isAr ? 'تنسيقات الورد الفاخرة' : 'Luxury Rose Arrangements',
                  isAr ? 'أوركيد أبيض نادر' : 'Premium Orchids',
                  isAr ? 'صناديق المصممين' : 'Designer Flower Boxes',
                  isAr ? 'الورد الدائم' : 'Forever Roses',
                  isAr ? 'ستاندات احتفالية' : 'Statement Flower Stands',
                  isAr ? 'إصدارات موسمية حصرية' : 'Exclusive Seasonal Blooms',
                ].map((label) => (
                  <span key={label} className="py-1 border-b border-[#B79A68]/25">
                    {label}
                  </span>
                ))}
              </div>

              <Link
                to="/shop?luxury=1"
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#B79A68] text-[#1B2C24] text-xs font-semibold tracking-wider uppercase hover:bg-[#C8AD7E] transition-colors"
              >
                <span>{copy.sections.luxuryCta}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </Link>
            </div>

            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              <div className="aspect-[4/3] overflow-hidden bg-[#1B2C24]">
                <SmartImage
                  src={IMAGES.crimsonHatbox}
                  alt={isAr ? 'صندوق الورد الأحمر الفاخر' : 'Signature crimson rose hatbox'}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="aspect-[4/3] overflow-hidden bg-[#1B2C24] mt-8">
                <SmartImage
                  src={IMAGES.ivoryOrchid}
                  alt={isAr ? 'أوركيد أبيض في إناء خزفي' : 'Sculptural ivory orchid vessel'}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {luxuryItems.map((product) => (
              <ProductCard key={product.id} product={product} darkSurface />
            ))}
          </div>
        </div>
      </section>

      {/* 5. BUILD YOUR OWN BOUQUET + COMPLEMENTARY GIFTS */}
      <section className="max-w-[1440px] mx-auto px-6 lg:px-10 py-20">
        {/* Interactive Builder Feature */}
        <div className="grid lg:grid-cols-12 gap-10 items-center pb-16 border-b border-[#263D32]/12">
          <div className="lg:col-span-6 aspect-[4/3] overflow-hidden bg-[#EFE9DF]">
            <SmartImage
              src={IMAGES.blushPeony}
              alt={isAr ? 'صمم باقتك الخاصة' : 'Bespoke hand-tied peony and rose bouquet'}
            />
          </div>
          <div className="lg:col-span-6 lg:ps-8">
            <p className="text-xs tracking-[0.18em] uppercase text-[#B79A68] mb-3">
              {isAr ? 'استوديو التصميم المخصص' : '9-Step Bespoke Atelier'}
            </p>
            <h2 className="font-editorial text-4xl font-semibold text-[#252525] mb-4">
              {copy.sections.builderTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#5C5954] leading-relaxed mb-6">
              {copy.sections.builderSub}
            </p>
            <ul className="grid sm:grid-cols-2 gap-2.5 text-xs text-[#252525] mb-8">
              {[
                isAr ? 'اختيار أنواع الزهور والعدد' : 'Select bloom varieties & stem counts',
                isAr ? 'لوحة ألوان وأسلوب التقديم' : 'Curated color palette & vessel style',
                isAr ? 'تغليف كوري أو كتان مع شريط' : 'Korean, linen, or velvet wrapping',
                isAr ? 'شوكولاتة وكيك وعطور مضافة' : 'Pair with chocolates, cakes & perfume',
              ].map((pt) => (
                <li key={pt} className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[#263D32] shrink-0" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
            <Link
              to="/build-bouquet"
              className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#263D32] text-[#FAF7F2] text-xs font-medium tracking-wider uppercase hover:bg-[#1B2C24]"
            >
              <Sparkles className="w-4 h-4 text-[#B79A68]" />
              <span>{copy.sections.builderCta}</span>
            </Link>
          </div>
        </div>

        {/* Flowers & Complementary Gifts */}
        <div className="pt-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#252525] mb-2">
                {copy.sections.giftsTitle}
              </h2>
              <p className="text-sm text-[#5C5954] max-w-xl">
                {copy.sections.giftsSub}
              </p>
            </div>
            <Link
              to="/shop?gift=Luxury+Hampers"
              className="text-xs font-medium text-[#263D32] underline underline-offset-4"
            >
              {isAr ? 'عرض جميع الهدايا' : 'Explore All Gifting'}
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {GIFT_COLLECTIONS.map((gift) => (
              <Link
                key={gift.id}
                to={`/shop?gift=${encodeURIComponent(gift.id)}`}
                className="group border border-[#263D32]/12 bg-white/50 hover:border-[#263D32]/40 transition-colors"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#EFE9DF]">
                  <SmartImage
                    src={gift.image}
                    alt={isAr ? gift.labelAr : gift.labelEn}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-3.5">
                  <h3 className="font-editorial text-lg font-semibold text-[#252525]">
                    {isAr ? gift.labelAr : gift.labelEn}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. CELEBRATIONS & EVENTS + BRAND STORY */}
      <section className="bg-[#F2ECE2] border-y border-[#263D32]/12 py-20">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 aspect-[16/10] overflow-hidden bg-[#EFE9DF]">
              <SmartImage
                src={IMAGES.celebrationArch}
                alt={isAr ? 'تنسيق احتفال وحفلات زفاف' : 'Architectural floral celebration arch and candlelit banquet table'}
              />
            </div>
            <div className="lg:col-span-5">
              <p className="text-xs tracking-[0.18em] uppercase text-[#5C5954] mb-3">
                {isAr ? 'الأعراس · الخطوبة · المناسبات الخاصة' : 'Weddings · Engagements · Corporate'}
              </p>
              <h2 className="font-editorial text-4xl font-semibold text-[#252525] mb-4">
                {copy.sections.eventsTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#5C5954] leading-relaxed mb-6">
                {copy.sections.eventsSub}
              </p>
              <Link
                to="/events"
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#263D32] text-[#FAF7F2] text-xs font-medium tracking-wider uppercase hover:bg-[#1B2C24]"
              >
                <span>{copy.sections.eventsCta}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7. BRAND STORY, ATELIER GALLERY & CLIENT REFLECTIONS */}
      <section className="max-w-[1440px] mx-auto px-6 lg:px-10 py-20">
        {/* Brand Story */}
        <div className="max-w-3xl mx-auto text-center mb-16">
          <p className="text-xs tracking-[0.18em] uppercase text-[#B79A68] mb-3">
            {isAr ? BUSINESS_CONFIG.contact.locationAr : BUSINESS_CONFIG.contact.locationEn}
          </p>
          <h2 className="font-editorial text-4xl font-semibold text-[#252525] mb-4">
            {copy.sections.storyTitle}
          </h2>
          <p className="text-base text-[#5C5954] leading-relaxed mb-6">
            {copy.sections.storyBody}
          </p>
          <Link
            to="/about"
            className="text-xs font-medium text-[#263D32] underline underline-offset-4 hover:text-[#B79A68]"
          >
            {copy.sections.storyCta}
          </Link>
        </div>

        {/* Masonry Atelier Gallery */}
        <div className="mb-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-editorial text-3xl font-semibold text-[#252525]">
                {copy.sections.galleryTitle}
              </h2>
              <p className="text-sm text-[#5C5954]">{copy.sections.gallerySub}</p>
            </div>
            <a
              href={BUSINESS_CONFIG.contact.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs font-medium text-[#263D32] hover:text-[#B79A68]"
            >
              <Instagram className="w-4 h-4" />
              <span>{copy.sections.followInstagram}</span>
            </a>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {galleryFrames.map((frame, idx) => (
              <a
                key={idx}
                href={BUSINESS_CONFIG.contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative aspect-[4/3] overflow-hidden bg-[#EFE9DF]"
              >
                <SmartImage
                  src={frame.src}
                  alt={isAr ? frame.labelAr : frame.labelEn}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-colors flex items-end p-4">
                  <span className="text-xs text-[#FAF7F2] opacity-0 group-hover:opacity-100 transition-opacity">
                    {isAr ? frame.labelAr : frame.labelEn}
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* Verified Customer Reviews (Strictly no fabricated testimonials) */}
        <div className="border-t border-[#263D32]/12 pt-14">
          <h2 className="font-editorial text-3xl font-semibold text-[#252525] mb-3">
            {copy.sections.reviewsTitle}
          </h2>
          {BUSINESS_CONFIG.verifiedCustomerReviews.length > 0 ? (
            <div className="grid md:grid-cols-3 gap-6 mt-6">
              {BUSINESS_CONFIG.verifiedCustomerReviews.map((rev) => (
                <blockquote
                  key={rev.id}
                  className="p-6 border border-[#263D32]/15 bg-white/60"
                >
                  <p className="text-sm leading-relaxed text-[#252525] mb-4">
                    “{isAr ? rev.quoteAr : rev.quoteEn}”
                  </p>
                  <footer className="text-xs text-[#5C5954]">
                    {rev.authorName} · {rev.city} · {rev.occasion}
                  </footer>
                </blockquote>
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-6 mt-6">
              <div className="md:col-span-1 p-6 border border-[#263D32]/15 bg-[#F2ECE2]/60">
                <p className="font-editorial text-xl font-semibold text-[#263D32] mb-2">
                  {copy.sections.craftStandardsTitle}
                </p>
                <p className="text-sm text-[#5C5954] leading-relaxed">
                  {copy.sections.reviewsEmptyNote}
                </p>
              </div>
              <div className="p-6 border border-[#263D32]/15">
                <p className="font-editorial text-xl font-semibold mb-2">
                  {isAr ? 'فحص كل ساق يدوياً' : 'Hand-Conditioned Stems'}
                </p>
                <p className="text-sm text-[#5C5954] leading-relaxed">
                  {isAr
                    ? 'تُجهز جميع الباقات عند تأكيد الطلب لضمان أقصى درجات النضارة والعمر المديد.'
                    : 'Every stem is hydrated, de-thorned, and arranged upon order confirmation for maximum longevity.'}
                </p>
              </div>
              <div className="p-6 border border-[#263D32]/15">
                <p className="font-editorial text-xl font-semibold mb-2">
                  {isAr ? 'مراجعة مباشرة قبل الإرسال' : 'Direct Florist Confirmation'}
                </p>
                <p className="text-sm text-[#5C5954] leading-relaxed">
                  {isAr
                    ? 'نتواصل معك مباشرة عبر الواتساب لتأكيد التفاصيل وصورة الباقة قبل التوصيل.'
                    : 'Our Abha florists confirm stem availability, wrapping, and delivery timing with you on WhatsApp.'}
                </p>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
