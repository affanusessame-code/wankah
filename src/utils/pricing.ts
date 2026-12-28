import { BUSINESS_CONFIG } from '../config/business.ts';
import {
  ADDON_CATALOG,
  FLOWER_TYPE_LIST,
  PRESENTATION_OPTIONS,
  SIZE_OPTIONS,
  WRAPPING_OPTIONS,
} from '../data/catalog.ts';
import type {
  CartItem,
  DeliveryMethod,
  FlowerType,
  Language,
  Product,
  ProductCustomization,
  SelectedAddon,
} from '../types/floral';

export function formatCurrency(amount: number, lang: Language): string {
  const rounded = Math.round(amount);
  return lang === 'ar'
    ? `${rounded.toLocaleString('en-US')} ${BUSINESS_CONFIG.currency.labelAr}`
    : `${rounded.toLocaleString('en-US')} ${BUSINESS_CONFIG.currency.labelEn}`;
}

export function calculateCustomizationDeltaSar(
  product: Pick<Product, 'availableStemCounts'>,
  customization: ProductCustomization,
): { deltaSar: number; priceToBeConfirmed: boolean } {
  const sizeDelta = SIZE_OPTIONS.find((s) => s.id === customization.sizeId)?.deltaSar ?? 0;
  const wrapDelta = WRAPPING_OPTIONS.find((w) => w.id === customization.wrappingId)?.deltaSar ?? 0;
  const presDelta = PRESENTATION_OPTIONS.find((p) => p.id === customization.presentationId)?.deltaSar ?? 0;

  if (customization.stemCount === 'custom') {
    const customCount = customization.customStemCount ?? 0;
    if (customCount <= 0) {
      return { deltaSar: sizeDelta + wrapDelta + presDelta, priceToBeConfirmed: true };
    }
    const baseStems = product.availableStemCounts[0] ?? 12;
    const stemDiff = Math.max(0, customCount - baseStems);
    return {
      deltaSar: sizeDelta + wrapDelta + presDelta + stemDiff * 9,
      priceToBeConfirmed: false,
    };
  }

  const baseStems = product.availableStemCounts[0] ?? 12;
  const stemDiff = Math.max(0, customization.stemCount - baseStems);
  const stemDelta = stemDiff * 8;

  return {
    deltaSar: sizeDelta + wrapDelta + presDelta + stemDelta,
    priceToBeConfirmed: false,
  };
}

export function calculateAddonsTotalSar(addons: SelectedAddon[]): number {
  return addons.reduce((sum, sel) => {
    const found = ADDON_CATALOG.find((a) => a.id === sel.addonId);
    if (!found || sel.quantity <= 0) return sum;
    return sum + found.priceSar * sel.quantity;
  }, 0);
}

export function calculateCartItemTotals(item: CartItem): {
  unitBaseSar: number;
  unitCustomizationSar: number;
  unitAddonsSar: number;
  lineTotalSar: number;
  priceToBeConfirmed: boolean;
} {
  if (item.kind === 'custom-bouquet') {
    const isTbc = Boolean(item.customBouquetSummary?.priceToBeConfirmed);
    const wrapDelta = WRAPPING_OPTIONS.find((w) => w.id === item.customization.wrappingId)?.deltaSar ?? 0;
    const presDelta = PRESENTATION_OPTIONS.find((p) => p.id === item.customization.presentationId)?.deltaSar ?? 0;
    const unitAddons = calculateAddonsTotalSar(item.addons);
    const unitCustomization = wrapDelta + presDelta;
    const lineTotal = (item.basePriceSar + unitCustomization + unitAddons) * item.quantity;
    return {
      unitBaseSar: item.basePriceSar,
      unitCustomizationSar: unitCustomization,
      unitAddonsSar: unitAddons,
      lineTotalSar: lineTotal,
      priceToBeConfirmed: isTbc,
    };
  }

  const sizeDelta = SIZE_OPTIONS.find((s) => s.id === item.customization.sizeId)?.deltaSar ?? 0;
  const wrapDelta = WRAPPING_OPTIONS.find((w) => w.id === item.customization.wrappingId)?.deltaSar ?? 0;
  const presDelta = PRESENTATION_OPTIONS.find((p) => p.id === item.customization.presentationId)?.deltaSar ?? 0;
  let stemDelta = 0;
  let tbc = false;

  if (item.customization.stemCount === 'custom') {
    const customCount = item.customization.customStemCount ?? 0;
    if (customCount <= 0) {
      tbc = true;
    } else {
      stemDelta = Math.max(0, customCount - 12) * 9;
    }
  } else {
    stemDelta = Math.max(0, item.customization.stemCount - 12) * 6;
  }

  const unitCustomization = sizeDelta + wrapDelta + presDelta + stemDelta;
  const unitAddons = calculateAddonsTotalSar(item.addons);
  const lineTotal = (item.basePriceSar + unitCustomization + unitAddons) * item.quantity;

  return {
    unitBaseSar: item.basePriceSar,
    unitCustomizationSar: unitCustomization,
    unitAddonsSar: unitAddons,
    lineTotalSar: lineTotal,
    priceToBeConfirmed: tbc,
  };
}

