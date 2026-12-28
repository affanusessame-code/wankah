import { ArrowRight, Minus, Pencil, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SmartImage } from '../components/SmartImage';
import { AcceptedPaymentMarks, InstallmentWidgets } from '../components/PaymentMarks';
import { BUSINESS_CONFIG } from '../config/business';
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

export function CartPage() {
  const {
    language,
    cart,
    selectedAreaId,
    setSelectedAreaId,
    updateCartQuantity,
    removeFromCart,
  } = useWanzahStore();

  const [discountCode, setDiscountCode] = useState('');
  const isAr = language === 'ar';
  const copy = UI_COPY[language];

  const summary = calculateCartSummary({
    items: cart,
    deliveryMethod: 'home-delivery',
    areaId: selectedAreaId,
    discountCode,
  });

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-24 text-center">
        <ShoppingBag className="w-12 h-12 mx-auto text-[#263D32]/30 mb-4 stroke-[1.25]" />
        <h1 className="font-editorial text-4xl font-semibold mb-3">
          {isAr ? 'حقيبة التسوق فارغة' : 'Your Shopping Bag is Empty'}
        </h1>
        <p className="text-sm text-[#5C5954] mb-8">
          {isAr
            ? 'اختر من مجموعتنا المنسقة أو صمم باقتك الخاصة.'
            : 'Browse our handcrafted arrangements or compose your own custom bouquet.'}
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link
            to="/shop"
            className="px-7 py-3 bg-[#263D32] text-[#FAF7F2] text-xs font-medium uppercase tracking-wider"
          >
            {copy.hero.primaryCta}
          </Link>
          <Link
            to="/build-bouquet"
            className="px-7 py-3 border border-[#263D32] text-[#263D32] text-xs font-medium uppercase tracking-wider"
          >
            {copy.hero.secondaryCta}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-12 pb-[calc(8.5rem+env(safe-area-inset-bottom,0px))] md:pb-16">
      <div className="pb-6 border-b border-[#263D32]/12 mb-6 sm:mb-8 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#252525]">
          {isAr ? 'حقيبة التسوق' : 'Shopping Bag'}
        </h1>
        <Link to="/shop" className="text-xs text-[#263D32] underline underline-offset-4">
          {copy.common.continueShopping}
        </Link>
      </div>

      <div className="grid lg:grid-cols-12 gap-10 items-start">
        {/* Items */}
        <div className="lg:col-span-8 space-y-6">
          {cart.map((item) => {
            const totals = calculateCartItemTotals(item);
            const sizeLabel = SIZE_OPTIONS.find((s) => s.id === item.customization.sizeId);
            const wrapLabel = WRAPPING_OPTIONS.find((w) => w.id === item.customization.wrappingId);
            const ribbonLabel = RIBBON_OPTIONS.find((r) => r.id === item.customization.ribbonId);
            const presLabel = PRESENTATION_OPTIONS.find(
              (p) => p.id === item.customization.presentationId,
            );
            const name = isAr ? item.nameAr : item.nameEn;

            return (
              <article
                key={item.cartItemId}
                className="p-5 bg-white border border-[#263D32]/15 flex flex-col sm:flex-row gap-5"
              >
                <div className="w-full sm:w-28 aspect-[4/5] shrink-0 bg-[#1B1F1D] overflow-hidden">
                  <SmartImage src={item.image} alt={name} sizes="(max-width: 639px) 100vw, 112px" className="w-full h-full object-cover object-center" />
                </div>

                <div className="flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-xs text-[#5C5954]">{item.sku}</span>
                      <h2 className="font-editorial text-2xl font-semibold text-[#252525]">
                        {name}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.cartItemId)}
                      aria-label={`${isAr ? 'حذف' : 'Remove'} ${name}`}
                      className="text-[#5C5954] hover:text-[#7D1E28] p-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mt-2 grid sm:grid-cols-2 gap-2 text-xs text-[#5C5954]">
                    {item.kind === 'custom-bouquet' && item.customBouquetSummary ? (
                      <p>
                        {item.customBouquetSummary.selectedFlowers
                          .map((f) => `${f.flower} × ${f.stems}`)
                          .join(', ')}
                      </p>
                    ) : (
                      <p>
                        {isAr ? sizeLabel?.labelAr : sizeLabel?.labelEn} ·{' '}
                        {item.customization.stemCount === 'custom'
                          ? `${item.customization.customStemCount || 'Custom'} stems`
                          : `${item.customization.stemCount} ${isAr ? 'زهرة' : 'stems'}`}
                      </p>
                    )}
                    <p>
                      {item.customization.color} · {isAr ? wrapLabel?.labelAr : wrapLabel?.labelEn} ·{' '}
                      {isAr ? ribbonLabel?.labelAr : ribbonLabel?.labelEn}
                    </p>
                    <p>
                      {isAr ? presLabel?.labelAr : presLabel?.labelEn}
                    </p>
                  </div>

                  {item.addons.length > 0 && (
                    <div className="mt-2 text-xs text-[#263D32]">
                      <strong>{isAr ? 'الإضافات:' : 'Add-ons:'}</strong>{' '}
                      {item.addons
                        .map((sel) => {
                          const found = ADDON_CATALOG.find((a) => a.id === sel.addonId);
                          return found
                            ? `${isAr ? found.nameAr : found.nameEn} ×${sel.quantity} (${
                                found.priceSar * sel.quantity
                              } SAR)`
                            : null;
                        })
                        .filter(Boolean)
                        .join(' · ')}
                    </div>
                  )}

                  {item.personalMessage.message.trim() && (
                    <div className="mt-2 p-2.5 bg-[#FAF7F2] border border-[#263D32]/10 text-xs">
                      <strong>{isAr ? 'الرسالة:' : 'Card Message:'}</strong> “
                      {item.personalMessage.message}”
                    </div>
                  )}

                  <div className="mt-4 pt-3 border-t border-[#263D32]/10 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center border border-[#263D32]/20">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(item.cartItemId, item.quantity - 1)
                          }
                          aria-label={`${isAr ? 'إنقاص الكمية' : 'Decrease quantity'} ${name}`}
                          className="w-8 h-8 flex items-center justify-center hover:bg-[#F2ECE2] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-9 text-center text-xs tabular-nums font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(item.cartItemId, item.quantity + 1)
                          }
                          aria-label={`${isAr ? 'زيادة الكمية' : 'Increase quantity'} ${name}`}
                          className="w-8 h-8 flex items-center justify-center hover:bg-[#F2ECE2] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {item.kind === 'catalog' && (
                        <Link
                          to={`/product/${item.productId}?editCartItemId=${encodeURIComponent(
                            item.cartItemId,
                          )}`}
                          className="inline-flex items-center gap-1 text-xs text-[#263D32] hover:underline"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>{isAr ? 'تعديل التخصيص' : 'Edit Customization'}</span>
                        </Link>
                      )}
                    </div>

                    <div className="text-base font-semibold tabular-nums">
                      {totals.priceToBeConfirmed
                        ? copy.common.priceTbc
                        : formatCurrency(totals.lineTotalSar, language)}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Summary */}
        <aside className="lg:col-span-4 bg-white border border-[#263D32]/15 p-6 space-y-5 lg:sticky lg:top-24">
          <h2 className="font-editorial text-2xl font-semibold">
            {isAr ? 'تفاصيل الفاتورة التقديرية' : 'Order Breakdown'}
          </h2>

          <div>
            <label htmlFor="cart-area" className="block text-xs text-[#5C5954] mb-1">
              {isAr ? 'منطقة التوصيل التقديرية' : 'Estimated Delivery Zone'}
            </label>
            <select
              id="cart-area"
              value={selectedAreaId}
              onChange={(e) => setSelectedAreaId(e.target.value)}
              className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#263D32]/20 text-xs"
            >
              {BUSINESS_CONFIG.deliveryAreas.map((a) => (
                <option key={a.id} value={a.id}>
                  {isAr ? a.nameAr : a.nameEn} ({a.feeSar} SAR)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="cart-promo" className="block text-xs text-[#5C5954] mb-1">
              {isAr ? 'رمز العرض (اختياري)' : 'Promotional Code (Optional)'}
            </label>
            <input
              id="cart-promo"
              type="text"
              value={discountCode}
              onChange={(e) => setDiscountCode(e.target.value)}
              placeholder={BUSINESS_CONFIG.promotionalBanner.code}
              className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#263D32]/20 text-xs uppercase"
            />
          </div>

          <div className="space-y-2 text-xs border-t border-[#263D32]/12 pt-4 tabular-nums">
            <div className="flex justify-between">
              <span className="text-[#5C5954]">
                {isAr ? 'المنتجات والتخصيص' : 'Products & Customizations'}
              </span>
              <span>{formatCurrency(summary.productsAndCustomizationsSar, language)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5C5954]">{isAr ? 'الإضافات' : 'Add-ons'}</span>
              <span>{formatCurrency(summary.addonsSar, language)}</span>
            </div>
            {summary.discountSar > 0 && (
              <div className="flex justify-between text-[#263D32]">
                <span>{isAr ? 'الخصم' : 'Discount'}</span>
                <span>-{formatCurrency(summary.discountSar, language)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#5C5954]">{isAr ? 'التوصيل التقديري' : 'Estimated Delivery'}</span>
              <span>
                {summary.freeDeliveryApplied
                  ? isAr
                    ? 'مجاني'
                    : 'Complimentary'
                  : formatCurrency(summary.deliverySar, language)}
              </span>
            </div>
            <div className="flex justify-between text-base font-semibold pt-3 border-t border-[#263D32]/12">
              <span>{isAr ? 'الإجمالي التقديري' : 'Estimated Total'}</span>
              <span>{formatCurrency(summary.estimatedTotalSar, language)}</span>
            </div>
          </div>

          <InstallmentWidgets
            totalSar={summary.estimatedTotalSar}
            language={language}
            priceToBeConfirmed={summary.hasPriceToBeConfirmed}
          />

          <Link
            to="/checkout"
            className="w-full py-3.5 bg-[#263D32] text-[#FAF7F2] text-xs font-semibold uppercase tracking-wider hover:bg-[#1B2C24] flex items-center justify-center gap-2"
          >
            <span>{copy.common.proceedCheckout}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </Link>

          <div className="pt-2 border-t border-[#263D32]/10 space-y-1.5">
            <span className="block text-[11px] text-[#5C5954]">
              {isAr ? 'طرق الدفع المتاحة الآن:' : 'Available Payment Options:'}
            </span>
            <AcceptedPaymentMarks mode="direct" compact />
          </div>
        </aside>
      </div>

      {/* Sticky Mobile Checkout Button */}
      <div className="md:hidden fixed sticky-above-nav inset-x-0 z-30 bg-[#FAF7F2]/98 border-t border-[#263D32]/20 px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="tabular-nums min-w-0">
          <span className="block text-[10px] text-[#5C5954]">
            {isAr ? 'الإجمالي التقديري' : 'Estimated Total'}
          </span>
          <span className="text-sm font-semibold text-[#263D32]">
            {formatCurrency(summary.estimatedTotalSar, language)}
          </span>
        </div>
        <Link
          to="/checkout"
          className="min-h-[42px] px-5 py-2.5 bg-[#263D32] text-[#FAF7F2] text-xs font-medium inline-flex items-center shrink-0"
        >
          {copy.common.proceedCheckout}
        </Link>
      </div>
    </div>
  );
}
