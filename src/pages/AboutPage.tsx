import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SmartImage } from '../components/SmartImage';
import { BUSINESS_CONFIG } from '../config/business';
import { IMAGES } from '../data/catalog';
import { useWanzahStore } from '../store/useStore';

export function AboutPage() {
  const { language } = useWanzahStore();
  const isAr = language === 'ar';

  return (
    <div className="bg-[#FAF7F2] pb-24">
      <section className="max-w-[1440px] mx-auto px-6 lg:px-10 py-14 lg:py-20 grid lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-xs tracking-[0.18em] uppercase text-[#B79A68]">
            {isAr ? BUSINESS_CONFIG.contact.locationAr : BUSINESS_CONFIG.contact.locationEn}
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#252525] leading-tight">
            {isAr
              ? 'حكاية ونكة: أناقة التنسيق وكرم الضيافة.'
              : 'The Wankah Story: Craftsmanship Rooted in Abha.'}
          </h1>
          <p className="text-base text-[#5C5954] leading-relaxed">
            {isAr
              ? 'في حي المحالة بمدينة أبها، نشأت ونكة لتقدم تجربة إهداء وتنسيق زهور ترتقي إلى مستوى دور الأزياء والعطور العالمية. ننتقي يومياً أجود الورود الإكوادورية والبيوني الهولندي والأوركيد النادر لنصيغ باقات تحمل مشاعر صادقة.'
              : 'Nestled in Al Mahalah, Abha, Wankah was founded to bring Parisian botanical discipline together with the warmth of Saudi hospitality. Every morning, our florists hand-select Ecuadorian roses, Dutch peonies, and sculptural orchids to craft arrangements with architectural restraint and lasting beauty.'}
          </p>
          <p className="text-sm text-[#5C5954] leading-relaxed">
            {isAr
              ? 'نؤمن أن كل تفصيل يصنع الفارق — من ملمس الكتان الطبيعي والورق الكوري المطفي إلى البطاقة المكتوبة بعناية قبل انطلاق المندوب.'
              : 'We believe luxury lives in quiet details: weighted natural linen, matte Korean wrapping, hand-tied silk ribbons, and personalized calligraphy cards finished moments before dispatch.'}
          </p>

          <div className="pt-4 flex flex-wrap gap-4">
            <Link
              to="/shop"
              className="px-7 py-3 bg-[#263D32] text-[#FAF7F2] text-xs font-medium uppercase tracking-wider inline-flex items-center gap-2"
            >
              <span>{isAr ? 'تصفح المجموعات' : 'Explore Collections'}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </Link>
            <Link
              to="/events"
              className="px-7 py-3 border border-[#263D32] text-[#263D32] text-xs font-medium uppercase tracking-wider"
            >
              {isAr ? 'حجوزات المناسبات' : 'Events & Styling'}
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6 grid grid-cols-2 gap-4 items-start">
          <div className="aspect-[4/5] bg-[#1B1F1D] border border-[#263D32]/15 overflow-hidden">
            <SmartImage
              src={IMAGES.wWhiteBlossomPedestal}
              alt={isAr ? 'أتيليه ونكة في المحالة' : 'Wankah white blossom arrangement on fluted pedestal'}
              className="w-full h-full object-cover object-center"
            />
          </div>
          <div className="aspect-[4/5] bg-[#1B1F1D] border border-[#263D32]/15 overflow-hidden mt-10">
            <SmartImage
              src={IMAGES.wRibbedVaseAnthurium}
              alt={isAr ? 'تفاصيل التغليف والفازات الفاخرة' : 'Wankah fluted crystal vase with anthurium and ranunculus'}
              className="w-full h-full object-cover object-center"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
