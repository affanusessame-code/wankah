import { BUSINESS_CONFIG } from '../config/business';
import { FAQ_ITEMS } from '../data/events';
import { useWanzahStore } from '../store/useStore';

export function PoliciesPage() {
  const { language } = useWanzahStore();
  const isAr = language === 'ar';

  return (
    <div className="max-w-4xl mx-auto px-6 py-14 pb-24 space-y-14">
      <div>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#252525] mb-3">
          {isAr ? 'الأسئلة الشائعة وسياسات البوتيك' : 'FAQs, Delivery & Privacy Policies'}
        </h1>
        <p className="text-sm text-[#5C5954]">
          {isAr ? BUSINESS_CONFIG.contact.addressAr : BUSINESS_CONFIG.contact.addressEn}
        </p>
      </div>

      {/* FAQs */}
      <section id="faq" className="space-y-4">
        <h2 className="font-editorial text-3xl font-semibold text-[#263D32]">
          {isAr ? 'الأسئلة الشائعة' : 'Frequently Asked Questions'}
        </h2>
        <div className="space-y-4">
          {FAQ_ITEMS.map((item) => (
            <div key={item.qEn} className="p-6 bg-white border border-[#263D32]/15">
              <h3 className="font-editorial text-xl font-semibold mb-2">
                {isAr ? item.qAr : item.qEn}
              </h3>
              <p className="text-sm text-[#5C5954] leading-relaxed">
                {isAr ? item.aAr : item.aEn}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Delivery Policy */}
      <section id="delivery" className="p-7 bg-white border border-[#263D32]/15 space-y-3">
        <h2 className="font-editorial text-3xl font-semibold text-[#263D32]">
          {isAr ? 'سياسة التوصيل' : 'Delivery Policy'}
        </h2>
        <p className="text-sm text-[#5C5954] leading-relaxed">
          {isAr
            ? `نقدم خدمة التوصيل في حي المحالة وأبها وخميس مشيط وأحد رفيدة والسودة. التوصيل مجاني للطلبات التي تتجاوز ${BUSINESS_CONFIG.currency.freeDeliveryThresholdSar} ر.س. جميع المواعيد المختارة بما فيها طلبات نفس اليوم ومنتصف الليل تُؤكد عبر واتساب الأتيليه بعد مراجعة التوفر.`
            : `Wankah dispatches handcrafted florals from Al Mahalah across Abha, Khamis Mushait, Ahad Rafidah, and Al Soudah. Orders above ${BUSINESS_CONFIG.currency.freeDeliveryThresholdSar} SAR qualify for complimentary delivery. All requested delivery windows—including same-day and midnight surprise requests—are confirmed directly on WhatsApp after our florists verify stock and courier availability.`}
        </p>
      </section>

      {/* Payment Options & Installments */}
      <section id="payments" className="p-7 bg-white border border-[#263D32]/15 space-y-3">
        <h2 className="font-editorial text-3xl font-semibold text-[#263D32]">
          {isAr ? 'طرق الدفع المتاحة' : 'Payment Options'}
        </h2>
        <p className="text-sm text-[#5C5954] leading-relaxed">
          {isAr
            ? 'يوفر بوتيك ونكة حالياً عدة طرق دفع مباشرة وسريعة بالريال السعودي: خدمة الكونسيرج والتأكيد عبر واتساب، روابط الدفع المباشرة (الفاتورة الإلكترونية)، التحويل البنكي (آيبان)، التحويل عبر STC Pay، الدفع عند الاستلام من البوتيك في المحالة، والدفع عند التوصيل داخل أبها والمحالة. كما يجري تجهيز بوابة الدفع الإلكتروني المباشرة لبطاقات مدى وApple Pay وتابي وتمارا.'
            : 'Wankah currently supports instant direct payments in SAR: WhatsApp Concierge confirmation, one-click Invoice / Payment Links sent after availability confirmation, Bank Transfer (IBAN), STC Pay transfer, Pay on Pickup at our Al Mahalah boutique in Abha (mada, Apple Pay, card, or cash), and Cash on Delivery for local Abha orders. Direct online card and installment gateway checkout (Apple Pay, mada, Tabby, Tamara) is being prepared.'}
        </p>
      </section>

      {/* Privacy Policy */}
      <section id="privacy" className="p-7 bg-white border border-[#263D32]/15 space-y-3">
        <h2 className="font-editorial text-3xl font-semibold text-[#263D32]">
          {isAr ? 'سياسة الخصوصية' : 'Privacy Policy'}
        </h2>
        <p className="text-sm text-[#5C5954] leading-relaxed">
          {isAr
            ? 'لا يتطلب موقع ونكة إنشاء حساب أو حفظ بيانات البطاقة. يتم حفظ محتويات الحقيبة والمفضلة محلياً في متصفحك فقط دون تخزين أرقام هواتف أو عناوين المستلمين بشكل دائم في المتصفح.'
            : 'Wankah operates as a guest boutique without mandatory registration. Your shopping bag and wishlist are saved locally in your browser for convenience, while sensitive recipient phone numbers and delivery addresses are held only for your current checkout session and payment requests are verified server-side without storing raw card data.'}
        </p>
      </section>
    </div>
  );
}
