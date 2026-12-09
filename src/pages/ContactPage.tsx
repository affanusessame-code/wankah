import { Clock, ExternalLink, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useState } from 'react';
import { BUSINESS_CONFIG } from '../config/business';
import { UI_COPY } from '../data/translations';
import { useWanzahStore } from '../store/useStore';
import { buildServiceInquiryWhatsAppMessage, buildWhatsAppUrl } from '../utils/whatsapp';

export function ContactPage() {
  const { language } = useWanzahStore();
  const isAr = language === 'ar';
  const copy = UI_COPY[language];

  const [inquiryType, setInquiryType] = useState<'subscription' | 'corporate' | 'bulk' | 'custom'>('subscription');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [organization, setOrganization] = useState('');
  const [frequencyOrQuantity, setFrequencyOrQuantity] = useState('Weekly');
  const [budget, setBudget] = useState('');
  const [preferredPalette, setPreferredPalette] = useState('');
  const [details, setDetails] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [mapFocus, setMapFocus] = useState<'boutique' | 'abha' | 'khamis'>('boutique');

  const hours = isAr ? BUSINESS_CONFIG.hours.ar : BUSINESS_CONFIG.hours.en;

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !details.trim()) {
      setErrorMsg(
        isAr
          ? 'يرجى تعبئة الاسم ورقم الجوال وتفاصيل الطلب.'
          : 'Please complete your name, phone number, and inquiry details.',
      );
      return;
    }
    setErrorMsg('');
    const msg = buildServiceInquiryWhatsAppMessage({
      language,
      inquiryType,
      name,
      phone,
      organization: organization || undefined,
      frequencyOrQuantity: frequencyOrQuantity || undefined,
      budget: budget || undefined,
      preferredPalette: preferredPalette || undefined,
      details,
    });
    window.open(buildWhatsAppUrl(msg), '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 lg:px-10 py-12 pb-24 space-y-16">
      <div className="pb-8 border-b border-[#263D32]/12">
        <p className="text-xs tracking-[0.18em] uppercase text-[#B79A68] mb-2">
          {isAr ? BUSINESS_CONFIG.contact.locationAr : BUSINESS_CONFIG.contact.locationEn}
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#252525]">
          {isAr ? 'تواصل مع ونزة والاستفسارات الخاصة' : 'Contact, Boutique Map & Bespoke Inquiries'}
        </h1>
      </div>

      {/* Boutique Details + Interactive Abha Location Map */}
      <div className="grid lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-6 bg-white border border-[#263D32]/15 p-7">
          <div>
            <h2 className="font-editorial text-2xl font-semibold mb-3">
              {copy.footer.boutiqueInfo}
            </h2>
            <p className="flex items-start gap-2.5 text-sm text-[#5C5954] leading-relaxed">
              <MapPin className="w-4 h-4 text-[#263D32] shrink-0 mt-1" />
              <span>
                {isAr ? BUSINESS_CONFIG.contact.addressAr : BUSINESS_CONFIG.contact.addressEn}
              </span>
            </p>
            <p className="flex items-center gap-2.5 text-sm text-[#252525] mt-3">
              <Phone className="w-4 h-4 text-[#263D32]" />
              <span dir="ltr">{BUSINESS_CONFIG.contact.phoneDisplay}</span>
            </p>
          </div>

          <div className="pt-4 border-t border-[#263D32]/10">
            <h3 className="text-xs font-semibold uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#263D32]" />
              <span>{copy.footer.openingHours}</span>
            </h3>
            {hours.map((h) => (
              <div key={h.days} className="flex justify-between text-xs py-1 text-[#5C5954]">
                <span>{h.days}</span>
                <span className="tabular-nums font-medium text-[#252525]">{h.time}</span>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-[#263D32]/10">
            <h3 className="text-xs font-semibold uppercase tracking-wider mb-2.5">
              {copy.footer.deliveryZones}
            </h3>
            <div className="space-y-1.5 text-xs">
              {BUSINESS_CONFIG.deliveryAreas.map((area) => (
                <div key={area.id} className="flex justify-between gap-2 text-[#5C5954]">
                  <span>{isAr ? area.nameAr : area.nameEn}</span>
                  <span className="tabular-nums font-medium text-[#252525]">
                    {area.feeSar} {copy.common.sar}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <a
            href={BUSINESS_CONFIG.contact.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#263D32] text-[#FAF7F2] text-xs font-medium"
          >
            <span>{isAr ? 'فتح الموقع في خرائط جوجل' : 'Open in Google Maps'}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Interactive Architectural Map of Al Mahalah / Abha */}
        <div className="lg:col-span-7 bg-[#EFE9DF] border border-[#263D32]/15 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="font-editorial text-2xl font-semibold text-[#252525]">
              {isAr ? 'خريطة تغطية أبها والمحالة' : 'Interactive Boutique & Aseer Coverage Map'}
            </h2>
            <div className="flex gap-1.5 text-xs">
              {(
                [
                  { id: 'boutique', en: 'Al Mahalah Pin', ar: 'موقع البوتيك' },
                  { id: 'abha', en: 'Abha City', ar: 'أبها' },
                  { id: 'khamis', en: 'Khamis Mushait', ar: 'خميس مشيط' },
                ] as const
              ).map((pin) => (
                <button
                  key={pin.id}
                  type="button"
                  onClick={() => setMapFocus(pin.id)}
                  className={`px-3 py-1.5 border cursor-pointer ${
                    mapFocus === pin.id
                      ? 'bg-[#263D32] text-[#FAF7F2] border-[#263D32]'
                      : 'bg-white text-[#252525] border-[#263D32]/20'
                  }`}
                >
                  {isAr ? pin.ar : pin.en}
                </button>
              ))}
            </div>
          </div>

          <div className="relative aspect-[16/10] bg-[#FAF7F2] border border-[#263D32]/15 overflow-hidden">
            <svg viewBox="0 0 800 500" className="w-full h-full" role="img" aria-label="Abha Al Mahalah Map">
              <rect width="800" height="500" fill="#F5F0E6" />
              {/* Topographic contours */}
              <path d="M0 120 Q 240 60 480 150 T 800 110" fill="none" stroke="#DFD7C8" strokeWidth="2" />
              <path d="M0 280 Q 300 220 540 310 T 800 260" fill="none" stroke="#DFD7C8" strokeWidth="2" />
              {/* Corridor Roads */}
              <path d="M60 360 L 380 240 L 740 160" fill="none" stroke="#D2C8B6" strokeWidth="10" strokeLinecap="round" />
              <path d="M220 60 L 380 240 L 440 450" fill="none" stroke="#D2C8B6" strokeWidth="8" strokeLinecap="round" />

              {/* Abha Center */}
              <g
                className="cursor-pointer"
                onClick={() => setMapFocus('abha')}
              >
                <circle
                  cx="190"
                  cy="310"
                  r={mapFocus === 'abha' ? 14 : 9}
                  fill={mapFocus === 'abha' ? '#263D32' : '#B79A68'}
                />
                <text x="190" y="340" textAnchor="middle" fill="#252525" fontSize="14" fontWeight="600">
                  Abha City Center (25 SAR)
                </text>
              </g>

              {/* Wanzah Boutique - Al Mahalah */}
              <g
                className="cursor-pointer"
                onClick={() => setMapFocus('boutique')}
              >
                <circle
                  cx="400"
                  cy="235"
                  r={mapFocus === 'boutique' ? 24 : 18}
                  fill="rgba(38, 61, 50, 0.14)"
                />
                <circle cx="400" cy="235" r="10" fill="#263D32" />
                <text x="400" y="205" textAnchor="middle" fill="#263D32" fontSize="16" fontWeight="700">
                  Wanzah Atelier · Al Mahalah
                </text>
              </g>

              {/* Khamis Mushait */}
              <g
                className="cursor-pointer"
                onClick={() => setMapFocus('khamis')}
              >
                <circle
                  cx="630"
                  cy="185"
                  r={mapFocus === 'khamis' ? 14 : 9}
                  fill={mapFocus === 'khamis' ? '#263D32' : '#B79A68'}
                />
                <text x="630" y="218" textAnchor="middle" fill="#252525" fontSize="14" fontWeight="600">
                  Khamis Mushait (35 SAR)
                </text>
              </g>
            </svg>

            <div className="absolute bottom-4 inset-x-4 bg-white/95 border border-[#263D32]/15 p-3.5 text-xs flex flex-wrap items-center justify-between gap-2">
              <span>
                {mapFocus === 'boutique'
                  ? isAr
                    ? 'بوتيك ونزة — أبها المحالة (التوصيل ٢٠ ر.س · الاستلام مجاني)'
                    : 'Wanzah Boutique — Al Mahalah, Abha (20 SAR delivery · Free Pickup)'
                  : mapFocus === 'abha'
                    ? isAr
                      ? 'وسط أبها والمنسك (٢٥ ر.س · مجاني فوق ٦٠٠ ر.س)'
                      : 'Abha City Center & Al Mansak (25 SAR · Free above 600 SAR)'
                    : isAr
                      ? 'خميس مشيط (٣٥ ر.س · مواعيد مجدولة)'
                      : 'Khamis Mushait Corridor (35 SAR · Scheduled dispatch)'}
              </span>
              <span className="tabular-nums text-[#5C5954]">
                18.2465° N, 42.5670° E
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Specialized Inquiry Forms: Subscriptions, Corporate, Bulk, Custom */}
      <section className="bg-white border border-[#263D32]/15 p-7 sm:p-10">
        <h2 className="font-editorial text-3xl font-semibold text-[#252525] mb-2">
          {isAr
            ? 'استفسارات الاشتراكات والشركات والطلبات الخاصة'
            : 'Subscriptions, Corporate Gifting, Bulk & Custom Inquiries'}
        </h2>
        <p className="text-xs text-[#5C5954] mb-6">
          {isAr
            ? 'اختر نوع الخدمة لإرسال تفاصيل طلبك مباشرة عبر واتساب.'
            : 'Select an inquiry category to generate a structured WhatsApp request for our Abha concierge team.'}
        </p>

        <div className="flex flex-wrap gap-2 mb-6 text-xs">
          {(
            [
              { id: 'subscription', en: 'Home / Office / Hotel Subscriptions', ar: 'اشتراكات المنازل والمكاتب والفنادق' },
              { id: 'corporate', en: 'Corporate Gifting', ar: 'هدايا الشركات' },
              { id: 'bulk', en: 'Bulk Order Inquiry', ar: 'طلبات الكميات' },
              { id: 'custom', en: 'Custom Floral Request', ar: 'تنسيق مخصص' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setInquiryType(tab.id)}
              className={`px-4 py-2 border cursor-pointer ${
                inquiryType === tab.id
                  ? 'bg-[#263D32] text-[#FAF7F2] border-[#263D32] font-semibold'
                  : 'bg-[#FAF7F2] text-[#252525] border-[#263D32]/20'
              }`}
            >
              {isAr ? tab.ar : tab.en}
            </button>
          ))}
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 bg-[#7D1E28]/10 border border-[#7D1E28]/30 text-xs text-[#7D1E28]">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleInquirySubmit} className="grid sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label htmlFor="inq-name" className="block font-medium mb-1">
              {isAr ? 'الاسم الكامل *' : 'Full Name *'}
            </label>
            <input
              id="inq-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
            />
          </div>

          <div>
            <label htmlFor="inq-phone" className="block font-medium mb-1">
              {isAr ? 'رقم الواتساب *' : 'WhatsApp Number *'}
            </label>
            <input
              id="inq-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
            />
          </div>

          <div>
            <label htmlFor="inq-org" className="block font-medium mb-1">
              {isAr ? 'اسم الشركة / الفندق / الجهة' : 'Organization / Residence / Hotel'}
            </label>
            <input
              id="inq-org"
              type="text"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
            />
          </div>

          <div>
            <label htmlFor="inq-freq" className="block font-medium mb-1">
              {inquiryType === 'subscription'
                ? isAr
                  ? 'تكرار التوصيل'
                  : 'Subscription Cadence'
                : isAr
                  ? 'الكمية المتوقعة'
                  : 'Estimated Quantity'}
            </label>
            <input
              id="inq-freq"
              type="text"
              value={frequencyOrQuantity}
              onChange={(e) => setFrequencyOrQuantity(e.target.value)}
              className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
            />
          </div>

          <div>
            <label htmlFor="inq-budget" className="block font-medium mb-1">
              {isAr ? 'الميزانية التقديرية (ر.س)' : 'Estimated Budget (SAR)'}
            </label>
            <input
              id="inq-budget"
              type="text"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
            />
          </div>

          <div>
            <label htmlFor="inq-palette" className="block font-medium mb-1">
              {isAr ? 'الألوان أو الزهور المفضلة' : 'Preferred Flowers or Palette'}
            </label>
            <input
              id="inq-palette"
              type="text"
              value={preferredPalette}
              onChange={(e) => setPreferredPalette(e.target.value)}
              className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="inq-details" className="block font-medium mb-1">
              {isAr ? 'تفاصيل الطلب *' : 'Requirements & Notes *'}
            </label>
            <textarea
              id="inq-details"
              rows={3}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
            />
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              className="px-7 py-3.5 bg-[#263D32] text-[#FAF7F2] text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2 hover:bg-[#1B2C24] cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 text-[#B79A68]" />
              <span>{isAr ? 'إرسال الاستفسار عبر واتساب' : 'Send Inquiry on WhatsApp'}</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
