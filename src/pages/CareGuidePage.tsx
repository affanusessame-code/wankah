import { Link } from 'react-router-dom';
import { CARE_GUIDE_ITEMS } from '../data/events';
import { useWanzahStore } from '../store/useStore';

export function CareGuidePage() {
  const { language } = useWanzahStore();
  const isAr = language === 'ar';

  return (
    <div className="max-w-4xl mx-auto px-6 py-14 pb-24">
      <p className="text-xs tracking-[0.18em] uppercase text-[#B79A68] mb-2">
        {isAr ? 'إرشادات الأتيليه' : 'Botanical Longevity'}
      </p>
      <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#252525] mb-6">
        {isAr ? 'دليل العناية بالزهور' : 'Flower Care Guide'}
      </h1>
      <p className="text-sm text-[#5C5954] leading-relaxed mb-10">
        {isAr
          ? 'باتباع خطوات العناية البسيطة التالية ستبقى باقات ونزة نضرة لأطول فترة ممكنة.'
          : 'Follow our florists’ conditioning rituals to keep your stems radiant and hydrated for days.'}
      </p>

      <div className="space-y-8">
        {CARE_GUIDE_ITEMS.map((item) => (
          <section
            key={item.titleEn}
            className="p-7 bg-white border border-[#263D32]/15"
          >
            <h2 className="font-editorial text-2xl font-semibold text-[#263D32] mb-4">
              {isAr ? item.titleAr : item.titleEn}
            </h2>
            <ul className="space-y-2.5 text-sm text-[#5C5954] list-disc ps-5">
              {(isAr ? item.stepsAr : item.stepsEn).map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <div className="mt-10">
        <Link
          to="/shop"
          className="inline-block px-7 py-3 bg-[#263D32] text-[#FAF7F2] text-xs font-medium uppercase tracking-wider"
        >
          {isAr ? 'العودة للتسوق' : 'Return to Catalog'}
        </Link>
      </div>
    </div>
  );
}
