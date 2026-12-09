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
    originUrl: 'https://wanzah.sa',
  });
  assert.match(msgEn, /FL-10293/);
  assert.match(msgEn, /FLR-002/);
  assert.match(msgEn, /https:\/\/wanzah\.sa\/product\/flr-002/);
  assert.match(msgEn, /ألف مبروك التخرج/);

  const url = buildWhatsAppUrl(msgEn);
  assert.ok(url.startsWith('https://wa.me/966552772203?text='));

  const msgAr = buildWhatsAppOrderMessage({
    orderRef: 'FL-10293',
    items: [sampleItem],
    checkout,
    language: 'ar',
    originUrl: 'https://wanzah.sa',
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
