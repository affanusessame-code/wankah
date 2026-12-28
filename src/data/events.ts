import { IMAGES } from './catalog';

export interface EventService {
  id: string;
  titleEn: string;
  titleAr: string;
  descEn: string;
  descAr: string;
  image: string;
}

export interface EventPackage {
  id: 'essential' | 'signature' | 'royal';
  nameEn: string;
  nameAr: string;
  startingPriceLabelEn: string;
  startingPriceLabelAr: string;
  summaryEn: string;
  summaryAr: string;
  inclusionsEn: string[];
  inclusionsAr: string[];
}

export const EVENT_SERVICES: EventService[] = [
  {
    id: 'wedding-floral',
    titleEn: 'Wedding Floral Decoration',
    titleAr: 'تنسيق زهور حفلات الزفاف',
    descEn: 'Full ceremonial and reception botanical architecture tailored to your venue palette.',
    descAr: 'تصميم متكامل لزهور قاعات الزفاف والمداخل ومنصات الكوشة وفق ذوقكم.',
    image: IMAGES.wWhitePeacockWrap,
  },
  {
    id: 'engagement-decor',
    titleEn: 'Engagement Decoration',
    titleAr: 'تنسيق حفلات الخطوبة والملكة',
    descEn: 'Romantic floral backdrops, ring-exchange plinths, and candlelit guest tables.',
    descAr: 'خلفيات زهور رومانسية ومنصات استقبال وأناقة طاولات الضيوف بالشموع.',
    image: IMAGES.wWeddingCandleBowl,
  },
  {
    id: 'birthday-setups',
    titleEn: 'Birthday Party Setups',
    titleAr: 'تجهيز حفلات أعياد الميلاد',
    descEn: 'Editorial floral pillars, organic balloon garlands, and custom cake tables.',
    descAr: 'أعمدة زهور فاخرة وبالونات متناسقة وتنسيق طاولة الكيك والضيافة.',
    image: IMAGES.wCakeAcrylicRibbon,
  },
  {
    id: 'baby-showers',
    titleEn: 'Baby Showers',
    titleAr: 'حفلات استقبال الأم والمولود',
    descEn: 'Soft pastel botanical styling with linen signage and welcoming floral favors.',
    descAr: 'تصاميم باستيل ناعمة مع لوحات ترحيبية وتوزيعات زهور أنيقة.',
    image: IMAGES.wWhiteBlossomPedestal,
  },
  {
    id: 'newborn-celebrations',
    titleEn: 'Newborn Celebrations',
    titleAr: 'تجهيز غرف واستقبال المواليد',
    descEn: 'Hospital suite and home nursery floral welcomes with delicate hypoallergenic blooms.',
    descAr: 'تنسيق غرف المستشفى والمنازل لاستقبال المواليد بأزهار ناعمة وآمنة.',
    image: IMAGES.wBlushLilyWrap,
  },
  {
    id: 'graduation-celebrations',
    titleEn: 'Graduation Celebrations',
    titleAr: 'تنسيق حفلات التخرج',
    descEn: 'Statement congratulatory arches, photo-frame installations, and bespoke honor bouquets.',
    descAr: 'أقواس تهنئة فاخرة وزوايا تصوير مخصصة وباقات تكريم للخريجين.',
    image: IMAGES.wWildGardenWrap,
  },
  {
    id: 'anniversary-surprises',
    titleEn: 'Anniversary Surprises',
    titleAr: 'مفاجآت الذكرى السنوية',
    descEn: 'Intimate suite and majlis transformations with candle paths and crimson roses.',
    descAr: 'تجهيز خاص للمجالس والأجنحة بالورود الحمراء وممرات الشموع.',
    image: IMAGES.wPeachRoselilyWrap,
  },
  {
    id: 'proposal-setups',
    titleEn: 'Proposal Setups',
    titleAr: 'تجهيز طلب الزواج',
    descEn: 'Discreet highland or private garden floral arches designed for unforgettable moments.',
    descAr: 'أقواس زهور خاصة للحدائق والمنتجعات في أبها للحظات لا تُنسى.',
    image: IMAGES.wPinkPlumTulips,
  },
  {
    id: 'bridal-bouquets',
    titleEn: 'Bridal Bouquets',
    titleAr: 'مسكات العرائس',
    descEn: 'Bespoke hand-tied bridal and bridesmaid florals matched to gown fabric and silhouette.',
    descAr: 'تصميم مسكات العروس والوصيفات بما يتناغم مع تفاصيل الفستان.',
    image: IMAGES.wMoodyKraftAnthurium,
  },
  {
    id: 'table-centerpieces',
    titleEn: 'Luxury Table Centerpieces',
    titleAr: 'تنسيقات طاولات الضيافة الفاخرة',
    descEn: 'Low-profile sculptural bowls, tall crystal risers, and seasonal taper candle pairings.',
    descAr: 'تنسيقات منخفضة ومرتفعة للطاولات مع حوامل شموع كريستالية.',
    image: IMAGES.wGreenGlassVase,
  },
  {
    id: 'stage-floral',
    titleEn: 'Stage Floral Arrangements',
    titleAr: 'تنسيق المنصات والكوش',
    descEn: 'Architectural cascades framing wedding stages, speaker podiums, and honor seating.',
    descAr: 'شلالات زهور معمارية للمنصات الرئيسية ومقاعد التكريم.',
    image: IMAGES.wPedestalStandOrchids,
  },
  {
    id: 'corporate-events',
    titleEn: 'Corporate Events',
    titleAr: 'الفعاليات والمؤتمرات الرسمية',
    descEn: 'Executive stage florals, VIP lounge vases, and branded gifting stations across Aseer.',
    descAr: 'تنسيق المنصات الرسمية وصالات كبار الشخصيات وهدايا المؤسسات.',
    image: IMAGES.wWhiteCeramicGladiolus,
  },
  {
    id: 'hotel-restaurant',
    titleEn: 'Hotel & Restaurant Decoration',
    titleAr: 'تزيين الفنادق والمطاعم',
    descEn: 'Weekly refreshed lobby sculptures and dining room botanical styling.',
    descAr: 'تصاميم أسبوعية متجددة لبهو الفنادق وطاولات المطاعم الراقية.',
    image: IMAGES.wProteaAlliumVase,
  },
  {
    id: 'ramadan-eid',
    titleEn: 'Ramadan & Eid Decoration',
    titleAr: 'ديكورات رمضان والعيد',
    descEn: 'Crescent floral arches, olive branches, lanterns, and Eid hospitality tables.',
    descAr: 'أقواس هلالية وأغصان زيتون وفوانيس وموائد ضيافة العيد.',
    image: IMAGES.wYellowOrchidReed,
  },
  {
    id: 'private-villa',
    titleEn: 'Private Villa Celebrations',
    titleAr: 'حفلات الفلل والاستراحات الخاصة',
    descEn: 'Indoor-outdoor courtyard styling tailored to Abha villas and mountain terraces.',
    descAr: 'تنسيق الحدائق والمداخل والشرفات الجبلية في فلل أبها وعسير.',
    image: IMAGES.wGreenSwanVase,
  },
  {
    id: 'car-flower',
    titleEn: 'Car Flower Decoration',
    titleAr: 'تزيين سيارات الزفاف والمناسبات',
    descEn: 'Paint-safe fresh rose hood ribbons and handle posies installed carefully at our boutique.',
    descAr: 'تزيين سيارات الزفاف بالورد الطبيعي وشرائط الحرير بطريقة آمنة للطلاء.',
    image: IMAGES.wBlackMeshGarden,
  },
];

