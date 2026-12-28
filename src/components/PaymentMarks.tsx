import { Info, X } from 'lucide-react';
import { useState } from 'react';
import type { Language } from '../types/floral';
import { calculateInstallmentPlan, formatSarExact } from '../utils/payment';

interface AcceptedPaymentMarksProps {
  theme?: 'light' | 'dark';
  compact?: boolean;
  mode?: 'gateway' | 'direct';
}

export function AcceptedPaymentMarks({
  theme = 'light',
  compact = false,
  mode = 'gateway',
}: AcceptedPaymentMarksProps) {
  const boxClass =
    theme === 'dark'
      ? 'border border-[#FAF7F2]/25 bg-[#1B2C24]/70 text-[#FAF7F2]'
      : 'border border-[#263D32]/20 bg-white text-[#252525]';

  const pad = compact ? 'px-2 py-1 text-[10px]' : 'px-2.5 py-1 text-[11px]';

  if (mode === 'direct') {
    return (
      <div
        className="flex flex-wrap items-center gap-1.5"
        aria-label="Accepted direct payment methods"
      >
        <span className={`${boxClass} ${pad} inline-flex items-center gap-1 font-semibold`}>
          <span className="inline-block w-1.5 h-1.5 bg-[#1F7A4C]" aria-hidden="true" />
          <span>WhatsApp</span>
        </span>
        <span className={`${boxClass} ${pad} inline-flex items-center gap-1 font-semibold`}>
          <span className="inline-block w-1.5 h-1.5 bg-[#B79A68]" aria-hidden="true" />
          <span>Payment Link</span>
        </span>
        <span className={`${boxClass} ${pad} font-semibold tracking-wide`}>
          IBAN Transfer
        </span>
        <span className={`${boxClass} ${pad} inline-flex items-center gap-1 font-semibold`}>
          <span className="inline-block w-2 h-2 bg-[#6A1B9A]" aria-hidden="true" />
          <span>stc pay</span>
        </span>
        <span className={`${boxClass} ${pad} font-medium`}>
          Pickup / COD
        </span>
      </div>
    );
  }

  return (
    <div
      className="flex flex-wrap items-center gap-1.5"
      aria-label="Accepted payment methods"
    >
      {/* Apple Pay */}
      <span className={`${boxClass} ${pad} inline-flex items-center gap-1 font-semibold tracking-tight`}>
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
          <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
        </svg>
        <span>Pay</span>
      </span>

      {/* mada */}
      <span className={`${boxClass} ${pad} inline-flex items-center gap-1 font-bold tracking-wide`}>
        <span
          className="inline-block w-1.5 h-3 bg-[#00A8E1]"
          aria-hidden="true"
        />
        <span>mada</span>
      </span>

      {/* VISA */}
      <span
        className={`${boxClass} ${pad} font-extrabold italic tracking-wider`}
      >
        VISA
      </span>

      {/* Mastercard */}
      <span className={`${boxClass} ${pad} inline-flex items-center gap-1 font-semibold`}>
        <span className="inline-flex -space-x-1" aria-hidden="true">
          <span className="w-2.5 h-2.5 rounded-full bg-[#EB001B]/90" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#F79E1B]/90" />
        </span>
        <span>Mastercard</span>
      </span>

      {/* Tabby */}
      <span className={`${boxClass} ${pad} inline-flex items-center gap-1 font-bold`}>
        <span className="inline-block w-2 h-2 bg-[#3BFFB3]" aria-hidden="true" />
        <span>tabby</span>
      </span>

      {/* Tamara */}
      <span className={`${boxClass} ${pad} inline-flex items-center gap-1 font-bold`}>
        <span className="inline-block w-2 h-2 bg-[#D8B5B8]" aria-hidden="true" />
        <span>tamara</span>
      </span>

      {/* STC Pay */}
      <span className={`${boxClass} ${pad} inline-flex items-center gap-1 font-semibold`}>
        <span className="inline-block w-2 h-2 bg-[#6A1B9A]" aria-hidden="true" />
        <span>stc pay</span>
      </span>
    </div>
  );
}

interface InstallmentWidgetsProps {
  totalSar: number;
  language: Language;
  priceToBeConfirmed?: boolean;
}

