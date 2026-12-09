import { MessageCircle } from 'lucide-react';
import { useWanzahStore } from '../store/useStore';
import { buildWhatsAppUrl } from '../utils/whatsapp';

export function FloatingWhatsApp() {
  const { language } = useWanzahStore();
  const isAr = language === 'ar';

  const url = buildWhatsAppUrl(
    isAr
      ? 'مرحباً ونزة، أود التحدث مع منسق الزهور.'
      : 'Hello Wanzah, I would like to speak with a florist.',
  );

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      title={isAr ? 'مساعدة واتساب' : 'Florist Concierge on WhatsApp'}
      aria-label={isAr ? 'تواصل عبر واتساب' : 'Chat on WhatsApp'}
      className="hidden md:inline-flex fixed bottom-5 end-5 z-30 w-11 h-11 rounded-full items-center justify-center bg-[#263D32] text-[#FAF7F2] border border-[#B79A68]/50 shadow-lg hover:bg-[#1B2C24] transition-transform hover:-translate-y-0.5"
    >
      <MessageCircle className="w-5 h-5 text-[#B79A68]" />
    </a>
  );
}
