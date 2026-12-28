import { BUSINESS_CONFIG } from '../config/business.ts';
import {
  ADDON_CATALOG,
  CATALOG_PRODUCTS,
  FLOWER_TYPE_LIST,
  PRESENTATION_OPTIONS,
  RIBBON_OPTIONS,
  SIZE_OPTIONS,
  WRAPPING_OPTIONS,
} from '../data/catalog.ts';
import type {
  CartItem,
  CheckoutFormState,
  CheckoutPaymentMethod,
  DeliveryMethod,
  DirectPaymentMethodId,
  InstallmentPlan,
  Language,
  OnlinePaymentMethodId,
  PaymentReceipt,
  SelectedAddon,
} from '../types/floral.ts';
import { calculateCartItemTotals, calculateCartSummary } from './pricing.ts';

export const DIRECT_PAYMENT_METHOD_IDS: DirectPaymentMethodId[] = [
  'whatsapp-concierge',
  'payment-link',
  'bank-transfer',
  'stc-pay-direct',
  'pay-on-pickup',
  'cash-on-delivery',
];

export function isDirectPaymentMethod(
  method: CheckoutPaymentMethod,
): method is DirectPaymentMethodId {
  return DIRECT_PAYMENT_METHOD_IDS.includes(method as DirectPaymentMethodId);
}

export function isSafePaymentLinkUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function roundSar2(amount: number): number {
  return Math.round(amount * 100) / 100;
}

export function formatSarExact(amount: number, lang: Language): string {
  const fixed = roundSar2(amount);
  const formatted = Number.isInteger(fixed)
    ? fixed.toLocaleString('en-US')
    : fixed.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
  return lang === 'ar'
    ? `${formatted} ${BUSINESS_CONFIG.currency.labelAr}`
    : `${formatted} ${BUSINESS_CONFIG.currency.labelEn}`;
}

export function calculateInstallmentPlan(totalSar: number, parts: 3 | 4): InstallmentPlan {
  const safeCents = Math.max(0, Math.round(totalSar * 100));
  const baseCents = Math.floor(safeCents / parts);
  const remainderCents = safeCents - baseCents * parts;

  const enLabels3 = ['Today', 'In 30 days', 'In 60 days'];
  const arLabels3 = ['اليوم', 'بعد ٣٠ يوماً', 'بعد ٦٠ يوماً'];
  const enLabels4 = ['Today', 'Month 1', 'Month 2', 'Month 3'];
  const arLabels4 = ['اليوم', 'الشهر ١', 'الشهر ٢', 'الشهر ٣'];

  const schedule = Array.from({ length: parts }, (_, idx) => {
    // Distribute any remaining 1-halala rounding difference on the final installment
    const cents = idx === parts - 1 ? baseCents + remainderCents : baseCents;
    return {
      index: idx + 1,
      labelEn: parts === 3 ? enLabels3[idx] : enLabels4[idx],
      labelAr: parts === 3 ? arLabels3[idx] : arLabels4[idx],
      amountSar: cents / 100,
    };
  });

  return {
    parts,
    perInstallmentSar: schedule[0]?.amountSar ?? 0,
    schedule,
  };
}

