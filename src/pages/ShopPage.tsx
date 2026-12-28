import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import {
  ARRANGEMENT_LIST,
  BUDGET_BANDS,
  CATALOG_PRODUCTS,
  COLOR_LIST,
  FLOWER_TYPE_LIST,
  GIFT_COLLECTIONS,
  OCCASION_LIST,
} from '../data/catalog';
import { UI_COPY } from '../data/translations';
import { useWanzahStore } from '../store/useStore';
import type {
  ArrangementType,
  AvailabilityStatus,
  BudgetBand,
  ColorTone,
  FlowerType,
  GiftCollectionTag,
  OccasionType,
} from '../types/floral';
import { filterAndSortProducts, type SortOption } from '../utils/catalogFilter';

export function ShopPage() {
  const { language, recentlyViewed } = useWanzahStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const isAr = language === 'ar';
  const copy = UI_COPY[language];

  const occasion = (searchParams.get('occasion') ?? '') as OccasionType | '';
  const flowerType = (searchParams.get('flower') ?? '') as FlowerType | '';
  const arrangement = (searchParams.get('arrangement') ?? '') as ArrangementType | '';
  const color = (searchParams.get('color') ?? '') as ColorTone | '';
  const budget = (searchParams.get('budget') ?? '') as BudgetBand | '';
  const availability = (searchParams.get('availability') ?? '') as AvailabilityStatus | '';
  const giftCollection = (searchParams.get('gift') ?? '') as GiftCollectionTag | '';
  const luxuryOnly = searchParams.get('luxury') === '1';
  const searchQuery = searchParams.get('q') ?? '';
  const sortBy = (searchParams.get('sort') ?? 'recommended') as SortOption;

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    setSearchParams(next);
  };

  const clearAll = () => {
    setSearchParams(new URLSearchParams());
  };

  const filteredProducts = useMemo(
    () =>
      filterAndSortProducts(CATALOG_PRODUCTS, {
        occasion,
        flowerType,
        arrangement,
        color,
        budget,
        availability,
        giftCollection,
        luxuryOnly,
        searchQuery,
        sortBy,
      }),
    [
      occasion,
      flowerType,
      arrangement,
      color,
      budget,
      availability,
      giftCollection,
      luxuryOnly,
      searchQuery,
      sortBy,
    ],
  );

  const recentProducts = useMemo(
    () =>
      recentlyViewed
        .map((id) => CATALOG_PRODUCTS.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
        .slice(0, 3),
    [recentlyViewed],
  );

  const hasActiveFilters = Boolean(
    occasion ||
      flowerType ||
      arrangement ||
      color ||
      budget ||
      availability ||
      giftCollection ||
      luxuryOnly ||
      searchQuery,
  );

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-12">
      {/* Header */}
      <div className="pb-6 sm:pb-8 border-b border-[#263D32]/12 flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6">
        <div>
          <p className="text-xs tracking-[0.18em] uppercase text-[#5C5954] mb-2">
            {isAr ? 'مجموعة ونكة الكاملة' : 'Wankah Botanical Catalog'}
          </p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#252525]">
            {luxuryOnly
              ? copy.nav.luxury
              : giftCollection
                ? isAr
                  ? GIFT_COLLECTIONS.find((g) => g.id === giftCollection)?.labelAr
                  : GIFT_COLLECTIONS.find((g) => g.id === giftCollection)?.labelEn
                : copy.nav.shop}
          </h1>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 w-full lg:w-auto">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="w-4 h-4 text-[#5C5954] absolute top-1/2 -translate-y-1/2 start-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => updateParam('q', e.target.value)}
              aria-label={copy.nav.search}
              placeholder={isAr ? 'بحث في التشكيلة...' : 'Filter by keyword or SKU...'}
              className="ps-9 pe-4 py-2 min-h-[42px] bg-white border border-[#263D32]/20 text-xs w-full sm:w-56 focus:outline-none focus:border-[#263D32]"
            />
          </div>

          <select
            aria-label={isAr ? 'ترتيب حسب' : 'Sort arrangements'}
            value={sortBy}
            onChange={(e) => updateParam('sort', e.target.value)}
            className="px-3 py-2 min-h-[42px] bg-white border border-[#263D32]/20 text-xs w-full sm:w-auto focus:outline-none focus:border-[#263D32]"
          >
            <option value="recommended">
              {isAr ? 'الموصى بها (اختيارات الأتيليه)' : 'Recommended (Curated)'}
            </option>
            <option value="newest">
              {isAr ? 'وصل حديثاً' : 'New Arrivals'}
            </option>
            <option value="price_asc">
              {isAr ? 'السعر: من الأقل للأعلى' : 'Price: Low to High'}
            </option>
            <option value="price_desc">
              {isAr ? 'السعر: من الأعلى للأقل' : 'Price: High to Low'}
            </option>
          </select>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="py-6 border-b border-[#263D32]/12">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#252525]">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#263D32]" />
            <span>
              {isAr
                ? `عرض ${filteredProducts.length} من أصل ${CATALOG_PRODUCTS.length} تنسيق`
                : `Showing ${filteredProducts.length} of ${CATALOG_PRODUCTS.length} arrangements`}
            </span>
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAll}
              className="inline-flex items-center gap-1 text-xs text-[#7D1E28] hover:underline cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>{copy.common.clearFilters}</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3">
          <select
            aria-label={isAr ? 'المناسبة' : 'Occasion'}
            value={occasion}
            onChange={(e) => updateParam('occasion', e.target.value)}
            className="px-3 py-2 min-h-[42px] bg-white border border-[#263D32]/20 text-xs"
          >
            <option value="">{isAr ? 'كل المناسبات' : 'All Occasions'}</option>
            {OCCASION_LIST.map((o) => (
              <option key={o.id} value={o.id}>
                {isAr ? o.labelAr : o.labelEn}
              </option>
            ))}
          </select>

          <select
            aria-label={isAr ? 'نوع الزهرة' : 'Flower Type'}
            value={flowerType}
            onChange={(e) => updateParam('flower', e.target.value)}
            className="px-3 py-2 min-h-[42px] bg-white border border-[#263D32]/20 text-xs"
          >
            <option value="">{isAr ? 'كل أنواع الزهور' : 'All Flower Types'}</option>
            {FLOWER_TYPE_LIST.map((f) => (
              <option key={f.id} value={f.id}>
                {isAr ? f.labelAr : f.labelEn}
              </option>
            ))}
          </select>

          <select
            aria-label={isAr ? 'نوع التنسيق' : 'Arrangement'}
            value={arrangement}
            onChange={(e) => updateParam('arrangement', e.target.value)}
            className="px-3 py-2 min-h-[42px] bg-white border border-[#263D32]/20 text-xs"
          >
            <option value="">{isAr ? 'كل التنسيقات' : 'All Arrangements'}</option>
            {ARRANGEMENT_LIST.map((a) => (
              <option key={a.id} value={a.id}>
                {isAr ? a.labelAr : a.labelEn}
              </option>
            ))}
          </select>

          <select
            aria-label={isAr ? 'اللون' : 'Color'}
            value={color}
            onChange={(e) => updateParam('color', e.target.value)}
            className="px-3 py-2 min-h-[42px] bg-white border border-[#263D32]/20 text-xs"
          >
            <option value="">{isAr ? 'كل الألوان' : 'All Colors'}</option>
            {COLOR_LIST.map((c) => (
              <option key={c.id} value={c.id}>
                {isAr ? c.labelAr : c.labelEn}
              </option>
            ))}
          </select>

          <select
            aria-label={isAr ? 'الميزانية' : 'Budget'}
            value={budget}
            onChange={(e) => updateParam('budget', e.target.value)}
            className="px-3 py-2 min-h-[42px] bg-white border border-[#263D32]/20 text-xs"
          >
            <option value="">{isAr ? 'كل الميزانيات' : 'All Budgets'}</option>
            {BUDGET_BANDS.map((b) => (
              <option key={b.id} value={b.id}>
                {isAr ? b.labelAr : b.labelEn}
              </option>
            ))}
          </select>

          <select
            aria-label={isAr ? 'التوفر' : 'Availability'}
            value={availability}
            onChange={(e) => updateParam('availability', e.target.value)}
            className="px-3 py-2 min-h-[42px] bg-white border border-[#263D32]/20 text-xs"
          >
            <option value="">{isAr ? 'جميع حالات التوفر' : 'Any Availability'}</option>
            <option value="in_stock">{copy.common.inStock}</option>
            <option value="seasonal">{copy.common.seasonal}</option>
            <option value="made_to_order">{copy.common.madeToOrder}</option>
          </select>
        </div>
      </div>

      {/* Product Grid */}
      <div className="py-8 sm:py-10">
        {filteredProducts.length === 0 ? (
          <div className="py-20 text-center border border-[#263D32]/12 bg-[#F2ECE2]/40">
            <p className="font-editorial text-2xl text-[#252525] mb-3">
              {copy.common.noResults}
            </p>
            <button
              type="button"
              onClick={clearAll}
              className="px-6 py-2.5 min-h-[44px] bg-[#263D32] text-[#FAF7F2] text-xs font-medium cursor-pointer"
            >
              {copy.common.clearFilters}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>

      {/* Recently Viewed */}
      {recentProducts.length > 0 && (
        <div className="pt-12 border-t border-[#263D32]/12">
          <h2 className="font-editorial text-3xl font-semibold text-[#252525] mb-6">
            {isAr ? 'شاهدت مؤخراً' : 'Recently Viewed'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {recentProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