export const EVENT_PACKAGES: EventPackage[] = [
  {
    id: 'essential',
    nameEn: 'Essential Celebration',
    nameAr: 'باقة الاحتفال الأساسية',
    startingPriceLabelEn: 'Custom Quote · Ideal for 10–30 Guests',
    startingPriceLabelAr: 'عرض سعر مخصص · مثالية لـ ١٠–٣٠ ضيفاً',
    summaryEn: 'Refined floral focal point, welcome table styling, and coordinated candle accents.',
    summaryAr: 'نقطة ارتكاز زهرية أنيقة مع تنسيق طاولة الاستقبال والشموع.',
    inclusionsEn: [
      '1 Focal floral arrangement or tabletop backdrop',
      'Up to 3 table centerpieces',
      'Coordinated linen & taper candles',
      'On-site styling & teardown in Abha',
    ],
    inclusionsAr: [
      'تنسيق زهري رئيسي أو خلفية لطاولة الاحتفال',
      'حتى ٣ تنسيقات لطاولات الضيوف',
      'تنسيق شموع وأقمشة كتان متناغمة',
      'التركيب والإزالة داخل أبها',
    ],
  },
  {
    id: 'signature',
    nameEn: 'Signature Celebration',
    nameAr: 'باقة الاحتفال المميزة',
    startingPriceLabelEn: 'Custom Quote · Ideal for 30–80 Guests',
    startingPriceLabelAr: 'عرض سعر مخصص · مثالية لـ ٣٠–٨٠ ضيفاً',
    summaryEn: 'Architectural floral arch, bespoke entrance styling, signage, and full table landscapes.',
    summaryAr: 'قوس زهور معماري، تنسيق المدخل، لوحة ترحيبية، وتنسيق كامل للطاولات.',
    inclusionsEn: [
      'Asymmetric floral arch or backdrop installation',
      'Entrance floral stand & custom acrylic welcome sign',
      '6–10 sculptural guest table centerpieces',
      'Dedicated bridal or host hand-tied bouquet',
    ],
    inclusionsAr: [
      'قوس زهور أو خلفية معمارية فاخرة',
      'ستاند مدخل مع لوحة ترحيبية مخصصة',
      '٦ إلى ١٠ تنسيقات لطاولات الضيوف',
      'باقة يدوية خاصة لصاحبة المناسبة أو العروس',
    ],
  },
  {
    id: 'royal',
    nameEn: 'Royal Luxury Celebration',
    nameAr: 'الباقة الملكية الفاخرة',
    startingPriceLabelEn: 'Bespoke Proposal · Weddings & Grand Galas',
    startingPriceLabelAr: 'عرض مخصص · للأعراس والحفلات الكبرى',
    summaryEn: 'Full-venue botanical transformation with imported blooms, stage cascades, and dedicated florists on site.',
    summaryAr: 'تحويل متكامل لقاعة أو فيلا الحفل بأزهار مستوردة وتنسيق المنصة وفريق ميداني.',
    inclusionsEn: [
      'Full stage floral architecture & suspended or aisle florals',
      'Grand entrance pavilion & VIP hospitality lounge florals',
      '12+ luxury table centerpieces with crystal vessels',
      'On-site senior floral team throughout event setup',
    ],
    inclusionsAr: [
      'تنسيق كامل للمنصة الرئيسية وممر الدخول',
      'تصميم بوابة استقبال فاخرة وصالة كبار الشخصيات',
      'أكثر من ١٢ تنسيقاً فاخراً بالفازات الكريستالية',
      'فريق تنسيق مختص متواجد طوال فترة التجهيز',
    ],
  },
];