export function getPaymentMethodEligibility(
  method: CheckoutPaymentMethod,
  totalSar: number,
  hasPriceToBeConfirmed: boolean,
  options?: {
    deliveryMethod?: DeliveryMethod;
    areaId?: string;
  },
): {
  eligible: boolean;
  reasonEn?: string;
  reasonAr?: string;
} {
  if (isDirectPaymentMethod(method)) {
    const directMeta = BUSINESS_CONFIG.directPayments.methods.find((m) => m.id === method);
    if (!directMeta || !directMeta.enabled) {
      return {
        eligible: false,
        reasonEn: 'This payment option is currently unavailable.',
        reasonAr: 'طريقة الدفع هذه غير متاحة حالياً.',
      };
    }

    if (
      method === 'cash-on-delivery' &&
      options?.deliveryMethod &&
      options.deliveryMethod !== 'store-pickup' &&
      options.areaId &&
      !BUSINESS_CONFIG.directPayments.cashOnDelivery.allowedAreaIds.includes(options.areaId)
    ) {
      return {
        eligible: false,
        reasonEn: 'Available only for local Al Mahalah & Abha City delivery.',
        reasonAr: 'متاح فقط لطلبات التوصيل داخل المحالة ومدينة أبها.',
      };
    }

    if (method === 'cash-on-delivery' && options?.deliveryMethod === 'store-pickup') {
      return {
        eligible: false,
        reasonEn: 'Choose Pay on Pickup for boutique collection.',
        reasonAr: 'اختر «الدفع عند الاستلام من البوتيك» لاستلام الطلب من المحالة.',
      };
    }

    return { eligible: true };
  }

  if (hasPriceToBeConfirmed) {
    return {
      eligible: false,
      reasonEn:
        'Custom-quoted arrangements require florist confirmation on WhatsApp before online payment.',
      reasonAr:
        'الباقات ذات السعر المخصص تتطلب تأكيد السعر عبر واتساب قبل الدفع الإلكتروني.',
    };
  }

  const meta = BUSINESS_CONFIG.paymentGateways.methods.find((m) => m.id === method);
  if (!meta || !meta.enabled) {
    return {
      eligible: false,
      reasonEn: 'This payment method is currently unavailable.',
      reasonAr: 'وسيلة الدفع هذه غير متاحة حالياً.',
    };
  }

  if (totalSar < meta.minSar) {
    return {
      eligible: false,
      reasonEn: `Available for orders from ${meta.minSar} SAR.`,
      reasonAr: `متاح للطلبات بدءاً من ${meta.minSar} ر.س.`,
    };
  }

  if (totalSar > meta.maxSar) {
    return {
      eligible: false,
      reasonEn: `Order limit for ${meta.nameEn} is ${meta.maxSar.toLocaleString('en-US')} SAR.`,
      reasonAr: `الحد الأقصى لخدمة ${meta.nameAr} هو ${meta.maxSar.toLocaleString('en-US')} ر.س.`,
    };
  }

  return { eligible: true };
}

export function getPaymentMethodDisplayName(
  method: CheckoutPaymentMethod,
  lang: Language,
): string {
  if (isDirectPaymentMethod(method)) {
    const directMeta = BUSINESS_CONFIG.directPayments.methods.find((m) => m.id === method);
    if (directMeta) {
      return lang === 'ar' ? directMeta.nameAr : directMeta.nameEn;
    }
    return lang === 'ar' ? 'الدفع عند التأكيد عبر واتساب' : 'WhatsApp Concierge Confirmation';
  }
  const meta = BUSINESS_CONFIG.paymentGateways.methods.find((m) => m.id === method);
  if (!meta) return method;
  return lang === 'ar' ? meta.nameAr : meta.nameEn;
}

export interface ServerCartValidationResult {
  valid: boolean;
  error?: string;
  normalizedItems: CartItem[];
  summary: ReturnType<typeof calculateCartSummary>;
}

const VALID_DELIVERY_METHODS: DeliveryMethod[] = [
  'home-delivery',
  'store-pickup',
  'scheduled-delivery',
  'same-day-request',
  'midnight-surprise-request',
];