export function InstallmentWidgets({
  totalSar,
  language,
  priceToBeConfirmed = false,
}: InstallmentWidgetsProps) {
  const [infoOpen, setInfoOpen] = useState<'tabby' | 'tamara' | null>(null);
  const isAr = language === 'ar';

  if (priceToBeConfirmed || totalSar < 50 || totalSar > 10000) {
    return null;
  }

  const tabbyPlan = calculateInstallmentPlan(totalSar, 4);
  const tamaraPlan = calculateInstallmentPlan(totalSar, 3);

  return (
    <div className="space-y-2 pt-2">
      {/* Tabby 4-payment bar */}
      <div className="p-3 bg-white border border-[#263D32]/15 flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="px-2 py-0.5 bg-[#3BFFB3]/35 border border-[#263D32]/15 font-bold text-[#252525] shrink-0">
            tabby
          </span>
          <span className="text-[#5C5954] leading-snug">
            {isAr ? (
              <>
                أو قسّمها على <strong className="text-[#252525]">٤ دفعات</strong> بدون فوائد بقيمة{' '}
                <strong className="text-[#263D32] tabular-nums">
                  {formatSarExact(tabbyPlan.perInstallmentSar, 'ar')}
                </strong>
                /شهر
              </>
            ) : (
              <>
                Or <strong className="text-[#252525]">4 interest-free payments</strong> of{' '}
                <strong className="text-[#263D32] tabular-nums">
                  {formatSarExact(tabbyPlan.perInstallmentSar, 'en')}
                </strong>
              </>
            )}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setInfoOpen('tabby')}
          aria-label={isAr ? 'تفاصيل الدفع مع تابي' : 'Tabby installment details'}
          className="text-[#263D32] hover:text-[#B79A68] shrink-0 p-1 cursor-pointer"
        >
          <Info className="w-4 h-4" />
        </button>
      </div>

      {/* Tamara 3-payment bar */}
      <div className="p-3 bg-white border border-[#263D32]/15 flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="px-2 py-0.5 bg-[#F2ECE2] border border-[#263D32]/15 font-bold text-[#252525] shrink-0">
            tamara
          </span>
          <span className="text-[#5C5954] leading-snug">
            {isAr ? (
              <>
                أو على <strong className="text-[#252525]">٣ دفعات</strong> بدون فوائد بقيمة{' '}
                <strong className="text-[#263D32] tabular-nums">
                  {formatSarExact(tamaraPlan.perInstallmentSar, 'ar')}
                </strong>
              </>
            ) : (
              <>
                Split in <strong className="text-[#252525]">3 payments</strong> of{' '}
                <strong className="text-[#263D32] tabular-nums">
                  {formatSarExact(tamaraPlan.perInstallmentSar, 'en')}
                </strong>
                {' '}· 0% fees
              </>
            )}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setInfoOpen('tamara')}
          aria-label={isAr ? 'تفاصيل الدفع مع تمارا' : 'Tamara installment details'}
          className="text-[#263D32] hover:text-[#B79A68] shrink-0 p-1 cursor-pointer"
        >
          <Info className="w-4 h-4" />
        </button>
      </div>

      {/* Info Modal */}
      {infoOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={infoOpen === 'tabby' ? 'Tabby 4-payment plan' : 'Tamara 3-payment plan'}
        >
          <div className="fixed inset-0 bg-black/50" onClick={() => setInfoOpen(null)} />
          <div className="relative z-10 w-full max-w-md bg-[#FAF7F2] border border-[#263D32]/20 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#263D32]/12 pb-3">
              <h3 className="font-editorial text-2xl font-semibold text-[#252525]">
                {infoOpen === 'tabby'
                  ? isAr
                    ? 'الدفع المرن عبر تابي (٤ دفعات)'
                    : 'Split in 4 with Tabby'
                  : isAr
                    ? 'الدفع المرن عبر تمارا (٣ دفعات)'
                    : 'Split in 3 with Tamara'}
              </h3>
              <button
                type="button"
                onClick={() => setInfoOpen(null)}
                aria-label={isAr ? 'إغلاق' : 'Close'}
                className="p-1 text-[#5C5954] hover:text-[#252525] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#5C5954] leading-relaxed">
              {infoOpen === 'tabby'
                ? isAr
                  ? 'اشترِ تنسيقك اليوم وادفع ٢٥٪ فقط عند إتمام الطلب، ثم تُخصم الدفعات الثلاث المتبقية تلقائياً كل شهر بدون أي فوائد أو رسوم إضافية.'
                  : 'Complete your floral gift today for 25% upfront, with the remaining 3 equal monthly payments charged automatically at 0% interest.'
                : isAr
                  ? 'قسّم قيمة طلبك على ٣ دفعات شهرية متوافقة مع الشريعة الإسلامية، بدون أي فوائد أو رسوم خفية باستخدام بطاقة مدى أو البطاقة الائتمانية.'
                  : 'Divide your floral purchase into 3 Sharia-compliant monthly payments using your mada or credit card with zero interest or hidden fees.'}
            </p>

            <div className="space-y-2 border-t border-[#263D32]/12 pt-3 text-xs">
              {(infoOpen === 'tabby' ? tabbyPlan : tamaraPlan).schedule.map((item) => (
                <div
                  key={item.index}
                  className="flex items-center justify-between py-1.5 border-b border-[#263D32]/10 last:border-0"
                >
                  <span className="text-[#5C5954]">
                    {item.index}. {isAr ? item.labelAr : item.labelEn}
                  </span>
                  <span className="font-semibold tabular-nums text-[#263D32]">
                    {formatSarExact(item.amountSar, language)}
                  </span>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setInfoOpen(null)}
              className="w-full py-2.5 bg-[#263D32] text-[#FAF7F2] text-xs font-medium uppercase tracking-wider cursor-pointer"
            >
              {isAr ? 'حسناً' : 'Got It'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
