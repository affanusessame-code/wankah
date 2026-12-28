import test from 'node:test';
import assert from 'node:assert/strict';
import { CATALOG_PRODUCTS } from '../data/catalog';
import type { CartItem, CheckoutFormState } from '../types/floral';
import { filterAndSortProducts } from './catalogFilter';
import {
  calculateCartItemTotals,
  calculateCartSummary,
  estimateCustomBouquetPrice,
} from './pricing';
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  isDateTodayOrFuture,
} from './whatsapp';
import {
  buildPaymentReceiptWhatsAppMessage,
  calculateInstallmentPlan,
  getPaymentMethodEligibility,
  getTapSourceId,
  recalculateAuthoritativeOrder,
} from './payment';

test('catalog contains at least 30 clearly marked demo products', () => {
  assert.ok(CATALOG_PRODUCTS.length >= 30);
  assert.ok(CATALOG_PRODUCTS.every((p) => p.isDemoProduct === true));
});

test('catalog filtering and sorting by occasion, budget, and price works', () => {
  const weddingItems = filterAndSortProducts(CATALOG_PRODUCTS, {
    occasion: 'Wedding',
    sortBy: 'price_asc',
  });
  assert.ok(weddingItems.length >= 3);
  for (let i = 1; i < weddingItems.length; i++) {
    assert.ok(weddingItems[i].basePriceSar >= weddingItems[i - 1].basePriceSar);
  }

  const under100 = filterAndSortProducts(CATALOG_PRODUCTS, {
    budget: 'under-100',
  });
  assert.ok(under100.length >= 2);
  assert.ok(under100.every((p) => p.basePriceSar < 100));
});

test('custom bouquet estimation flags priceToBeConfirmed when custom budget is set', () => {
  const priced = estimateCustomBouquetPrice({
    selectedFlowers: [
      { flower: 'Roses', stems: 12 },
      { flower: 'Peonies', stems: 4 },
    ],
    wrappingId: 'korean-style',
    presentationId: 'hand-tied',
    addons: [{ addonId: 'addon-choc-box', quantity: 1 }],
    hasCustomBudgetOrRequest: false,
  });
  assert.equal(priced.priceToBeConfirmed, false);
  assert.ok((priced.estimatedTotalSar ?? 0) > 250);

  const unpriced = estimateCustomBouquetPrice({
    selectedFlowers: [{ flower: 'Roses', stems: 12 }],
    wrappingId: 'classic-ivory',
    presentationId: 'hand-tied',
    addons: [],
    hasCustomBudgetOrRequest: true,
  });
  assert.equal(unpriced.priceToBeConfirmed, true);
  assert.equal(unpriced.estimatedTotalSar, null);
});

test('cart pricing applies complimentary delivery above 600 SAR and computes add-ons', () => {
  const items: CartItem[] = [
    {
      cartItemId: 'item-a',
      kind: 'catalog',
      productId: 'flr-001',
      sku: 'FLR-001',
      nameEn: 'Royal Crimson Velvet Hatbox',
      nameAr: 'صندوق المخمل الملكي',
      image: '/src/assets/images/signature_crimson_roses_1796806544812.jpg',
      productUrlPath: '/product/flr-001',
      basePriceSar: 360,
      quantity: 2,
      customization: {
        sizeId: 'classic',
        stemCount: 24,
        color: 'Red',
        wrappingId: 'luxury-black',
        ribbonId: 'champagne-gold',
        presentationId: 'luxury-box',
      },
      addons: [{ addonId: 'addon-choc-box', quantity: 1 }],
      personalMessage: {
        recipientName: 'Layla',
        message: 'Happy Anniversary',
        senderName: 'Tariq',
        anonymous: false,
        cardLanguage: 'en',
        specialInstructions: 'Deep red blooms please',
      },
    },
  ];

  const line = calculateCartItemTotals(items[0]);
  assert.equal(line.unitAddonsSar, 45);
  assert.ok(line.lineTotalSar > 720);

  const summary = calculateCartSummary({
    items,
    deliveryMethod: 'home-delivery',
    areaId: 'al-mahalah',
  });
  assert.equal(summary.freeDeliveryApplied, true);
  assert.equal(summary.deliverySar, 0);
});

