import { BUSINESS_CONFIG } from '../config/business';
import {
  ADDON_CATALOG,
  PRESENTATION_OPTIONS,
  RIBBON_OPTIONS,
  SIZE_OPTIONS,
  WRAPPING_OPTIONS,
} from '../data/catalog';
import type {
  CartItem,
  CheckoutFormState,
  CheckoutPaymentMethod,
  DeliveryMethod,
  Language,
} from '../types/floral';
import { calculateCartItemTotals, calculateCartSummary } from './pricing';
import { getPaymentMethodDisplayName } from './payment';

export function generateOrderReference(): string {
  const randomDigits = Math.floor(10000 + Math.random() * 90000);
  return `${BUSINESS_CONFIG.orderReferencePrefix}-${randomDigits}`;
}

export function isDateTodayOrFuture(dateStr: string, referenceNow: Date = new Date()): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [y, m, d] = dateStr.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  const today = new Date(
    referenceNow.getFullYear(),
    referenceNow.getMonth(),
    referenceNow.getDate(),
  );
  return target.getTime() >= today.getTime();
}

export function buildWhatsAppUrl(message: string): string {
  const cleanedPhone = BUSINESS_CONFIG.contact.whatsappIntl.replace(/[^0-9]/g, '');
  return `https://wa.me/${cleanedPhone}?text=${encodeURIComponent(message)}`;
}

function getDeliveryMethodLabel(method: DeliveryMethod, lang: Language): string {
  const labels: Record<DeliveryMethod, { en: string; ar: string }> = {
    'home-delivery': { en: 'Home Delivery', ar: 'توصيل للمنزل' },
    'store-pickup': { en: 'Boutique Pickup (Al Mahalah, Abha)', ar: 'استلام من البوتيك (أبها - المحالة)' },
    'scheduled-delivery': { en: 'Scheduled Delivery', ar: 'توصيل مجدول' },
    'same-day-request': { en: 'Same-Day Delivery Request', ar: 'طلب توصيل في نفس اليوم' },
    'midnight-surprise-request': { en: 'Midnight Surprise Delivery Request', ar: 'طلب مفاجأة منتصف الليل' },
  };
  return labels[method][lang];
}