export function recalculateAuthoritativeOrder(params: {
  rawItems: unknown;
  deliveryMethod: unknown;
  areaId: unknown;
  discountCode?: unknown;
}): ServerCartValidationResult {
  const emptySummary = calculateCartSummary({
    items: [],
    deliveryMethod: 'home-delivery',
    areaId: BUSINESS_CONFIG.deliveryAreas[0].id,
  });

  if (!Array.isArray(params.rawItems) || params.rawItems.length === 0 || params.rawItems.length > 50) {
    return {
      valid: false,
      error: 'Order must contain between 1 and 50 items.',
      normalizedItems: [],
      summary: emptySummary,
    };
  }

  const deliveryMethod = VALID_DELIVERY_METHODS.includes(params.deliveryMethod as DeliveryMethod)
    ? (params.deliveryMethod as DeliveryMethod)
    : 'home-delivery';

  const area =
    BUSINESS_CONFIG.deliveryAreas.find((a) => a.id === params.areaId) ??
    BUSINESS_CONFIG.deliveryAreas[0];

  const normalizedItems: CartItem[] = [];

  for (const raw of params.rawItems) {
    if (!raw || typeof raw !== 'object') {
      return { valid: false, error: 'Invalid cart item payload.', normalizedItems: [], summary: emptySummary };
    }
    const item = raw as Partial<CartItem>;
    const quantity = typeof item.quantity === 'number' && Number.isInteger(item.quantity) ? item.quantity : 0;
    if (quantity < 1 || quantity > 50) {
      return { valid: false, error: 'Item quantity must be an integer between 1 and 50.', normalizedItems: [], summary: emptySummary };
    }

    const customization = item.customization;
    if (!customization || typeof customization !== 'object') {
      return { valid: false, error: 'Missing item customization.', normalizedItems: [], summary: emptySummary };
    }

    const sizeId = SIZE_OPTIONS.some((s) => s.id === customization.sizeId)
      ? customization.sizeId
      : 'classic';
    const wrappingId = WRAPPING_OPTIONS.some((w) => w.id === customization.wrappingId)
      ? customization.wrappingId
      : 'classic-ivory';
    const ribbonId = RIBBON_OPTIONS.some((r) => r.id === customization.ribbonId)
      ? customization.ribbonId
      : 'champagne-gold';
    const presentationId = PRESENTATION_OPTIONS.some((p) => p.id === customization.presentationId)
      ? customization.presentationId
      : 'hand-tied';

    const addons: SelectedAddon[] = [];
    if (Array.isArray(item.addons)) {
      for (const rawAddon of item.addons) {
        if (!rawAddon || typeof rawAddon !== 'object') continue;
        const catalogAddon = ADDON_CATALOG.find((a) => a.id === rawAddon.addonId);
        const qty =
          typeof rawAddon.quantity === 'number' && Number.isInteger(rawAddon.quantity)
            ? rawAddon.quantity
            : 0;
        if (catalogAddon && qty >= 1 && qty <= 20) {
          addons.push({ addonId: catalogAddon.id, quantity: qty });
        }
      }
    }

    if (item.kind === 'custom-bouquet') {
      const customSummary = item.customBouquetSummary;
      if (!customSummary || !Array.isArray(customSummary.selectedFlowers)) {
        return { valid: false, error: 'Invalid custom bouquet details.', normalizedItems: [], summary: emptySummary };
      }

      const hasBudgetOverride = Boolean(customSummary.customBudgetSar?.trim());
      let flowersSubtotal = 0;
      const sanitizedFlowers: { flower: typeof customSummary.selectedFlowers[number]['flower']; stems: number }[] = [];

      for (const f of customSummary.selectedFlowers) {
        const meta = FLOWER_TYPE_LIST.find((ft) => ft.id === f?.flower);
        const stems = typeof f?.stems === 'number' && Number.isInteger(f.stems) ? Math.min(200, Math.max(1, f.stems)) : 0;
        if (meta && stems > 0) {
          flowersSubtotal += meta.pricePerStemSar * stems;
          sanitizedFlowers.push({ flower: meta.id, stems });
        }
      }

      const priceToBeConfirmed = hasBudgetOverride || sanitizedFlowers.length === 0;
      const basePriceSar = priceToBeConfirmed ? 0 : flowersSubtotal + 35;

      normalizedItems.push({
        cartItemId: String(item.cartItemId || 'custom'),
        kind: 'custom-bouquet',
        productId: 'custom-bouquet',
        sku: 'CUSTOM-ATELIER',
        nameEn: 'Custom Atelier Bouquet',
        nameAr: 'باقة مصممة خصيصاً',
        image: '',
        productUrlPath: '/build-bouquet',
        basePriceSar,
        quantity,
        customization: {
          sizeId,
          stemCount: sanitizedFlowers.reduce((s, x) => s + x.stems, 0) || 'custom',
          color: customization.color || 'Mixed Colors',
          wrappingId,
          ribbonId,
          presentationId,
        },
        customBouquetSummary: {
          selectedFlowers: sanitizedFlowers,
          palette: customSummary.palette || 'Mixed Colors',
          arrangementStyle: String(customSummary.arrangementStyle || 'Hand-tied').slice(0, 60),
          customBudgetSar: customSummary.customBudgetSar ? String(customSummary.customBudgetSar).slice(0, 30) : '',
          inspirationNotes: customSummary.inspirationNotes ? String(customSummary.inspirationNotes).slice(0, 300) : '',
          priceToBeConfirmed,
        },
        addons,
        personalMessage: {
          recipientName: String(item.personalMessage?.recipientName || '').slice(0, 80),
          message: String(item.personalMessage?.message || '').slice(0, 300),
          senderName: String(item.personalMessage?.senderName || '').slice(0, 80),
          anonymous: Boolean(item.personalMessage?.anonymous),
          cardLanguage: item.personalMessage?.cardLanguage === 'ar' ? 'ar' : 'en',
          specialInstructions: String(item.personalMessage?.specialInstructions || '').slice(0, 300),
        },
      });
      continue;
    }

    const catalogProduct = CATALOG_PRODUCTS.find((p) => p.id === item.productId);
    if (!catalogProduct) {
      return {
        valid: false,
        error: `Unknown product ID: ${String(item.productId)}`,
        normalizedItems: [],
        summary: emptySummary,
      };
    }

    const rawStem = customization.stemCount;
    let safeStem: number | 'custom' = catalogProduct.availableStemCounts[0] ?? 12;
    let safeCustomStem: number | undefined = undefined;
    if (rawStem === 'custom' && catalogProduct.allowsCustomStemCount) {
      safeStem = 'custom';
      const num = Number(customization.customStemCount ?? 0);
      safeCustomStem = Number.isInteger(num) && num > 0 && num <= 500 ? num : 0;
    } else if (typeof rawStem === 'number' && catalogProduct.availableStemCounts.includes(rawStem)) {
      safeStem = rawStem;
    }

    normalizedItems.push({
      cartItemId: String(item.cartItemId || catalogProduct.id),
      kind: 'catalog',
      productId: catalogProduct.id,
      sku: catalogProduct.sku,
      nameEn: catalogProduct.nameEn,
      nameAr: catalogProduct.nameAr,
      image: catalogProduct.images[0],
      productUrlPath: `/product/${catalogProduct.id}`,
      // Authoritative basePriceSar from server catalog, never from client request
      basePriceSar: catalogProduct.basePriceSar,
      quantity,
      customization: {
        sizeId,
        stemCount: safeStem,
        customStemCount: safeCustomStem,
        color: customization.color || catalogProduct.colors[0],
        wrappingId,
        ribbonId,
        presentationId,
      },
      addons,
      personalMessage: {
        recipientName: String(item.personalMessage?.recipientName || '').slice(0, 80),
        message: String(item.personalMessage?.message || '').slice(0, 300),
        senderName: String(item.personalMessage?.senderName || '').slice(0, 80),
        anonymous: Boolean(item.personalMessage?.anonymous),
        cardLanguage: item.personalMessage?.cardLanguage === 'ar' ? 'ar' : 'en',
        specialInstructions: String(item.personalMessage?.specialInstructions || '').slice(0, 300),
      },
    });
  }

  const summary = calculateCartSummary({
    items: normalizedItems,
    deliveryMethod,
    areaId: area.id,
    discountCode: typeof params.discountCode === 'string' ? params.discountCode : '',
  });

  return {
    valid: true,
    normalizedItems,
    summary,
  };
}