test('WhatsApp order message and URL preserve Arabic and English customization details', () => {
  const sampleItem: CartItem = {
    cartItemId: 'item-1',
    kind: 'catalog',
    productId: 'flr-002',
    sku: 'FLR-002',
    nameEn: 'Atelier Blush Peony & Juliet',
    nameAr: 'باقة البيوني الوردي وجولييت',
    image: '/src/assets/images/blush_peony_bouquet_1796806545717.jpg',
    productUrlPath: '/product/flr-002',
    basePriceSar: 320,
    quantity: 1,
    customization: {
      sizeId: 'grand',
      stemCount: 36,
      color: 'Pink',
      wrappingId: 'korean-style',
      ribbonId: 'dusty-rose',
      presentationId: 'hand-tied',
    },
    addons: [{ addonId: 'addon-helium', quantity: 2 }],
    personalMessage: {
      recipientName: 'سارة',
      message: 'ألف مبروك التخرج',
      senderName: 'نورة',
      anonymous: false,
      cardLanguage: 'ar',
      specialInstructions: '',
    },
  };

  const checkout: CheckoutFormState = {
    customerName: 'Noura',
    customerPhone: '0551234567',
    recipientName: 'Sara',
    recipientPhone: '0557654321',
    anonymousGifting: false,
    deliveryMethod: 'home-delivery',
    areaId: 'al-mahalah',
    city: 'Abha',
    district: 'Al Mahalah',
    streetAddress: 'King Khalid Rd',
    buildingNumber: 'Villa 14',
    googleMapsLink: 'https://maps.google.com/?q=18.24,42.56',
    deliveryDate: '2027-01-15',
    deliveryTimeSlot: '4:00 PM – 7:00 PM',
    deliveryInstructions: 'Call at gate',
    discountCode: '',
  };

  const msgEn = buildWhatsAppOrderMessage({
    orderRef: 'FL-10293',
    items: [sampleItem],
    checkout,
    language: 'en',
    originUrl: 'https://wankah.sa',
  });
  assert.match(msgEn, /FL-10293/);
  assert.match(msgEn, /FLR-002/);
  assert.match(msgEn, /https:\/\/wankah\.sa\/product\/flr-002/);
  assert.match(msgEn, /ألف مبروك التخرج/);

  const url = buildWhatsAppUrl(msgEn);
  assert.ok(url.startsWith('https://wa.me/966552772203?text='));

  const msgAr = buildWhatsAppOrderMessage({
    orderRef: 'FL-10293',
    items: [sampleItem],
    checkout,
    language: 'ar',
    originUrl: 'https://wankah.sa',
  });
  assert.match(msgAr, /طلب زهور جديد/);
  assert.match(msgAr, /باقة البيوني الوردي وجولييت/);
});

test('date validation rejects past dates and accepts today or future dates', () => {
  const ref = new Date(2026, 11, 9); // Dec 9, 2026
  assert.equal(isDateTodayOrFuture('2026-12-08', ref), false);
  assert.equal(isDateTodayOrFuture('2026-12-09', ref), true);
  assert.equal(isDateTodayOrFuture('2027-01-01', ref), true);
});

test('installment calculator distributes SAR amounts accurately without losing halalas', () => {
  const tamara = calculateInstallmentPlan(100, 3);
  assert.equal(tamara.parts, 3);
  const sum3 = Math.round(tamara.schedule.reduce((s, i) => s + i.amountSar, 0) * 100);
  assert.equal(sum3, 10000);
  assert.equal(tamara.schedule[0].amountSar, 33.33);
  assert.equal(tamara.schedule[2].amountSar, 33.34);

  const tabby = calculateInstallmentPlan(380, 4);
  assert.equal(tabby.parts, 4);
  assert.equal(tabby.perInstallmentSar, 95);
  const sum4 = Math.round(tabby.schedule.reduce((s, i) => s + i.amountSar, 0) * 100);
  assert.equal(sum4, 38000);
});

test('payment gateway eligibility blocks custom quotes and out-of-range BNPL amounts', () => {
  assert.equal(getPaymentMethodEligibility('tabby', 40, false).eligible, false);
  assert.equal(getPaymentMethodEligibility('tamara', 12000, false).eligible, false);
  assert.equal(getPaymentMethodEligibility('apple-pay', 380, true).eligible, false);
  assert.equal(getPaymentMethodEligibility('apple-pay', 380, false).eligible, true);
  assert.equal(getPaymentMethodEligibility('whatsapp-concierge', 0, true).eligible, true);
});

