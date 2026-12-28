import { CreditCard, Lock, ShieldCheck, Smartphone, X } from 'lucide-react';
import { useState } from 'react';
import type {
  Language,
  OnlinePaymentMethodId,
  PaymentReceipt,
} from '../types/floral';
import {
  calculateInstallmentPlan,
  formatSarExact,
  getPaymentMethodDisplayName,
  getPaymentMethodEligibility,
} from '../utils/payment';

interface GatewayCheckoutModalProps {
  isOpen: boolean;
  language: Language;
  sessionId: string;
  sessionToken: string;
  orderRef: string;
  paymentMethod: OnlinePaymentMethodId;
  amountSar: number;
  customerName: string;
  customerPhone: string;
  onClose: () => void;
  onCompleted: (receipt: PaymentReceipt) => void;
}

type SpecificTapMethod = Exclude<OnlinePaymentMethodId, 'tap-all'>;

export function GatewayCheckoutModal({
  isOpen,
  language,
  sessionId,
  sessionToken,
  orderRef,
  paymentMethod,
  amountSar,
  customerName,
  customerPhone,
  onClose,
  onCompleted,
}: GatewayCheckoutModalProps) {
  const isAr = language === 'ar';
  const [activeTapMethod, setActiveTapMethod] = useState<SpecificTapMethod>(
    paymentMethod === 'tap-all' ? 'apple-pay' : paymentMethod,
  );
  const [cardType, setCardType] = useState<'mada' | 'visa' | 'mastercard'>(
    paymentMethod === 'mada' ? 'mada' : 'visa',
  );
  const [otpCode, setOtpCode] = useState('1234');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const activeInstallments =
    activeTapMethod === 'tabby'
      ? calculateInstallmentPlan(amountSar, 4)
      : activeTapMethod === 'tamara'
        ? calculateInstallmentPlan(amountSar, 3)
        : undefined;

  const tapMethods: { id: SpecificTapMethod; labelEn: string; labelAr: string }[] = [
    { id: 'apple-pay', labelEn: 'Apple Pay', labelAr: 'Apple Pay' },
    { id: 'mada', labelEn: 'mada', labelAr: 'مدى' },
    { id: 'card', labelEn: 'Visa / MC', labelAr: 'فيزا / MC' },
    { id: 'tabby', labelEn: 'Tabby (4×)', labelAr: 'تابي (٤×)' },
    { id: 'tamara', labelEn: 'Tamara (3×)', labelAr: 'تمارا (٣×)' },
    { id: 'stc-pay', labelEn: 'STC Pay', labelAr: 'STC Pay' },
  ];

  const handleConfirmTestPayment = async () => {
    setErrorMsg('');
    if (activeTapMethod === 'stc-pay' && !/^\d{4,6}$/.test(otpCode.trim())) {
      setErrorMsg(
        isAr
          ? 'يرجى إدخال رمز التحقق التجريبي المكوّن من ٤ أرقام.'
          : 'Please enter the 4-digit test verification code.',
      );
      return;
    }

    setSubmitting(true);
    try {
      const methodTitle = getPaymentMethodDisplayName(activeTapMethod, language);
      const brandLabel =
        activeTapMethod === 'card' || activeTapMethod === 'mada'
          ? `Tap · ${
              cardType === 'mada'
                ? 'mada •••• 1234'
                : cardType === 'visa'
                  ? 'Visa •••• 4242'
                  : 'Mastercard •••• 4444'
            }`
          : `Tap · ${methodTitle}`;

      const resp = await fetch('/api/payments/sandbox-complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          sessionToken,
          selectedMethod: activeTapMethod,
          cardBrandLabel: brandLabel,
        }),
      });
      const data = (await resp.json()) as { receipt?: PaymentReceipt; error?: string };
      if (!resp.ok || !data.receipt) {
        setErrorMsg(
          data.error ||
            (isAr ? 'تعذر إتمام الدفع التجريبي.' : 'Could not complete Tap sandbox payment.'),
        );
        return;
      }
      onCompleted(data.receipt);
    } catch {
      setErrorMsg(
        isAr ? 'حدث خطأ في الاتصال بالخادم.' : 'Network error connecting to Tap payment server.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isAr ? 'بوابة الدفع الموحدة Tap' : 'Tap Payments Unified Checkout'}
    >
      <div className="fixed inset-0 bg-black/60" onClick={submitting ? undefined : onClose} />

      <div className="relative z-10 w-full max-w-lg bg-[#FAF7F2] border border-[#263D32]/20 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Tap Header */}
        <div className="px-6 py-4 bg-[#263D32] text-[#FAF7F2] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-[#B79A68]" />
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#B79A68]">
                TAP PAYMENTS · {isAr ? 'الدفع الموحد' : 'UNIFIED CHECKOUT'}
              </p>
              <h2 className="font-editorial text-xl font-semibold">
                {isAr ? 'Tap · جميع وسائل الدفع السعودية' : 'Tap · All Saudi Payment Methods'}
              </h2>
            </div>
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label={isAr ? 'إلغاء' : 'Cancel payment'}
            className="p-1.5 text-[#FAF7F2]/80 hover:text-white cursor-pointer disabled:opacity-40"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 overflow-y-auto">
          {/* Honest Sandbox Notice */}
          <div className="p-3 bg-[#F2ECE2] border border-[#B79A68]/50 text-xs text-[#252525] leading-relaxed">
            <strong className="text-[#263D32]">
              {isAr ? 'وضع الاختبار التجريبي (Tap Sandbox):' : 'Tap Sandbox Test Mode:'}
            </strong>{' '}
            {isAr
              ? 'مفتاح Tap السري (TAP_SECRET_KEY) غير مضاف بعد. لن يتم خصم أي مبالغ حقيقية — أضف مفتاح Tap لتفعيل التحويل المباشر إلى صفحة الدفع.'
              : 'TAP_SECRET_KEY is not configured yet. No real funds will be charged; add your Tap Payments secret key to enable live hosted Tap Checkout.'}
          </div>

          {/* Order Total Bar */}
          <div className="p-4 bg-white border border-[#263D32]/15 flex items-center justify-between">
            <div>
              <span className="block text-[11px] text-[#5C5954]">
                {isAr ? `مرجع الطلب: ${orderRef}` : `Order Reference: ${orderRef}`}
              </span>
              <span className="text-xs font-medium text-[#252525]">
                Wankah Floral Boutique · {customerName}
              </span>
            </div>
            <div className="text-end tabular-nums">
              <span className="block text-[11px] text-[#5C5954]">
                {isAr ? 'الإجمالي المستحق' : 'Amount Due'}
              </span>
              <span className="text-xl font-semibold text-[#263D32]">
                {formatSarExact(amountSar, language)}
              </span>
            </div>
          </div>

          {/* Unified Tap Method Switcher inside Tap Checkout */}
          <div className="text-xs space-y-2">
            <span className="block font-medium text-[#252525]">
              {isAr ? 'اختر وسيلة الدفع داخل Tap:' : 'Choose payment method in Tap:'}
            </span>
            <div className="grid grid-cols-3 gap-2">
              {tapMethods.map((m) => {
                const eligibility = getPaymentMethodEligibility(m.id, amountSar, false);
                const selected = activeTapMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    disabled={!eligibility.eligible}
                    onClick={() => {
                      setActiveTapMethod(m.id);
                      if (m.id === 'mada') setCardType('mada');
                      if (m.id === 'card') setCardType('visa');
                    }}
                    className={`py-2 px-2 border text-center transition-colors ${
                      !eligibility.eligible
                        ? 'opacity-45 cursor-not-allowed border-[#263D32]/10 bg-[#FAF7F2]'
                        : selected
                          ? 'border-[#263D32] bg-[#263D32] text-[#FAF7F2] font-semibold cursor-pointer'
                          : 'border-[#263D32]/20 bg-white hover:border-[#263D32] cursor-pointer'
                    }`}
                  >
                    {isAr ? m.labelAr : m.labelEn}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Method Panel */}
          {activeTapMethod === 'apple-pay' && (
            <div className="p-5 bg-[#111111] text-white space-y-4">
              <div className="flex items-center justify-between border-b border-white/15 pb-3">
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold tracking-tight">
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                    <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
                  </svg>
                  <span>Pay</span>
                </span>
                <span className="text-xs text-white/70">Tap · mada / Visa •••• 4242</span>
              </div>
              <div className="text-xs text-white/80 space-y-1">
                <p>{isAr ? 'التاجر: بوتيك ونكة للزهور' : 'Merchant: Wankah Floral Boutique'}</p>
                <p>
                  {isAr ? 'الدفع الفوري:' : 'Express Total:'}{' '}
                  <strong className="text-white tabular-nums">
                    {formatSarExact(amountSar, language)}
                  </strong>
                </p>
              </div>
              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirmTestPayment}
                className="w-full py-3.5 bg-white text-black text-xs font-semibold tracking-wide hover:bg-white/90 cursor-pointer disabled:opacity-50"
              >
                {submitting
                  ? isAr
                    ? 'جاري التأكيد...'
                    : 'Authorizing...'
                  : isAr
                    ? 'Apple Pay — تأكيد الدفع التجريبي'
                    : 'Apple Pay — Authorize Test Payment'}
              </button>
            </div>
          )}

          {(activeTapMethod === 'mada' || activeTapMethod === 'card') && (
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'mada', label: 'mada · 1234' },
                    { id: 'visa', label: 'Visa · 4242' },
                    { id: 'mastercard', label: 'MC · 4444' },
                  ] as const
                ).map((net) => (
                  <button
                    key={net.id}
                    type="button"
                    onClick={() => setCardType(net.id)}
                    className={`py-2 px-2 border text-center cursor-pointer inline-flex items-center justify-center gap-1 ${
                      cardType === net.id
                        ? 'border-[#263D32] bg-[#F2ECE2] text-[#263D32] font-semibold'
                        : 'border-[#263D32]/20 bg-white'
                    }`}
                  >
                    <CreditCard className="w-3 h-3" />
                    <span>{net.label}</span>
                  </button>
                ))}
              </div>

              <div className="p-3.5 bg-white border border-[#263D32]/15 space-y-2 text-[#5C5954]">
                <div className="flex justify-between">
                  <span>{isAr ? 'رقم البطاقة (اختبار Tap)' : 'Tap Test Card'}</span>
                  <span dir="ltr" className="font-mono text-[#252525]">
                    {cardType === 'mada'
                      ? '5888 •••• •••• 1234'
                      : cardType === 'visa'
                        ? '4242 •••• •••• 4242'
                        : '5555 •••• •••• 4444'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>{isAr ? 'الحماية' : 'Verification'}</span>
                  <span dir="ltr" className="font-mono text-[#252525]">
                    12/29 · 3D Secure Ready
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirmTestPayment}
                className="w-full py-3.5 bg-[#263D32] text-[#FAF7F2] text-xs font-semibold uppercase tracking-wider hover:bg-[#1B2C24] cursor-pointer disabled:opacity-50"
              >
                {submitting
                  ? isAr
                    ? 'جاري معالجة الدفع...'
                    : 'Processing Tap Payment...'
                  : isAr
                    ? `دفع ${formatSarExact(amountSar, 'ar')} عبر Tap`
                    : `Pay ${formatSarExact(amountSar, 'en')} via Tap`}
              </button>
            </div>
          )}

          {(activeTapMethod === 'tabby' || activeTapMethod === 'tamara') && activeInstallments && (
            <div className="space-y-4 text-xs">
              <div className="p-4 bg-white border border-[#263D32]/15 space-y-2.5">
                <div className="flex items-center justify-between font-semibold text-[#252525]">
                  <span>
                    {activeTapMethod === 'tabby'
                      ? isAr
                        ? 'تابي عبر Tap (٤ دفعات · ٠٪ فوائد)'
                        : 'Tabby via Tap (4 Payments · 0% Interest)'
                      : isAr
                        ? 'تمارا عبر Tap (٣ دفعات · ٠٪ رسوم)'
                        : 'Tamara via Tap (3 Payments · 0% Fees)'}
                  </span>
                  <span className="text-[#263D32]">
                    {activeInstallments.parts} ×{' '}
                    {formatSarExact(activeInstallments.perInstallmentSar, language)}
                  </span>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-[#263D32]/10">
                  {activeInstallments.schedule.map((stepItem) => (
                    <div key={stepItem.index} className="flex justify-between">
                      <span className="text-[#5C5954]">
                        {stepItem.index}. {isAr ? stepItem.labelAr : stepItem.labelEn}
                      </span>
                      <span className="tabular-nums font-medium text-[#252525]">
                        {formatSarExact(stepItem.amountSar, language)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirmTestPayment}
                className="w-full py-3.5 bg-[#263D32] text-[#FAF7F2] text-xs font-semibold uppercase tracking-wider hover:bg-[#1B2C24] cursor-pointer disabled:opacity-50"
              >
                {submitting
                  ? isAr
                    ? 'جاري تأكيد خطة التقسيط...'
                    : 'Confirming Installment Plan...'
                  : isAr
                    ? `تأكيد الدفعة الأولى (${formatSarExact(activeInstallments.schedule[0].amountSar, 'ar')})`
                    : `Confirm First Payment (${formatSarExact(activeInstallments.schedule[0].amountSar, 'en')})`}
              </button>
            </div>
          )}

          {activeTapMethod === 'stc-pay' && (
            <div className="space-y-4 text-xs">
              <div className="p-4 bg-white border border-[#263D32]/15 space-y-3">
                <div className="flex items-center gap-2 text-[#263D32] font-semibold">
                  <Smartphone className="w-4 h-4" />
                  <span>{isAr ? 'محفظة STC Pay عبر Tap' : 'STC Pay via Tap Payments'}</span>
                </div>
                <p className="text-[#5C5954]">
                  {isAr ? 'الجوال:' : 'Wallet Mobile:'} <strong dir="ltr">{customerPhone}</strong>
                </p>
                <div>
                  <label htmlFor="stcpay-test-otp" className="block font-medium mb-1">
                    {isAr ? 'رمز التحقق التجريبي (OTP)' : 'Test Verification Code (OTP)'}
                  </label>
                  <input
                    id="stcpay-test-otp"
                    type="text"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    maxLength={6}
                    className="w-32 px-3 py-2 border border-[#263D32]/25 bg-[#FAF7F2] font-mono text-center tracking-widest"
                  />
                </div>
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirmTestPayment}
                className="w-full py-3.5 bg-[#263D32] text-[#FAF7F2] text-xs font-semibold uppercase tracking-wider hover:bg-[#1B2C24] cursor-pointer disabled:opacity-50"
              >
                {submitting
                  ? isAr
                    ? 'جاري التحقق...'
                    : 'Verifying...'
                  : isAr
                    ? `تأكيد الدفع عبر STC Pay (${formatSarExact(amountSar, 'ar')})`
                    : `Authorize STC Pay (${formatSarExact(amountSar, 'en')})`}
              </button>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 bg-[#7D1E28]/10 border border-[#7D1E28]/30 text-xs text-[#7D1E28]">
              {errorMsg}
            </div>
          )}

          <div className="flex items-center justify-center gap-2 text-[11px] text-[#5C5954] pt-1">
            <ShieldCheck className="w-3.5 h-3.5 text-[#263D32]" />
            <span>
              {isAr
                ? 'بوابة موحدة من Tap Payments · تسعير مُتحقق منه على الخادم'
                : 'Unified Tap Payments Gateway · Server-verified SAR total'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