export function buildPaymentReceiptWhatsAppMessage(params: {
  receipt: PaymentReceipt;
  items: CartItem[];
  checkout: CheckoutFormState;
  language: Language;
  originUrl: string;
}): string {
  const { receipt, items, checkout, language, originUrl } = params;
  const isAr = language === 'ar';
  const methodLabel = getPaymentMethodDisplayName(receipt.paymentMethod, language);
  const statusLabel =
    receipt.status === 'paid_live'
      ? isAr
        ? 'مدفوع ومؤكد عبر البوابة'
        : 'Paid & Verified via Gateway'
      : isAr
        ? 'دفع تجريبي (وضع الاختبار)'
        : 'Sandbox Test Payment (No Real Charge)';

  const lines: string[] = [
    isAr ? '💳 *إيصال طلب ودفع إلكتروني — ونكة*' : '💳 *WANKAH PAID ORDER CONFIRMATION*',
    '━━━━━━━━━━━━━━━━━━',
    `${isAr ? 'مرجع الطلب' : 'Order Reference'}: ${receipt.orderRef}`,
    `${isAr ? 'رقم العملية' : 'Transaction ID'}: ${receipt.transactionId}`,
    `${isAr ? 'وسيلة الدفع' : 'Payment Method'}: ${methodLabel}`,
    `${isAr ? 'حالة الدفع' : 'Payment Status'}: ${statusLabel}`,
    `${isAr ? 'المبلغ' : 'Amount'}: ${formatSarExact(receipt.amountSar, language)}`,
  ];

  if (receipt.installments) {
    lines.push(
      isAr
        ? `خطة التقسيط: ${receipt.installments.parts} دفعات (${formatSarExact(receipt.installments.perInstallmentSar, language)} لكل دفعة)`
        : `Installment Plan: ${receipt.installments.parts} payments (${formatSarExact(receipt.installments.perInstallmentSar, language)} each)`,
    );
  }

  lines.push('━━━━━━━━━━━━━━━━━━');
  items.forEach((item, idx) => {
    const lineTotals = calculateCartItemTotals(item);
    const fullUrl = `${originUrl.replace(/\/$/, '')}${item.productUrlPath}`;
    lines.push(
      `${idx + 1}. ${isAr ? item.nameAr : item.nameEn} × ${item.quantity} — ${lineTotals.lineTotalSar} SAR`,
    );
    lines.push(`   SKU: ${item.sku} | ${fullUrl}`);
    if (item.personalMessage.message.trim()) {
      lines.push(`   ${isAr ? 'البطاقة' : 'Card'}: “${item.personalMessage.message.trim()}”`);
    }
  });

  lines.push('━━━━━━━━━━━━━━━━━━');
  lines.push(`${isAr ? 'العميل' : 'Customer'}: ${checkout.customerName} (${checkout.customerPhone})`);
  lines.push(
    `${isAr ? 'المستلم' : 'Recipient'}: ${checkout.recipientName || checkout.customerName} (${checkout.recipientPhone || checkout.customerPhone})`,
  );
  lines.push(`${isAr ? 'التاريخ والوقت' : 'Schedule'}: ${checkout.deliveryDate} · ${checkout.deliveryTimeSlot}`);
  lines.push(
    checkout.deliveryMethod === 'store-pickup'
      ? isAr
        ? 'الاستلام: من بوتيك ونكة — أبها المحالة'
        : 'Collection: Wankah Boutique — Al Mahalah, Abha'
      : `${isAr ? 'العنوان' : 'Address'}: ${checkout.city}, ${checkout.district}, ${checkout.streetAddress}`,
  );
  lines.push('━━━━━━━━━━━━━━━━━━');
  lines.push(
    isAr
      ? 'يرجى تأكيد التجهيز وموعد التوصيل. شكراً لاختياركم ونكة 🌸'
      : 'Please confirm preparation and delivery dispatch. Thank you for choosing Wankah 🌸',
  );

  return lines.join('\n');
}

export function getTapSourceId(method: OnlinePaymentMethodId): string {
  const found = BUSINESS_CONFIG.paymentGateways.methods.find((m) => m.id === method);
  return found?.tapSourceId ?? 'src_all';
}

export const ONLINE_PAYMENT_METHOD_IDS: OnlinePaymentMethodId[] = [
  'tap-all',
  'apple-pay',
  'mada',
  'card',
  'tabby',
  'tamara',
  'stc-pay',
];

