import { Heart, ShoppingBag, Trash2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CATALOG_PRODUCTS } from '../data/catalog';
import { UI_COPY } from '../data/translations';
import { useWanzahStore } from '../store/useStore';
import { formatCurrency } from '../utils/pricing';
import { SmartImage } from './SmartImage';

export function WishlistDrawer() {
  const {
    language,
    wishlist,
    wishlistDrawerOpen,
    setWishlistDrawerOpen,
    toggleWishlist,
    addToCart,
    setCartDrawerOpen,
  } = useWanzahStore();

  if (!wishlistDrawerOpen) return null;

  const isAr = language === 'ar';
  const copy = UI_COPY[language];
  const savedProducts = CATALOG_PRODUCTS.filter((p) => wishlist.includes(p.id));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={copy.nav.wishlist}
    >
      <div
        className="fixed inset-0 bg-black/45"
        onClick={() => setWishlistDrawerOpen(false)}
      />

      <aside className="relative z-10 w-full max-w-md bg-[#FAF7F2] h-full flex flex-col border-s border-[#263D32]/15 shadow-2xl">
        <div className="px-6 py-5 border-b border-[#263D32]/12 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Heart className="w-5 h-5 text-[#263D32]" />
            <h2 className="font-editorial text-2xl font-semibold">
              {copy.nav.wishlist} ({savedProducts.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setWishlistDrawerOpen(false)}
            aria-label={isAr ? 'إغلاق المفضلة' : 'Close wishlist'}
            className="w-10 h-10 -me-2 flex items-center justify-center text-[#5C5954] hover:text-[#252525] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 safe-bottom-nav space-y-4">
          {savedProducts.length === 0 ? (
            <div className="py-16 text-center">
              <Heart className="w-10 h-10 mx-auto text-[#263D32]/30 mb-3 stroke-[1.25]" />
              <p className="font-editorial text-xl mb-2">
                {isAr ? 'قائمة المفضلة فارغة' : 'No saved arrangements yet'}
              </p>
              <p className="text-sm text-[#5C5954] mb-6">
                {isAr
                  ? 'احفظ تنسيقاتك المفضلة للوصول السريع لاحقاً.'
                  : 'Save your favorite floral arrangements for effortless gifting later.'}
              </p>
              <Link
                to="/shop"
                onClick={() => setWishlistDrawerOpen(false)}
                className="inline-block px-6 py-2.5 bg-[#263D32] text-[#FAF7F2] text-xs font-medium"
              >
                {copy.hero.primaryCta}
              </Link>
            </div>
          ) : (
            savedProducts.map((product) => {
              const name = isAr ? product.nameAr : product.nameEn;
              return (
                <div
                  key={product.id}
                  className="pb-4 border-b border-[#263D32]/12 flex gap-4"
                >
                  <Link
                    to={`/product/${product.id}`}
                    onClick={() => setWishlistDrawerOpen(false)}
                    className="w-16 h-20 shrink-0 bg-[#1B1F1D] overflow-hidden"
                  >
                    <SmartImage src={product.images[0]} alt={name} sizes="64px" />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/product/${product.id}`}
                        onClick={() => setWishlistDrawerOpen(false)}
                        className="font-editorial text-lg font-semibold hover:text-[#B79A68]"
                      >
                        {name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(product.id)}
                        aria-label={`${isAr ? 'إزالة' : 'Remove'} ${name}`}
                        className="text-[#5C5954] hover:text-[#7D1E28] p-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-[#5C5954] mt-0.5 tabular-nums">
                      {formatCurrency(product.basePriceSar, language)}
                    </p>
                    <div className="mt-3 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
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
                          setWishlistDrawerOpen(false);
                          setCartDrawerOpen(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#263D32] text-[#FAF7F2] text-xs font-medium cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>{copy.common.addToBag}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
}
