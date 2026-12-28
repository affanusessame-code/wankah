import { Instagram, MapPin, MessageCircle, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BUSINESS_CONFIG } from '../config/business';
import { UI_COPY } from '../data/translations';
import { useWanzahStore } from '../store/useStore';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { AcceptedPaymentMarks } from './PaymentMarks';

export function Footer() {
  const { language } = useWanzahStore();
  const isAr = language === 'ar';
  const copy = UI_COPY[language];

  const whatsappUrl = buildWhatsAppUrl(
    isAr
      ? 'مرحباً فريق ونكة، أحتاج مساعدة لاختيار باقة.'
      : 'Hello Wankah team, I would like assistance choosing an arrangement.',
  );

  const hours = isAr ? BUSINESS_CONFIG.hours.ar : BUSINESS_CONFIG.hours.en;

  return (
    <footer className="bg-[#263D32] text-[#FAF7F2] safe-footer-pb below-fold-section border-t border-[#B79A68]/30">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 md:gap-12 pb-10 md:pb-12 border-b border-[#FAF7F2]/15">
          {/* Brand Column */}
          <div>
            <img
              src={BUSINESS_CONFIG.brand.logoIvory}
              alt={isAr ? BUSINESS_CONFIG.brand.nameAr : BUSINESS_CONFIG.brand.nameEn}
              className="h-10 w-auto mb-5"
            />
            <p className="text-sm text-[#FAF7F2]/75 leading-relaxed mb-6">
              {copy.footer.tagline}
            </p>
            <div className="flex items-center gap-4 text-xs">
              <a
                href={BUSINESS_CONFIG.contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#B79A68] hover:text-[#FAF7F2] transition-colors"
              >
                <Instagram className="w-4 h-4" />
                <span>{BUSINESS_CONFIG.contact.instagramHandle}</span>
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#B79A68] hover:text-[#FAF7F2] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{BUSINESS_CONFIG.contact.whatsappLocal}</span>
              </a>
            </div>
          </div>

          {/* Collections */}
          <div>
            <h3 className="font-editorial text-xl font-semibold text-[#B79A68] mb-4">
              {copy.footer.explore}
            </h3>
            <ul className="space-y-2.5 text-sm text-[#FAF7F2]/80">
              <li>
                <Link to="/shop" className="hover:text-[#FAF7F2]">
                  {copy.nav.shop}
                </Link>
              </li>
              <li>
                <Link to="/shop?luxury=1" className="hover:text-[#FAF7F2]">
                  {copy.nav.luxury}
                </Link>
              </li>
              <li>
                <Link to="/shop?gift=Chocolates" className="hover:text-[#FAF7F2]">
                  {copy.nav.gifts}
                </Link>
              </li>
              <li>
                <Link to="/build-bouquet" className="hover:text-[#FAF7F2]">
                  {copy.nav.buildBouquet}
                </Link>
              </li>
              <li>
                <Link to="/events" className="hover:text-[#FAF7F2]">
                  {copy.nav.events}
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#FAF7F2]">
                  {copy.nav.about}
                </Link>
              </li>
            </ul>
          </div>

          {/* Policies & Care */}
          <div>
            <h3 className="font-editorial text-xl font-semibold text-[#B79A68] mb-4">
              {copy.footer.policies}
            </h3>
            <ul className="space-y-2.5 text-sm text-[#FAF7F2]/80">
              <li>
                <Link to="/care-guide" className="hover:text-[#FAF7F2]">
                  {copy.footer.flowerCare}
                </Link>
              </li>
              <li>
                <Link to="/policies#faq" className="hover:text-[#FAF7F2]">
                  {copy.footer.faq}
                </Link>
              </li>
              <li>
                <Link to="/policies#delivery" className="hover:text-[#FAF7F2]">
                  {copy.footer.deliveryPolicy}
                </Link>
              </li>
              <li>
                <Link to="/policies#payments" className="hover:text-[#FAF7F2]">
                  {isAr ? 'وسائل الدفع والتقسيط' : 'Payment & Installments'}
                </Link>
              </li>
              <li>
                <Link to="/policies#privacy" className="hover:text-[#FAF7F2]">
                  {copy.footer.privacyPolicy}
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#FAF7F2]">
                  {copy.nav.contact}
                </Link>
              </li>
              <li>
                <Link to="/brand-assets" className="hover:text-[#FAF7F2]">
                  {isAr ? 'ملفات الهوية البصرية المقسمة' : 'Brand Identity Assets'}
                </Link>
              </li>
            </ul>
          </div>

          {/* Boutique Location, Hours & Delivery */}
          <div className="space-y-5 text-sm text-[#FAF7F2]/80">
            <div>
              <h3 className="font-editorial text-xl font-semibold text-[#B79A68] mb-2">
                {copy.footer.boutiqueInfo}
              </h3>
              <p className="flex items-start gap-2 leading-relaxed">
                <MapPin className="w-4 h-4 shrink-0 mt-1 text-[#B79A68]" />
                <span>
                  {isAr
                    ? BUSINESS_CONFIG.contact.addressAr
                    : BUSINESS_CONFIG.contact.addressEn}
                </span>
              </p>
              <p className="flex items-center gap-2 mt-2">
                <Phone className="w-4 h-4 shrink-0 text-[#B79A68]" />
                <span dir="ltr">{BUSINESS_CONFIG.contact.phoneDisplay}</span>
              </p>
            </div>

            <div>
              <h4 className="font-medium text-[#FAF7F2] mb-1.5">
                {copy.footer.openingHours}
              </h4>
              {hours.map((h) => (
                <div key={h.days} className="flex justify-between text-xs py-0.5 gap-2">
                  <span>{h.days}</span>
                  <span className="tabular-nums text-[#FAF7F2]/70">{h.time}</span>
                </div>
              ))}
            </div>

            <div>
              <h4 className="font-medium text-[#FAF7F2] mb-1">
                {copy.footer.deliveryZones}
              </h4>
              <p className="text-xs text-[#FAF7F2]/70 leading-relaxed">
                {BUSINESS_CONFIG.deliveryAreas
                  .map((a) => (isAr ? a.cityAr : a.cityEn))
                  .filter((v, i, arr) => arr.indexOf(v) === i)
                  .join(' · ')}
              </p>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col lg:flex-row items-center justify-between gap-4 text-xs text-[#FAF7F2]/60">
          <p>{copy.footer.copyright}</p>
          <AcceptedPaymentMarks theme="dark" mode="direct" compact />
          <p>
            {isAr
              ? 'التحويل البنكي · STC Pay · روابط الدفع · واتساب'
              : 'Direct Transfers, Payment Links & WhatsApp Concierge'}
          </p>
        </div>
      </div>
    </footer>
  );
}