export const DECORATION_REQUIREMENTS = [
  { id: 'flower-arches', labelEn: 'Flower Arches', labelAr: 'أقواس الزهور' },
  { id: 'balloons', labelEn: 'Organic Balloons', labelAr: 'بالونات متناسقة' },
  { id: 'centerpieces', labelEn: 'Table Centerpieces', labelAr: 'تنسيقات الطاولات' },
  { id: 'entrance-decor', labelEn: 'Entrance Decoration', labelAr: 'تزيين المدخل' },
  { id: 'stage-decor', labelEn: 'Stage / Kosha Decoration', labelAr: 'تزيين المنصة / الكوشة' },
  { id: 'custom-signage', labelEn: 'Custom Acrylic Signage', labelAr: 'لوحات ترحيب مخصصة' },
  { id: 'candles-lighting', labelEn: 'Candles & Lanterns', labelAr: 'شموع وفوانيس' },
  { id: 'bridal-bouquet', labelEn: 'Bridal / Host Bouquet', labelAr: 'مسكة عروس / باقة خاصة' },
] as const;

export const CARE_GUIDE_ITEMS = [
  {
    titleEn: 'Fresh Hand-Tied Bouquets',
    titleAr: 'الباقات اليدوية الطازجة',
    stepsEn: [
      'Trim 1.5 cm off each stem at a 45-degree angle under running cool water.',
      'Use a clean vase filled with fresh cool water and dissolve the provided flower food sachet.',
      'Remove any foliage sitting below the waterline to keep water clear.',
      'Refresh water and re-trim stems every 48 hours away from direct A/C vents or sun.',
    ],
    stepsAr: [
      'قص ١.٥ سم من كل ساق بزاوية مائلة ٤٥ درجة.',
      'استخدم فازة نظيفة مملوءة بماء بارد مع محلول تغذية الزهور المرفق.',
      'أزل الأوراق الملامسة للماء داخل الفازة للحفاظ على نقاوته.',
      'جدد الماء وأعد قص السيقان كل ٤٨ ساعة بعيداً عن التكييف المباشر والشمس.',
    ],
  },
  {
    titleEn: 'Floral Boxes & Centerpiece Foam',
    titleAr: 'صناديق الزهور وتنسيقات الإسفنج',
    stepsEn: [
      'Do not pull stems out of the floral foam block.',
      'Pour 80–120 ml of cool water slowly into the center of the arrangement every 2 days.',
      'Mist delicate petals lightly with a fine water atomizer in dry rooms.',
    ],
    stepsAr: [
      'لا تسحب السيقان من الإسفنجة المثبتة.',
      'أضف ٨٠–١٢٠ مل من الماء البارد ببطء في منتصف التنسيق كل يومين.',
      'رطب البتلات برذاذ ماء ناعم في الأجواء الجافة.',
    ],
  },
  {
    titleEn: 'Orchids & Forever Roses',
    titleAr: 'أزهار الأوركيد والورد الدائم',
    stepsEn: [
      'Orchids thrive in bright indirect morning light; water roots lightly once weekly.',
      'Forever (preserved) roses require zero water—keep dry and away from humidity.',
    ],
    stepsAr: [
      'يفضل الأوركيد الإضاءة الطبيعية غير المباشرة ويُرطب مرة واحدة أسبوعياً.',
      'الورد الدائم لا يُسقى بالماء مطلقاً ويُحفظ بعيداً عن الرطوبة.',
    ],
  },
];