export function buildWhatsAppOrderMessage(params: {
  orderRef: string;
  items: CartItem[];
  checkout: CheckoutFormState;
  language: Language;
  originUrl: string;
  paymentMethod?: CheckoutPaymentMethod;
}): string {
  const { orderRef, items, checkout, language, originUrl, paymentMethod } = params;
  const isAr = language === 'ar';
  const summary = calculateCartSummary({
    items,
    deliveryMethod: checkout.deliveryMethod,
    areaId: checkout.areaId,
    discountCode: checkout.discountCode,
  });

  const divider = '━━━━━━━━━━━━━━━━━━';
  const lines: string[] = [];

  if (isAr) {
    lines.push('🌸 *طلب زهور جديد*');
    lines.push(`*رقم المرجع:* ${orderRef}`);
  } else {
    lines.push('🌸 *NEW FLOWER ORDER*');
    lines.push(`*Order Reference:* ${orderRef}`);
  }

  lines.push(divider);

  items.forEach((item, index) => {
    const itemTotals = calculateCartItemTotals(item);
    const sizeObj = SIZE_OPTIONS.find((s) => s.id === item.customization.sizeId);
    const wrapObj = WRAPPING_OPTIONS.find((w) => w.id === item.customization.wrappingId);
    const ribbonObj = RIBBON_OPTIONS.find((r) => r.id === item.customization.ribbonId);
    const presObj = PRESENTATION_OPTIONS.find((p) => p.id === item.customization.presentationId);

    const stemText =
      item.customization.stemCount === 'custom'
        ? item.customization.customStemCount && item.customization.customStemCount > 0
          ? `${item.customization.customStemCount}`
          : isAr
            ? 'حسب تحديد المنسق'
            : 'Custom (Florist to confirm)'
        : `${item.customization.stemCount}`;

    const fullProductUrl = `${originUrl.replace(/\/$/, '')}${item.productUrlPath}`;

    lines.push(isAr ? `*المنتج ${index + 1}*` : `*PRODUCT ${index + 1}*`);
    lines.push(`${isAr ? 'المنتج' : 'Product'}: ${isAr ? item.nameAr : item.nameEn}`);
    lines.push(`${isAr ? 'رمز المنتج' : 'Product ID'}: ${item.sku}`);
    lines.push(`${isAr ? 'الكمية' : 'Quantity'}: ${item.quantity}`);

    if (item.kind === 'custom-bouquet' && item.customBouquetSummary) {
      const flowerList = item.customBouquetSummary.selectedFlowers
        .map((f) => `${f.flower} × ${f.stems}`)
        .join(', ');
      lines.push(`${isAr ? 'تكوين الباقة المخصصة' : 'Custom Flowers'}: ${flowerList || '-'}`);
      lines.push(`${isAr ? 'الأسلوب' : 'Style'}: ${item.customBouquetSummary.arrangementStyle}`);
      if (item.customBouquetSummary.customBudgetSar) {
        lines.push(`${isAr ? 'الميزانية المقترحة' : 'Requested Budget'}: ${item.customBouquetSummary.customBudgetSar} SAR`);
      }
      if (item.customBouquetSummary.inspirationNotes) {
        lines.push(`${isAr ? 'ملاحظات الإلهام' : 'Inspiration Notes'}: ${item.customBouquetSummary.inspirationNotes}`);
      }
    } else {
      lines.push(`${isAr ? 'الحجم' : 'Size'}: ${isAr ? sizeObj?.labelAr : sizeObj?.labelEn}`);
      lines.push(`${isAr ? 'عدد الزهور' : 'Flower Count'}: ${stemText} ${isAr ? 'لكل باقة' : 'per bouquet'}`);
    }

    lines.push(`${isAr ? 'لون الزهور' : 'Flower Color'}: ${item.customization.color}`);
    lines.push(`${isAr ? 'التغليف' : 'Wrapping'}: ${isAr ? wrapObj?.labelAr : wrapObj?.labelEn}`);
    lines.push(`${isAr ? 'الشريط' : 'Ribbon'}: ${isAr ? ribbonObj?.labelAr : ribbonObj?.labelEn}`);
    lines.push(`${isAr ? 'التقديم' : 'Presentation'}: ${isAr ? presObj?.labelAr : presObj?.labelEn}`);

    if (itemTotals.priceToBeConfirmed) {
      lines.push(
        `${isAr ? 'السعر' : 'Pricing'}: ${
          isAr ? 'يُحدد السعر النهائي عبر منسق الزهور' : 'Price to be confirmed by florist'
        }`,
      );
    } else {
      lines.push(
        `${isAr ? 'السعر الأساسي' : 'Base Price'}: ${itemTotals.unitBaseSar} SAR ${isAr ? 'للقطعة' : 'each'}`,
      );
      if (itemTotals.unitCustomizationSar > 0) {
        lines.push(
          `${isAr ? 'التخصيص' : 'Customization'}: ${itemTotals.unitCustomizationSar} SAR ${isAr ? 'للقطعة' : 'each'}`,
        );
      }
    }

    if (item.addons.length > 0) {
      lines.push(isAr ? 'الإضافات:' : 'Add-ons:');
      item.addons.forEach((sel) => {
        const addon = ADDON_CATALOG.find((a) => a.id === sel.addonId);
        if (addon && sel.quantity > 0) {
          lines.push(
            `• ${isAr ? addon.nameAr : addon.nameEn} × ${sel.quantity} — ${addon.priceSar * sel.quantity} SAR`,
          );
        }
      });
    }

    if (item.personalMessage.message.trim()) {
      lines.push(isAr ? 'رسالة الإهداء:' : 'Personal Message:');
      lines.push(item.personalMessage.message.trim());
      lines.push(
        `${isAr ? 'لغة البطاقة' : 'Card Language'}: ${
          item.personalMessage.cardLanguage === 'ar' ? (isAr ? 'العربية' : 'Arabic') : isAr ? 'الإنجليزية' : 'English'
        }`,
      );
      if (item.personalMessage.anonymous) {
        lines.push(isAr ? 'إرسال بدون اسم المرسل: نعم' : 'Send Anonymously: Yes');
      } else if (item.personalMessage.senderName.trim()) {
        lines.push(`${isAr ? 'اسم المرسل' : 'Sender'}: ${item.personalMessage.senderName.trim()}`);
      }
    }

    if (item.personalMessage.specialInstructions.trim()) {
      lines.push(isAr ? 'تعليمات خاصة:' : 'Special Instructions:');
      lines.push(item.personalMessage.specialInstructions.trim());
    }

    lines.push(`${isAr ? 'رابط المنتج' : 'Product Link'}: ${fullProductUrl}`);
    lines.push(
      `${isAr ? 'إجمالي الصنف' : 'Item Total'}: ${
        itemTotals.priceToBeConfirmed
          ? isAr
            ? 'قيد التأكيد'
            : 'To be confirmed by florist'
          : `${itemTotals.lineTotalSar} SAR`
      }`,
    );
    lines.push(divider);
  });

  lines.push(isAr ? '*بيانات العميل*' : '*CUSTOMER DETAILS*');
  lines.push(`${isAr ? 'الاسم' : 'Name'}: ${checkout.customerName}`);
  lines.push(`${isAr ? 'الجوال' : 'Phone'}: ${checkout.customerPhone}`);
  lines.push('');

  lines.push(isAr ? '*بيانات المستلم*' : '*RECIPIENT DETAILS*');
  lines.push(`${isAr ? 'الاسم' : 'Name'}: ${checkout.recipientName || checkout.customerName}`);
  lines.push(`${isAr ? 'الجوال' : 'Phone'}: ${checkout.recipientPhone || checkout.customerPhone}`);
  lines.push(
    `${isAr ? 'توصيل مجهول الهوية' : 'Anonymous Delivery'}: ${
      checkout.anonymousGifting ? (isAr ? 'نعم' : 'Yes') : isAr ? 'لا' : 'No'
    }`,
  );
  lines.push('');

  lines.push(isAr ? '*تفاصيل التوصيل*' : '*DELIVERY DETAILS*');
  lines.push(`${isAr ? 'الطريقة' : 'Method'}: ${getDeliveryMethodLabel(checkout.deliveryMethod, language)}`);

  const selectedArea = BUSINESS_CONFIG.deliveryAreas.find((a) => a.id === checkout.areaId);
  if (checkout.deliveryMethod !== 'store-pickup') {
    lines.push(
      `${isAr ? 'المدينة / المنطقة' : 'City'}: ${
        checkout.city || (isAr ? selectedArea?.cityAr : selectedArea?.cityEn) || 'Abha'
      }`,
    );
    lines.push(
      `${isAr ? 'الحي' : 'District'}: ${
        checkout.district || (isAr ? selectedArea?.nameAr : selectedArea?.nameEn) || '-'
      }`,
    );
    lines.push(
      `${isAr ? 'العنوان' : 'Address'}: ${checkout.streetAddress} ${
        checkout.buildingNumber ? `(${checkout.buildingNumber})` : ''
      }`.trim(),
    );
    if (checkout.googleMapsLink.trim()) {
      lines.push(`${isAr ? 'خرائط جوجل' : 'Google Maps'}: ${checkout.googleMapsLink.trim()}`);
    }
  } else {
    lines.push(
      `${isAr ? 'عنوان الاستلام' : 'Pickup Address'}: ${
        isAr ? BUSINESS_CONFIG.contact.addressAr : BUSINESS_CONFIG.contact.addressEn
      }`,
    );
  }

  lines.push(`${isAr ? 'التاريخ المطلوب' : 'Requested Date'}: ${checkout.deliveryDate}`);
  lines.push(`${isAr ? 'الفترة المطلوبة' : 'Requested Time'}: ${checkout.deliveryTimeSlot}`);
  if (checkout.deliveryInstructions.trim()) {
    lines.push(`${isAr ? 'تعليمات التوصيل' : 'Special Instructions'}: ${checkout.deliveryInstructions.trim()}`);
  }
  lines.push(divider);

  lines.push(isAr ? '*ملخص الطلب*' : '*ORDER SUMMARY*');
  lines.push(
    `${isAr ? 'المنتجات والتخصيصات' : 'Products & Customizations'}: ${summary.productsAndCustomizationsSar} SAR`,
  );
  if (summary.addonsSar > 0) {
    lines.push(`${isAr ? 'الإضافات' : 'Add-ons'}: ${summary.addonsSar} SAR`);
  }
  if (summary.discountSar > 0) {
    lines.push(`${isAr ? 'الخصم' : 'Discount'} (${checkout.discountCode.toUpperCase()}): -${summary.discountSar} SAR`);
  }
  lines.push(
    `${isAr ? 'التوصيل' : 'Delivery'}: ${
      summary.freeDeliveryApplied
        ? isAr
          ? 'مجاني (0 SAR)'
          : 'Complimentary (0 SAR)'
        : `${summary.deliverySar} SAR`
    }`,
  );
  lines.push(
    isAr
      ? `*الإجمالي التقديري: ${summary.estimatedTotalSar} SAR*${
          summary.hasPriceToBeConfirmed ? ' (بانتظار تأكيد سعر الأصناف المخصصة)' : ''
        }`
      : `*Estimated Total: ${summary.estimatedTotalSar} SAR*${
          summary.hasPriceToBeConfirmed ? ' (subject to custom item florist quote)' : ''
        }`,
  );
  lines.push(divider);

  if (paymentMethod) {
    lines.push(isAr ? '*طريقة الدفع المختارة*' : '*PREFERRED PAYMENT METHOD*');
    lines.push(`${isAr ? 'الوسيلة' : 'Method'}: ${getPaymentMethodDisplayName(paymentMethod, language)}`);
    if (
      checkout.paymentReference?.trim() &&
      (paymentMethod === 'bank-transfer' || paymentMethod === 'stc-pay-direct')
    ) {
      lines.push(
        `${isAr ? 'مرجع التحويل / اسم المحوّل' : 'Transfer Reference / Sender'}: ${checkout.paymentReference.trim()}`,
      );
    }
    if (paymentMethod === 'payment-link') {
      lines.push(
        isAr
          ? 'المطلوب: يرجى إرسال رابط دفع / فاتورة مباشرة لهذا الطلب.'
          : 'Request: Please reply with a one-click invoice / payment link for this order.',
      );
    } else if (paymentMethod === 'bank-transfer') {
      lines.push(
        BUSINESS_CONFIG.directPayments.bankTransfer.iban.trim()
          ? isAr
            ? 'سأرسل إيصال التحويل البنكي بعد مراجعة التأكيد.'
            : 'I will share the bank transfer receipt to confirm the order.'
          : isAr
            ? 'المطلوب: يرجى تزويدي برقم الآيبان (IBAN) لإتمام التحويل البنكي.'
            : 'Request: Please share your bank IBAN details so I can complete the transfer.',
      );
    } else if (paymentMethod === 'stc-pay-direct') {
      lines.push(
        BUSINESS_CONFIG.directPayments.stcPay.number.trim()
          ? isAr
            ? 'سأرسل إيصال تحويل STC Pay لتأكيد الطلب.'
            : 'I will share the STC Pay transfer receipt to confirm the order.'
          : isAr
            ? 'المطلوب: يرجى تزويدي برقم STC Pay الفعّال لإتمام التحويل.'
            : 'Request: Please share your active STC Pay number so I can complete the transfer.',
      );
    } else if (paymentMethod === 'pay-on-pickup') {
      lines.push(
        isAr
          ? 'سأقوم بالدفع عند استلام الطلب من بوتيك ونكة (أبها - المحالة).'
          : 'I will pay upon collection at Wankah Boutique (Al Mahalah, Abha).',
      );
    } else if (paymentMethod === 'cash-on-delivery') {
      lines.push(
        isAr
          ? 'سيتم الدفع عند التوصيل داخل أبها والمحالة بعد تأكيد الموعد.'
          : 'Payment will be settled upon delivery in Abha once confirmed.',
      );
    }
    lines.push(divider);
  }

  if (isAr) {
    lines.push('يرجى تأكيد توفر المنتجات وموعد التوصيل وتفاصيل الدفع.');
    lines.push('ملاحظة: الطلب يُعد مؤكداً فقط بعد رد فريق ونكة.');
    lines.push('شكراً لكم! 🌷');
  } else {
    lines.push('Please confirm product availability, delivery timing and payment arrangements.');
    lines.push('Note: Delivery slots and custom items are confirmed once Wankah responds.');
    lines.push('Thank you! 🌷');
  }

  return lines.join('\n');
}

