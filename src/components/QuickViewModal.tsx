import { ArrowRight, ShoppingBag, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CATALOG_PRODUCTS, SIZE_OPTIONS } from '../data/catalog';
import { UI_COPY } from '../data/translations';
import { useWanzahStore } from '../store/useStore';
import { formatCurrency } from '../utils/pricing';
import { SmartImage } from './SmartImage';

export function QuickViewModal() {
  const {
    language,
    quickViewProductId,
    setQuickViewProductId,
    addToCart,
    setCartDrawerOpen,
  } = useWanzahStore();

  if (!quickViewProductId) return null;

  const product = CATALOG_PRODUCTS.find((p) => p.id === quickViewProductId);
  if (!product) return null;

  const isAr = language === 'ar';
  const copy = UI_COPY[language];
  const name = isAr ? product.nameAr : product.nameEn;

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
    setQuickViewProductId(null);
    setCartDrawerOpen(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={name}
    >
      <div
        className="fixed inset-0 bg-black/55"
        onClick={() => setQuickViewProductId(null)}
      />

      <div className="relative z-10 w-full max-w-3xl max-h-[92svh] overflow-y-auto bg-[#FAF7F2] border border-[#263D32]/20 shadow-2xl grid md:grid-cols-2">
        <button
          type="button"
          onClick={() => setQuickViewProductId(null)}
          aria-label={isAr ? 'إغلاق المعاينة' : 'Close quick view'}
          className="absolute top-3 end-3 z-20 w-10 h-10 bg-[#FAF7F2]/95 flex items-center justify-center text-[#252525] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="aspect-[4/5] max-h-[55svh] md:max-h-none md:aspect-auto md:h-full bg-[#1B1F1D] overflow-hidden">
          <SmartImage
            src={product.images[0]}
            alt={name}
            loading="eager"
            sizes="(max-width: 767px) 100vw, 400px"
            className="w-full h-full object-cover object-center"
          />
        </div>

        <div className="p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="text-xs text-[#5C5954] mb-1">
              {product.sku} · {product.arrangement}
            </div>
            <h2 className="font-editorial text-3xl font-semibold text-[#252525] mb-2">
              {name}
            </h2>
            <div className="text-lg font-semibold text-[#263D32] tabular-nums mb-4">
              {formatCurrency(product.basePriceSar, language)}
            </div>
            <p className="text-sm text-[#5C5954] leading-relaxed mb-4">
              {isAr ? product.descriptionAr : product.descriptionEn}
            </p>
            <div className="text-xs text-[#5C5954] space-y-1 border-t border-[#263D32]/12 pt-3">
              <p>
                <strong className="text-[#252525]">
                  {isAr ? 'المكونات:' : 'Composition:'}
                </strong>{' '}
                {isAr ? product.compositionAr : product.compositionEn}
              </p>
              <p>
                <strong className="text-[#252525]">
                  {isAr ? 'الأبعاد:' : 'Dimensions:'}
                </strong>{' '}
                {isAr ? product.dimensionsAr : product.dimensionsEn}
              </p>
              <p>
                <strong className="text-[#252525]">
                  {copy.common.sizesAvailable}:
                </strong>{' '}
                {product.availableSizes
                  .map((s) => {
                    const f = SIZE_OPTIONS.find((x) => x.id === s);
                    return isAr ? f?.labelAr : f?.labelEn;
                  })
                  .join(' · ')}
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-2.5">
            <button
              type="button"
              onClick={handleQuickAdd}
              className="w-full py-3 bg-[#263D32] text-[#FAF7F2] text-xs font-medium tracking-wide hover:bg-[#1B2C24] flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{copy.common.addToBag}</span>
            </button>
            <Link
              to={`/product/${product.id}`}
              onClick={() => setQuickViewProductId(null)}
              className="w-full py-3 border border-[#263D32] text-[#263D32] text-xs font-medium tracking-wide hover:bg-[#263D32]/5 flex items-center justify-center gap-2"
            >
              <span>
                {isAr ? 'تخصيص الباقة والإضافات' : 'Customize Size, Wrapping & Message'}
              </span>
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
