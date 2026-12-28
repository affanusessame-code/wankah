import { ArrowRight, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CATALOG_PRODUCTS, OCCASION_LIST } from '../data/catalog';
import { useWanzahStore } from '../store/useStore';
import { filterAndSortProducts } from '../utils/catalogFilter';
import { formatCurrency } from '../utils/pricing';
import { SmartImage } from './SmartImage';

export function SearchModal() {
  const { language, searchModalOpen, setSearchModalOpen } = useWanzahStore();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const isAr = language === 'ar';

  const suggestions = useMemo(() => {
    if (!query.trim()) {
      return CATALOG_PRODUCTS.slice(0, 6);
    }
    return filterAndSortProducts(CATALOG_PRODUCTS, { searchQuery: query }).slice(0, 6);
  }, [query]);

  if (!searchModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchModalOpen(false);
    navigate(`/shop?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-6 sm:pt-24 px-3 sm:px-4"
      role="dialog"
      aria-modal="true"
      aria-label={isAr ? 'بحث في الكتالوج' : 'Search Wankah catalog'}
    >
      <div
        className="fixed inset-0 bg-black/50 md:backdrop-blur-xs"
        onClick={() => setSearchModalOpen(false)}
      />

      <div className="relative z-10 w-full max-w-2xl max-h-[88svh] flex flex-col bg-[#FAF7F2] border border-[#263D32]/20 shadow-2xl p-4 sm:p-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-editorial text-2xl font-semibold text-[#252525]">
            {isAr ? 'ابحث في تشكيلة ونكة' : 'Search the Wankah Atelier'}
          </h2>
          <button
            type="button"
            onClick={() => setSearchModalOpen(false)}
            aria-label={isAr ? 'إغلاق البحث' : 'Close search'}
            className="w-10 h-10 -me-2 flex items-center justify-center text-[#5C5954] hover:text-[#252525] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#5C5954] absolute top-1/2 -translate-y-1/2 start-3.5" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                isAr
                  ? 'ابحث باسم الزهرة، المناسبة، اللون أو رمز المنتج...'
                  : 'Search roses, peonies, Ramadan, orchid, FLR-001...'
              }
              className="w-full ps-10 pe-4 py-3 bg-white border border-[#263D32]/20 text-sm focus:outline-none focus:border-[#263D32]"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-3 bg-[#263D32] text-[#FAF7F2] text-xs font-medium tracking-wide hover:bg-[#1B2C24] cursor-pointer"
          >
            {isAr ? 'بحث' : 'Search'}
          </button>
        </form>

        {/* Popular Occasions */}
        <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#5C5954] border-b border-[#263D32]/10 pb-4">
          <span className="font-medium text-[#252525]">
            {isAr ? 'مقترحات سريعة:' : 'Quick themes:'}
          </span>
          {OCCASION_LIST.slice(0, 6).map((occ) => (
            <Link
              key={occ.id}
              to={`/shop?occasion=${encodeURIComponent(occ.id)}`}
              onClick={() => setSearchModalOpen(false)}
              className="hover:text-[#263D32] underline-offset-4 hover:underline"
            >
              {isAr ? occ.labelAr : occ.labelEn}
            </Link>
          ))}
        </div>

        {/* Live Product Suggestions */}
        <div className="mt-5 space-y-3 max-h-80 overflow-y-auto">
          {suggestions.length === 0 ? (
            <p className="text-sm text-[#5C5954] py-4 text-center">
              {isAr ? 'لم يتم العثور على نتائج مطابقة.' : 'No matching arrangements found.'}
            </p>
          ) : (
            suggestions.map((p) => {
              const name = isAr ? p.nameAr : p.nameEn;
              return (
                <Link
                  key={p.id}
                  to={`/product/${p.id}`}
                  onClick={() => setSearchModalOpen(false)}
                  className="flex items-center gap-4 p-2 hover:bg-[#F2ECE2] transition-colors"
                >
                  <div className="w-12 h-16 shrink-0 bg-[#1B1F1D] overflow-hidden">
                    <SmartImage src={p.images[0]} alt={name} sizes="48px" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-editorial text-lg font-semibold truncate">{name}</div>
                    <div className="text-xs text-[#5C5954] truncate">
                      {p.sku} · {p.arrangement}
                    </div>
                  </div>
                  <div className="text-sm font-semibold tabular-nums shrink-0">
                    {formatCurrency(p.basePriceSar, language)}
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#5C5954] rtl:rotate-180 shrink-0" />
                </Link>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
