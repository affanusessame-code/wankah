export type Language = 'en' | 'ar';

export type FlowerType =
  | 'Roses'
  | 'Tulips'
  | 'Peonies'
  | 'Lilies'
  | 'Orchids'
  | 'Hydrangeas'
  | 'Sunflowers'
  | 'Carnations'
  | 'Chrysanthemums'
  | "Baby's Breath"
  | 'Mixed Flowers'
  | 'Exotic Flowers';

export type ArrangementType =
  | 'Hand-tied Bouquets'
  | 'Flower Boxes'
  | 'Flower Baskets'
  | 'Floral Vases'
  | 'Acrylic Flower Boxes'
  | 'Heart-shaped Arrangements'
  | 'Forever Roses'
  | 'Luxury Arrangements'
  | 'Flower Stands'
  | 'Bridal Bouquets';

export type OccasionType =
  | 'Birthday'
  | 'Anniversary'
  | 'Wedding'
  | 'Engagement'
  | 'Graduation'
  | 'Love & Romance'
  | 'Newborn Baby'
  | 'Congratulations'
  | "Mother's Day"
  | "Valentine's Day"
  | 'Ramadan'
  | 'Eid Al-Fitr'
  | 'Eid Al-Adha'
  | 'Saudi National Day'
  | 'Saudi Founding Day'
  | 'Get Well Soon'
  | 'Thank You'
  | 'Apology'
  | 'Just Because'
  | 'Corporate Gifting';

export type ColorTone =
  | 'Red'
  | 'Pink'
  | 'White'
  | 'Purple'
  | 'Yellow'
  | 'Peach'
  | 'Blue'
  | 'Pastel'
  | 'Mixed Colors';

export type BudgetBand =
  | 'under-100'
  | '100-200'
  | '200-350'
  | '350-500'
  | 'above-500';

export type ProductSizeId = 'petite' | 'classic' | 'grand' | 'luxury';
export type WrappingId =
  | 'classic-ivory'
  | 'luxury-black'
  | 'pastel-pink'
  | 'champagne-gold'
  | 'transparent'
  | 'korean-style';
export type RibbonId =
  | 'champagne-gold'
  | 'botanical-green'
  | 'dusty-rose'
  | 'ivory-silk'
  | 'midnight-velvet';
export type PresentationId = 'hand-tied' | 'luxury-box' | 'glass-vase' | 'basket';
export type AvailabilityStatus = 'in_stock' | 'seasonal' | 'made_to_order';

export type GiftCollectionTag =
  | 'Chocolates'
  | 'Cakes'
  | 'Perfumes'
  | 'Teddy Bears'
  | 'Balloons'
  | 'Luxury Hampers'
  | 'Personalized Gifts'
  | 'Indoor Plants'
  | 'Vases & Accessories';

export interface Product {
  id: string;
  sku: string;
  isDemoProduct: boolean;
  nameEn: string;
  nameAr: string;
  shortDescEn: string;
  shortDescAr: string;
  descriptionEn: string;
  descriptionAr: string;
  basePriceSar: number;
  images: string[];
  flowerTypes: FlowerType[];
  arrangement: ArrangementType;
  occasions: OccasionType[];
  colors: ColorTone[];
  giftCollections?: GiftCollectionTag[];
  availableSizes: ProductSizeId[];
  availableStemCounts: number[];
  allowsCustomStemCount: boolean;
  compatiblePresentations: PresentationId[];
  availableWrappings: WrappingId[];
  availableRibbons: RibbonId[];
  compositionEn: string;
  compositionAr: string;
  dimensionsEn: string;
  dimensionsAr: string;
  careInstructionsEn: string;
  careInstructionsAr: string;
  availability: AvailabilityStatus;
  badgeEn?: string;
  badgeAr?: string;
  curatedRank: number;
  isNewArrival?: boolean;
  isFeaturedCurated?: boolean;
  isSignatureLuxury?: boolean;
  isGiftItem?: boolean;
  seoDescriptionEn: string;
  seoDescriptionAr: string;
}

export interface AddonItem {
  id: string;
  nameEn: string;
  nameAr: string;
  priceSar: number;
  image: string;
  categoryEn: string;
  categoryAr: string;
}

export interface SelectedAddon {
  addonId: string;
  quantity: number;
}

export interface PersonalMessageData {
  recipientName: string;
  message: string;
  senderName: string;
  anonymous: boolean;
  cardLanguage: 'en' | 'ar';
  specialInstructions: string;
}

export interface ProductCustomization {
  sizeId: ProductSizeId;
  stemCount: number | 'custom';
  customStemCount?: number;
  color: ColorTone;
  wrappingId: WrappingId;
  ribbonId: RibbonId;
  presentationId: PresentationId;
}

export interface CartItem {
  cartItemId: string;
  kind: 'catalog' | 'custom-bouquet';
  productId: string;
  sku: string;
  nameEn: string;
  nameAr: string;
  image: string;
  productUrlPath: string;
  basePriceSar: number;
  quantity: number;
  customization: ProductCustomization;
  customBouquetSummary?: {
    selectedFlowers: { flower: FlowerType; stems: number }[];
    palette: ColorTone;
    arrangementStyle: string;
    customBudgetSar?: string;
    inspirationNotes?: string;
    priceToBeConfirmed: boolean;
  };
  addons: SelectedAddon[];
  personalMessage: PersonalMessageData;
}

export type DeliveryMethod =
  | 'home-delivery'
  | 'store-pickup'
  | 'scheduled-delivery'
  | 'same-day-request'
  | 'midnight-surprise-request';

export interface CheckoutFormState {
  customerName: string;
  customerPhone: string;
  recipientName: string;
  recipientPhone: string;
  anonymousGifting: boolean;
  deliveryMethod: DeliveryMethod;
  areaId: string;
  city: string;
  district: string;
  streetAddress: string;
  buildingNumber: string;
  googleMapsLink: string;
  deliveryDate: string;
  deliveryTimeSlot: string;
  deliveryInstructions: string;
  discountCode: string;
  paymentReference?: string;
}

export type DirectPaymentMethodId =
  | 'whatsapp-concierge'
  | 'payment-link'
  | 'bank-transfer'
  | 'stc-pay-direct'
  | 'pay-on-pickup'
  | 'cash-on-delivery';

export type OnlinePaymentMethodId =
  | 'tap-all'
  | 'apple-pay'
  | 'mada'
  | 'card'
  | 'tabby'
  | 'tamara'
  | 'stc-pay';

export type CheckoutPaymentMethod = OnlinePaymentMethodId | DirectPaymentMethodId;

export interface InstallmentScheduleItem {
  index: number;
  labelEn: string;
  labelAr: string;
  amountSar: number;
}

export interface InstallmentPlan {
  parts: 3 | 4;
  perInstallmentSar: number;
  schedule: InstallmentScheduleItem[];
}

export interface GatewayRuntimeStatus {
  id: OnlinePaymentMethodId;
  provider: 'tap';
  tapSourceId: string;
  mode: 'live' | 'sandbox';
  enabled: boolean;
}

export interface PaymentReceipt {
  sessionId: string;
  sessionToken: string;
  orderRef: string;
  transactionId: string;
  paymentMethod: CheckoutPaymentMethod;
  provider: 'tap' | 'whatsapp';
  mode: 'live' | 'sandbox';
  status: 'paid_live' | 'paid_sandbox' | 'pending_whatsapp';
  amountSar: number;
  currency: 'SAR';
  paidAtIso: string;
  installments?: InstallmentPlan;
  cardBrandLabel?: string;
}