test('server-authoritative pricing rejects tampered prices and recomputes catalog price', () => {
  const realProduct = CATALOG_PRODUCTS[0];
  const tamperedResult = recalculateAuthoritativeOrder({
    rawItems: [
      {
        cartItemId: 'tamper-test',
        kind: 'catalog',
        productId: realProduct.id,
        basePriceSar: 1, // Attempted client price tamper
        quantity: 1,
        customization: {
          sizeId: realProduct.availableSizes[0],
          stemCount: realProduct.availableStemCounts[0],
          color: realProduct.colors[0],
          wrappingId: realProduct.availableWrappings[0],
          ribbonId: realProduct.availableRibbons[0],
          presentationId: realProduct.compatiblePresentations[0],
        },
        addons: [],
        personalMessage: {
          recipientName: '',
          message: '',
          senderName: '',
          anonymous: false,
          cardLanguage: 'en',
          specialInstructions: '',
        },
      },
    ],
    deliveryMethod: 'store-pickup',
    areaId: 'al-mahalah',
  });

  assert.equal(tamperedResult.valid, true);
  assert.equal(tamperedResult.normalizedItems[0].basePriceSar, realProduct.basePriceSar);
  assert.ok(tamperedResult.summary.estimatedTotalSar >= realProduct.basePriceSar);

  const invalidProduct = recalculateAuthoritativeOrder({
    rawItems: [{ kind: 'catalog', productId: 'non-existent', quantity: 1, customization: {} }],
    deliveryMethod: 'home-delivery',
    areaId: 'al-mahalah',
  });
  assert.equal(invalidProduct.valid, false);
});

test('paid receipt WhatsApp message includes transaction reference and installment summary', () => {
  const realProduct = CATALOG_PRODUCTS[0];
  const msg = buildPaymentReceiptWhatsAppMessage({
    receipt: {
      sessionId: 'sess-1',
      sessionToken: 'tok-1',
      orderRef: 'FL-99102',
      transactionId: 'SBX-TAP-A1B2C3',
      paymentMethod: 'tabby',
      provider: 'tap',
      mode: 'sandbox',
      status: 'paid_sandbox',
      amountSar: 400,
      currency: 'SAR',
      paidAtIso: '2026-12-13T10:00:00.000Z',
      installments: calculateInstallmentPlan(400, 4),
    },
    items: [
      {
        cartItemId: 'c1',
        kind: 'catalog',
        productId: realProduct.id,
        sku: realProduct.sku,
        nameEn: realProduct.nameEn,
        nameAr: realProduct.nameAr,
        image: realProduct.images[0],
        productUrlPath: `/product/${realProduct.id}`,
        basePriceSar: realProduct.basePriceSar,
        quantity: 1,
        customization: {
          sizeId: realProduct.availableSizes[0],
          stemCount: realProduct.availableStemCounts[0],
          color: realProduct.colors[0],
          wrappingId: realProduct.availableWrappings[0],
          ribbonId: realProduct.availableRibbons[0],
          presentationId: realProduct.compatiblePresentations[0],
        },
        addons: [],
        personalMessage: {
          recipientName: '',
          message: 'Happy Eid',
          senderName: '',
          anonymous: false,
          cardLanguage: 'en',
          specialInstructions: '',
        },
      },
    ],
    checkout: {
      customerName: 'Noura',
      customerPhone: '0551112233',
      recipientName: 'Maha',
      recipientPhone: '0554445566',
      anonymousGifting: false,
      deliveryMethod: 'home-delivery',
      areaId: 'al-mahalah',
      city: 'Abha',
      district: 'Al Mahalah',
      streetAddress: 'King Khalid St',
      buildingNumber: '',
      googleMapsLink: '',
      deliveryDate: '2027-01-10',
      deliveryTimeSlot: '4:00 PM – 7:00 PM',
      deliveryInstructions: '',
      discountCode: '',
    },
    language: 'en',
    originUrl: 'https://wankah.sa',
  });

  assert.match(msg, /FL-99102/);
  assert.match(msg, /SBX-TAP-A1B2C3/);
  assert.match(msg, /4 payments/);
});

test('Tap Payments maps all Saudi payment methods to expected Tap source IDs', () => {
  assert.equal(getTapSourceId('tap-all'), 'src_all');
  assert.equal(getTapSourceId('apple-pay'), 'src_apple_pay');
  assert.equal(getTapSourceId('mada'), 'src_sa.mada');
  assert.equal(getTapSourceId('card'), 'src_card');
  assert.equal(getTapSourceId('tabby'), 'src_tabby.installement');
  assert.equal(getTapSourceId('tamara'), 'src_tamara');
  assert.equal(getTapSourceId('stc-pay'), 'src_sa.stcpay');
});