export function buildEventBookingWhatsAppMessage(params: {
  actionKind: 'quote' | 'booking';
  language: Language;
  customerName: string;
  whatsappNumber: string;
  eventType: string;
  eventDate: string;
  setupTime: string;
  eventLocation: string;
  venueType: string;
  indoorOutdoor: string;
  guestCount: string;
  theme: string;
  flowerColors: string;
  requirements: string[];
  estimatedBudget: string;
  selectedPackage: string;
  instructions: string;
}): string {
  const isAr = params.language === 'ar';
  const header =
    params.actionKind === 'quote'
      ? isAr
        ? '✨ *طلب عرض سعر لتنسيق مناسبة*'
        : '✨ *CELEBRATION QUOTE REQUEST*'
      : isAr
        ? '✨ *طلب حجز وتنسيق احتفال*'
        : '✨ *EVENT BOOKING REQUEST*';

  const lines = [
    header,
    '━━━━━━━━━━━━━━━━━━',
    `${isAr ? 'الاسم' : 'Customer Name'}: ${params.customerName}`,
    `${isAr ? 'رقم الواتساب' : 'WhatsApp'}: ${params.whatsappNumber}`,
    `${isAr ? 'نوع المناسبة' : 'Event Type'}: ${params.eventType}`,
    `${isAr ? 'الباقة المختارة' : 'Selected Package'}: ${params.selectedPackage}`,
    `${isAr ? 'تاريخ المناسبة' : 'Event Date'}: ${params.eventDate}`,
    `${isAr ? 'وقت التجهيز المفضل' : 'Preferred Setup Time'}: ${params.setupTime}`,
    `${isAr ? 'الموقع' : 'Location'}: ${params.eventLocation}`,
    `${isAr ? 'نوع المكان' : 'Venue Type'}: ${params.venueType} (${params.indoorOutdoor})`,
    `${isAr ? 'عدد الضيوف' : 'Estimated Guests'}: ${params.guestCount}`,
    `${isAr ? 'الثيم المفضل' : 'Preferred Theme'}: ${params.theme || '-'}`,
    `${isAr ? 'ألوان الزهور' : 'Preferred Colors'}: ${params.flowerColors || '-'}`,
    `${isAr ? 'الميزانية التقديرية' : 'Estimated Budget'}: ${params.estimatedBudget || '-'}`,
    `${isAr ? 'متطلبات الديكور' : 'Decoration Requirements'}: ${
      params.requirements.length ? params.requirements.join(', ') : '-'
    }`,
    `${isAr ? 'تعليمات إضافية' : 'Additional Instructions'}: ${params.instructions || '-'}`,
    '━━━━━━━━━━━━━━━━━━',
    isAr
      ? 'ملاحظة: هذا الطلب مبدئي ولا يُعد الحجز مؤكداً إلا بعد تواصل فريق ونكة وتأكيد الموعد.'
      : 'Note: Booking requests are confirmed only after Wankah responds with availability and proposal details.',
  ];
  return lines.join('\n');
}

