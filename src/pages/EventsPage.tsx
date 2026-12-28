import { Check, MessageCircle } from 'lucide-react';
import { useState } from 'react';
import { SmartImage } from '../components/SmartImage';
import { IMAGES } from '../data/catalog';
import {
  DECORATION_REQUIREMENTS,
  EVENT_PACKAGES,
  EVENT_SERVICES,
} from '../data/events';
import { useWanzahStore } from '../store/useStore';
import {
  buildEventBookingWhatsAppMessage,
  buildWhatsAppUrl,
  isDateTodayOrFuture,
} from '../utils/whatsapp';

export function EventsPage() {
  const { language } = useWanzahStore();
  const isAr = language === 'ar';

  const [selectedPackage, setSelectedPackage] = useState<'essential' | 'signature' | 'royal'>('signature');
  const [customerName, setCustomerName] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [eventType, setEventType] = useState(EVENT_SERVICES[0].titleEn);
  const [eventDate, setEventDate] = useState('');
  const [setupTime, setSetupTime] = useState('2:00 PM');
  const [eventLocation, setEventLocation] = useState('Abha / Al Mahalah');
  const [venueType, setVenueType] = useState('Private Villa');
  const [indoorOutdoor, setIndoorOutdoor] = useState<'Indoor' | 'Outdoor' | 'Both'>('Indoor');
  const [guestCount, setGuestCount] = useState('40');
  const [theme, setTheme] = useState('');
  const [flowerColors, setFlowerColors] = useState('Ivory, Blush Rose & Botanical Green');
  const [requirements, setRequirements] = useState<string[]>([
    'Flower Arches',
    'Table Centerpieces',
  ]);
  const [estimatedBudget, setEstimatedBudget] = useState('');
  const [instructions, setInstructions] = useState('');
  const [formError, setFormError] = useState('');

  const toggleRequirement = (label: string) => {
    setRequirements((prev) =>
      prev.includes(label) ? prev.filter((r) => r !== label) : [...prev, label],
    );
  };

  const todayIso = new Date().toISOString().split('T')[0];

  const handleSubmitWhatsApp = (actionKind: 'quote' | 'booking') => {
    if (!customerName.trim() || !whatsappNumber.trim() || !eventDate) {
      setFormError(
        isAr
          ? 'يرجى إدخال الاسم ورقم الواتساب وتاريخ المناسبة.'
          : 'Please enter your name, WhatsApp number, and event date.',
      );
      return;
    }
    if (!isDateTodayOrFuture(eventDate)) {
      setFormError(
        isAr
          ? 'لا يمكن اختيار تاريخ سابق لتاريخ اليوم.'
          : 'Please select today or a future event date.',
      );
      return;
    }
    setFormError('');

    const pkgObj = EVENT_PACKAGES.find((p) => p.id === selectedPackage);
    const message = buildEventBookingWhatsAppMessage({
      actionKind,
      language,
      customerName,
      whatsappNumber,
      eventType,
      eventDate,
      setupTime,
      eventLocation,
      venueType,
      indoorOutdoor,
      guestCount,
      theme,
      flowerColors,
      requirements,
      estimatedBudget,
      selectedPackage: isAr ? pkgObj?.nameAr ?? '' : pkgObj?.nameEn ?? '',
      instructions,
    });

    window.open(buildWhatsAppUrl(message), '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="bg-[#FAF7F2] pb-24">
      {/* Hero */}
      <section className="bg-[#263D32] text-[#FAF7F2] py-16 lg:py-24">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6">
            <p className="text-xs tracking-[0.18em] uppercase text-[#B79A68] mb-3">
              {isAr ? 'تصميم الفعاليات والمناسبات الفاخرة في عسير' : 'Bespoke Celebration Architecture · Abha & Aseer'}
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl font-semibold leading-tight text-balance mb-5">
              {isAr
                ? 'احتفالات ومناسبات مصممة بحس معماري وأزهار فاخرة.'
                : 'Atmospheric Floral Design for Unforgettable Celebrations.'}
            </h1>
            <p className="text-sm sm:text-base text-[#FAF7F2]/80 leading-relaxed mb-8">
              {isAr
                ? 'من حفلات الزفاف والخطوبة إلى تجمعات الفلل الخاصة والفعاليات الرسمية، يصمم فريق ونكة كل تفصيل ليناسب مكانك.'
                : 'From wedding arches and engagement backdrops to private villa dinners and corporate receptions, Wankah curates every botanical detail.'}
            </p>
            <a
              href="#event-booking-form"
              className="inline-block px-7 py-3.5 bg-[#B79A68] text-[#1B2C24] text-xs font-semibold uppercase tracking-wider hover:bg-[#C8AD7E]"
            >
              {isAr ? 'اطلب تنسيق مناسبتك' : 'Request Event Consultation'}
            </a>
          </div>
          <div className="lg:col-span-5 lg:col-start-8 aspect-[4/5] max-h-[580px] w-full overflow-hidden bg-[#18221D] border border-[#B79A68]/30">
            <SmartImage
              src={IMAGES.wPedestalStandOrchids}
              alt={isAr ? 'تنسيق زهور للاحتفالات' : 'Wankah grand pedestal orchid and palm celebration sculpture'}
              loading="eager"
              fetchPriority="high"
              sizes="(max-width: 1024px) 100vw, 560px"
              className="w-full h-full object-cover object-center"
            />
          </div>
        </div>
      </section>

      {/* 16 Celebration Services Visual Gallery */}
      <section className="max-w-[1440px] mx-auto px-6 lg:px-10 py-16">
        <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#252525] mb-3">
          {isAr ? 'خدماتنا للمناسبات (١٦ خدمة متخصصة)' : 'Our Celebration & Styling Services'}
        </h2>
        <p className="text-sm text-[#5C5954] mb-10 max-w-2xl">
          {isAr
            ? 'اختر الخدمة المناسبة أو اطلب تنسيقاً متكاملاً عبر نموذج الحجز أدناه.'
            : 'Explore our 16 bespoke floral styling disciplines and select your preferred event service.'}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {EVENT_SERVICES.map((svc) => (
            <div
              key={svc.id}
              className="border border-[#263D32]/15 bg-white/70 flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[4/5] overflow-hidden bg-[#1B1F1D]">
                  <SmartImage
                    src={svc.image}
                    alt={isAr ? svc.titleAr : svc.titleEn}
                    className="w-full h-full object-cover object-center"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-editorial text-xl font-semibold mb-1.5">
                    {isAr ? svc.titleAr : svc.titleEn}
                  </h3>
                  <p className="text-xs text-[#5C5954] leading-relaxed">
                    {isAr ? svc.descAr : svc.descEn}
                  </p>
                </div>
              </div>
              <div className="px-4 pb-4">
                <a
                  href="#event-booking-form"
                  onClick={() => setEventType(isAr ? svc.titleAr : svc.titleEn)}
                  className="text-xs font-medium text-[#263D32] underline underline-offset-4 hover:text-[#B79A68]"
                >
                  {isAr ? 'اختر هذه الخدمة' : 'Inquire for This Service'}
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3 Configurable Event Packages */}
      <section className="bg-[#F2ECE2] border-y border-[#263D32]/12 py-16">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
          <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#252525] mb-3">
            {isAr ? 'باقات الاحتفالات القابلة للتخصيص' : 'Configurable Celebration Packages'}
          </h2>
          <p className="text-sm text-[#5C5954] mb-10">
            {isAr
              ? 'جميع الباقات قابلة للتعديل حسب مساحة المكان وعدد الضيوف.'
              : 'Every package is customized to your guest count, venue scale, and bloom preferences.'}
          </p>

          <div className="grid md:grid-cols-3 gap-7">
            {EVENT_PACKAGES.map((pkg) => {
              const active = selectedPackage === pkg.id;
              return (
                <div
                  key={pkg.id}
                  className={`p-7 border flex flex-col justify-between transition-colors ${
                    active
                      ? 'bg-[#263D32] text-[#FAF7F2] border-[#263D32]'
                      : 'bg-[#FAF7F2] text-[#252525] border-[#263D32]/20'
                  }`}
                >
                  <div>
                    <div
                      className={`text-xs mb-2 ${
                        active ? 'text-[#B79A68]' : 'text-[#5C5954]'
                      }`}
                    >
                      {isAr ? pkg.startingPriceLabelAr : pkg.startingPriceLabelEn}
                    </div>
                    <h3 className="font-editorial text-3xl font-semibold mb-3">
                      {isAr ? pkg.nameAr : pkg.nameEn}
                    </h3>
                    <p
                      className={`text-sm leading-relaxed mb-6 ${
                        active ? 'text-[#FAF7F2]/80' : 'text-[#5C5954]'
                      }`}
                    >
                      {isAr ? pkg.summaryAr : pkg.summaryEn}
                    </p>
                    <ul className="space-y-2.5 text-xs mb-8">
                      {(isAr ? pkg.inclusionsAr : pkg.inclusionsEn).map((inc) => (
                        <li key={inc} className="flex items-start gap-2">
                          <Check
                            className={`w-4 h-4 shrink-0 ${
                              active ? 'text-[#B79A68]' : 'text-[#263D32]'
                            }`}
                          />
                          <span>{inc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <a
                    href="#event-booking-form"
                    onClick={() => setSelectedPackage(pkg.id)}
                    className={`w-full py-3 text-center text-xs font-semibold uppercase tracking-wider ${
                      active
                        ? 'bg-[#B79A68] text-[#1B2C24]'
                        : 'bg-[#263D32] text-[#FAF7F2]'
                    }`}
                  >
                    {active
                      ? isAr
                        ? 'الباقة المختارة'
                        : 'Selected Package'
                      : isAr
                        ? 'اختيار الباقة'
                        : 'Select Package'}
                  </a>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Event Booking Request Form */}
      <section id="event-booking-form" className="max-w-4xl mx-auto px-6 py-16">
        <div className="bg-white border border-[#263D32]/15 p-7 sm:p-10">
          <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#252525] mb-2">
            {isAr ? 'نموذج طلب حجز أو عرض سعر للمناسبة' : 'Event Booking & Quote Request'}
          </h2>
          <p className="text-xs text-[#5C5954] mb-6">
            {isAr
              ? 'ملاحظة: إرسال هذا النموذج يُعد طلباً مبدئياً، ولا يتأكد الحجز إلا بعد تواصل فريق ونكة وتأكيد التوفر.'
              : 'Important: Submitting this form sends a booking request via WhatsApp. Bookings are confirmed only after Wankah responds with availability.'}
          </p>

          {formError && (
            <div className="mb-5 p-3 bg-[#7D1E28]/10 border border-[#7D1E28]/30 text-xs text-[#7D1E28]">
              {formError}
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label htmlFor="ev-name" className="block font-medium mb-1">
                {isAr ? 'اسم العميل *' : 'Customer Name *'}
              </label>
              <input
                id="ev-name"
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
              />
            </div>

            <div>
              <label htmlFor="ev-whatsapp" className="block font-medium mb-1">
                {isAr ? 'رقم الواتساب *' : 'WhatsApp Number *'}
              </label>
              <input
                id="ev-whatsapp"
                type="tel"
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                placeholder="055..."
                className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
              />
            </div>

            <div>
              <label htmlFor="ev-type" className="block font-medium mb-1">
                {isAr ? 'نوع المناسبة' : 'Event Type'}
              </label>
              <select
                id="ev-type"
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
                className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
              >
                {EVENT_SERVICES.map((s) => (
                  <option key={s.id} value={isAr ? s.titleAr : s.titleEn}>
                    {isAr ? s.titleAr : s.titleEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ev-package" className="block font-medium mb-1">
                {isAr ? 'الباقة المختارة' : 'Selected Package'}
              </label>
              <select
                id="ev-package"
                value={selectedPackage}
                onChange={(e) =>
                  setSelectedPackage(e.target.value as 'essential' | 'signature' | 'royal')
                }
                className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
              >
                {EVENT_PACKAGES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {isAr ? p.nameAr : p.nameEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ev-date" className="block font-medium mb-1">
                {isAr ? 'تاريخ المناسبة *' : 'Event Date *'}
              </label>
              <input
                id="ev-date"
                type="date"
                min={todayIso}
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
              />
            </div>

            <div>
              <label htmlFor="ev-time" className="block font-medium mb-1">
                {isAr ? 'وقت التجهيز المفضل' : 'Preferred Setup Time'}
              </label>
              <input
                id="ev-time"
                type="text"
                value={setupTime}
                onChange={(e) => setSetupTime(e.target.value)}
                className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
              />
            </div>

            <div>
              <label htmlFor="ev-location" className="block font-medium mb-1">
                {isAr ? 'موقع الحفل / المدينة' : 'Event Location'}
              </label>
              <input
                id="ev-location"
                type="text"
                value={eventLocation}
                onChange={(e) => setEventLocation(e.target.value)}
                className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="ev-venue" className="block font-medium mb-1">
                  {isAr ? 'نوع المكان' : 'Venue Type'}
                </label>
                <input
                  id="ev-venue"
                  type="text"
                  value={venueType}
                  onChange={(e) => setVenueType(e.target.value)}
                  className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
                />
              </div>
              <div>
                <label htmlFor="ev-inout" className="block font-medium mb-1">
                  {isAr ? 'داخلي / خارجي' : 'Setting'}
                </label>
                <select
                  id="ev-inout"
                  value={indoorOutdoor}
                  onChange={(e) =>
                    setIndoorOutdoor(e.target.value as 'Indoor' | 'Outdoor' | 'Both')
                  }
                  className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
                >
                  <option value="Indoor">{isAr ? 'داخلي' : 'Indoor'}</option>
                  <option value="Outdoor">{isAr ? 'خارجي' : 'Outdoor'}</option>
                  <option value="Both">{isAr ? 'داخلي وخارجي' : 'Both'}</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="ev-guests" className="block font-medium mb-1">
                {isAr ? 'عدد الضيوف التقريبي' : 'Number of Guests'}
              </label>
              <input
                id="ev-guests"
                type="number"
                min={1}
                value={guestCount}
                onChange={(e) => setGuestCount(e.target.value)}
                className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
              />
            </div>

            <div>
              <label htmlFor="ev-budget" className="block font-medium mb-1">
                {isAr ? 'الميزانية التقديرية (ر.س)' : 'Estimated Budget (SAR)'}
              </label>
              <input
                id="ev-budget"
                type="text"
                value={estimatedBudget}
                onChange={(e) => setEstimatedBudget(e.target.value)}
                placeholder={isAr ? 'مثال: 4,500 ر.س' : 'e.g. 4,500 SAR'}
                className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
              />
            </div>

            <div>
              <label htmlFor="ev-theme" className="block font-medium mb-1">
                {isAr ? 'الثيم المفضل' : 'Preferred Theme'}
              </label>
              <input
                id="ev-theme"
                type="text"
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                placeholder={isAr ? 'مثال: كلاسيك، حديقة، عصري' : 'e.g. Parisian Garden, Classic Ivory'}
                className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
              />
            </div>

            <div>
              <label htmlFor="ev-colors" className="block font-medium mb-1">
                {isAr ? 'ألوان الزهور المفضلة' : 'Preferred Flower Colors'}
              </label>
              <input
                id="ev-colors"
                type="text"
                value={flowerColors}
                onChange={(e) => setFlowerColors(e.target.value)}
                className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
              />
            </div>
          </div>

          <div className="mt-5">
            <span className="block text-xs font-medium mb-2">
              {isAr ? 'متطلبات الديكور (يمكن اختيار أكثر من عنصر)' : 'Decoration Requirements (Select all that apply)'}
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              {DECORATION_REQUIREMENTS.map((req) => {
                const label = isAr ? req.labelAr : req.labelEn;
                const checked = requirements.includes(label) || requirements.includes(req.labelEn);
                return (
                  <label
                    key={req.id}
                    className={`p-2.5 border flex items-center gap-2 cursor-pointer ${
                      checked
                        ? 'border-[#263D32] bg-[#F2ECE2]'
                        : 'border-[#263D32]/20 bg-white'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleRequirement(label)}
                    />
                    <span>{label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="mt-5">
            <label htmlFor="ev-notes" className="block text-xs font-medium mb-1">
              {isAr ? 'تعليمات إضافية' : 'Additional Instructions'}
            </label>
            <textarea
              id="ev-notes"
              rows={3}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40 text-xs"
            />
          </div>

          <div className="mt-6 grid sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleSubmitWhatsApp('quote')}
              className="py-3.5 px-6 border border-[#263D32] text-[#263D32] text-xs font-semibold uppercase tracking-wider hover:bg-[#263D32]/5 flex items-center justify-center gap-2 cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{isAr ? 'طلب عرض سعر عبر واتساب' : 'Request a Quote via WhatsApp'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleSubmitWhatsApp('booking')}
              className="py-3.5 px-6 bg-[#263D32] text-[#FAF7F2] text-xs font-semibold uppercase tracking-wider hover:bg-[#1B2C24] flex items-center justify-center gap-2 cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 text-[#B79A68]" />
              <span>{isAr ? 'إرسال طلب الحجز عبر واتساب' : 'Request Event Booking via WhatsApp'}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