test('direct payment methods validate Cash on Delivery zones and always allow concierge or transfers', async () => {
  const {
    getPaymentMethodDisplayName,
    isDirectPaymentMethod,
    isSafePaymentLinkUrl,
  } = await import('./payment');

  assert.equal(isDirectPaymentMethod('bank-transfer'), true);
  assert.equal(isDirectPaymentMethod('stc-pay-direct'), true);
  assert.equal(isDirectPaymentMethod('pay-on-pickup'), true);
  assert.equal(isDirectPaymentMethod('cash-on-delivery'), true);
  assert.equal(isDirectPaymentMethod('payment-link'), true);
  assert.equal(isDirectPaymentMethod('whatsapp-concierge'), true);
  assert.equal(isDirectPaymentMethod('apple-pay'), false);

  assert.equal(getPaymentMethodEligibility('bank-transfer', 150, true).eligible, true);
  assert.equal(getPaymentMethodEligibility('payment-link', 150, true).eligible, true);
  assert.equal(
    getPaymentMethodEligibility('cash-on-delivery', 250, false, {
      deliveryMethod: 'home-delivery',
      areaId: 'al-mahalah',
    }).eligible,
    true,
  );
  assert.equal(
    getPaymentMethodEligibility('cash-on-delivery', 250, false, {
      deliveryMethod: 'home-delivery',
      areaId: 'al-soudah',
    }).eligible,
    false,
  );
  assert.equal(
    getPaymentMethodEligibility('cash-on-delivery', 250, false, {
      deliveryMethod: 'store-pickup',
      areaId: 'al-mahalah',
    }).eligible,
    false,
  );

  assert.equal(getPaymentMethodDisplayName('bank-transfer', 'en'), 'Bank Transfer (IBAN)');
  assert.equal(getPaymentMethodDisplayName('payment-link', 'ar'), 'رابط دفع إلكتروني (فاتورة)');
  assert.equal(isSafePaymentLinkUrl('https://pay.example.com/invoice/123'), true);
  assert.equal(isSafePaymentLinkUrl('http://insecure.example.com/pay'), false);
  assert.equal(isSafePaymentLinkUrl('javascript:alert(1)'), false);
});

test('WhatsApp order message includes selected direct payment method, transfer reference, and payment link request', () => {
  const realProduct = CATALOG_PRODUCTS[0];
  const item: CartItem = {
    cartItemId: 'direct-item-1',
    kind: 'catalog',
    productId: realProduct.id,
    sku: realProduct.sku,
    nameEn: realProduct.nameEn,
    nameAr: realProduct.nameAr,
    image: realProduct.images[0],
    productUrlPath: `/product/${realProduct.id}`,
    basePriceSar: realProduct.basePriceSar,
    quantity: 1,
    customization: {
      sizeId: realProduct.availableSizes[0],
      stemCount: realProduct.availableStemCounts[0],
      color: realProduct.colors[0],
      wrappingId: realProduct.availableWrappings[0],
      ribbonId: realProduct.availableRibbons[0],
      presentationId: realProduct.compatiblePresentations[0],
    },
    addons: [],
    personalMessage: {
      recipientName: '',
      message: '',
      senderName: '',
      anonymous: false,
      cardLanguage: 'en',
      specialInstructions: '',
    },
  };

  const checkout: CheckoutFormState = {
    customerName: 'Fahad',
    customerPhone: '0551112233',
    recipientName: 'Reem',
    recipientPhone: '0559998877',
    anonymousGifting: false,
    deliveryMethod: 'home-delivery',
    areaId: 'al-mahalah',
    city: 'Abha',
    district: 'Al Mahalah',
    streetAddress: 'King Khalid Rd',
    buildingNumber: '',
    googleMapsLink: '',
    deliveryDate: '2027-01-15',
    deliveryTimeSlot: '4:00 PM – 7:00 PM',
    deliveryInstructions: '',
    discountCode: '',
    paymentReference: 'REF-8841',
  };

  const bankMsg = buildWhatsAppOrderMessage({
    orderRef: 'FL-20400',
    items: [item],
    checkout,
    language: 'en',
    originUrl: 'https://wankah.sa',
    paymentMethod: 'bank-transfer',
  });
  assert.match(bankMsg, /Bank Transfer \(IBAN\)/);
  assert.match(bankMsg, /REF-8841/);
  assert.match(bankMsg, /IBAN/);

  const linkMsg = buildWhatsAppOrderMessage({
    orderRef: 'FL-20401',
    items: [item],
    checkout,
    language: 'ar',
    originUrl: 'https://wankah.sa',
    paymentMethod: 'payment-link',
  });
  assert.match(linkMsg, /رابط دفع إلكتروني/);
  assert.match(linkMsg, /رابط دفع \/ فاتورة/);
  assert.doesNotMatch(linkMsg, /REF-8841/);
});

