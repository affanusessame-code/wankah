import { ArrowLeft, ArrowRight, Check, Copy, MessageCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BUSINESS_CONFIG } from '../config/business';
import { ADDON_CATALOG } from '../data/catalog';
import { UI_COPY } from '../data/translations';
import { useWanzahStore } from '../store/useStore';
import type { CheckoutFormState, DeliveryMethod } from '../types/floral';
import {
  calculateCartItemTotals,
  calculateCartSummary,
  formatCurrency,
} from '../utils/pricing';
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  generateOrderReference,
  isDateTodayOrFuture,
} from '../utils/whatsapp';

export function CheckoutPage() {
  const { language, cart, selectedAreaId } = useWanzahStore();
  const isAr = language === 'ar';
  const copy = UI_COPY[language];

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [orderRef] = useState(() => generateOrderReference());
  const [copied, setCopied] = useState(false);
  const [whatsappOpened, setWhatsappOpened] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const defaultArea =
    BUSINESS_CONFIG.deliveryAreas.find((a) => a.id === selectedAreaId) ??
    BUSINESS_CONFIG.deliveryAreas[0];

  const todayIso = new Date().toISOString().split('T')[0];

  // Kept strictly in component state (never persisted unnecessarily to localStorage)
  const [form, setForm] = useState<CheckoutFormState>({
    customerName: '',
    customerPhone: '',
    recipientName: '',
    recipientPhone: '',
    anonymousGifting: false,
    deliveryMethod: 'home-delivery',
    areaId: defaultArea.id,
    city: isAr ? defaultArea.cityAr : defaultArea.cityEn,
    district: isAr ? defaultArea.nameAr : defaultArea.nameEn,
    streetAddress: '',
    buildingNumber: '',
    googleMapsLink: '',
    deliveryDate: todayIso,
    deliveryTimeSlot: '4:00 PM – 7:00 PM',
    deliveryInstructions: '',
    discountCode: '',
  });

  const summary = useMemo(
    () =>
      calculateCartSummary({
        items: cart,
        deliveryMethod: form.deliveryMethod,
        areaId: form.areaId,
        discountCode: form.discountCode,
      }),
    [cart, form.deliveryMethod, form.areaId, form.discountCode],
  );

  const originUrl =
    typeof window !== 'undefined' ? window.location.origin : 'https://wanzah.sa';

  const whatsappMessage = useMemo(
    () =>
      buildWhatsAppOrderMessage({
        orderRef,
        items: cart,
        checkout: form,
        language,
        originUrl,
      }),
    [orderRef, cart, form, language, originUrl],
  );

  const whatsappUrl = useMemo(
    () => buildWhatsAppUrl(whatsappMessage),
    [whatsappMessage],
  );

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-24 text-center">
        <h1 className="font-editorial text-4xl font-semibold mb-3">
          {isAr ? 'حقيبتك فارغة حالياً' : 'Your Bag is Empty'}
        </h1>
        <p className="text-sm text-[#5C5954] mb-6">
          {isAr
            ? 'أضف باقة واحدة على الأقل قبل إتمام الطلب كزائر.'
            : 'Please add at least one arrangement before proceeding to guest checkout.'}
        </p>
        <Link
          to="/shop"
          className="inline-block px-7 py-3 bg-[#263D32] text-[#FAF7F2] text-xs font-medium uppercase tracking-wider"
        >
          {copy.hero.primaryCta}
        </Link>
      </div>
    );
  }

  const handleStep1Next = () => {
    if (!form.customerName.trim() || !form.customerPhone.trim()) {
      setErrorMsg(
        isAr
          ? 'يرجى إدخال اسم العميل ورقم الجوال.'
          : 'Please enter your name and phone number.',
      );
      return;
    }
    if (
      form.deliveryMethod !== 'store-pickup' &&
      (!form.recipientName.trim() || !form.recipientPhone.trim())
    ) {
      setErrorMsg(
        isAr
          ? 'يرجى إدخال اسم المستلم ورقم جواله.'
          : 'Please enter the recipient name and phone number.',
      );
      return;
    }
    setErrorMsg('');
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStep2Next = () => {
    if (!isDateTodayOrFuture(form.deliveryDate)) {
      setErrorMsg(
        isAr
          ? 'لا يمكن اختيار تاريخ توصيل سابق لليوم.'
          : 'Past delivery dates are not permitted. Please choose today or a future date.',
      );
      return;
    }
    if (
      form.deliveryMethod !== 'store-pickup' &&
      (!form.city.trim() || !form.district.trim() || !form.streetAddress.trim())
    ) {
      setErrorMsg(
        isAr
          ? 'يرجى إكمال المدينة والحي والشارع للتوصيل.'
          : 'Please complete the city, district, and street address for delivery.',
      );
      return;
    }
    setErrorMsg('');
    setStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopyOrder = async () => {
    try {
      await navigator.clipboard.writeText(whatsappMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      setCopied(false);
    }
  };

  const handleAreaChange = (newAreaId: string) => {
    const found = BUSINESS_CONFIG.deliveryAreas.find((a) => a.id === newAreaId);
    setForm((prev) => ({
      ...prev,
      areaId: newAreaId,
      city: found ? (isAr ? found.cityAr : found.cityEn) : prev.city,
      district: found ? (isAr ? found.nameAr : found.nameEn) : prev.district,
    }));
  };

  const timeSlots = [
    '10:00 AM – 1:00 PM',
    '1:00 PM – 4:00 PM',
    '4:00 PM – 7:00 PM',
    '7:00 PM – 10:30 PM',
    '11:30 PM – 12:30 AM (Midnight Request)',
  ];

  return (
    <div className="max-w-5xl mx-auto px-6 py-12 pb-24">
      <div className="pb-6 border-b border-[#263D32]/12 mb-8">
        <p className="text-xs tracking-[0.18em] uppercase text-[#B79A68] mb-2">
          {isAr ? 'طلب زائر بدون تسجيل' : 'Guest Checkout · No Account Required'}
        </p>
        <h1 className="font-editorial text-4xl font-semibold text-[#252525]">
          {isAr ? 'إتمام الطلب عبر واتساب' : 'Complete Your Order'}
        </h1>
      </div>

      {/* 3-Step Indicator */}
      <div className="grid grid-cols-3 gap-2 mb-8 text-xs">
        {[
          { num: 1 as const, en: '1. Customer & Recipient', ar: '١. بيانات العميل والمستلم' },
          { num: 2 as const, en: '2. Delivery or Pickup', ar: '٢. التوصيل أو الاستلام' },
          { num: 3 as const, en: '3. Review & Send Order', ar: '٣. المراجعة والإرسال' },
        ].map((s) => (
          <div
            key={s.num}
            className={`p-3 border text-center font-medium ${
              step === s.num
                ? 'bg-[#263D32] text-[#FAF7F2] border-[#263D32]'
                : step > s.num
                  ? 'bg-[#F2ECE2] text-[#263D32] border-[#263D32]/30'
                  : 'bg-white text-[#5C5954] border-[#263D32]/15'
            }`}
          >
            {isAr ? s.ar : s.en}
          </div>
        ))}
      </div>

      {errorMsg && (
        <div className="mb-6 p-3.5 bg-[#7D1E28]/10 border border-[#7D1E28]/30 text-xs text-[#7D1E28]">
          {errorMsg}
        </div>
      )}

      {/* STEP 1: CUSTOMER & RECIPIENT */}
      {step === 1 && (
        <div className="bg-white border border-[#263D32]/15 p-6 sm:p-8 space-y-6">
          <h2 className="font-editorial text-2xl font-semibold">
            {isAr ? 'بيانات العميل والمستلم' : 'Customer & Recipient Details'}
          </h2>

          <div className="grid sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label htmlFor="chk-cust-name" className="block font-medium mb-1">
                {isAr ? 'اسم العميل (مُقدّم الطلب) *' : 'Your Name *'}
              </label>
              <input
                id="chk-cust-name"
                type="text"
                value={form.customerName}
                onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
              />
            </div>

            <div>
              <label htmlFor="chk-cust-phone" className="block font-medium mb-1">
                {isAr ? 'رقم جوال العميل (واتساب) *' : 'Your Phone / WhatsApp Number *'}
              </label>
              <input
                id="chk-cust-phone"
                type="tel"
                value={form.customerPhone}
                onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                placeholder="055..."
                className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
              />
            </div>

            <div>
              <label htmlFor="chk-rec-name" className="block font-medium mb-1">
                {isAr ? 'اسم المستلم *' : 'Recipient Name *'}
              </label>
              <input
                id="chk-rec-name"
                type="text"
                value={form.recipientName}
                onChange={(e) => setForm({ ...form, recipientName: e.target.value })}
                className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
              />
            </div>

            <div>
              <label htmlFor="chk-rec-phone" className="block font-medium mb-1">
                {isAr ? 'رقم جوال المستلم *' : 'Recipient Phone Number *'}
              </label>
              <input
                id="chk-rec-phone"
                type="tel"
                value={form.recipientPhone}
                onChange={(e) => setForm({ ...form, recipientPhone: e.target.value })}
                placeholder="05..."
                className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={form.anonymousGifting}
              onChange={(e) => setForm({ ...form, anonymousGifting: e.target.checked })}
            />
            <span>
              {isAr
                ? 'إرسال الهدية كمفاجأة مجهولة الهوية (عدم مشاركة اسمك مع المستلم)'
                : 'Send as anonymous surprise (do not reveal sender name to recipient)'}
            </span>
          </label>

          <div className="pt-4 border-t border-[#263D32]/12 flex justify-end">
            <button
              type="button"
              onClick={handleStep1Next}
              className="px-7 py-3 bg-[#263D32] text-[#FAF7F2] text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer"
            >
              <span>{isAr ? 'التالي: تفاصيل التوصيل' : 'Continue to Delivery'}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: DELIVERY OR PICKUP */}
      {step === 2 && (
        <div className="bg-white border border-[#263D32]/15 p-6 sm:p-8 space-y-6">
          <h2 className="font-editorial text-2xl font-semibold">
            {isAr ? 'طريقة الاستلام أو التوصيل' : 'Delivery or Collection Method'}
          </h2>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            {(
              [
                { id: 'home-delivery', en: 'Home Delivery', ar: 'توصيل للمنزل' },
                { id: 'store-pickup', en: 'Store Pickup (Al Mahalah)', ar: 'استلام من البوتيك (المحالة)' },
                { id: 'scheduled-delivery', en: 'Scheduled Delivery', ar: 'توصيل مجدول' },
                { id: 'same-day-request', en: 'Same-Day Delivery Request', ar: 'طلب توصيل نفس اليوم' },
                { id: 'midnight-surprise-request', en: 'Midnight Surprise Request', ar: 'طلب مفاجأة منتصف الليل' },
              ] as { id: DeliveryMethod; en: string; ar: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setForm({ ...form, deliveryMethod: opt.id })}
                className={`p-3.5 border text-start cursor-pointer ${
                  form.deliveryMethod === opt.id
                    ? 'border-[#263D32] bg-[#263D32] text-[#FAF7F2] font-semibold'
                    : 'border-[#263D32]/20 bg-[#FAF7F2]/40'
                }`}
              >
                {isAr ? opt.ar : opt.en}
              </button>
            ))}
          </div>

          {form.deliveryMethod === 'store-pickup' ? (
            <div className="p-4 bg-[#F2ECE2] border border-[#263D32]/15 text-xs space-y-1">
              <strong className="block text-[#263D32]">
                {isAr ? 'عنوان الاستلام من بوتيك ونزة:' : 'Wanzah Boutique Pickup Address:'}
              </strong>
              <p>{isAr ? BUSINESS_CONFIG.contact.addressAr : BUSINESS_CONFIG.contact.addressEn}</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label htmlFor="chk-area" className="block font-medium mb-1">
                  {isAr ? 'نطاق التوصيل *' : 'Delivery Zone *'}
                </label>
                <select
                  id="chk-area"
                  value={form.areaId}
                  onChange={(e) => handleAreaChange(e.target.value)}
                  className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
                >
                  {BUSINESS_CONFIG.deliveryAreas.map((a) => (
                    <option key={a.id} value={a.id}>
                      {isAr ? a.nameAr : a.nameEn} — {a.feeSar} {copy.common.sar}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="chk-city" className="block font-medium mb-1">
                  {isAr ? 'المدينة *' : 'City *'}
                </label>
                <input
                  id="chk-city"
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
                />
              </div>

              <div>
                <label htmlFor="chk-district" className="block font-medium mb-1">
                  {isAr ? 'الحي *' : 'District *'}
                </label>
                <input
                  id="chk-district"
                  type="text"
                  value={form.district}
                  onChange={(e) => setForm({ ...form, district: e.target.value })}
                  className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
                />
              </div>

              <div>
                <label htmlFor="chk-street" className="block font-medium mb-1">
                  {isAr ? 'اسم الشارع *' : 'Street Address *'}
                </label>
                <input
                  id="chk-street"
                  type="text"
                  value={form.streetAddress}
                  onChange={(e) => setForm({ ...form, streetAddress: e.target.value })}
                  className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
                />
              </div>

              <div>
                <label htmlFor="chk-bldg" className="block font-medium mb-1">
                  {isAr ? 'رقم المبنى أو الفيلا' : 'Building or Villa Number'}
                </label>
                <input
                  id="chk-bldg"
                  type="text"
                  value={form.buildingNumber}
                  onChange={(e) => setForm({ ...form, buildingNumber: e.target.value })}
                  className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
                />
              </div>

              <div>
                <label htmlFor="chk-maps" className="block font-medium mb-1">
                  {isAr ? 'رابط موقع خرائط جوجل (اختياري)' : 'Google Maps Location Link (Optional)'}
                </label>
                <input
                  id="chk-maps"
                  type="url"
                  value={form.googleMapsLink}
                  onChange={(e) => setForm({ ...form, googleMapsLink: e.target.value })}
                  placeholder="https://maps.google.com/..."
                  className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
                />
              </div>
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label htmlFor="chk-date" className="block font-medium mb-1">
                {isAr ? 'تاريخ التوصيل المطلوب *' : 'Preferred Delivery Date *'}
              </label>
              <input
                id="chk-date"
                type="date"
                min={todayIso}
                value={form.deliveryDate}
                onChange={(e) => setForm({ ...form, deliveryDate: e.target.value })}
                className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
              />
            </div>

            <div>
              <label htmlFor="chk-slot" className="block font-medium mb-1">
                {isAr ? 'فترة التوصيل المطلوبة' : 'Preferred Time Window'}
              </label>
              <select
                id="chk-slot"
                value={form.deliveryTimeSlot}
                onChange={(e) => setForm({ ...form, deliveryTimeSlot: e.target.value })}
                className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
              >
                {timeSlots.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="text-xs">
            <label htmlFor="chk-instr" className="block font-medium mb-1">
              {isAr ? 'تعليمات التوصيل' : 'Delivery Instructions'}
            </label>
            <input
              id="chk-instr"
              type="text"
              value={form.deliveryInstructions}
              onChange={(e) => setForm({ ...form, deliveryInstructions: e.target.value })}
              placeholder={
                isAr ? 'مثال: الاتصال عند الوصول للبوابة...' : 'e.g. Call upon arrival at villa gate...'
              }
              className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
            />
          </div>

          <p className="text-xs text-[#5C5954] bg-[#F2ECE2]/70 p-3 border border-[#263D32]/10">
            {isAr
              ? 'تنبيه: مواعيد التوصيل المطلوبة تخضع للتحقق من التوفر ولا تُعد مؤكدة إلا بعد رد فريق ونزة عبر الواتساب.'
              : 'Notice: Requested delivery windows are subject to stock and courier availability and are confirmed once our florist replies on WhatsApp.'}
          </p>

          <div className="pt-4 border-t border-[#263D32]/12 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="px-5 py-2.5 border border-[#263D32]/25 text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
              <span>{isAr ? 'السابق' : 'Back'}</span>
            </button>

            <button
              type="button"
              onClick={handleStep2Next}
              className="px-7 py-3 bg-[#263D32] text-[#FAF7F2] text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer"
            >
              <span>{isAr ? 'مراجعة الطلب الكامل' : 'Review Order'}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: REVIEW & WHATSAPP ORDER */}
      {step === 3 && (
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-white border border-[#263D32]/15 p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-[#263D32]/12 pb-4">
              <div>
                <span className="text-xs text-[#5C5954]">
                  {isAr ? 'مرجع الطلب:' : 'Order Reference:'}
                </span>
                <h2 className="font-editorial text-2xl font-semibold text-[#263D32] tabular-nums">
                  {orderRef}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="text-xs text-[#263D32] underline cursor-pointer"
              >
                {isAr ? 'تعديل التوصيل' : 'Edit Details'}
              </button>
            </div>

            <div className="space-y-4">
              {cart.map((item, idx) => {
                const line = calculateCartItemTotals(item);
                return (
                  <div
                    key={item.cartItemId}
                    className="pb-4 border-b border-[#263D32]/10 text-xs space-y-1"
                  >
                    <div className="flex justify-between font-semibold text-sm">
                      <span>
                        {idx + 1}. {isAr ? item.nameAr : item.nameEn} × {item.quantity}
                      </span>
                      <span className="tabular-nums">
                        {line.priceToBeConfirmed
                          ? copy.common.priceTbc
                          : formatCurrency(line.lineTotalSar, language)}
                      </span>
                    </div>
                    <p className="text-[#5C5954]">
                      {item.sku} · {item.customization.color} · {item.customization.wrappingId} ·{' '}
                      {item.customization.presentationId}
                    </p>
                    {item.addons.length > 0 && (
                      <p className="text-[#263D32]">
                        {item.addons
                          .map((a) => {
                            const f = ADDON_CATALOG.find((x) => x.id === a.addonId);
                            return f ? `${isAr ? f.nameAr : f.nameEn} ×${a.quantity}` : null;
                          })
                          .filter(Boolean)
                          .join(', ')}
                      </p>
                    )}
                    {item.personalMessage.message && (
                      <p className="italic text-[#5C5954]">
                        “{item.personalMessage.message}”
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="grid sm:grid-cols-2 gap-4 text-xs bg-[#FAF7F2] p-4 border border-[#263D32]/10">
              <div>
                <strong className="block mb-1">{isAr ? 'العميل والمستلم' : 'Customer & Recipient'}</strong>
                <p>{form.customerName} ({form.customerPhone})</p>
                <p>
                  {isAr ? 'المستلم:' : 'To:'} {form.recipientName || form.customerName} (
                  {form.recipientPhone || form.customerPhone})
                </p>
              </div>
              <div>
                <strong className="block mb-1">{isAr ? 'موعد وعنوان التوصيل' : 'Delivery Schedule'}</strong>
                <p>
                  {form.deliveryDate} · {form.deliveryTimeSlot}
                </p>
                <p>
                  {form.deliveryMethod === 'store-pickup'
                    ? isAr
                      ? 'استلام من البوتيك - أبها المحالة'
                      : 'Boutique Pickup — Al Mahalah, Abha'
                    : `${form.city}, ${form.district}, ${form.streetAddress}`}
                </p>
              </div>
            </div>

            {/* Live Message Preview */}
            <div>
              <p className="text-xs font-medium text-[#5C5954] mb-1.5">
                {isAr ? 'معاينة رسالة واتساب المُنشأة تلقائياً:' : 'Generated WhatsApp Order Message Preview:'}
              </p>
              <pre
                dir={isAr ? 'rtl' : 'ltr'}
                className="p-4 bg-[#FAF7F2] border border-[#263D32]/15 text-[11px] leading-relaxed whitespace-pre-wrap max-h-64 overflow-y-auto font-sans"
              >
                {whatsappMessage}
              </pre>
            </div>
          </div>

          <aside className="lg:col-span-5 bg-[#263D32] text-[#FAF7F2] p-6 sm:p-8 space-y-5">
            <h2 className="font-editorial text-3xl font-semibold text-[#B79A68]">
              {isAr ? 'ملخص الإرسال' : 'Order Summary'}
            </h2>

            <div className="space-y-2 text-xs tabular-nums border-b border-[#FAF7F2]/15 pb-4">
              <div className="flex justify-between">
                <span className="text-[#FAF7F2]/75">
                  {isAr ? 'المنتجات والتخصيص' : 'Products & Customizations'}
                </span>
                <span>{formatCurrency(summary.productsAndCustomizationsSar, language)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#FAF7F2]/75">{isAr ? 'الإضافات' : 'Add-ons'}</span>
                <span>{formatCurrency(summary.addonsSar, language)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#FAF7F2]/75">{isAr ? 'التوصيل' : 'Delivery'}</span>
                <span>
                  {summary.freeDeliveryApplied
                    ? isAr
                      ? 'مجاني'
                      : 'Complimentary'
                    : formatCurrency(summary.deliverySar, language)}
                </span>
              </div>
              <div className="flex justify-between text-lg font-semibold pt-2 border-t border-[#FAF7F2]/15 text-[#B79A68]">
                <span>{isAr ? 'الإجمالي التقديري' : 'Estimated Total'}</span>
                <span>{formatCurrency(summary.estimatedTotalSar, language)}</span>
              </div>
            </div>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setWhatsappOpened(true)}
              className="w-full py-4 px-5 bg-[#1F7A4C] hover:bg-[#19643E] text-white text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>
                {isAr
                  ? 'إرسال الطلب الكامل عبر واتساب'
                  : 'Send Complete Order on WhatsApp'}
              </span>
            </a>

            <p className="text-xs text-[#FAF7F2]/80 leading-relaxed">
              {isAr
                ? 'لا يلزم وجود حساب. سيؤكد منسق الزهور التوفر وموعد التوصيل وتفاصيل الدفع معك مباشرة على واتساب.'
                : 'No account required. Our florist will confirm your order, availability, delivery and payment details directly on WhatsApp.'}
            </p>

            {whatsappOpened && (
              <div className="p-3 bg-[#1B2C24] border border-[#B79A68]/40 text-xs text-[#FAF7F2]">
                {isAr
                  ? 'تم فتح محادثة واتساب بالتفاصيل الكاملة. يرجى مراجعة الرسالة والضغط على إرسال داخل تطبيق واتساب (لن يتم إفراغ حقيبتك تلقائياً).'
                  : 'WhatsApp was opened with your prefilled order details. Please review and press Send inside WhatsApp. Your bag items remain saved here.'}
              </div>
            )}

            <button
              type="button"
              onClick={handleCopyOrder}
              className="w-full py-3 px-4 border border-[#FAF7F2]/30 text-xs font-medium flex items-center justify-center gap-2 hover:bg-white/10 cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-[#B79A68]" /> : <Copy className="w-4 h-4" />}
              <span>
                {copied
                  ? isAr
                    ? 'تم نسخ تفاصيل الطلب'
                    : 'Order Details Copied'
                  : isAr
                    ? 'نسخ تفاصيل الطلب (بديل)'
                    : 'Copy Order Details'}
              </span>
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