export function buildServiceInquiryWhatsAppMessage(params: {
  language: Language;
  inquiryType: 'subscription' | 'corporate' | 'bulk' | 'custom';
  name: string;
  phone: string;
  organization?: string;
  frequencyOrQuantity?: string;
  budget?: string;
  preferredPalette?: string;
  details: string;
}): string {
  const isAr = params.language === 'ar';
  const titles: Record<typeof params.inquiryType, { en: string; ar: string }> = {
    subscription: { en: '🌿 *FLOWER SUBSCRIPTION INQUIRY*', ar: '🌿 *استفسار اشتراك زهور دوري*' },
    corporate: { en: '🏛️ *CORPORATE GIFTING INQUIRY*', ar: '🏛️ *استفسار هدايا الشركات*' },
    bulk: { en: '💐 *BULK ORDER INQUIRY*', ar: '💐 *استفسار طلب كميات*' },
    custom: { en: '🌷 *CUSTOM FLORAL INQUIRY*', ar: '🌷 *استفسار تنسيق خاص*' },
  };

  const lines = [
    titles[params.inquiryType][params.language],
    '━━━━━━━━━━━━━━━━━━',
    `${isAr ? 'الاسم' : 'Name'}: ${params.name}`,
    `${isAr ? 'الجوال / واتساب' : 'Phone / WhatsApp'}: ${params.phone}`,
  ];
  if (params.organization) {
    lines.push(`${isAr ? 'الجهة / الشركة' : 'Organization'}: ${params.organization}`);
  }
  if (params.frequencyOrQuantity) {
    lines.push(`${isAr ? 'التكرار / الكمية' : 'Frequency / Quantity'}: ${params.frequencyOrQuantity}`);
  }
  if (params.budget) {
    lines.push(`${isAr ? 'الميزانية التقديرية' : 'Estimated Budget'}: ${params.budget}`);
  }
  if (params.preferredPalette) {
    lines.push(`${isAr ? 'الألوان / الأسلوب' : 'Preferred Palette'}: ${params.preferredPalette}`);
  }
  lines.push(`${isAr ? 'التفاصيل' : 'Details'}: ${params.details}`);
  lines.push('━━━━━━━━━━━━━━━━━━');
  return lines.join('\n');
}
