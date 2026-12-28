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
    nameEn: 'Wankah',
    nameAr: 'ونكة',
    taglineEn: 'Luxury Floral Boutique & Celebrations',
    taglineAr: 'بوتيك ونكة الفاخر للزهور والاحتفالات',
    logoDark: '/assets/wankah-logo-dark.png',
    logoIvory: '/assets/wankah-logo-ivory.png',
    logoSourcePdf: '/assets/aistudio/logo_4_bd836ee6.pdf',
    logoKitZip: '/assets/logo-parts/wankah-divided-brand-kit.zip',
    logoParts: {
      emblem: {
        pdf: '/assets/logo-parts/wankah-emblem.pdf',
        svg: '/assets/logo-parts/wankah-emblem.svg',
        pngDark: '/assets/logo-parts/wankah-emblem-dark.png',
        pngIvory: '/assets/logo-parts/wankah-emblem-ivory.png',
        dimensions: '265 × 273 pt',
      },
      wordmark: {
        pdf: '/assets/logo-parts/wankah-wordmark.pdf',
        svg: '/assets/logo-parts/wankah-wordmark.svg',
        pngDark: '/assets/logo-parts/wankah-wordmark-dark.png',
        pngIvory: '/assets/logo-parts/wankah-wordmark-ivory.png',
        dimensions: '374 × 254 pt',
      },
      arabic: {
        pdf: '/assets/logo-parts/wankah-arabic.pdf',
        svg: '/assets/logo-parts/wankah-arabic.svg',
        pngDark: '/assets/logo-parts/wankah-arabic-dark.png',
        pngIvory: '/assets/logo-parts/wankah-arabic-ivory.png',
        dimensions: '374 × 253 pt',
      },
      latin: {
        pdf: '/assets/logo-parts/wankah-latin.pdf',
        svg: '/assets/logo-parts/wankah-latin.svg',
        pngDark: '/assets/logo-parts/wankah-latin-dark.png',
        pngIvory: '/assets/logo-parts/wankah-latin-ivory.png',
        dimensions: '265 × 39 pt',
      },
      full: {
        pdf: '/assets/logo-parts/wankah-full.pdf',
        svg: '/assets/logo-parts/wankah-full.svg',
        pngDark: '/assets/logo-parts/wankah-full-dark.png',
        pngIvory: '/assets/logo-parts/wankah-full-ivory.png',
        dimensions: '677 × 273 pt',
      },
    },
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
    instagramHandle: '@wankah.flowers',
    instagramUrl: 'https://www.instagram.com/wankah.flowers/',
    email: 'concierge@wankah.sa',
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
  directPayments: {
    defaultMethod: 'whatsapp-concierge' as const,
    bankTransfer: {
      // Leave empty until ready to display real boutique bank account details publicly.
      // When blank, checkout asks WhatsApp Concierge to send the active IBAN immediately upon confirmation.
      bankNameEn: '',
      bankNameAr: '',
      accountHolderEn: '',
      accountHolderAr: '',
      iban: '',
      accountNumber: '',
    },
    stcPay: {
      // Leave empty until your registered STC Pay number is confirmed.
      number: '',
      accountLabelEn: 'Wankah Floral Boutique',
      accountLabelAr: 'بوتيك ونكة للزهور',
    },
    paymentLink: {
      // Optional reusable HTTPS invoice/payment portal link (e.g., MyFatoorah / PayTabs / Geidea).
      // When blank, checkout generates a WhatsApp request asking our team to reply with a one-click link.
      url: '',
      providerLabelEn: 'Invoice / Payment Link',
      providerLabelAr: 'رابط دفع مباشر',
    },
    cashOnDelivery: {
      allowedAreaIds: ['al-mahalah', 'abha-center'] as string[],
      feeSar: 0,
    },
    methods: [
      {
        id: 'whatsapp-concierge' as const,
        nameEn: 'WhatsApp Concierge',
        nameAr: 'التأكيد عبر واتساب',
        subtitleEn: 'Confirm availability first, then arrange payment directly with our florist',
        subtitleAr: 'نؤكد التوفر أولاً ثم ننسّق الدفع مباشرة مع منسق الزهور',
        badgeEn: 'Instant',
        badgeAr: 'فوري',
        enabled: true,
      },
      {
        id: 'payment-link' as const,
        nameEn: 'Payment Link (Invoice)',
        nameAr: 'رابط دفع إلكتروني (فاتورة)',
        subtitleEn: 'Receive a secure one-click link via WhatsApp to pay by mada, Apple Pay, or card',
        subtitleAr: 'نرسل لك رابط دفع آمن عبر واتساب للدفع بمدى أو Apple Pay أو البطاقة',
        badgeEn: 'Recommended',
        badgeAr: 'موصى به',
        enabled: true,
      },
      {
        id: 'bank-transfer' as const,
        nameEn: 'Bank Transfer (IBAN)',
        nameAr: 'تحويل بنكي (آيبان)',
        subtitleEn: 'Transfer via any Saudi bank app and share the receipt on WhatsApp',
        subtitleAr: 'حوّل عبر تطبيق بنكك وأرسل إيصال التحويل على واتساب',
        badgeEn: 'No Fee',
        badgeAr: 'بدون رسوم',
        enabled: true,
      },
      {
        id: 'stc-pay-direct' as const,
        nameEn: 'STC Pay Transfer',
        nameAr: 'تحويل STC Pay',
        subtitleEn: 'Send directly from your STC Pay wallet and confirm via WhatsApp',
        subtitleAr: 'حوّل مباشرة عبر محفظة STC Pay وأكد الطلب عبر واتساب',
        badgeEn: 'Fast',
        badgeAr: 'سريع',
        enabled: true,
      },
      {
        id: 'pay-on-pickup' as const,
        nameEn: 'Pay on Pickup',
        nameAr: 'الدفع عند الاستلام من البوتيك',
        subtitleEn: 'Pay in person by mada, card, or cash at Al Mahalah, Abha',
        subtitleAr: 'ادفع عند زيارة البوتيك في المحالة، أبها (مدى أو بطاقة أو نقداً)',
        badgeEn: 'Al Mahalah',
        badgeAr: 'المحالة',
        enabled: true,
      },
      {
        id: 'cash-on-delivery' as const,
        nameEn: 'Cash on Delivery',
        nameAr: 'الدفع عند التوصيل',
        subtitleEn: 'Available for local Abha & Al Mahalah delivery orders upon confirmation',
        subtitleAr: 'متاح لطلبات التوصيل داخل أبها والمحالة بعد التأكيد',
        badgeEn: 'Local Abha',
        badgeAr: 'أبها والمحالة',
        enabled: true,
      },
    ],
  },
  paymentGateways: {
    enabled: true,
    providerNameEn: 'Tap Payments',
    providerNameAr: 'بوابة الدفع الموحدة Tap',
    defaultMethod: 'tap-all' as const,
    methods: [
      {
        id: 'tap-all' as const,
        provider: 'tap' as const,
        tapSourceId: 'src_all',
        nameEn: 'Tap Payments · All Methods',
        nameAr: 'Tap · جميع وسائل الدفع',
        subtitleEn: 'Apple Pay, mada, Visa, Mastercard, Tabby, Tamara & STC Pay in one checkout',
        subtitleAr: 'Apple Pay، مدى، فيزا، ماستركارد، تابي، تمارا وSTC Pay في صفحة واحدة',
        minSar: 10,
        maxSar: 50000,
        enabled: true,
      },
      {
        id: 'apple-pay' as const,
        provider: 'tap' as const,
        tapSourceId: 'src_apple_pay',
        nameEn: 'Apple Pay',
        nameAr: 'Apple Pay',
        subtitleEn: 'Express checkout via Tap Payments',
        subtitleAr: 'دفع فوري عبر Tap Payments',
        minSar: 10,
        maxSar: 50000,
        enabled: true,
      },
      {
        id: 'mada' as const,
        provider: 'tap' as const,
        tapSourceId: 'src_sa.mada',
        nameEn: 'mada Debit Card',
        nameAr: 'بطاقة مدى',
        subtitleEn: 'Saudi national debit network via Tap',
        subtitleAr: 'الدفع المباشر عبر مدى عبر Tap',
        minSar: 10,
        maxSar: 50000,
        enabled: true,
      },
      {
        id: 'card' as const,
        provider: 'tap' as const,
        tapSourceId: 'src_card',
        nameEn: 'Visa / Mastercard',
        nameAr: 'فيزا / ماستركارد',
        subtitleEn: '3D Secure credit & debit cards via Tap',
        subtitleAr: 'بطاقات الائتمان والدفع المسبق الآمنة',
        minSar: 10,
        maxSar: 50000,
        enabled: true,
      },
      {
        id: 'tabby' as const,
        provider: 'tap' as const,
        tapSourceId: 'src_tabby.installement',
        nameEn: 'Tabby · Split in 4',
        nameAr: 'تابي · ٤ دفعات',
        subtitleEn: '4 interest-free monthly payments via Tap',
        subtitleAr: '٤ دفعات شهرية بدون فوائد عبر Tap',
        installments: 4 as const,
        minSar: 50,
        maxSar: 10000,
        enabled: true,
      },
      {
        id: 'tamara' as const,
        provider: 'tap' as const,
        tapSourceId: 'src_tamara',
        nameEn: 'Tamara · Split in 3',
        nameAr: 'تمارا · ٣ دفعات',
        subtitleEn: '3 interest-free monthly payments via Tap',
        subtitleAr: '٣ دفعات شهرية بدون فوائد عبر Tap',
        installments: 3 as const,
        minSar: 50,
        maxSar: 10000,
        enabled: true,
      },
      {
        id: 'stc-pay' as const,
        provider: 'tap' as const,
        tapSourceId: 'src_sa.stcpay',
        nameEn: 'STC Pay',
        nameAr: 'STC Pay',
        subtitleEn: 'Saudi digital wallet via Tap',
        subtitleAr: 'محفظة STC Pay عبر Tap',
        minSar: 10,
        maxSar: 20000,
        enabled: true,
      },
    ],
  },
};


