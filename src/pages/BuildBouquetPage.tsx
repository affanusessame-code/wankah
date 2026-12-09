import { ArrowLeft, ArrowRight, Check, MessageCircle, Minus, Plus, ShoppingBag } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SmartImage } from '../components/SmartImage';
import {
  ADDON_CATALOG,
  ARRANGEMENT_LIST,
  COLOR_LIST,
  FLOWER_TYPE_LIST,
  IMAGES,
  PRESENTATION_OPTIONS,
  RIBBON_OPTIONS,
  WRAPPING_OPTIONS,
} from '../data/catalog';
import { UI_COPY } from '../data/translations';
import { useWanzahStore } from '../store/useStore';
import type {
  ColorTone,
  FlowerType,
  PersonalMessageData,
  PresentationId,
  RibbonId,
  SelectedAddon,
  WrappingId,
} from '../types/floral';
import { estimateCustomBouquetPrice, formatCurrency } from '../utils/pricing';
import { buildWhatsAppUrl } from '../utils/whatsapp';

export function BuildBouquetPage() {
  const { language, addToCart, setCartDrawerOpen } = useWanzahStore();
  const navigate = useNavigate();
  const isAr = language === 'ar';
  const copy = UI_COPY[language];

  const [step, setStep] = useState(1);
  const [selectedFlowers, setSelectedFlowers] = useState<
    { flower: FlowerType; stems: number }[]
  >([
    { flower: 'Roses', stems: 12 },
    { flower: 'Peonies', stems: 5 },
  ]);
  const [palette, setPalette] = useState<ColorTone>('Pastel');
  const [arrangementStyle, setArrangementStyle] = useState<string>(
    ARRANGEMENT_LIST[0].id,
  );
  const [presentationId, setPresentationId] = useState<PresentationId>('hand-tied');
  const [wrappingId, setWrappingId] = useState<WrappingId>('korean-style');
  const [ribbonId, setRibbonId] = useState<RibbonId>('champagne-gold');
  const [addons, setAddons] = useState<SelectedAddon[]>([]);
  const [customBudgetSar, setCustomBudgetSar] = useState('');
  const [inspirationNotes, setInspirationNotes] = useState('');
  const [personalMessage, setPersonalMessage] = useState<PersonalMessageData>({
    recipientName: '',
    message: '',
    senderName: '',
    anonymous: false,
    cardLanguage: language,
    specialInstructions: '',
  });

  const hasCustomBudgetOrRequest = Boolean(customBudgetSar.trim());

  const estimate = useMemo(
    () =>
      estimateCustomBouquetPrice({
        selectedFlowers,
        wrappingId,
        presentationId,
        addons,
        hasCustomBudgetOrRequest,
      }),
    [selectedFlowers, wrappingId, presentationId, addons, hasCustomBudgetOrRequest],
  );

  const toggleFlower = (flower: FlowerType) => {
    setSelectedFlowers((prev) => {
      const exists = prev.find((f) => f.flower === flower);
      if (exists) {
        if (prev.length === 1) return prev;
        return prev.filter((f) => f.flower !== flower);
      }
      return [...prev, { flower, stems: 6 }];
    });
  };

  const updateStems = (flower: FlowerType, stems: number) => {
    setSelectedFlowers((prev) =>
      prev.map((f) => (f.flower === flower ? { ...f, stems: Math.max(1, stems) } : f)),
    );
  };

  const setAddonQty = (addonId: string, qty: number) => {
    setAddons((prev) => {
      if (qty <= 0) return prev.filter((a) => a.addonId !== addonId);
      const exists = prev.find((a) => a.addonId === addonId);
      if (exists) return prev.map((a) => (a.addonId === addonId ? { ...a, quantity: qty } : a));
      return [...prev, { addonId, quantity: qty }];
    });
  };

  const stepsMeta = [
    { num: 1, en: 'Flower Types', ar: 'أنواع الزهور' },
    { num: 2, en: 'Quantities', ar: 'الكميات' },
    { num: 3, en: 'Color Palette', ar: 'الألوان' },
    { num: 4, en: 'Arrangement Style', ar: 'أسلوب التنسيق' },
    { num: 5, en: 'Wrapping & Ribbon', ar: 'التغليف والشريط' },
    { num: 6, en: 'Add Gifts', ar: 'إضافة هدايا' },
    { num: 7, en: 'Message & Notes', ar: 'الرسالة والملاحظات' },
    { num: 8, en: 'Review & Estimate', ar: 'المراجعة والسعر' },
    { num: 9, en: 'Add to Bag', ar: 'الإضافة للحقيبة' },
  ];

  const handleAddCustomToBag = (goToCheckout = false) => {
    const baseFlowersAndStyling = estimate.priceToBeConfirmed
      ? 0
      : estimate.flowersSubtotalSar + 35;

    addToCart({
      kind: 'custom-bouquet',
      productId: `custom-${Date.now()}`,
      sku: 'CUSTOM-BOUQUET',
      nameEn: `Bespoke Bouquet (${selectedFlowers.map((f) => f.flower).slice(0, 2).join(' & ')})`,
      nameAr: `باقة مخصصة (${selectedFlowers.map((f) => f.flower).slice(0, 2).join(' و ')})`,
      image: IMAGES.blushPeony,
      productUrlPath: '/build-bouquet',
      basePriceSar: baseFlowersAndStyling,
      quantity: 1,
      customization: {
        sizeId: 'classic',
        stemCount: selectedFlowers.reduce((s, f) => s + f.stems, 0),
        color: palette,
        wrappingId,
        ribbonId,
        presentationId,
      },
      customBouquetSummary: {
        selectedFlowers,
        palette,
        arrangementStyle,
        customBudgetSar: customBudgetSar.trim() || undefined,
        inspirationNotes: inspirationNotes.trim() || undefined,
        priceToBeConfirmed: estimate.priceToBeConfirmed,
      },
      addons,
      personalMessage,
    });

    if (goToCheckout) {
      navigate('/checkout');
    } else {
      setCartDrawerOpen(true);
    }
  };

  const directInquiryUrl = buildWhatsAppUrl(
    [
      isAr ? '🌸 *طلب باقة مخصصة - استوديو ونزة*' : '🌸 *CUSTOM BOUQUET DESIGN - WANZAH*',
      `${isAr ? 'الزهور' : 'Flowers'}: ${selectedFlowers.map((f) => `${f.flower} × ${f.stems}`).join(', ')}`,
      `${isAr ? 'الألوان' : 'Palette'}: ${palette}`,
      `${isAr ? 'التنسيق' : 'Style'}: ${arrangementStyle}`,
      `${isAr ? 'الميزانية المقترحة' : 'Custom Budget'}: ${customBudgetSar || 'Standard estimate'}`,
      `${isAr ? 'ملاحظات' : 'Notes'}: ${inspirationNotes || '-'}`,
      isAr
        ? 'سأرفق صور الإلهام المرجعية في هذه المحادثة.'
        : 'I can share reference photos directly in this chat.',
    ].join('\n'),
  );

  return (
    <div className="max-w-[1440px] mx-auto px-6 lg:px-10 py-12 pb-24">
      <div className="pb-8 border-b border-[#263D32]/12 mb-10">
        <p className="text-xs tracking-[0.18em] uppercase text-[#B79A68] mb-2">
          {isAr ? '٩ خطوات لتصميم باقتك الفريدة' : '9-Step Bespoke Floral Studio'}
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#252525]">
          {copy.nav.buildBouquet}
        </h1>
      </div>

      {/* Step Indicator */}
      <div className="flex overflow-x-auto gap-2 pb-4 mb-8 border-b border-[#263D32]/12">
        {stepsMeta.map((s) => (
          <button
            key={s.num}
            type="button"
            onClick={() => setStep(s.num)}
            className={`px-3.5 py-2 text-xs whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
              step === s.num
                ? 'bg-[#263D32] text-[#FAF7F2] border-[#263D32] font-semibold'
                : step > s.num
                  ? 'bg-[#F2ECE2] text-[#263D32] border-[#263D32]/30'
                  : 'bg-white text-[#5C5954] border-[#263D32]/15'
            }`}
          >
            {s.num}. {isAr ? s.ar : s.en}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-10 items-start">
        {/* Main Interactive Step Workspace */}
        <div className="lg:col-span-8 bg-white/70 border border-[#263D32]/15 p-6 sm:p-8">
          {step === 1 && (
            <div>
              <h2 className="font-editorial text-3xl font-semibold mb-2">
                {isAr ? 'الخطوة ١: اختر أنواع الزهور' : 'Step 1: Choose Your Flower Types'}
              </h2>
              <p className="text-sm text-[#5C5954] mb-6">
                {isAr
                  ? 'يمكنك اختيار نوع واحد أو المزج بين عدة أنواع من الزهور.'
                  : 'Select one focal bloom or combine multiple seasonal varieties.'}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {FLOWER_TYPE_LIST.map((f) => {
                  const active = selectedFlowers.some((s) => s.flower === f.id);
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => toggleFlower(f.id)}
                      className={`p-4 border text-start cursor-pointer transition-colors ${
                        active
                          ? 'border-[#263D32] bg-[#263D32] text-[#FAF7F2]'
                          : 'border-[#263D32]/20 bg-white hover:border-[#263D32]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-sm">
                          {isAr ? f.labelAr : f.labelEn}
                        </span>
                        {active && <Check className="w-4 h-4 text-[#B79A68]" />}
                      </div>
                      <span className="text-xs opacity-80 tabular-nums">
                        {f.pricePerStemSar} {copy.common.sar} / {isAr ? 'ساق' : 'stem'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="font-editorial text-3xl font-semibold mb-2">
                {isAr ? 'الخطوة ٢: حدد عدد السيقان' : 'Step 2: Choose Stem Quantities'}
              </h2>
              <p className="text-sm text-[#5C5954] mb-6">
                {isAr
                  ? 'اضبط عدد كل نوع زهرة لتكوين الحجم المثالي.'
                  : 'Adjust the stem count for each selected flower variety.'}
              </p>
              <div className="space-y-4">
                {selectedFlowers.map((entry) => {
                  const meta = FLOWER_TYPE_LIST.find((f) => f.id === entry.flower);
                  return (
                    <div
                      key={entry.flower}
                      className="p-4 border border-[#263D32]/15 bg-white flex items-center justify-between gap-4"
                    >
                      <div>
                        <div className="font-medium text-sm">
                          {isAr ? meta?.labelAr : meta?.labelEn}
                        </div>
                        <div className="text-xs text-[#5C5954] tabular-nums">
                          {meta?.pricePerStemSar} {copy.common.sar} × {entry.stems} ={' '}
                          {(meta?.pricePerStemSar ?? 15) * entry.stems} {copy.common.sar}
                        </div>
                      </div>
                      <div className="flex items-center border border-[#263D32]/25">
                        <button
                          type="button"
                          onClick={() => updateStems(entry.flower, entry.stems - 1)}
                          aria-label={`Decrease ${entry.flower}`}
                          className="w-9 h-9 flex items-center justify-center hover:bg-[#F2ECE2] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <input
                          type="number"
                          min={1}
                          max={200}
                          value={entry.stems}
                          onChange={(e) =>
                            updateStems(entry.flower, Number(e.target.value) || 1)
                          }
                          aria-label={`${entry.flower} stem count`}
                          className="w-14 text-center text-sm tabular-nums font-semibold focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => updateStems(entry.flower, entry.stems + 1)}
                          aria-label={`Increase ${entry.flower}`}
                          className="w-9 h-9 flex items-center justify-center hover:bg-[#F2ECE2] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 className="font-editorial text-3xl font-semibold mb-2">
                {isAr ? 'الخطوة ٣: اختر لوحة الألوان' : 'Step 3: Choose a Color Palette'}
              </h2>
              <p className="text-sm text-[#5C5954] mb-6">
                {isAr
                  ? 'اختر الدرجة اللونية المتناغمة مع مناسبتك.'
                  : 'Select the tonal harmony for your arrangement.'}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {COLOR_LIST.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setPalette(c.id)}
                    className={`p-4 border flex items-center gap-3 cursor-pointer ${
                      palette === c.id
                        ? 'border-[#263D32] bg-[#F2ECE2] font-semibold'
                        : 'border-[#263D32]/20 bg-white'
                    }`}
                  >
                    <span
                      className="w-5 h-5 rounded-full border border-black/15 shrink-0"
                      style={{ backgroundColor: c.swatchHex }}
                    />
                    <span className="text-sm">{isAr ? c.labelAr : c.labelEn}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-editorial text-3xl font-semibold mb-2">
                  {isAr ? 'الخطوة ٤: أسلوب التنسيق والإناء' : 'Step 4: Choose Arrangement Style & Presentation'}
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ARRANGEMENT_LIST.slice(0, 8).map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => setArrangementStyle(a.id)}
                    className={`p-3.5 border text-start text-sm cursor-pointer ${
                      arrangementStyle === a.id
                        ? 'border-[#263D32] bg-[#263D32] text-[#FAF7F2] font-medium'
                        : 'border-[#263D32]/20 bg-white'
                    }`}
                  >
                    {isAr ? a.labelAr : a.labelEn}
                  </button>
                ))}
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider mb-3">
                  {isAr ? 'طريقة التقديم' : 'Presentation Vessel'}
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {PRESENTATION_OPTIONS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPresentationId(p.id)}
                      className={`p-3 border text-xs text-start cursor-pointer ${
                        presentationId === p.id
                          ? 'border-[#263D32] bg-[#F2ECE2] font-semibold'
                          : 'border-[#263D32]/20 bg-white'
                      }`}
                    >
                      <div>{isAr ? p.labelAr : p.labelEn}</div>
                      <div className="text-[11px] text-[#5C5954] tabular-nums mt-0.5">
                        {p.deltaSar === 0 ? (isAr ? 'مشمول' : 'Included') : `+${p.deltaSar} SAR`}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-6">
              <h2 className="font-editorial text-3xl font-semibold">
                {isAr ? 'الخطوة ٥: التغليف والشريط الحريري' : 'Step 5: Choose Wrapping & Ribbon'}
              </h2>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider mb-3">
                  {isAr ? 'خامة التغليف' : 'Wrapping Paper & Material'}
                </h3>
                <div className="grid sm:grid-cols-3 gap-3">
                  {WRAPPING_OPTIONS.map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => setWrappingId(w.id)}
                      className={`p-3.5 border flex items-center gap-2.5 text-xs text-start cursor-pointer ${
                        wrappingId === w.id
                          ? 'border-[#263D32] bg-[#263D32] text-[#FAF7F2]'
                          : 'border-[#263D32]/20 bg-white'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-black/20 shrink-0"
                        style={{ backgroundColor: w.swatchHex }}
                      />
                      <div>
                        <div className="font-medium">{isAr ? w.labelAr : w.labelEn}</div>
                        <div className="opacity-80 tabular-nums">
                          {w.deltaSar === 0 ? (isAr ? 'مشمول' : 'Included') : `+${w.deltaSar} SAR`}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider mb-3">
                  {isAr ? 'لون الشريط' : 'Ribbon Finish'}
                </h3>
                <div className="flex flex-wrap gap-2.5">
                  {RIBBON_OPTIONS.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setRibbonId(r.id)}
                      className={`px-3.5 py-2 border text-xs inline-flex items-center gap-2 cursor-pointer ${
                        ribbonId === r.id
                          ? 'border-[#263D32] bg-[#F2ECE2] font-semibold'
                          : 'border-[#263D32]/20 bg-white'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/15"
                        style={{ backgroundColor: r.swatchHex }}
                      />
                      <span>{isAr ? r.labelAr : r.labelEn}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 6 && (
            <div>
              <h2 className="font-editorial text-3xl font-semibold mb-2">
                {isAr ? 'الخطوة ٦: أضف الشوكولاتة أو الكيك أو الهدايا' : 'Step 6: Add Chocolates, Cakes, Balloons or Gifts'}
              </h2>
              <p className="text-sm text-[#5C5954] mb-6">
                {isAr
                  ? 'أكمل باقتك المخصصة بهدايا مختارة بعناية.'
                  : 'Pair your custom bouquet with artisanal gifts.'}
              </p>
              <div className="grid sm:grid-cols-2 gap-3">
                {ADDON_CATALOG.map((addon) => {
                  const qty = addons.find((a) => a.addonId === addon.id)?.quantity ?? 0;
                  const addonName = isAr ? addon.nameAr : addon.nameEn;
                  return (
                    <div
                      key={addon.id}
                      className="p-3 border border-[#263D32]/15 bg-white flex items-center gap-3"
                    >
                      <div className="w-12 h-12 shrink-0 bg-[#EFE9DF]">
                        <SmartImage src={addon.image} alt={addonName} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-medium truncate">{addonName}</div>
                        <div className="text-xs text-[#5C5954] tabular-nums">
                          {formatCurrency(addon.priceSar, language)}
                        </div>
                      </div>
                      <div className="flex items-center border border-[#263D32]/20">
                        <button
                          type="button"
                          onClick={() => setAddonQty(addon.id, qty - 1)}
                          className="w-7 h-7 flex items-center justify-center hover:bg-[#F2ECE2] cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-6 text-center text-xs tabular-nums">{qty}</span>
                        <button
                          type="button"
                          onClick={() => setAddonQty(addon.id, qty + 1)}
                          className="w-7 h-7 flex items-center justify-center hover:bg-[#F2ECE2] cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {step === 7 && (
            <div className="space-y-4">
              <h2 className="font-editorial text-3xl font-semibold">
                {isAr ? 'الخطوة ٧: رسالة الإهداء والميزانية المقترحة' : 'Step 7: Greeting Message & Custom Inspiration'}
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#5C5954] mb-1">
                    {isAr ? 'اسم المستلم' : 'Recipient Name'}
                  </label>
                  <input
                    type="text"
                    value={personalMessage.recipientName}
                    onChange={(e) =>
                      setPersonalMessage({ ...personalMessage, recipientName: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-white border border-[#263D32]/20 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#5C5954] mb-1">
                    {isAr ? 'اسم المرسل' : 'Sender Name'}
                  </label>
                  <input
                    type="text"
                    disabled={personalMessage.anonymous}
                    value={personalMessage.anonymous ? '' : personalMessage.senderName}
                    onChange={(e) =>
                      setPersonalMessage({ ...personalMessage, senderName: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-white border border-[#263D32]/20 text-xs"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={personalMessage.anonymous}
                  onChange={(e) =>
                    setPersonalMessage({ ...personalMessage, anonymous: e.target.checked })
                  }
                />
                <span>{isAr ? 'إرسال بدون ذكر الاسم' : 'Send anonymously'}</span>
              </label>

              <div>
                <label className="block text-xs text-[#5C5954] mb-1">
                  {isAr ? 'نص بطاقة الإهداء' : 'Personalized Greeting Message'}
                </label>
                <textarea
                  rows={3}
                  value={personalMessage.message}
                  onChange={(e) =>
                    setPersonalMessage({ ...personalMessage, message: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-white border border-[#263D32]/20 text-xs"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-[#263D32]/10">
                <div>
                  <label className="block text-xs text-[#5C5954] mb-1">
                    {isAr ? 'ميزانية مخصصة (اختياري - بالريال)' : 'Request Custom Budget in SAR (Optional)'}
                  </label>
                  <input
                    type="text"
                    value={customBudgetSar}
                    onChange={(e) => setCustomBudgetSar(e.target.value)}
                    placeholder={isAr ? 'مثال: 450' : 'e.g. 450 (leaves final price for florist confirmation)'}
                    className="w-full px-3 py-2 bg-white border border-[#263D32]/20 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#5C5954] mb-1">
                    {isAr ? 'ملاحظات الإلهام والتنسيق' : 'Inspiration or Floral Notes'}
                  </label>
                  <input
                    type="text"
                    value={inspirationNotes}
                    onChange={(e) => setInspirationNotes(e.target.value)}
                    placeholder={
                      isAr
                        ? 'ملاحظات إضافية — يمكنك إرسال صور مرجعية عبر الواتساب'
                        : 'You can attach reference photos directly once WhatsApp opens'
                    }
                    className="w-full px-3 py-2 bg-white border border-[#263D32]/20 text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 8 && (
            <div className="space-y-4">
              <h2 className="font-editorial text-3xl font-semibold">
                {isAr ? 'الخطوة ٨: مراجعة الباقة والتسعير' : 'Step 8: Review Your Custom Bouquet'}
              </h2>
              <div className="p-5 bg-[#F2ECE2] border border-[#263D32]/15 space-y-2.5 text-sm">
                <p>
                  <strong>{isAr ? 'الزهور:' : 'Blooms:'}</strong>{' '}
                  {selectedFlowers.map((f) => `${f.flower} × ${f.stems}`).join(' · ')}
                </p>
                <p>
                  <strong>{isAr ? 'الألوان:' : 'Palette:'}</strong> {palette}
                </p>
                <p>
                  <strong>{isAr ? 'الأسلوب:' : 'Style:'}</strong> {arrangementStyle} ({presentationId})
                </p>
                <p>
                  <strong>{isAr ? 'التغليف والشريط:' : 'Wrapping & Ribbon:'}</strong>{' '}
                  {wrappingId} · {ribbonId}
                </p>
                <p>
                  <strong>{isAr ? 'السعر التقديري:' : 'Estimated Price:'}</strong>{' '}
                  {estimate.priceToBeConfirmed || estimate.estimatedTotalSar === null
                    ? copy.common.priceTbc
                    : formatCurrency(estimate.estimatedTotalSar, language)}
                </p>
              </div>
              <p className="text-xs text-[#5C5954]">
                {isAr
                  ? 'إذا رغبت بإرسال صور مرجعية لتنسيق مشابه، يمكنك إرسالها يدوياً بعد فتح محادثة الواتساب.'
                  : 'Need to share reference photos? You can attach them manually right after opening WhatsApp.'}
              </p>
            </div>
          )}

          {step === 9 && (
            <div className="space-y-5">
              <h2 className="font-editorial text-3xl font-semibold">
                {isAr ? 'الخطوة ٩: أضف باقتك المخصصة إلى الحقيبة' : 'Step 9: Add Completed Bouquet to Your Bag'}
              </h2>
              <p className="text-sm text-[#5C5954]">
                {isAr
                  ? 'تم تجهيز جميع تفاصيل باقتك المخصصة. يمكنك إضافتها لحقيبة التسوق أو المتابعة مباشرة للطلب عبر الواتساب.'
                  : 'Your bespoke floral specification is ready. Add it to your shopping bag or proceed straight to Guest Checkout.'}
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => handleAddCustomToBag(false)}
                  className="px-7 py-3.5 bg-[#263D32] text-[#FAF7F2] text-xs font-medium uppercase tracking-wider hover:bg-[#1B2C24] inline-flex items-center gap-2 cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{copy.common.addToBag}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleAddCustomToBag(true)}
                  className="px-7 py-3.5 border border-[#263D32] text-[#263D32] text-xs font-medium uppercase tracking-wider hover:bg-[#263D32]/5 inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>{copy.common.proceedCheckout}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </button>
                <a
                  href={directInquiryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3.5 border border-[#B79A68] text-[#252525] text-xs font-medium inline-flex items-center gap-2 hover:bg-[#B79A68]/15"
                >
                  <MessageCircle className="w-4 h-4 text-[#263D32]" />
                  <span>{isAr ? 'استشارة المنسق مع صور مرجعية' : 'Discuss & Send Reference Photos'}</span>
                </a>
              </div>
            </div>
          )}

          {/* Step Navigation Controls */}
          <div className="mt-8 pt-6 border-t border-[#263D32]/12 flex items-center justify-between">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#263D32]/25 text-xs disabled:opacity-40 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
              <span>{isAr ? 'السابق' : 'Previous'}</span>
            </button>

            {step < 9 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(9, s + 1))}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#263D32] text-[#FAF7F2] text-xs font-medium cursor-pointer"
              >
                <span>{isAr ? 'الخطوة التالية' : 'Next Step'}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </button>
            ) : (
              <span className="text-xs text-[#263D32] font-medium">
                {isAr ? 'الخطوة النهائية جاهزة' : 'Ready to add'}
              </span>
            )}
          </div>
        </div>

        {/* Dynamic Arrangement Summary Sidebar */}
        <aside className="lg:col-span-4 bg-[#263D32] text-[#FAF7F2] p-6 sm:p-7 space-y-5 lg:sticky lg:top-24">
          <h3 className="font-editorial text-2xl font-semibold text-[#B79A68]">
            {isAr ? 'ملخص باقتك الفوري' : 'Live Arrangement Summary'}
          </h3>

          <div className="space-y-2.5 text-xs border-b border-[#FAF7F2]/15 pb-4">
            <div className="flex justify-between gap-2">
              <span className="text-[#FAF7F2]/70">{isAr ? 'الزهور:' : 'Blooms:'}</span>
              <span className="text-end">
                {selectedFlowers.map((f) => `${f.flower} (${f.stems})`).join(', ')}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#FAF7F2]/70">{isAr ? 'الألوان:' : 'Palette:'}</span>
              <span>{palette}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#FAF7F2]/70">{isAr ? 'التنسيق:' : 'Style:'}</span>
              <span>{arrangementStyle}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#FAF7F2]/70">{isAr ? 'التغليف:' : 'Wrapping:'}</span>
              <span>{wrappingId}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#FAF7F2]/70">{isAr ? 'الشريط:' : 'Ribbon:'}</span>
              <span>{ribbonId}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#FAF7F2]/70">{isAr ? 'الإضافات:' : 'Add-ons:'}</span>
              <span className="tabular-nums">
                {addons.reduce((s, a) => s + a.quantity, 0)} {isAr ? 'قطعة' : 'items'}
              </span>
            </div>
          </div>

          <div className="space-y-1.5 text-xs tabular-nums">
            {estimate.priceToBeConfirmed || estimate.estimatedTotalSar === null ? (
              <div className="p-3 bg-[#1B2C24] border border-[#B79A68]/30 text-[#B79A68]">
                {copy.common.priceTbc}
              </div>
            ) : (
              <>
                <div className="flex justify-between">
                  <span className="text-[#FAF7F2]/70">{isAr ? 'الزهور:' : 'Stems subtotal:'}</span>
                  <span>{formatCurrency(estimate.flowersSubtotalSar, language)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#FAF7F2]/70">{isAr ? 'التنسيق والتغليف:' : 'Atelier styling & wrap:'}</span>
                  <span>{formatCurrency(estimate.stylingSar, language)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#FAF7F2]/70">{isAr ? 'الإضافات:' : 'Gifts & add-ons:'}</span>
                  <span>{formatCurrency(estimate.addonsSar, language)}</span>
                </div>
                <div className="flex justify-between text-base font-semibold pt-2 border-t border-[#FAF7F2]/15 text-[#B79A68]">
                  <span>{isAr ? 'التقدير الفوري:' : 'Estimated Total:'}</span>
                  <span>{formatCurrency(estimate.estimatedTotalSar, language)}</span>
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => handleAddCustomToBag(false)}
            className="w-full py-3 bg-[#B79A68] text-[#1B2C24] text-xs font-semibold uppercase tracking-wider hover:bg-[#C8AD7E] cursor-pointer"
          >
            {copy.common.addToBag}
          </button>
        </aside>
      </div>
    </div>
  );
}