export function estimateCustomBouquetPrice(params: {
  selectedFlowers: { flower: FlowerType; stems: number }[];
  wrappingId: ProductCustomization['wrappingId'];
  presentationId: ProductCustomization['presentationId'];
  addons: SelectedAddon[];
  hasCustomBudgetOrRequest: boolean;
}): {
  flowersSubtotalSar: number;
  stylingSar: number;
  addonsSar: number;
  estimatedTotalSar: number | null;
  priceToBeConfirmed: boolean;
} {
  const wrapDelta = WRAPPING_OPTIONS.find((w) => w.id === params.wrappingId)?.deltaSar ?? 0;
  const presDelta = PRESENTATION_OPTIONS.find((p) => p.id === params.presentationId)?.deltaSar ?? 0;
  const addonsSar = calculateAddonsTotalSar(params.addons);

  if (params.hasCustomBudgetOrRequest || params.selectedFlowers.length === 0) {
    return {
      flowersSubtotalSar: 0,
      stylingSar: wrapDelta + presDelta,
      addonsSar,
      estimatedTotalSar: null,
      priceToBeConfirmed: true,
    };
  }

  const flowersSubtotal = params.selectedFlowers.reduce((sum, entry) => {
    const meta = FLOWER_TYPE_LIST.find((f) => f.id === entry.flower);
    const stemPrice = meta?.pricePerStemSar ?? 15;
    return sum + stemPrice * Math.max(1, entry.stems);
  }, 0);

  const stylingSar = 35 + wrapDelta + presDelta;
  return {
    flowersSubtotalSar: flowersSubtotal,
    stylingSar,
    addonsSar,
    estimatedTotalSar: flowersSubtotal + stylingSar + addonsSar,
    priceToBeConfirmed: false,
  };
}

export function calculateCartSummary(params: {
  items: CartItem[];
  deliveryMethod: DeliveryMethod;
  areaId: string;
  discountCode?: string;
}): {
  productsAndCustomizationsSar: number;
  addonsSar: number;
  discountSar: number;
  deliverySar: number;
  estimatedTotalSar: number;
  freeDeliveryApplied: boolean;
  hasPriceToBeConfirmed: boolean;
} {
  let productsAndCustomizations = 0;
  let addonsTotal = 0;
  let hasPriceToBeConfirmed = false;

  for (const item of params.items) {
    const line = calculateCartItemTotals(item);
    if (line.priceToBeConfirmed) hasPriceToBeConfirmed = true;
    productsAndCustomizations += (line.unitBaseSar + line.unitCustomizationSar) * item.quantity;
    addonsTotal += line.unitAddonsSar * item.quantity;
  }

  const subtotal = productsAndCustomizations + addonsTotal;

  let discountSar = 0;
  const normalizedCode = (params.discountCode ?? '').trim().toUpperCase();
  if (normalizedCode === BUSINESS_CONFIG.promotionalBanner.code && subtotal >= 250) {
    discountSar = Math.round(subtotal * 0.1);
  }

  let deliverySar = 0;
  let freeDeliveryApplied = false;
  if (params.deliveryMethod !== 'store-pickup' && params.items.length > 0) {
    if (subtotal - discountSar >= BUSINESS_CONFIG.currency.freeDeliveryThresholdSar) {
      deliverySar = 0;
      freeDeliveryApplied = true;
    } else {
      const area = BUSINESS_CONFIG.deliveryAreas.find((a) => a.id === params.areaId);
      deliverySar = area?.feeSar ?? BUSINESS_CONFIG.deliveryAreas[0].feeSar;
    }
  }

  const estimatedTotalSar = Math.max(0, subtotal - discountSar + deliverySar);

  return {
    productsAndCustomizationsSar: productsAndCustomizations,
    addonsSar: addonsTotal,
    discountSar,
    deliverySar,
    estimatedTotalSar,
    freeDeliveryApplied,
    hasPriceToBeConfirmed,
  };
}
