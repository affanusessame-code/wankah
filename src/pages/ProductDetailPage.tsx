import {
  Check,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  ZoomIn,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { SmartImage } from '../components/SmartImage';
import { InstallmentWidgets } from '../components/PaymentMarks';
import { BUSINESS_CONFIG } from '../config/business';
import {
  ADDON_CATALOG,
  CATALOG_PRODUCTS,
  COLOR_LIST,
  PRESENTATION_OPTIONS,
  RIBBON_OPTIONS,
  SIZE_OPTIONS,
  WRAPPING_OPTIONS,
} from '../data/catalog';
import { UI_COPY } from '../data/translations';
import { useWanzahStore } from '../store/useStore';
import type {
  ColorTone,
  PersonalMessageData,
  PresentationId,
  ProductSizeId,
  RibbonId,
  SelectedAddon,
  WrappingId,
} from '../types/floral';
import {
  calculateAddonsTotalSar,
  calculateCustomizationDeltaSar,
  formatCurrency,
} from '../utils/pricing';

export function ProductDetailPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const {
    language,
    cart,
    addToCart,
    updateCartItem,
    setCartDrawerOpen,
    recordRecentlyViewed,
  } = useWanzahStore();

  const product = CATALOG_PRODUCTS.find((p) => p.id === id);
  const editCartItemId = searchParams.get('editCartItemId');
  const editingCartItem = editCartItemId
    ? cart.find((c) => c.cartItemId === editCartItemId)
    : undefined;

  const isAr = language === 'ar';
  const copy = UI_COPY[language];

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  const [sizeId, setSizeId] = useState<ProductSizeId>(
    editingCartItem?.customization.sizeId ?? product?.availableSizes[0] ?? 'classic',
  );
  const [stemCount, setStemCount] = useState<number | 'custom'>(
    editingCartItem?.customization.stemCount ?? product?.availableStemCounts[0] ?? 12,
  );
  const [customStemCount, setCustomStemCount] = useState<number>(
    editingCartItem?.customization.customStemCount ?? 30,
  );
  const [color, setColor] = useState<ColorTone>(
    editingCartItem?.customization.color ?? product?.colors[0] ?? 'Pink',
  );
  const [wrappingId, setWrappingId] = useState<WrappingId>(
    editingCartItem?.customization.wrappingId ?? product?.availableWrappings[0] ?? 'classic-ivory',
  );
  const [ribbonId, setRibbonId] = useState<RibbonId>(
    editingCartItem?.customization.ribbonId ?? product?.availableRibbons[0] ?? 'champagne-gold',
  );
  const [presentationId, setPresentationId] = useState<PresentationId>(
    editingCartItem?.customization.presentationId ?? product?.compatiblePresentations[0] ?? 'hand-tied',
  );
  const [addons, setAddons] = useState<SelectedAddon[]>(editingCartItem?.addons ?? []);
  const [quantity, setQuantity] = useState(editingCartItem?.quantity ?? 1);
  const [personalMessage, setPersonalMessage] = useState<PersonalMessageData>(
    editingCartItem?.personalMessage ?? {
      recipientName: '',
      message: '',
      senderName: '',
      anonymous: false,
      cardLanguage: language,
      specialInstructions: '',
    },
  );
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (product) {
      recordRecentlyViewed(product.id);
      setActiveImageIdx(0);
      if (!editingCartItem) {
        setSizeId(product.availableSizes[0]);
        setStemCount(product.availableStemCounts[0] ?? 12);
        setColor(product.colors[0]);
        setWrappingId(product.availableWrappings[0]);
        setRibbonId(product.availableRibbons[0]);
        setPresentationId(product.compatiblePresentations[0]);
        setAddons([]);
        setQuantity(1);
      }
    }
  }, [product?.id]);

  const customizationPricing = useMemo(() => {
    if (!product) return { deltaSar: 0, priceToBeConfirmed: false };
    return calculateCustomizationDeltaSar(product, {
      sizeId,
      stemCount,
      customStemCount,
      color,
      wrappingId,
      ribbonId,
      presentationId,
    });
  }, [product, sizeId, stemCount, customStemCount, color, wrappingId, ribbonId, presentationId]);

  const addonsTotalSar = useMemo(() => calculateAddonsTotalSar(addons), [addons]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return CATALOG_PRODUCTS.filter(
      (p) =>
        p.id !== product.id &&
        (p.occasions.some((o) => product.occasions.includes(o)) ||
          p.flowerTypes.some((f) => product.flowerTypes.includes(f))),
    ).slice(0, 3);
  }, [product]);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-24 text-center">
        <h1 className="font-editorial text-4xl font-semibold mb-4">
          {isAr ? 'التنسيق غير متوفر' : 'Arrangement Not Found'}
        </h1>
        <Link
          to="/shop"
          className="inline-block px-6 py-3 bg-[#263D32] text-[#FAF7F2] text-xs font-medium"
        >
          {copy.common.continueShopping}
        </Link>
      </div>
    );
  }

  const name = isAr ? product.nameAr : product.nameEn;
  const unitPriceSar = product.basePriceSar + customizationPricing.deltaSar + addonsTotalSar;
  const totalPriceSar = unitPriceSar * quantity;

  const setAddonQty = (addonId: string, nextQty: number) => {
    setAddons((prev) => {
      if (nextQty <= 0) return prev.filter((a) => a.addonId !== addonId);
      const exists = prev.find((a) => a.addonId === addonId);
      if (exists) return prev.map((a) => (a.addonId === addonId ? { ...a, quantity: nextQty } : a));
      return [...prev, { addonId, quantity: nextQty }];
    });
  };

  const buildCartPayload = () => ({
    kind: 'catalog' as const,
    productId: product.id,
    sku: product.sku,
    nameEn: product.nameEn,
    nameAr: product.nameAr,
    image: product.images[0],
    productUrlPath: `/product/${product.id}`,
    basePriceSar: product.basePriceSar,
    quantity,
    customization: {
      sizeId,
      stemCount,
      customStemCount: stemCount === 'custom' ? customStemCount : undefined,
      color,
      wrappingId,
      ribbonId,
      presentationId,
    },
    addons,
    personalMessage,
  });

  const handleAddToBag = () => {
    if (editingCartItem) {
      updateCartItem(editingCartItem.cartItemId, buildCartPayload());
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
      setCartDrawerOpen(true);
      return;
    }
    addToCart(buildCartPayload());
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
    setCartDrawerOpen(true);
  };

  const handleOrderNowWhatsApp = () => {
    if (editingCartItem) {
      updateCartItem(editingCartItem.cartItemId, buildCartPayload());
    } else {
      addToCart(buildCartPayload());
    }
    navigate('/checkout');
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-10 pb-[calc(8.5rem+env(safe-area-inset-bottom,0px))] md:pb-16">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-[#5C5954] mb-4 sm:mb-6 flex items-center gap-2">
        <Link to="/" className="hover:text-[#263D32]">
          {copy.nav.home}
        </Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-[#263D32]">
          {copy.nav.shop}
        </Link>
        <span>/</span>
        <span className="text-[#252525] truncate">{name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
        {/* Sticky Image Gallery */}
        <div className="min-w-0 lg:col-span-6 lg:sticky lg:top-24 space-y-4">
          <div className="relative aspect-[4/5] bg-[#1B1F1D] overflow-hidden group border border-[#263D32]/12">
            <SmartImage
              src={product.images[activeImageIdx] ?? product.images[0]}
              alt={name}
              loading="eager"
              fetchPriority="high"
              sizes="(max-width: 1023px) 100vw, 660px"
              className="w-full h-full object-cover object-center transition-transform duration-500 md:group-hover:scale-105"
            />
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              aria-label={isAr ? 'تكبير الصورة' : 'Zoom product image'}
              className="absolute bottom-3 end-3 sm:bottom-4 sm:end-4 min-h-[38px] px-3 py-2 bg-[#FAF7F2]/95 text-[#252525] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-white cursor-pointer"
            >
              <ZoomIn className="w-4 h-4" />
              <span>{isAr ? 'تكبير' : 'Zoom'}</span>
            </button>
          </div>

          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
              {product.images.map((img, i) => (
                <button
                  key={img + i}
                  type="button"
                  onClick={() => setActiveImageIdx(i)}
                  className={`aspect-[4/5] overflow-hidden bg-[#1B1F1D] border cursor-pointer ${
                    activeImageIdx === i ? 'border-[#263D32] ring-1 ring-[#263D32]' : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <SmartImage src={img} alt={`${name} ${i + 1}`} sizes="(max-width: 639px) 25vw, 150px" />
                </button>
              ))}
            </div>
          )}

          {/* Details & Care */}
          <div className="pt-6 border-t border-[#263D32]/12 grid sm:grid-cols-2 gap-6 text-xs text-[#5C5954]">
            <div>
              <h3 className="font-semibold text-[#252525] mb-1.5">
                {isAr ? 'مكونات التنسيق' : 'Floral Composition'}
              </h3>
              <p className="leading-relaxed">
                {isAr ? product.compositionAr : product.compositionEn}
              </p>
              <p className="mt-2">
                <strong className="text-[#252525]">
                  {isAr ? 'الأبعاد:' : 'Dimensions:'}
                </strong>{' '}
                {isAr ? product.dimensionsAr : product.dimensionsEn}
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-[#252525] mb-1.5">
                {isAr ? 'تعليمات العناية والتوصيل' : 'Care & Abha Delivery'}
              </h3>
              <p className="leading-relaxed">
                {isAr ? product.careInstructionsAr : product.careInstructionsEn}
              </p>
              <p className="mt-2 text-[#263D32]">
                {isAr
                  ? `توصيل مجاني داخل أبها للطلبات فوق ${BUSINESS_CONFIG.currency.freeDeliveryThresholdSar} ر.س`
                  : `Complimentary delivery in Abha above ${BUSINESS_CONFIG.currency.freeDeliveryThresholdSar} SAR`}
              </p>
            </div>
          </div>
        </div>

        {/* Contiguous Customization & Purchase Module */}
        <div className="min-w-0 lg:col-span-6 space-y-8">
          <div className="pb-6 border-b border-[#263D32]/12">
            <div className="flex items-center justify-between gap-2 text-xs text-[#5C5954] mb-2">
              <span>
                {product.sku} · {product.arrangement}
              </span>
              <span className="text-[#263D32] font-medium">
                {product.availability === 'in_stock'
                  ? copy.common.inStock
                  : product.availability === 'seasonal'
                    ? copy.common.seasonal
                    : copy.common.madeToOrder}
              </span>
            </div>
            <h1 className="font-editorial text-4xl font-semibold text-[#252525] mb-3">
              {name}
            </h1>
            <p className="text-sm text-[#5C5954] leading-relaxed mb-4">
              {isAr ? product.descriptionAr : product.descriptionEn}
            </p>
            <div className="flex items-baseline gap-3 tabular-nums">
              <span className="text-2xl font-semibold text-[#263D32]">
                {customizationPricing.priceToBeConfirmed
                  ? copy.common.priceTbc
                  : formatCurrency(totalPriceSar, language)}
              </span>
              <span className="text-xs text-[#5C5954]">
                ({isAr ? 'السعر الأساسي' : 'Base'}: {formatCurrency(product.basePriceSar, language)})
              </span>
            </div>

            <InstallmentWidgets
              totalSar={totalPriceSar}
              language={language}
              priceToBeConfirmed={customizationPricing.priceToBeConfirmed}
            />
          </div>

          {/* 1. Size */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#252525] mb-2.5">
              {isAr ? '١. حجم الباقة' : '1. Bouquet Size'}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {SIZE_OPTIONS.filter((s) => product.availableSizes.includes(s.id)).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSizeId(s.id)}
                  className={`px-3 py-2.5 border text-xs text-start cursor-pointer transition-colors ${
                    sizeId === s.id
                      ? 'border-[#263D32] bg-[#263D32] text-[#FAF7F2]'
                      : 'border-[#263D32]/20 bg-white hover:border-[#263D32]'
                  }`}
                >
                  <div className="font-medium">{isAr ? s.labelAr : s.labelEn}</div>
                  <div className="text-[11px] opacity-80 tabular-nums">
                    {s.deltaSar === 0 ? (isAr ? 'مشمول' : 'Included') : `+${s.deltaSar} SAR`}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* 2. Stem Count */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#252525] mb-2.5">
              {isAr ? '٢. عدد الزهور' : '2. Flower Quantity'}
            </label>
            <div className="flex flex-wrap gap-2">
              {product.availableStemCounts.map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => setStemCount(count)}
                  className={`px-4 py-2 border text-xs tabular-nums cursor-pointer ${
                    stemCount === count
                      ? 'border-[#263D32] bg-[#263D32] text-[#FAF7F2]'
                      : 'border-[#263D32]/20 bg-white hover:border-[#263D32]'
                  }`}
                >
                  {count} {isAr ? 'زهرة' : 'flowers'}
                </button>
              ))}
              {product.allowsCustomStemCount && (
                <button
                  type="button"
                  onClick={() => setStemCount('custom')}
                  className={`px-4 py-2 border text-xs cursor-pointer ${
                    stemCount === 'custom'
                      ? 'border-[#263D32] bg-[#263D32] text-[#FAF7F2]'
                      : 'border-[#263D32]/20 bg-white hover:border-[#263D32]'
                  }`}
                >
                  {isAr ? 'عدد مخصص' : 'Custom quantity'}
                </button>
              )}
            </div>
            {stemCount === 'custom' && (
              <div className="mt-3 flex items-center gap-3">
                <label htmlFor="custom-stem-input" className="text-xs text-[#5C5954]">
                  {isAr ? 'أدخل العدد المطلوب:' : 'Desired stem count:'}
                </label>
                <input
                  id="custom-stem-input"
                  type="number"
                  min={1}
                  max={500}
                  value={customStemCount}
                  onChange={(e) => setCustomStemCount(Number(e.target.value))}
                  className="w-24 px-3 py-1.5 bg-white border border-[#263D32]/20 text-xs tabular-nums"
                />
              </div>
            )}
          </div>

          {/* 3. Flower Color Swatches */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#252525] mb-2.5">
              {isAr ? '٣. لون الزهور' : '3. Flower Color'} —{' '}
              <span className="font-normal text-[#5C5954]">{color}</span>
            </label>
            <div className="flex flex-wrap gap-3">
              {COLOR_LIST.filter((c) => product.colors.includes(c.id)).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setColor(c.id)}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 border text-xs cursor-pointer ${
                    color === c.id
                      ? 'border-[#263D32] bg-[#F2ECE2] font-semibold'
                      : 'border-[#263D32]/20 bg-white'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-black/15"
                    style={{ backgroundColor: c.swatchHex }}
                  />
                  <span>{isAr ? c.labelAr : c.labelEn}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 4. Wrapping Style */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#252525] mb-2.5">
              {isAr ? '٤. أسلوب التغليف' : '4. Wrapping Style'}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {WRAPPING_OPTIONS.filter((w) => product.availableWrappings.includes(w.id)).map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setWrappingId(w.id)}
                  className={`px-3 py-2 border text-xs flex items-center gap-2 text-start cursor-pointer ${
                    wrappingId === w.id
                      ? 'border-[#263D32] bg-[#263D32] text-[#FAF7F2]'
                      : 'border-[#263D32]/20 bg-white hover:border-[#263D32]'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
                    style={{ backgroundColor: w.swatchHex }}
                  />
                  <div className="min-w-0">
                    <div className="truncate font-medium">
                      {isAr ? w.labelAr : w.labelEn}
                    </div>
                    <div className="text-[10px] opacity-80 tabular-nums">
                      {w.deltaSar === 0 ? (isAr ? 'مشمول' : 'Included') : `+${w.deltaSar} SAR`}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* 5. Ribbon & Presentation */}
          <div className="grid sm:grid-cols-2 gap-6 min-w-0">
            <div className="min-w-0">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#252525] mb-2.5">
                {isAr ? '٥. لون الشريط' : '5. Ribbon Color'}
              </label>
              <div className="flex flex-wrap gap-2">
                {RIBBON_OPTIONS.filter((r) => product.availableRibbons.includes(r.id)).map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRibbonId(r.id)}
                    className={`inline-flex items-center gap-1.5 min-h-[38px] px-2.5 py-1.5 border text-xs cursor-pointer ${
                      ribbonId === r.id
                        ? 'border-[#263D32] bg-[#F2ECE2] font-semibold'
                        : 'border-[#263D32]/20 bg-white'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-black/15"
                      style={{ backgroundColor: r.swatchHex }}
                    />
                    <span>{isAr ? r.labelAr : r.labelEn}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="min-w-0">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#252525] mb-2.5">
                {isAr ? '٦. طريقة التقديم' : '6. Presentation'}
              </label>
              <div className="grid grid-cols-2 gap-2 min-w-0">
                {PRESENTATION_OPTIONS.filter((p) =>
                  product.compatiblePresentations.includes(p.id),
                ).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPresentationId(p.id)}
                    className={`min-w-0 px-3 py-2 border text-xs text-start cursor-pointer ${
                      presentationId === p.id
                        ? 'border-[#263D32] bg-[#263D32] text-[#FAF7F2]'
                        : 'border-[#263D32]/20 bg-white'
                    }`}
                  >
                    <div className="truncate font-medium">
                      {isAr ? p.labelAr : p.labelEn}
                    </div>
                    <div className="text-[10px] opacity-80 tabular-nums">
                      {p.deltaSar === 0 ? (isAr ? 'مشمول' : 'Included') : `+${p.deltaSar} SAR`}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 7. Optional Add-ons */}
          <div className="pt-4 border-t border-[#263D32]/12 min-w-0">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#252525] mb-3">
              {isAr ? '٧. إضافات وهدايا اختيارية' : '7. Optional Luxury Add-Ons'}
            </h2>
            <div className="grid sm:grid-cols-2 gap-3 min-w-0">
              {ADDON_CATALOG.map((addon) => {
                const selectedQty =
                  addons.find((a) => a.addonId === addon.id)?.quantity ?? 0;
                const addonName = isAr ? addon.nameAr : addon.nameEn;

                return (
                  <div
                    key={addon.id}
                    className={`min-w-0 p-3 border flex items-center gap-3 ${
                      selectedQty > 0
                        ? 'border-[#263D32] bg-[#F2ECE2]/60'
                        : 'border-[#263D32]/15 bg-white'
                    }`}
                  >
                    <div className="w-12 h-12 shrink-0 bg-[#EFE9DF] overflow-hidden">
                      <SmartImage src={addon.image} alt={addonName} sizes="48px" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-medium text-[#252525] truncate">
                        {addonName}
                      </div>
                      <div className="text-xs text-[#5C5954] tabular-nums">
                        {formatCurrency(addon.priceSar, language)}
                      </div>
                    </div>
                    <div className="flex items-center border border-[#263D32]/20 bg-[#FAF7F2]">
                      <button
                        type="button"
                        onClick={() => setAddonQty(addon.id, selectedQty - 1)}
                        aria-label={`${isAr ? 'إنقاص' : 'Decrease'} ${addonName}`}
                        className="w-7 h-7 flex items-center justify-center hover:bg-[#F2ECE2] cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-6 text-center text-xs tabular-nums">
                        {selectedQty}
                      </span>
                      <button
                        type="button"
                        onClick={() => setAddonQty(addon.id, selectedQty + 1)}
                        aria-label={`${isAr ? 'زيادة' : 'Increase'} ${addonName}`}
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

          {/* 8. Personal Greeting Card & Special Instructions */}
          <div className="pt-4 border-t border-[#263D32]/12 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#252525]">
              {isAr ? '٨. بطاقة الإهداء والتعليمات الخاصة' : '8. Personal Greeting Card & Instructions'}
            </h2>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="card-recipient" className="block text-xs text-[#5C5954] mb-1">
                  {isAr ? 'اسم المستلم (اختياري)' : 'Recipient Name (Optional)'}
                </label>
                <input
                  id="card-recipient"
                  type="text"
                  value={personalMessage.recipientName}
                  onChange={(e) =>
                    setPersonalMessage({ ...personalMessage, recipientName: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-white border border-[#263D32]/20 text-xs"
                />
              </div>

              <div>
                <label htmlFor="card-sender" className="block text-xs text-[#5C5954] mb-1">
                  {isAr ? 'اسم المرسل' : 'Sender Name'}
                </label>
                <input
                  id="card-sender"
                  type="text"
                  disabled={personalMessage.anonymous}
                  value={personalMessage.anonymous ? '' : personalMessage.senderName}
                  onChange={(e) =>
                    setPersonalMessage({ ...personalMessage, senderName: e.target.value })
                  }
                  placeholder={personalMessage.anonymous ? (isAr ? 'إهداء مجهول' : 'Anonymous') : ''}
                  className="w-full px-3 py-2 bg-white border border-[#263D32]/20 text-xs disabled:bg-[#F2ECE2]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={personalMessage.anonymous}
                  onChange={(e) =>
                    setPersonalMessage({ ...personalMessage, anonymous: e.target.checked })
                  }
                />
                <span>{isAr ? 'إرسال بدون ذكر اسم المرسل' : 'Send anonymously'}</span>
              </label>

              <div className="flex items-center gap-2">
                <span className="text-[#5C5954]">
                  {isAr ? 'لغة البطاقة:' : 'Card language:'}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setPersonalMessage({ ...personalMessage, cardLanguage: 'en' })
                  }
                  className={`px-2.5 py-1 border cursor-pointer ${
                    personalMessage.cardLanguage === 'en'
                      ? 'border-[#263D32] bg-[#263D32] text-[#FAF7F2]'
                      : 'border-[#263D32]/20 bg-white'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setPersonalMessage({ ...personalMessage, cardLanguage: 'ar' })
                  }
                  className={`px-2.5 py-1 border cursor-pointer ${
                    personalMessage.cardLanguage === 'ar'
                      ? 'border-[#263D32] bg-[#263D32] text-[#FAF7F2]'
                      : 'border-[#263D32]/20 bg-white'
                  }`}
                >
                  العربية
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="card-message" className="block text-xs text-[#5C5954] mb-1">
                {isAr ? 'نص رسالة الإهداء' : 'Personal Greeting Card Message'}
              </label>
              <textarea
                id="card-message"
                rows={3}
                value={personalMessage.message}
                onChange={(e) =>
                  setPersonalMessage({ ...personalMessage, message: e.target.value })
                }
                placeholder={
                  isAr ? 'اكتب رسالتك الدافئة هنا...' : 'Write your heartfelt message here...'
                }
                className="w-full px-3 py-2 bg-white border border-[#263D32]/20 text-xs"
              />
            </div>

            <div>
              <label htmlFor="special-instr" className="block text-xs text-[#5C5954] mb-1">
                {isAr ? 'تعليمات خاصة لمنسق الزهور' : 'Special Floral Instructions'}
              </label>
              <input
                id="special-instr"
                type="text"
                value={personalMessage.specialInstructions}
                onChange={(e) =>
                  setPersonalMessage({
                    ...personalMessage,
                    specialInstructions: e.target.value,
                  })
                }
                placeholder={
                  isAr
                    ? 'مثال: تفضيل ورود متفتحة، أو إضافة أوراق يوكاليبتوس أكثر...'
                    : 'e.g. Prefer deep-red buds, extra eucalyptus greenery...'
                }
                className="w-full px-3 py-2 bg-white border border-[#263D32]/20 text-xs"
              />
            </div>
          </div>

          {/* Quantity & Primary Purchase Actions */}
          <div className="pt-6 border-t border-[#263D32]/15 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-xs font-medium">{isAr ? 'الكمية:' : 'Quantity:'}</span>
                <div className="flex items-center border border-[#263D32]/25 bg-white">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label={isAr ? 'إنقاص الكمية' : 'Decrease quantity'}
                    className="w-9 h-9 flex items-center justify-center hover:bg-[#F2ECE2] cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label={isAr ? 'زيادة الكمية' : 'Increase quantity'}
                    className="w-9 h-9 flex items-center justify-center hover:bg-[#F2ECE2] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="text-end tabular-nums">
                <span className="block text-[11px] text-[#5C5954]">
                  {isAr ? 'الإجمالي المخصص' : 'Configured Total'}
                </span>
                <span className="text-xl font-semibold text-[#263D32]">
                  {customizationPricing.priceToBeConfirmed
                    ? copy.common.priceTbc
                    : formatCurrency(totalPriceSar, language)}
                </span>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleAddToBag}
                className="py-3.5 px-6 bg-[#263D32] text-[#FAF7F2] text-xs font-medium tracking-wider uppercase hover:bg-[#1B2C24] flex items-center justify-center gap-2 cursor-pointer"
              >
                {savedNotice ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
                <span>
                  {editingCartItem
                    ? isAr
                      ? 'حفظ التعديلات'
                      : 'Save Changes to Bag'
                    : copy.common.addToBag}
                </span>
              </button>

              <button
                type="button"
                onClick={handleOrderNowWhatsApp}
                className="py-3.5 px-6 border border-[#263D32] text-[#263D32] text-xs font-medium tracking-wider uppercase hover:bg-[#263D32]/5 flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{copy.common.orderNowWhatsApp}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Frequently Bought Together / Related */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 pt-14 border-t border-[#263D32]/12">
          <h2 className="font-editorial text-3xl font-semibold text-[#252525] mb-8">
            {isAr ? 'تنسيقات مقترحة قد تعجبك' : 'Related & Complementary Arrangements'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Sticky Mobile Purchase Bar */}
      <div className="md:hidden fixed sticky-above-nav inset-x-0 z-30 bg-[#FAF7F2]/98 border-t border-[#263D32]/20 px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="tabular-nums min-w-0">
          <span className="block text-[10px] text-[#5C5954] truncate">{name}</span>
          <span className="text-sm font-semibold text-[#263D32]">
            {customizationPricing.priceToBeConfirmed
              ? copy.common.priceTbc
              : formatCurrency(totalPriceSar, language)}
          </span>
        </div>
        <button
          type="button"
          onClick={handleAddToBag}
          className="min-h-[42px] px-5 py-2.5 bg-[#263D32] text-[#FAF7F2] text-xs font-medium shrink-0 cursor-pointer"
        >
          {copy.common.addToBag}
        </button>
      </div>

      {/* Image Zoom Lightbox */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-6"
          role="dialog"
          aria-modal="true"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label={isAr ? 'إغلاق التكبير' : 'Close zoom'}
            className="absolute top-6 end-6 p-2 bg-white/10 text-white hover:bg-white/20"
          >
            <X className="w-6 h-6" />
          </button>
          <div
            className="max-w-xl w-full aspect-[4/5] bg-[#181818]"
            onClick={(e) => e.stopPropagation()}
          >
            <SmartImage
              src={product.images[activeImageIdx] ?? product.images[0]}
              alt={name}
              className="w-full h-full object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
