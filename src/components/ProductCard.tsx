import { Eye, Heart, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SIZE_OPTIONS } from '../data/catalog';
import { UI_COPY } from '../data/translations';
import { useWanzahStore } from '../store/useStore';
import type { Product } from '../types/floral';
import { formatCurrency } from '../utils/pricing';
import { SmartImage } from './SmartImage';

interface ProductCardProps {
  product: Product;
  darkSurface?: boolean;
}

export function ProductCard({ product, darkSurface = false }: ProductCardProps) {
  const {
    language,
    wishlist,
    toggleWishlist,
    setQuickViewProductId,
    addToCart,
    setCartDrawerOpen,
  } = useWanzahStore();

  const copy = UI_COPY[language];
  const isAr = language === 'ar';
  const isWishlisted = wishlist.includes(product.id);
  const name = isAr ? product.nameAr : product.nameEn;
  const shortDesc = isAr ? product.shortDescAr : product.shortDescEn;
  const availabilityLabel =
    product.availability === 'in_stock'
      ? copy.common.inStock
      : product.availability === 'seasonal'
        ? copy.common.seasonal
        : copy.common.madeToOrder;

  const sizeLabels = product.availableSizes
    .map((sid) => {
      const found = SIZE_OPTIONS.find((s) => s.id === sid);
      return isAr ? found?.labelAr : found?.labelEn;
    })
    .filter(Boolean)
    .join(' · ');

  const handleQuickAdd = () => {
    addToCart({
      kind: 'catalog',
      productId: product.id,
      sku: product.sku,
      nameEn: product.nameEn,
      nameAr: product.nameAr,
      image: product.images[0],
      productUrlPath: `/product/${product.id}`,
      basePriceSar: product.basePriceSar,
      quantity: 1,
      customization: {
        sizeId: product.availableSizes[0],
        stemCount: product.availableStemCounts[0] ?? 12,
        color: product.colors[0],
        wrappingId: product.availableWrappings[0],
        ribbonId: product.availableRibbons[0],
        presentationId: product.compatiblePresentations[0],
      },
      addons: [],
      personalMessage: {
        recipientName: '',
        message: '',
        senderName: '',
        anonymous: false,
        cardLanguage: language,
        specialInstructions: '',
      },
    });
    setCartDrawerOpen(true);
  };

  const cardSurface = darkSurface
    ? 'bg-[#1F332A] border border-[#B79A68]/25 text-[#FAF7F2]'
    : 'bg-[#FAF7F2] border border-[#263D32]/12 text-[#252525]';

  const mutedColor = darkSurface ? 'text-[#FAF7F2]/70' : 'text-[#5C5954]';

  return (
    <article
      className={`group flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5 ${cardSurface}`}
    >
      <div>
        <div className="relative aspect-[4/5] overflow-hidden bg-[#1B1F1D]">
          <Link
            to={`/product/${product.id}`}
            aria-label={name}
            className="block w-full h-full"
          >
            <SmartImage
              src={product.images[0]}
              alt={name}
              sizes="(max-width: 639px) 100vw, (max-width: 1024px) 50vw, 440px"
              className="w-full h-full object-cover object-center transition-transform duration-500 md:group-hover:scale-[1.04]"
            />
          </Link>

          <div className="absolute top-3 end-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={
                isWishlisted
                  ? `${isAr ? 'إزالة من المفضلة' : 'Remove from wishlist'}: ${name}`
                  : `${isAr ? 'إضافة للمفضلة' : 'Add to wishlist'}: ${name}`
              }
              className="w-10 h-10 flex items-center justify-center bg-[#FAF7F2]/95 text-[#252525] hover:bg-[#FAF7F2] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#263D32]"
            >
              <Heart
                className={`w-4 h-4 ${
                  isWishlisted ? 'fill-[#7D1E28] text-[#7D1E28]' : 'stroke-[1.5]'
                }`}
              />
            </button>
            <button
              type="button"
              onClick={() => setQuickViewProductId(product.id)}
              aria-label={`${copy.common.quickView}: ${name}`}
              className="w-10 h-10 flex items-center justify-center bg-[#FAF7F2]/95 text-[#252525] hover:bg-[#FAF7F2] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#263D32]"
            >
              <Eye className="w-4 h-4 stroke-[1.5]" />
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-5 pb-3">
          {/* Clean unboxed metadata line — zero pills */}
          <div className={`flex items-center justify-between gap-2 text-xs ${mutedColor} mb-1.5`}>
            <span className="truncate">
              {product.arrangement}
              {product.badgeEn ? ` · ${isAr ? product.badgeAr : product.badgeEn}` : ''}
            </span>
            <span className="shrink-0 whitespace-nowrap">{availabilityLabel}</span>
          </div>

          <h3 className="font-editorial text-xl font-semibold leading-snug mb-1.5">
            <Link
              to={`/product/${product.id}`}
              className="hover:text-[#B79A68] transition-colors"
            >
              {name}
            </Link>
          </h3>

          <p className={`text-sm leading-relaxed line-clamp-2 ${mutedColor}`}>
            {shortDesc}
          </p>
        </div>
      </div>

      <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-2">
        <div className={`text-xs ${mutedColor} mb-3 truncate`}>
          {copy.common.sizesAvailable}: {sizeLabels}
        </div>

        <div className="flex items-center justify-between gap-3 pt-3 border-t border-current/10">
          <div className="tabular-nums">
            <span className={`block text-[11px] ${mutedColor}`}>{copy.common.from}</span>
            <span className="text-base font-semibold">
              {formatCurrency(product.basePriceSar, language)}
            </span>
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            className={`inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 text-xs font-medium tracking-wide whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              darkSurface
                ? 'bg-[#B79A68] text-[#1B2C24] hover:bg-[#C8AD7E]'
                : 'bg-[#263D32] text-[#FAF7F2] hover:bg-[#1B2C24]'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5 stroke-[1.75]" />
            <span>{copy.common.addToBag}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