export const FAQ_ITEMS = [
  {
    qEn: 'Do I need an account or online card payment to place an order?',
    qAr: 'هل أحتاج لإنشاء حساب أو الدفع الإلكتروني لإتمام الطلب؟',
    aEn: 'No account is required. Once you customize your bouquet and enter delivery details in Guest Checkout, your complete order is formatted directly into a WhatsApp message to our boutique team (0552772203), who confirm availability, exact timing, and convenient payment options.',
    aAr: 'لا يتطلب الطلب أي تسجيل. بعد تخصيص باقتك وإدخال تفاصيل التوصيل، يتم تجهيز الطلب بالكامل في رسالة واتساب إلى فريق ونكة (0552772203) لتأكيد التوفر والموعد وخيارات الدفع.',
  },
  {
    qEn: 'Which cities and neighborhoods do you deliver to?',
    qAr: 'ما هي المناطق التي تغطيها خدمة التوصيل؟',
    aEn: 'Our boutique is in Al Mahalah, Abha. We serve Al Mahalah, Abha City, Khamis Mushait, Ahad Rafidah, and Al Soudah highland resorts. Delivery charges vary by distance and are complimentary on orders above 600 SAR.',
    aAr: 'يقع بوتيك ونكة في أبها - المحالة. نغطي المحالة، أبها، خميس مشيط، أحد رفيدة، والسودة. التوصيل مجاني للطلبات فوق ٦٠٠ ر.س.',
  },
  {
    qEn: 'Are same-day or midnight surprise deliveries guaranteed automatically?',
    qAr: 'هل مواعيد التوصيل في نفس اليوم أو منتصف الليل مؤكدة تلقائياً؟',
    aEn: 'All requested delivery windows—including same-day and midnight surprise requests—are submitted as booking requests and are confirmed only after our florist team verifies bloom stock and driver availability on WhatsApp.',
    aAr: 'جميع فترات التوصيل بما فيها التوصيل الفوري ومنتصف الليل تُعد طلبات أولية ويتم تأكيدها فور مراجعة فريقنا لتوفر الزهور والمندوب عبر الواتساب.',
  },
  {
    qEn: 'Can I send inspiration photos for a custom bouquet or event?',
    qAr: 'هل يمكنني إرسال صور مرجعية لباقة مخصصة أو تنسيق مناسبة؟',
    aEn: 'Yes. Complete the Build Your Own Bouquet studio or Event Booking form, open the prefilled WhatsApp conversation, and attach your inspiration photos directly in WhatsApp.',
    aAr: 'نعم، بعد إرسال تفاصيل باقتك أو مناسبتك عبر الواتساب يمكنك إرفاق الصور المرجعية مباشرة في المحادثة.',
  },
];
