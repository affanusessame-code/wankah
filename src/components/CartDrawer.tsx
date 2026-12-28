import { ArrowRight, Minus, Pencil, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  ADDON_CATALOG,
  PRESENTATION_OPTIONS,
  RIBBON_OPTIONS,
  SIZE_OPTIONS,
  WRAPPING_OPTIONS,
} from '../data/catalog';
import { UI_COPY } from '../data/translations';
import { useWanzahStore } from '../store/useStore';
import {
  calculateCartItemTotals,
  calculateCartSummary,
  formatCurrency,
} from '../utils/pricing';
import { SmartImage } from './SmartImage';
import { AcceptedPaymentMarks } from './PaymentMarks';

export function CartDrawer() {
  const {
    language,
    cart,
    selectedAreaId,
    cartDrawerOpen,
    setCartDrawerOpen,
    updateCartQuantity,
    removeFromCart,
  } = useWanzahStore();

  if (!cartDrawerOpen) return null;

  const isAr = language === 'ar';
  const copy = UI_COPY[language];
  const summary = calculateCartSummary({
    items: cart,
    deliveryMethod: 'home-delivery',
    areaId: selectedAreaId,
  });

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={isAr ? 'حقيبة التسوق' : 'Shopping Bag'}
    >
      <div
        className="fixed inset-0 bg-black/45 transition-opacity"
        onClick={() => setCartDrawerOpen(false)}
      />

      <aside className="relative z-10 w-full max-w-md bg-[#FAF7F2] h-full flex flex-col border-s border-[#263D32]/15 shadow-2xl">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#263D32]/12 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#263D32]" />
            <h2 className="font-editorial text-2xl font-semibold text-[#252525]">
              {isAr ? 'حقيبة التسوق' : 'Shopping Bag'} ({cart.reduce((s, i) => s + i.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            aria-label={isAr ? 'إغلاق الحقيبة' : 'Close bag'}
            className="w-10 h-10 -me-2 flex items-center justify-center text-[#5C5954] hover:text-[#252525] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {cart.length === 0 ? (
            <div className="py-16 text-center">
              <ShoppingBag className="w-10 h-10 mx-auto text-[#263D32]/30 mb-3 stroke-[1.25]" />
              <p className="font-editorial text-xl text-[#252525] mb-2">
                {isAr ? 'حقيبة التسوق فارغة' : 'Your shopping bag is empty'}
              </p>
              <p className="text-sm text-[#5C5954] mb-6">
                {isAr
                  ? 'استكشف باقاتنا المنسقة يدوياً أو صمّم باقتك الخاصة.'
                  : 'Explore our handcrafted arrangements or compose your own bespoke bouquet.'}
              </p>
              <Link
                to="/shop"
                onClick={() => setCartDrawerOpen(false)}
                className="inline-block px-6 py-2.5 bg-[#263D32] text-[#FAF7F2] text-xs font-medium tracking-wide"
              >
                {copy.hero.primaryCta}
              </Link>
            </div>
          ) : (
            cart.map((item) => {
              const totals = calculateCartItemTotals(item);
              const sizeLabel = SIZE_OPTIONS.find((s) => s.id === item.customization.sizeId);
              const wrapLabel = WRAPPING_OPTIONS.find((w) => w.id === item.customization.wrappingId);
              const ribbonLabel = RIBBON_OPTIONS.find((r) => r.id === item.customization.ribbonId);
              const presLabel = PRESENTATION_OPTIONS.find(
                (p) => p.id === item.customization.presentationId,
              );
              const itemName = isAr ? item.nameAr : item.nameEn;

              return (
                <div
                  key={item.cartItemId}
                  className="pb-5 border-b border-[#263D32]/12 flex gap-4"
                >
                  <div className="w-16 h-20 shrink-0 bg-[#1B1F1D] overflow-hidden">
                    <SmartImage src={item.image} alt={itemName} sizes="64px" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-editorial text-lg font-semibold leading-tight text-[#252525]">
                        {itemName}
                      </h3>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.cartItemId)}
                        aria-label={`${isAr ? 'حذف' : 'Remove'} ${itemName}`}
                        className="text-[#5C5954] hover:text-[#7D1E28] p-1 shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="mt-1 text-xs text-[#5C5954] space-y-0.5">
                      <p>
                        {item.kind === 'custom-bouquet'
                          ? item.customBouquetSummary?.arrangementStyle
                          : `${isAr ? sizeLabel?.labelAr : sizeLabel?.labelEn} · ${
                              item.customization.stemCount === 'custom'
                                ? `${item.customization.customStemCount || 'Custom'} stems`
                                : `${item.customization.stemCount} ${isAr ? 'زهرة' : 'stems'}`
                            }`}
                      </p>
                      <p>
                        {isAr ? wrapLabel?.labelAr : wrapLabel?.labelEn} ·{' '}
                        {isAr ? ribbonLabel?.labelAr : ribbonLabel?.labelEn} ·{' '}
                        {isAr ? presLabel?.labelAr : presLabel?.labelEn}
                      </p>
                      {item.addons.length > 0 && (
                        <p className="text-[#263D32]">
                          {isAr ? 'إضافات:' : 'Add-ons:'}{' '}
                          {item.addons
                            .map((a) => {
                              const found = ADDON_CATALOG.find((x) => x.id === a.addonId);
                              return found
                                ? `${isAr ? found.nameAr : found.nameEn} ×${a.quantity}`
                                : null;
                            })
                            .filter(Boolean)
                            .join(', ')}
                        </p>
                      )}
                      {item.personalMessage.message.trim() && (
                        <p className="italic truncate">
                          “{item.personalMessage.message.trim()}”
                        </p>
                      )}
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div className="flex items-center border border-[#263D32]/20">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(item.cartItemId, item.quantity - 1)
                          }
                          aria-label={`${isAr ? 'إنقاص الكمية' : 'Decrease quantity'} ${itemName}`}
                          className="w-7 h-7 flex items-center justify-center hover:bg-[#F2ECE2] cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-8 text-center text-xs tabular-nums font-medium">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(item.cartItemId, item.quantity + 1)
                          }
                          aria-label={`${isAr ? 'زيادة الكمية' : 'Increase quantity'} ${itemName}`}
                          className="w-7 h-7 flex items-center justify-center hover:bg-[#F2ECE2] cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="flex items-center gap-3">
                        {item.kind === 'catalog' && (
                          <Link
                            to={`/product/${item.productId}?editCartItemId=${encodeURIComponent(
                              item.cartItemId,
                            )}`}
                            onClick={() => setCartDrawerOpen(false)}
                            className="inline-flex items-center gap-1 text-xs text-[#5C5954] hover:text-[#263D32]"
                          >
                            <Pencil className="w-3 h-3" />
                            <span>{isAr ? 'تعديل' : 'Edit'}</span>
                          </Link>
                        )}
                        <span className="text-sm font-semibold tabular-nums">
                          {totals.priceToBeConfirmed
                            ? copy.common.priceTbc
                            : formatCurrency(totals.lineTotalSar, language)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="p-5 sm:p-6 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] border-t border-[#263D32]/12 bg-[#F2ECE2]/60 space-y-3">
            <div className="flex items-center justify-between text-xs text-[#5C5954]">
              <span>{isAr ? 'المنتجات والتخصيص' : 'Products & Customizations'}</span>
              <span className="tabular-nums">
                {formatCurrency(summary.productsAndCustomizationsSar, language)}
              </span>
            </div>
            {summary.addonsSar > 0 && (
              <div className="flex items-center justify-between text-xs text-[#5C5954]">
                <span>{isAr ? 'الهدايا الإضافية' : 'Add-ons'}</span>
                <span className="tabular-nums">
                  {formatCurrency(summary.addonsSar, language)}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between text-sm font-semibold pt-2 border-t border-[#263D32]/10">
              <span>{isAr ? 'المجموع الفرعي التقديري' : 'Estimated Subtotal'}</span>
              <span className="tabular-nums">
                {formatCurrency(
                  summary.productsAndCustomizationsSar + summary.addonsSar,
                  language,
                )}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <Link
                to="/cart"
                onClick={() => setCartDrawerOpen(false)}
                className="min-h-[44px] py-3 text-center border border-[#263D32] text-[#263D32] text-xs font-medium hover:bg-[#263D32]/5 flex items-center justify-center"
              >
                {copy.common.viewFullCart}
              </Link>
              <Link
                to="/checkout"
                onClick={() => setCartDrawerOpen(false)}
                className="min-h-[44px] py-3 text-center bg-[#263D32] text-[#FAF7F2] text-xs font-medium hover:bg-[#1B2C24] inline-flex items-center justify-center gap-1.5"
              >
                <span>{copy.common.proceedCheckout}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </Link>
            </div>
            <div className="pt-2 flex justify-center">
              <AcceptedPaymentMarks mode="direct" compact />
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
