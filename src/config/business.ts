export interface DeliveryArea {
  id: string;
  nameEn: string;
  nameAr: string;
  cityEn: string;
  cityAr: string;
  feeSar: number;
  estimatedWindowEn: string;
  estimatedWindowAr: string;
}

export interface VerifiedReview {
  id: string;
  authorName: string;
  city: string;
  occasion: string;
  quoteEn: string;
  quoteAr: string;
  dateLabel: string;
}

export const BUSINESS_CONFIG = {
  brand: {
    nameEn: 'Wanzah',
    nameAr: 'ونزة',
    taglineEn: 'Luxury Floral Boutique & Celebrations',
    taglineAr: 'بوتيك ونزة الفاخر للزهور والاحتفالات',
    logoDark: '/assets/wanzah-logo-dark.png',
    logoIvory: '/assets/wanzah-logo-ivory.png',
    logoSourcePdf: '/assets/aistudio/logo_4_bd836ee6.pdf',
  },
  contact: {
    whatsappLocal: '0552772203',
    // International WhatsApp format without spaces or '+'
    whatsappIntl: '966552772203',
    phoneDisplay: '+966 55 277 2203',
    locationEn: 'Al Mahalah, Abha',
    locationAr: 'أبها - المحالة',
    addressEn: 'Al Mahalah District, King Khalid University Corridor, Abha, Aseer, Saudi Arabia',
    addressAr: 'حي المحالة، طريق جامعة الملك خالد، أبها، منطقة عسير، المملكة العربية السعودية',
    googleMapsUrl: 'https://maps.google.com/?q=18.2465,42.5670',
    coordinates: { lat: 18.2465, lng: 42.5670 },
    instagramHandle: '@wanzah.flowers',
    instagramUrl: 'https://www.instagram.com/wanzah.flowers/',
    email: 'concierge@wanzah.sa',
  },
  hours: {
    en: [
      { days: 'Saturday – Thursday', time: '9:30 AM – 11:30 PM' },
      { days: 'Friday', time: '1:30 PM – 11:30 PM' },
    ],
    ar: [
      { days: 'السبت – الخميس', time: '٩:٣٠ صباحاً – ١١:٣٠ مساءً' },
      { days: 'الجمعة', time: '١:٣٠ ظهراً – ١١:٣٠ مساءً' },
    ],
  },
  currency: {
    code: 'SAR' as const,
    labelEn: 'SAR',
    labelAr: 'ر.س',
    freeDeliveryThresholdSar: 600,
  },
  languages: ['en', 'ar'] as const,
  promotionalBanner: {
    enabled: true,
    code: 'ASEERBLOOM',
    textEn: 'Complimentary Aseer delivery on bespoke orders above 600 SAR · Same-day dispatch requests in Abha',
    textAr: 'توصيل مجاني داخل أبها والمحالة للطلبات فوق ٦٠٠ ر.س · تتوفر طلبات التوصيل في نفس اليوم',
  },
  deliveryAreas: [
    {
      id: 'al-mahalah',
      nameEn: 'Al Mahalah (Boutique District)',
      nameAr: 'المحالة (حي البوتيك)',
      cityEn: 'Abha',
      cityAr: 'أبها',
      feeSar: 20,
      estimatedWindowEn: 'Within 2–3 hours upon confirmation',
      estimatedWindowAr: 'خلال ٢ إلى ٣ ساعات بعد التأكيد',
    },
    {
      id: 'abha-center',
      nameEn: 'Abha City & Al Mansak',
      nameAr: 'وسط أبها والمنسك',
      cityEn: 'Abha',
      cityAr: 'أبها',
      feeSar: 25,
      estimatedWindowEn: 'Within 3–4 hours upon confirmation',
      estimatedWindowAr: 'خلال ٣ إلى ٤ ساعات بعد التأكيد',
    },
    {
      id: 'khamis-mushait',
      nameEn: 'Khamis Mushait',
      nameAr: 'خميس مشيط',
      cityEn: 'Khamis Mushait',
      cityAr: 'خميس مشيط',
      feeSar: 35,
      estimatedWindowEn: 'Scheduled same-day windows',
      estimatedWindowAr: 'مواعيد مجدولة في نفس اليوم',
    },
    {
      id: 'ahad-rafidah',
      nameEn: 'Ahad Rafidah & Airport Corridor',
      nameAr: 'أحد رفيدة وطريق المطار',
      cityEn: 'Ahad Rafidah',
      cityAr: 'أحد رفيدة',
      feeSar: 45,
      estimatedWindowEn: 'Scheduled delivery windows',
      estimatedWindowAr: 'فترات توصيل مجدولة',
    },
    {
      id: 'al-soudah',
      nameEn: 'Al Soudah & Highland Villas',
      nameAr: 'السودة والمنتجعات الجبلية',
      cityEn: 'Abha Highlands',
      cityAr: 'مرتفعات أبها',
      feeSar: 55,
      estimatedWindowEn: 'Advance scheduled dispatch',
      estimatedWindowAr: 'تنسيق مسبق للموعد',
    },
  ] satisfies DeliveryArea[],
  // Populate only with genuine, verified client testimonials. Left empty so no fabricated reviews are shown.
  verifiedCustomerReviews: [] as VerifiedReview[],
  orderReferencePrefix: 'FL',
};
