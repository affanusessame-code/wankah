import { Link } from 'react-router-dom';
import { UI_COPY } from '../data/translations';
import { useWanzahStore } from '../store/useStore';

export function NotFoundPage() {
  const { language } = useWanzahStore();
  const isAr = language === 'ar';
  const copy = UI_COPY[language];

  return (
    <div className="max-w-2xl mx-auto px-6 py-28 text-center">
      <p className="text-xs tracking-[0.2em] uppercase text-[#B79A68] mb-3">404</p>
      <h1 className="font-editorial text-5xl font-semibold text-[#252525] mb-4">
        {isAr ? 'الصفحة غير موجودة' : 'Page Not Found'}
      </h1>
      <p className="text-sm text-[#5C5954] mb-8">
        {isAr
          ? 'يبدو أن الصفحة التي تبحث عنها قد نُقلت أو لم تعد متوفرة.'
          : 'The floral collection or page you requested could not be located.'}
      </p>
      <div className="flex flex-wrap justify-center gap-4">
        <Link
          to="/"
          className="px-7 py-3 bg-[#263D32] text-[#FAF7F2] text-xs font-medium uppercase tracking-wider"
        >
          {copy.nav.home}
        </Link>
        <Link
          to="/shop"
          className="px-7 py-3 border border-[#263D32] text-[#263D32] text-xs font-medium uppercase tracking-wider"
        >
          {copy.nav.shop}
        </Link>
      </div>
    </div>
  );
}
