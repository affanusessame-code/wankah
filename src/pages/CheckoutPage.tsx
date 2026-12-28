import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  CreditCard,
  Link2,
  Lock,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Smartphone,
  Wallet,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { DirectPaymentDetails } from '../components/DirectPaymentDetails';
import { GatewayCheckoutModal } from '../components/GatewayCheckoutModal';
import { AcceptedPaymentMarks } from '../components/PaymentMarks';
import { BUSINESS_CONFIG } from '../config/business';
import { ADDON_CATALOG } from '../data/catalog';
import { UI_COPY } from '../data/translations';
import { useWanzahStore } from '../store/useStore';
import type {
  CartItem,
  CheckoutFormState,
  CheckoutPaymentMethod,
  DeliveryMethod,
  DirectPaymentMethodId,
  GatewayRuntimeStatus,
  InstallmentPlan,
  OnlinePaymentMethodId,
  PaymentReceipt,
} from '../types/floral';
import {
  buildPaymentReceiptWhatsAppMessage,
  calculateInstallmentPlan,
  formatSarExact,
  getPaymentMethodDisplayName,
  getPaymentMethodEligibility,
  isDirectPaymentMethod,
} from '../utils/payment';
import {
  calculateCartItemTotals,
  calculateCartSummary,
  formatCurrency,
} from '../utils/pricing';
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  generateOrderReference,
  isDateTodayOrFuture,
} from '../utils/whatsapp';

interface PendingSandboxSession {
  sessionId: string;
  sessionToken: string;
  orderRef: string;
  paymentMethod: OnlinePaymentMethodId;
  amountSar: number;
}

export function CheckoutPage() {
  const { language, cart, selectedAreaId, clearCart } = useWanzahStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const isAr = language === 'ar';
  const copy = UI_COPY[language];

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [orderRef] = useState(() => generateOrderReference());
  const [copied, setCopied] = useState(false);
  const [whatsappOpened, setWhatsappOpened] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [paymentMethod, setPaymentMethod] = useState<CheckoutPaymentMethod>(
    BUSINESS_CONFIG.directPayments.defaultMethod,
  );
  const [showOnlineGateways, setShowOnlineGateways] = useState(false);
  const [gatewayStatuses, setGatewayStatuses] = useState<GatewayRuntimeStatus[]>([]);
  const [creatingPayment, setCreatingPayment] = useState(false);
  const [verifyingCallback, setVerifyingCallback] = useState(false);
  const [pendingSandbox, setPendingSandbox] = useState<PendingSandboxSession | null>(null);

  const [completedOrder, setCompletedOrder] = useState<{
    receipt: PaymentReceipt;
    items: CartItem[];
    checkout: CheckoutFormState;
  } | null>(null);

  const defaultArea =
    BUSINESS_CONFIG.deliveryAreas.find((a) => a.id === selectedAreaId) ??
    BUSINESS_CONFIG.deliveryAreas[0];

  const todayIso = new Date().toISOString().split('T')[0];

  // Kept strictly in component state (never persisted to localStorage)
  const [form, setForm] = useState<CheckoutFormState>({
    customerName: '',
    customerPhone: '',
    recipientName: '',
    recipientPhone: '',
    anonymousGifting: false,
    deliveryMethod: 'home-delivery',
    areaId: defaultArea.id,
    city: isAr ? defaultArea.cityAr : defaultArea.cityEn,
    district: isAr ? defaultArea.nameAr : defaultArea.nameEn,
    streetAddress: '',
    buildingNumber: '',
    googleMapsLink: '',
    deliveryDate: todayIso,
    deliveryTimeSlot: '4:00 PM – 7:00 PM',
    deliveryInstructions: '',
    discountCode: '',
    paymentReference: '',
  });

  // Load gateway live/sandbox capabilities from server
  useEffect(() => {
    let active = true;
    fetch('/api/payments/config')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { gateways?: GatewayRuntimeStatus[] } | null) => {
        if (active && data?.gateways) {
          setGatewayStatuses(data.gateways);
        }
      })
      .catch(() => {
        // Non-blocking: UI defaults cleanly to sandbox mode labels
      });
    return () => {
      active = false;
    };
  }, []);

  // Verify redirect return from live Saudi gateway (Moyasar / Tabby / Tamara)
  useEffect(() => {
    const sessionId = searchParams.get('paymentSession');
    const token = searchParams.get('token');
    const status = searchParams.get('status');
    if (!sessionId || !token) return;

    if (status === 'cancel' || status === 'failed') {
      setErrorMsg(
        isAr
          ? 'تم إلغاء عملية الدفع أو تعذر إتمامها. يمكنك المحاولة مرة أخرى أو اختيار وسيلة دفع أخرى.'
          : 'Payment was canceled or declined. You may retry or choose another payment method.',
      );
      setStep(3);
      return;
    }

    let cancelled = false;
    setVerifyingCallback(true);
    fetch(
      `/api/payments/verify?sessionId=${encodeURIComponent(sessionId)}&token=${encodeURIComponent(token)}`,
    )
      .then(async (r) => {
        const data = (await r.json()) as { receipt?: PaymentReceipt; error?: string };
        if (cancelled) return;
        if (r.ok && data.receipt) {
          const snapshotItems = [...cart];
          setCompletedOrder({
            receipt: data.receipt,
            items: snapshotItems,
            checkout: form,
          });
          clearCart();
          setSearchParams({}, { replace: true });
        } else {
          setErrorMsg(
            data.error ||
              (isAr
                ? 'لم يتم تأكيد الدفع بعد. يمكنك المحاولة مرة أخرى.'
                : 'Payment verification is still pending. Please retry or choose WhatsApp concierge.'),
          );
          setStep(3);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setErrorMsg(
            isAr ? 'تعذر التحقق من حالة الدفع.' : 'Unable to verify gateway payment status.',
          );
        }
      })
      .finally(() => {
        if (!cancelled) setVerifyingCallback(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const summary = useMemo(
    () =>
      calculateCartSummary({
        items: cart,
        deliveryMethod: form.deliveryMethod,
        areaId: form.areaId,
        discountCode: form.discountCode,
      }),
    [cart, form.deliveryMethod, form.areaId, form.discountCode],
  );

  useEffect(() => {
    if (summary.hasPriceToBeConfirmed && !isDirectPaymentMethod(paymentMethod)) {
      setPaymentMethod('whatsapp-concierge');
    }
  }, [summary.hasPriceToBeConfirmed, paymentMethod]);

  const originUrl =
    typeof window !== 'undefined' ? window.location.origin : 'https://wankah.sa';

  const whatsappMessage = useMemo(
    () =>
      buildWhatsAppOrderMessage({
        orderRef,
        items: cart,
        checkout: form,
        language,
        originUrl,
        paymentMethod,
      }),
    [orderRef, cart, form, language, originUrl, paymentMethod],
  );

  const whatsappUrl = useMemo(
    () => buildWhatsAppUrl(whatsappMessage),
    [whatsappMessage],
  );

  const activeInstallmentPlan = useMemo(() => {
    if (paymentMethod === 'tabby') {
      return calculateInstallmentPlan(summary.estimatedTotalSar, 4);
    }
    if (paymentMethod === 'tamara') {
      return calculateInstallmentPlan(summary.estimatedTotalSar, 3);
    }
    return null;
  }, [paymentMethod, summary.estimatedTotalSar]);

  const selectedMethodEligibility = useMemo(
    () =>
      getPaymentMethodEligibility(
        paymentMethod,
        summary.estimatedTotalSar,
        summary.hasPriceToBeConfirmed,
        { deliveryMethod: form.deliveryMethod, areaId: form.areaId },
      ),
    [
      paymentMethod,
      summary.estimatedTotalSar,
      summary.hasPriceToBeConfirmed,
      form.deliveryMethod,
      form.areaId,
    ],
  );

  useEffect(() => {
    if (paymentMethod === 'cash-on-delivery' && !selectedMethodEligibility.eligible) {
      setPaymentMethod('whatsapp-concierge');
    }
  }, [paymentMethod, selectedMethodEligibility.eligible]);

  // Completed Payment Confirmation View
  if (completedOrder) {
    const { receipt, items: paidItems, checkout: paidCheckout } = completedOrder;
    const paidWhatsappMsg = buildPaymentReceiptWhatsAppMessage({
      receipt,
      items: paidItems,
      checkout: paidCheckout,
      language,
      originUrl,
    });
    const paidWhatsappUrl = buildWhatsAppUrl(paidWhatsappMsg);

    const handleCopyPaidReceipt = async () => {
      try {
        await navigator.clipboard.writeText(paidWhatsappMsg);
        setCopied(true);
        setTimeout(() => setCopied(false), 3000);
      } catch {
        setCopied(false);
      }
    };

    return (
      <div className="max-w-3xl mx-auto px-6 py-14 pb-24">
        <div className="bg-white border border-[#263D32]/20 p-7 sm:p-10 space-y-6">
          <div className="flex items-start gap-4 border-b border-[#263D32]/12 pb-6">
            <CheckCircle2 className="w-10 h-10 text-[#1F7A4C] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-[#B79A68] mb-1">
                {receipt.status === 'paid_live'
                  ? isAr
                    ? 'تم تأكيد الدفع الإلكتروني'
                    : 'Verified Gateway Payment'
                  : isAr
                    ? 'دفع تجريبي مكتمل (وضع الاختبار)'
                    : 'Sandbox Test Payment Recorded'}
              </p>
              <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#252525]">
                {isAr ? 'شكراً لطلبك من ونكة' : 'Thank You for Your Wankah Order'}
              </h1>
              {receipt.mode === 'sandbox' && (
                <p className="text-xs text-[#5C5954] mt-2">
                  {isAr
                    ? 'ملاحظة: تمت هذه العملية في وضع الاختبار التجريبي ولم يتم خصم أي مبالغ حقيقية.'
                    : 'Note: Completed in Sandbox Test Mode — no real funds were charged.'}
                </p>
              )}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 text-xs bg-[#FAF7F2] p-5 border border-[#263D32]/12 tabular-nums">
            <div>
              <span className="text-[#5C5954] block">{isAr ? 'مرجع الطلب' : 'Order Reference'}</span>
              <strong className="text-sm text-[#263D32]">{receipt.orderRef}</strong>
            </div>
            <div>
              <span className="text-[#5C5954] block">{isAr ? 'رقم العملية' : 'Transaction ID'}</span>
              <strong className="text-sm text-[#252525] font-mono">{receipt.transactionId}</strong>
            </div>
            <div>
              <span className="text-[#5C5954] block">{isAr ? 'وسيلة الدفع' : 'Payment Method'}</span>
              <strong className="text-sm text-[#252525]">
                {receipt.cardBrandLabel ||
                  getPaymentMethodDisplayName(receipt.paymentMethod, language)}
              </strong>
            </div>
            <div>
              <span className="text-[#5C5954] block">{isAr ? 'الإجمالي المدفوع' : 'Total Amount'}</span>
              <strong className="text-sm text-[#263D32]">
                {formatSarExact(receipt.amountSar, language)}
              </strong>
            </div>
          </div>

          {receipt.installments && (
            <div className="p-4 border border-[#263D32]/15 text-xs space-y-2">
              <strong className="block text-[#263D32]">
                {isAr
                  ? `جدول الأقساط (${receipt.installments.parts} دفعات بدون فوائد):`
                  : `Installment Schedule (${receipt.installments.parts} interest-free payments):`}
              </strong>
              <div className="grid sm:grid-cols-4 gap-2">
                {receipt.installments.schedule.map((inst) => (
                  <div key={inst.index} className="p-2.5 bg-[#FAF7F2] border border-[#263D32]/10">
                    <span className="block text-[#5C5954]">
                      {isAr ? inst.labelAr : inst.labelEn}
                    </span>
                    <strong className="tabular-nums text-[#252525]">
                      {formatSarExact(inst.amountSar, language)}
                    </strong>
                  </div>
                ))}
              </div>
            </div>
          )}

          {paidItems.length > 0 && (
            <div className="space-y-2 border-t border-[#263D32]/12 pt-4 text-xs">
              <strong className="block text-sm font-editorial text-[#252525]">
                {isAr ? 'تفاصيل التنسيقات' : 'Ordered Arrangements'}
              </strong>
              {paidItems.map((item) => {
                const line = calculateCartItemTotals(item);
                return (
                  <div key={item.cartItemId} className="flex justify-between py-1">
                    <span>
                      {isAr ? item.nameAr : item.nameEn} × {item.quantity}
                    </span>
                    <span className="tabular-nums font-medium">
                      {formatCurrency(line.lineTotalSar, language)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-[#263D32]/12">
            <a
              href={paidWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-3.5 px-5 bg-[#1F7A4C] hover:bg-[#19643E] text-white text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>
                {isAr
                  ? 'إرسال إيصال الطلب إلى واتساب ونكة'
                  : 'Notify Wankah on WhatsApp with Receipt'}
              </span>
            </a>

            <button
              type="button"
              onClick={handleCopyPaidReceipt}
              className="py-3.5 px-5 border border-[#263D32]/25 text-xs font-medium inline-flex items-center justify-center gap-2 hover:bg-[#F2ECE2] cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-[#263D32]" /> : <Copy className="w-4 h-4" />}
              <span>
                {copied
                  ? isAr
                    ? 'تم نسخ الإيصال'
                    : 'Receipt Copied'
                  : isAr
                    ? 'نسخ الإيصال'
                    : 'Copy Receipt'}
              </span>
            </button>
          </div>

          <div className="text-center pt-2">
            <Link to="/shop" className="text-xs text-[#263D32] underline underline-offset-4">
              {copy.common.continueShopping}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (verifyingCallback) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-24 text-center space-y-3">
        <ShieldCheck className="w-10 h-10 mx-auto text-[#263D32]" />
        <h1 className="font-editorial text-3xl font-semibold">
          {isAr ? 'جاري التحقق من عملية الدفع...' : 'Verifying Your Payment...'}
        </h1>
        <p className="text-sm text-[#5C5954]">
          {isAr
            ? 'يرجى الانتظار لحظة بينما نؤكد العملية مع بوابة الدفع.'
            : 'Please wait a moment while we confirm your transaction with the payment gateway.'}
        </p>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-24 text-center">
        <h1 className="font-editorial text-4xl font-semibold mb-3">
          {isAr ? 'حقيبتك فارغة حالياً' : 'Your Bag is Empty'}
        </h1>
        <p className="text-sm text-[#5C5954] mb-6">
          {isAr
            ? 'أضف باقة واحدة على الأقل قبل إتمام الطلب كزائر.'
            : 'Please add at least one arrangement before proceeding to guest checkout.'}
        </p>
        <Link
          to="/shop"
          className="inline-block px-7 py-3 bg-[#263D32] text-[#FAF7F2] text-xs font-medium uppercase tracking-wider"
        >
          {copy.hero.primaryCta}
        </Link>
      </div>
    );
  }

  const handleStep1Next = () => {
    if (!form.customerName.trim() || !form.customerPhone.trim()) {
      setErrorMsg(
        isAr
          ? 'يرجى إدخال اسم العميل ورقم الجوال.'
          : 'Please enter your name and phone number.',
      );
      return;
    }
    if (
      form.deliveryMethod !== 'store-pickup' &&
      (!form.recipientName.trim() || !form.recipientPhone.trim())
    ) {
      setErrorMsg(
        isAr
          ? 'يرجى إدخال اسم المستلم ورقم جواله.'
          : 'Please enter the recipient name and phone number.',
      );
      return;
    }
    setErrorMsg('');
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStep2Next = () => {
    if (!isDateTodayOrFuture(form.deliveryDate)) {
      setErrorMsg(
        isAr
          ? 'لا يمكن اختيار تاريخ توصيل سابق لليوم.'
          : 'Past delivery dates are not permitted. Please choose today or a future date.',
      );
      return;
    }
    if (
      form.deliveryMethod !== 'store-pickup' &&
      (!form.city.trim() || !form.district.trim() || !form.streetAddress.trim())
    ) {
      setErrorMsg(
        isAr
          ? 'يرجى إكمال المدينة والحي والشارع للتوصيل.'
          : 'Please complete the city, district, and street address for delivery.',
      );
      return;
    }
    setErrorMsg('');
    setStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopyOrder = async () => {
    try {
      await navigator.clipboard.writeText(whatsappMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      setCopied(false);
    }
  };

  const handleAreaChange = (newAreaId: string) => {
    const found = BUSINESS_CONFIG.deliveryAreas.find((a) => a.id === newAreaId);
    setForm((prev) => ({
      ...prev,
      areaId: newAreaId,
      city: found ? (isAr ? found.cityAr : found.cityEn) : prev.city,
      district: found ? (isAr ? found.nameAr : found.nameEn) : prev.district,
    }));
  };

  const handleStartOnlinePayment = async () => {
    if (isDirectPaymentMethod(paymentMethod)) return;
    setErrorMsg('');
    setCreatingPayment(true);
    try {
      const response = await fetch('/api/payments/create-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentMethod,
          items: cart,
          checkout: form,
          language,
          orderRef,
        }),
      });
      const data = (await response.json()) as {
        mode?: 'live' | 'sandbox';
        provider?: 'moyasar' | 'tabby' | 'tamara';
        sessionId?: string;
        sessionToken?: string;
        orderRef?: string;
        amountSar?: number;
        installments?: InstallmentPlan;
        redirectUrl?: string;
        error?: string;
      };

      if (!response.ok || !data.sessionId || !data.sessionToken) {
        setErrorMsg(
          data.error ||
            (isAr
              ? 'تعذر بدء جلسة الدفع الإلكتروني.'
              : 'Unable to start online payment session.'),
        );
        return;
      }

      if (data.mode === 'live' && data.redirectUrl) {
        window.location.assign(data.redirectUrl);
        return;
      }

      setPendingSandbox({
        sessionId: data.sessionId,
        sessionToken: data.sessionToken,
        orderRef: data.orderRef || orderRef,
        paymentMethod,
        amountSar: data.amountSar ?? summary.estimatedTotalSar,
      });
    } catch {
      setErrorMsg(
        isAr
          ? 'حدث خطأ أثناء الاتصال ببوابة الدفع.'
          : 'Network error connecting to the payment gateway.',
      );
    } finally {
      setCreatingPayment(false);
    }
  };

  const handleSandboxCompleted = (receipt: PaymentReceipt) => {
    const snapshotItems = [...cart];
    setPendingSandbox(null);
    setCompletedOrder({
      receipt,
      items: snapshotItems,
      checkout: form,
    });
    clearCart();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const timeSlots = [
    '10:00 AM – 1:00 PM',
    '1:00 PM – 4:00 PM',
    '4:00 PM – 7:00 PM',
    '7:00 PM – 10:30 PM',
    '11:30 PM – 12:30 AM (Midnight Request)',
  ];

  const isDirectSelected = isDirectPaymentMethod(paymentMethod);
  const selectedMethodLive =
    !isDirectSelected &&
    gatewayStatuses.find((g) => g.id === paymentMethod)?.mode === 'live';
  const anyTapLive = gatewayStatuses.some((g) => g.mode === 'live');

  const directCtaLabels: Record<DirectPaymentMethodId, { en: string; ar: string }> = {
    'whatsapp-concierge': {
      en: 'Send Complete Order on WhatsApp',
      ar: 'إرسال الطلب الكامل عبر واتساب',
    },
    'payment-link': {
      en: 'Request Payment Link on WhatsApp',
      ar: 'طلب رابط دفع عبر واتساب',
    },
    'bank-transfer': {
      en: 'Confirm Bank Transfer on WhatsApp',
      ar: 'تأكيد التحويل البنكي عبر واتساب',
    },
    'stc-pay-direct': {
      en: 'Confirm STC Pay on WhatsApp',
      ar: 'تأكيد تحويل STC Pay عبر واتساب',
    },
    'pay-on-pickup': {
      en: 'Confirm Pickup Order on WhatsApp',
      ar: 'تأكيد الاستلام والدفع من المحالة',
    },
    'cash-on-delivery': {
      en: 'Confirm Cash on Delivery on WhatsApp',
      ar: 'تأكيد الدفع عند التوصيل',
    },
  };

  const renderDirectIcon = (id: DirectPaymentMethodId) => {
    switch (id) {
      case 'payment-link':
        return <Link2 className="w-4 h-4 shrink-0" />;
      case 'bank-transfer':
        return <Building2 className="w-4 h-4 shrink-0" />;
      case 'stc-pay-direct':
        return <Smartphone className="w-4 h-4 shrink-0" />;
      case 'pay-on-pickup':
        return <MapPin className="w-4 h-4 shrink-0" />;
      case 'cash-on-delivery':
        return <Wallet className="w-4 h-4 shrink-0" />;
      default:
        return <MessageCircle className="w-4 h-4 shrink-0" />;
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 pb-24">
      <div className="pb-6 border-b border-[#263D32]/12 mb-8">
        <p className="text-xs tracking-[0.18em] uppercase text-[#B79A68] mb-2">
          {isAr ? 'طلب زائر بدون تسجيل' : 'Guest Checkout · No Account Required'}
        </p>
        <h1 className="font-editorial text-4xl font-semibold text-[#252525]">
          {isAr ? 'إتمام الطلب والدفع' : 'Complete Your Order'}
        </h1>
      </div>

      {/* 3-Step Indicator */}
      <div className="grid grid-cols-3 gap-2 mb-8 text-xs">
        {[
          { num: 1 as const, en: '1. Customer & Recipient', ar: '١. بيانات العميل والمستلم' },
          { num: 2 as const, en: '2. Delivery or Pickup', ar: '٢. التوصيل أو الاستلام' },
          { num: 3 as const, en: '3. Payment & Review', ar: '٣. الدفع والمراجعة' },
        ].map((s) => (
          <div
            key={s.num}
            className={`p-3 border text-center font-medium ${
              step === s.num
                ? 'bg-[#263D32] text-[#FAF7F2] border-[#263D32]'
                : step > s.num
                  ? 'bg-[#F2ECE2] text-[#263D32] border-[#263D32]/30'
                  : 'bg-white text-[#5C5954] border-[#263D32]/15'
            }`}
          >
            {isAr ? s.ar : s.en}
          </div>
        ))}
      </div>

      {errorMsg && (
        <div className="mb-6 p-3.5 bg-[#7D1E28]/10 border border-[#7D1E28]/30 text-xs text-[#7D1E28]">
          {errorMsg}
        </div>
      )}

      {/* STEP 1: CUSTOMER & RECIPIENT */}
      {step === 1 && (
        <div className="bg-white border border-[#263D32]/15 p-6 sm:p-8 space-y-6">
          <h2 className="font-editorial text-2xl font-semibold">
            {isAr ? 'بيانات العميل والمستلم' : 'Customer & Recipient Details'}
          </h2>

          <div className="grid sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label htmlFor="chk-cust-name" className="block font-medium mb-1">
                {isAr ? 'اسم العميل (مُقدّم الطلب) *' : 'Your Name *'}
              </label>
              <input
                id="chk-cust-name"
                type="text"
                value={form.customerName}
                onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
              />
            </div>

            <div>
              <label htmlFor="chk-cust-phone" className="block font-medium mb-1">
                {isAr ? 'رقم جوال العميل (واتساب) *' : 'Your Phone / WhatsApp Number *'}
              </label>
              <input
                id="chk-cust-phone"
                type="tel"
                value={form.customerPhone}
                onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                placeholder="055..."
                className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
              />
            </div>

            <div>
              <label htmlFor="chk-rec-name" className="block font-medium mb-1">
                {isAr ? 'اسم المستلم *' : 'Recipient Name *'}
              </label>
              <input
                id="chk-rec-name"
                type="text"
                value={form.recipientName}
                onChange={(e) => setForm({ ...form, recipientName: e.target.value })}
                className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
              />
            </div>

            <div>
              <label htmlFor="chk-rec-phone" className="block font-medium mb-1">
                {isAr ? 'رقم جوال المستلم *' : 'Recipient Phone Number *'}
              </label>
              <input
                id="chk-rec-phone"
                type="tel"
                value={form.recipientPhone}
                onChange={(e) => setForm({ ...form, recipientPhone: e.target.value })}
                placeholder="05..."
                className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={form.anonymousGifting}
              onChange={(e) => setForm({ ...form, anonymousGifting: e.target.checked })}
            />
            <span>
              {isAr
                ? 'إرسال الهدية كمفاجأة مجهولة الهوية (عدم مشاركة اسمك مع المستلم)'
                : 'Send as anonymous surprise (do not reveal sender name to recipient)'}
            </span>
          </label>

          <div className="pt-4 border-t border-[#263D32]/12 flex justify-end">
            <button
              type="button"
              onClick={handleStep1Next}
              className="px-7 py-3 bg-[#263D32] text-[#FAF7F2] text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer"
            >
              <span>{isAr ? 'التالي: تفاصيل التوصيل' : 'Continue to Delivery'}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: DELIVERY OR PICKUP */}
      {step === 2 && (
        <div className="bg-white border border-[#263D32]/15 p-6 sm:p-8 space-y-6">
          <h2 className="font-editorial text-2xl font-semibold">
            {isAr ? 'طريقة الاستلام أو التوصيل' : 'Delivery or Collection Method'}
          </h2>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            {(
              [
                { id: 'home-delivery', en: 'Home Delivery', ar: 'توصيل للمنزل' },
                { id: 'store-pickup', en: 'Store Pickup (Al Mahalah)', ar: 'استلام من البوتيك (المحالة)' },
                { id: 'scheduled-delivery', en: 'Scheduled Delivery', ar: 'توصيل مجدول' },
                { id: 'same-day-request', en: 'Same-Day Delivery Request', ar: 'طلب توصيل نفس اليوم' },
                { id: 'midnight-surprise-request', en: 'Midnight Surprise Request', ar: 'طلب مفاجأة منتصف الليل' },
              ] as { id: DeliveryMethod; en: string; ar: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setForm({ ...form, deliveryMethod: opt.id })}
                className={`p-3.5 border text-start cursor-pointer ${
                  form.deliveryMethod === opt.id
                    ? 'border-[#263D32] bg-[#263D32] text-[#FAF7F2] font-semibold'
                    : 'border-[#263D32]/20 bg-[#FAF7F2]/40'
                }`}
              >
                {isAr ? opt.ar : opt.en}
              </button>
            ))}
          </div>

          {form.deliveryMethod === 'store-pickup' ? (
            <div className="p-4 bg-[#F2ECE2] border border-[#263D32]/15 text-xs space-y-1">
              <strong className="block text-[#263D32]">
                {isAr ? 'عنوان الاستلام من بوتيك ونكة:' : 'Wankah Boutique Pickup Address:'}
              </strong>
              <p>{isAr ? BUSINESS_CONFIG.contact.addressAr : BUSINESS_CONFIG.contact.addressEn}</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label htmlFor="chk-area" className="block font-medium mb-1">
                  {isAr ? 'نطاق التوصيل *' : 'Delivery Zone *'}
                </label>
                <select
                  id="chk-area"
                  value={form.areaId}
                  onChange={(e) => handleAreaChange(e.target.value)}
                  className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
                >
                  {BUSINESS_CONFIG.deliveryAreas.map((a) => (
                    <option key={a.id} value={a.id}>
                      {isAr ? a.nameAr : a.nameEn} — {a.feeSar} {copy.common.sar}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="chk-city" className="block font-medium mb-1">
                  {isAr ? 'المدينة *' : 'City *'}
                </label>
                <input
                  id="chk-city"
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
                />
              </div>

              <div>
                <label htmlFor="chk-district" className="block font-medium mb-1">
                  {isAr ? 'الحي *' : 'District *'}
                </label>
                <input
                  id="chk-district"
                  type="text"
                  value={form.district}
                  onChange={(e) => setForm({ ...form, district: e.target.value })}
                  className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
                />
              </div>

              <div>
                <label htmlFor="chk-street" className="block font-medium mb-1">
                  {isAr ? 'اسم الشارع *' : 'Street Address *'}
                </label>
                <input
                  id="chk-street"
                  type="text"
                  value={form.streetAddress}
                  onChange={(e) => setForm({ ...form, streetAddress: e.target.value })}
                  className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
                />
              </div>

              <div>
                <label htmlFor="chk-bldg" className="block font-medium mb-1">
                  {isAr ? 'رقم المبنى أو الفيلا' : 'Building or Villa Number'}
                </label>
                <input
                  id="chk-bldg"
                  type="text"
                  value={form.buildingNumber}
                  onChange={(e) => setForm({ ...form, buildingNumber: e.target.value })}
                  className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
                />
              </div>

              <div>
                <label htmlFor="chk-maps" className="block font-medium mb-1">
                  {isAr ? 'رابط موقع خرائط جوجل (اختياري)' : 'Google Maps Location Link (Optional)'}
                </label>
                <input
                  id="chk-maps"
                  type="url"
                  value={form.googleMapsLink}
                  onChange={(e) => setForm({ ...form, googleMapsLink: e.target.value })}
                  placeholder="https://maps.google.com/..."
                  className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
                />
              </div>
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label htmlFor="chk-date" className="block font-medium mb-1">
                {isAr ? 'تاريخ التوصيل المطلوب *' : 'Preferred Delivery Date *'}
              </label>
              <input
                id="chk-date"
                type="date"
                min={todayIso}
                value={form.deliveryDate}
                onChange={(e) => setForm({ ...form, deliveryDate: e.target.value })}
                className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
              />
            </div>

            <div>
              <label htmlFor="chk-slot" className="block font-medium mb-1">
                {isAr ? 'فترة التوصيل المطلوبة' : 'Preferred Time Window'}
              </label>
              <select
                id="chk-slot"
                value={form.deliveryTimeSlot}
                onChange={(e) => setForm({ ...form, deliveryTimeSlot: e.target.value })}
                className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
              >
                {timeSlots.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="text-xs">
            <label htmlFor="chk-instr" className="block font-medium mb-1">
              {isAr ? 'تعليمات التوصيل' : 'Delivery Instructions'}
            </label>
            <input
              id="chk-instr"
              type="text"
              value={form.deliveryInstructions}
              onChange={(e) => setForm({ ...form, deliveryInstructions: e.target.value })}
              placeholder={
                isAr ? 'مثال: الاتصال عند الوصول للبوابة...' : 'e.g. Call upon arrival at villa gate...'
              }
              className="w-full px-3 py-2.5 border border-[#263D32]/20 bg-[#FAF7F2]/40"
            />
          </div>

          <p className="text-xs text-[#5C5954] bg-[#F2ECE2]/70 p-3 border border-[#263D32]/10">
            {isAr
              ? 'تنبيه: مواعيد التوصيل المطلوبة تخضع للتحقق من التوفر وتنسيق السائقين.'
              : 'Notice: Requested delivery windows are subject to stock and courier availability.'}
          </p>

          <div className="pt-4 border-t border-[#263D32]/12 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="px-5 py-2.5 border border-[#263D32]/25 text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
              <span>{isAr ? 'السابق' : 'Back'}</span>
            </button>

            <button
              type="button"
              onClick={handleStep2Next}
              className="px-7 py-3 bg-[#263D32] text-[#FAF7F2] text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer"
            >
              <span>{isAr ? 'متابعة للدفع والمراجعة' : 'Continue to Payment'}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: PAYMENT GATEWAY SELECTOR & ORDER REVIEW */}
      {step === 3 && (
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            {/* Payment Method Selector */}
            <section className="bg-white border border-[#263D32]/15 p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between border-b border-[#263D32]/12 pb-4">
                <div>
                  <span className="text-xs text-[#B79A68] uppercase tracking-widest block">
                    {isAr
                      ? 'متاح الآن · تأكيد سريع ومباشر'
                      : 'Available Now · Instant Direct Ordering'}
                  </span>
                  <h2 className="font-editorial text-2xl font-semibold text-[#252525]">
                    {isAr ? 'اختر وسيلة الدفع' : 'Select Payment Method'}
                  </h2>
                </div>
                <ShieldCheck className="w-5 h-5 text-[#263D32]" />
              </div>

              {summary.hasPriceToBeConfirmed && (
                <div className="p-3.5 bg-[#F2ECE2] border border-[#B79A68]/40 text-xs text-[#252525]">
                  {isAr
                    ? 'تحتوي سلتك على باقة مخصصة بسعر قيد التأكيد من المنسق، لذا يمكنك الإرسال مباشرة عبر واتساب أو طلب رابط دفع بعد اعتماد السعر.'
                    : 'Your bag includes a custom-quoted arrangement. Online card checkout is paused until our florist confirms the quote on WhatsApp.'}
                </div>
              )}

              {/* Primary Direct Payment Methods (Live Right Now) */}
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                {BUSINESS_CONFIG.directPayments.methods.map((method) => {
                  const eligibility = getPaymentMethodEligibility(
                    method.id,
                    summary.estimatedTotalSar,
                    summary.hasPriceToBeConfirmed,
                    { deliveryMethod: form.deliveryMethod, areaId: form.areaId },
                  );
                  const isSelected = paymentMethod === method.id;

                  return (
                    <button
                      key={method.id}
                      type="button"
                      disabled={!eligibility.eligible}
                      aria-pressed={isSelected}
                      onClick={() => setPaymentMethod(method.id)}
                      className={`p-3.5 border text-start transition-colors flex flex-col justify-between gap-2 ${
                        !eligibility.eligible
                          ? 'opacity-55 cursor-not-allowed border-[#263D32]/12 bg-[#FAF7F2]'
                          : isSelected
                            ? 'border-[#263D32] bg-[#263D32] text-[#FAF7F2] cursor-pointer'
                            : 'border-[#263D32]/20 bg-[#FAF7F2]/50 hover:border-[#263D32] cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={
                            isSelected ? 'text-[#B79A68]' : 'text-[#263D32]'
                          }
                        >
                          {renderDirectIcon(method.id)}
                        </span>
                        <span
                          className={`text-[10px] uppercase tracking-[0.14em] font-medium shrink-0 ${
                            isSelected ? 'text-[#B79A68]' : 'text-[#5C5954]'
                          }`}
                        >
                          {isAr ? method.badgeAr : method.badgeEn}
                        </span>
                      </div>
                      <span className="font-semibold text-[13px] leading-snug">
                        {isAr ? method.nameAr : method.nameEn}
                      </span>
                      <span
                        className={`text-[11px] leading-relaxed ${
                          isSelected ? 'text-[#FAF7F2]/80' : 'text-[#5C5954]'
                        }`}
                      >
                        {!eligibility.eligible
                          ? isAr
                            ? eligibility.reasonAr
                            : eligibility.reasonEn
                          : isAr
                            ? method.subtitleAr
                            : method.subtitleEn}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Contextual Direct Payment Instructions & Optional Reference */}
              {isDirectPaymentMethod(paymentMethod) && (
                <DirectPaymentDetails
                  method={paymentMethod}
                  language={language}
                  totalSar={summary.estimatedTotalSar}
                  orderRef={orderRef}
                  deliveryMethod={form.deliveryMethod}
                  paymentReference={form.paymentReference || ''}
                  onPaymentReferenceChange={(val) =>
                    setForm((prev) => ({ ...prev, paymentReference: val }))
                  }
                  onSwitchToPickup={() =>
                    setForm((prev) => ({ ...prev, deliveryMethod: 'store-pickup' }))
                  }
                />
              )}

              {/* Collapsible Tap Payments Gateway (Sandbox until merchant keys are active) */}
              <div className="pt-4 border-t border-[#263D32]/12 space-y-3">
                <button
                  type="button"
                  aria-expanded={showOnlineGateways || !isDirectSelected}
                  onClick={() => setShowOnlineGateways((prev) => !prev)}
                  className="w-full flex items-center justify-between gap-3 py-2 text-start text-xs text-[#5C5954] hover:text-[#263D32] cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2 font-medium">
                    <Lock className="w-3.5 h-3.5 text-[#263D32]" />
                    <span>
                      {anyTapLive
                        ? isAr
                          ? 'الدفع الإلكتروني المباشر (Apple Pay / مدى / تابي / تمارا)'
                          : 'Online Card & BNPL Checkout (Tap Payments)'
                        : isAr
                          ? 'خيارات الدفع الإلكتروني عبر Tap (وضع الاختبار التجريبي)'
                          : 'Online Card & BNPL Checkout (Tap · Sandbox Preview)'}
                    </span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      showOnlineGateways || !isDirectSelected ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {(showOnlineGateways || !isDirectSelected) &&
                  (() => {
                    const tapAllMethod = BUSINESS_CONFIG.paymentGateways.methods[0];
                    const tapAllEligibility = getPaymentMethodEligibility(
                      tapAllMethod.id,
                      summary.estimatedTotalSar,
                      summary.hasPriceToBeConfirmed,
                    );
                    const tapAllSelected = paymentMethod === 'tap-all';
                    const specificMethods = BUSINESS_CONFIG.paymentGateways.methods.filter(
                      (m) => m.id !== 'tap-all',
                    );

                    return (
                      <div className="space-y-3 text-xs pt-1">
                        <button
                          type="button"
                          disabled={!tapAllEligibility.eligible}
                          aria-pressed={tapAllSelected}
                          onClick={() => setPaymentMethod('tap-all')}
                          className={`w-full p-4 border text-start transition-colors space-y-3 ${
                            !tapAllEligibility.eligible
                              ? 'opacity-50 cursor-not-allowed border-[#263D32]/10 bg-[#FAF7F2]'
                              : tapAllSelected
                                ? 'border-[#263D32] bg-[#263D32] text-[#FAF7F2] cursor-pointer'
                                : 'border-[#263D32]/25 bg-[#FAF7F2]/60 hover:border-[#263D32] cursor-pointer'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <span className="font-semibold text-sm block">
                                {isAr ? tapAllMethod.nameAr : tapAllMethod.nameEn}
                              </span>
                              <span
                                className={`block mt-0.5 ${
                                  tapAllSelected ? 'text-[#FAF7F2]/80' : 'text-[#5C5954]'
                                }`}
                              >
                                {isAr ? tapAllMethod.subtitleAr : tapAllMethod.subtitleEn}
                              </span>
                            </div>
                            <span
                              className={`text-[10px] uppercase tracking-wider px-2 py-0.5 border shrink-0 ${
                                tapAllSelected
                                  ? 'border-[#B79A68] text-[#B79A68]'
                                  : 'border-[#263D32]/25 text-[#263D32]'
                              }`}
                            >
                              {anyTapLive
                                ? isAr
                                  ? 'مُوصى به'
                                  : 'All-in-One'
                                : isAr
                                  ? 'تجريبي'
                                  : 'Sandbox'}
                            </span>
                          </div>
                          <AcceptedPaymentMarks
                            theme={tapAllSelected ? 'dark' : 'light'}
                            compact
                          />
                        </button>

                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                          {specificMethods.map((method) => {
                            const eligibility = getPaymentMethodEligibility(
                              method.id,
                              summary.estimatedTotalSar,
                              summary.hasPriceToBeConfirmed,
                            );
                            const isSelected = paymentMethod === method.id;
                            const installmentAmount =
                              'installments' in method && method.installments
                                ? calculateInstallmentPlan(
                                    summary.estimatedTotalSar,
                                    method.installments,
                                  ).perInstallmentSar
                                : null;

                            return (
                              <button
                                key={method.id}
                                type="button"
                                disabled={!eligibility.eligible}
                                aria-pressed={isSelected}
                                onClick={() => setPaymentMethod(method.id)}
                                className={`p-3 border text-start transition-colors flex flex-col justify-between gap-1 ${
                                  !eligibility.eligible
                                    ? 'opacity-50 cursor-not-allowed border-[#263D32]/10 bg-[#FAF7F2]'
                                    : isSelected
                                      ? 'border-[#263D32] bg-[#263D32] text-[#FAF7F2] cursor-pointer'
                                      : 'border-[#263D32]/20 bg-[#FAF7F2]/40 hover:border-[#263D32] cursor-pointer'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-1.5">
                                  <span className="font-semibold text-xs flex items-center gap-1.5 whitespace-nowrap">
                                    {method.id === 'apple-pay' && (
                                      <svg
                                        viewBox="0 0 24 24"
                                        className="w-3.5 h-3.5 fill-current shrink-0"
                                        aria-hidden="true"
                                      >
                                        <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
                                      </svg>
                                    )}
                                    {(method.id === 'mada' || method.id === 'card') && (
                                      <CreditCard className="w-3 h-3 shrink-0" />
                                    )}
                                    {method.id === 'stc-pay' && (
                                      <Smartphone className="w-3 h-3 shrink-0" />
                                    )}
                                    <span>{isAr ? method.nameAr : method.nameEn}</span>
                                  </span>
                                </div>
                                {installmentAmount !== null && eligibility.eligible ? (
                                  <span
                                    className={`text-[11px] tabular-nums ${
                                      isSelected ? 'text-[#B79A68]' : 'text-[#263D32]'
                                    }`}
                                  >
                                    {formatSarExact(installmentAmount, language)}
                                    {isAr ? '/شهر' : '/mo'}
                                  </span>
                                ) : !eligibility.eligible ? (
                                  <span className="text-[11px] text-[#5C5954]">
                                    {isAr ? eligibility.reasonAr : eligibility.reasonEn}
                                  </span>
                                ) : null}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}
              </div>

              {/* Installment Schedule Preview when Tabby or Tamara selected */}
              {activeInstallmentPlan && (
                <div className="p-4 bg-[#FAF7F2] border border-[#263D32]/15 text-xs space-y-2.5">
                  <div className="flex items-center justify-between font-semibold text-[#263D32]">
                    <span>
                      {paymentMethod === 'tabby'
                        ? isAr
                          ? 'تفاصيل خطة تابي (٤ دفعات · ٠٪ فوائد)'
                          : 'Tabby Split in 4 Schedule (0% Interest)'
                        : isAr
                          ? 'تفاصيل خطة تمارا (٣ دفعات · ٠٪ رسوم)'
                          : 'Tamara Split in 3 Schedule (0% Fees)'}
                    </span>
                    <span className="tabular-nums">
                      {formatSarExact(summary.estimatedTotalSar, language)}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {activeInstallmentPlan.schedule.map((inst) => (
                      <div key={inst.index} className="p-2.5 bg-white border border-[#263D32]/10">
                        <span className="block text-[11px] text-[#5C5954]">
                          {inst.index}. {isAr ? inst.labelAr : inst.labelEn}
                        </span>
                        <strong className="tabular-nums text-[#252525]">
                          {formatSarExact(inst.amountSar, language)}
                        </strong>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Order Items & Delivery Review */}
            <div className="bg-white border border-[#263D32]/15 p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between border-b border-[#263D32]/12 pb-4">
                <div>
                  <span className="text-xs text-[#5C5954]">
                    {isAr ? 'مرجع الطلب:' : 'Order Reference:'}
                  </span>
                  <h2 className="font-editorial text-2xl font-semibold text-[#263D32] tabular-nums">
                    {orderRef}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="text-xs text-[#263D32] underline cursor-pointer"
                >
                  {isAr ? 'تعديل التوصيل' : 'Edit Details'}
                </button>
              </div>

              <div className="space-y-4">
                {cart.map((item, idx) => {
                  const line = calculateCartItemTotals(item);
                  return (
                    <div
                      key={item.cartItemId}
                      className="pb-4 border-b border-[#263D32]/10 text-xs space-y-1"
                    >
                      <div className="flex justify-between font-semibold text-sm">
                        <span>
                          {idx + 1}. {isAr ? item.nameAr : item.nameEn} × {item.quantity}
                        </span>
                        <span className="tabular-nums">
                          {line.priceToBeConfirmed
                            ? copy.common.priceTbc
                            : formatCurrency(line.lineTotalSar, language)}
                        </span>
                      </div>
                      <p className="text-[#5C5954]">
                        {item.sku} · {item.customization.color} · {item.customization.wrappingId} ·{' '}
                        {item.customization.presentationId}
                      </p>
                      {item.addons.length > 0 && (
                        <p className="text-[#263D32]">
                          {item.addons
                            .map((a) => {
                              const f = ADDON_CATALOG.find((x) => x.id === a.addonId);
                              return f ? `${isAr ? f.nameAr : f.nameEn} ×${a.quantity}` : null;
                            })
                            .filter(Boolean)
                            .join(', ')}
                        </p>
                      )}
                      {item.personalMessage.message && (
                        <p className="italic text-[#5C5954]">
                          “{item.personalMessage.message}”
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="grid sm:grid-cols-2 gap-4 text-xs bg-[#FAF7F2] p-4 border border-[#263D32]/10">
                <div>
                  <strong className="block mb-1">{isAr ? 'العميل والمستلم' : 'Customer & Recipient'}</strong>
                  <p>{form.customerName} ({form.customerPhone})</p>
                  <p>
                    {isAr ? 'المستلم:' : 'To:'} {form.recipientName || form.customerName} (
                    {form.recipientPhone || form.customerPhone})
                  </p>
                </div>
                <div>
                  <strong className="block mb-1">{isAr ? 'موعد وعنوان التوصيل' : 'Delivery Schedule'}</strong>
                  <p>
                    {form.deliveryDate} · {form.deliveryTimeSlot}
                  </p>
                  <p>
                    {form.deliveryMethod === 'store-pickup'
                      ? isAr
                        ? 'استلام من البوتيك - أبها المحالة'
                        : 'Boutique Pickup — Al Mahalah, Abha'
                      : `${form.city}, ${form.district}, ${form.streetAddress}`}
                  </p>
                </div>
              </div>

              {isDirectSelected && (
                <div>
                  <p className="text-xs font-medium text-[#5C5954] mb-1.5">
                    {isAr
                      ? 'معاينة رسالة واتساب المُنشأة تلقائياً:'
                      : 'Generated WhatsApp Order Message Preview:'}
                  </p>
                  <pre
                    dir={isAr ? 'rtl' : 'ltr'}
                    className="p-4 bg-[#FAF7F2] border border-[#263D32]/15 text-[11px] leading-relaxed whitespace-pre-wrap max-h-64 overflow-y-auto font-sans"
                  >
                    {whatsappMessage}
                  </pre>
                </div>
              )}
            </div>
          </div>

          {/* Order Summary Sidebar */}
          <aside className="lg:col-span-5 bg-[#263D32] text-[#FAF7F2] p-6 sm:p-8 space-y-5 lg:sticky lg:top-24">
            <h2 className="font-editorial text-3xl font-semibold text-[#B79A68]">
              {isAr ? 'ملخص الطلب والدفع' : 'Order Summary'}
            </h2>

            {/* Promo code in checkout */}
            <div>
              <label htmlFor="chk-promo" className="block text-[11px] text-[#FAF7F2]/75 mb-1">
                {isAr ? 'رمز الخصم (اختياري)' : 'Promo Code (Optional)'}
              </label>
              <input
                id="chk-promo"
                type="text"
                value={form.discountCode}
                onChange={(e) => setForm({ ...form, discountCode: e.target.value })}
                placeholder={BUSINESS_CONFIG.promotionalBanner.code}
                className="w-full px-3 py-2 bg-[#1B2C24] border border-[#FAF7F2]/25 text-xs text-[#FAF7F2] uppercase placeholder:text-[#FAF7F2]/40"
              />
            </div>

            <div className="space-y-2 text-xs tabular-nums border-b border-[#FAF7F2]/15 pb-4">
              <div className="flex justify-between">
                <span className="text-[#FAF7F2]/75">
                  {isAr ? 'المنتجات والتخصيص' : 'Products & Customizations'}
                </span>
                <span>{formatCurrency(summary.productsAndCustomizationsSar, language)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#FAF7F2]/75">{isAr ? 'الإضافات' : 'Add-ons'}</span>
                <span>{formatCurrency(summary.addonsSar, language)}</span>
              </div>
              {summary.discountSar > 0 && (
                <div className="flex justify-between text-[#B79A68]">
                  <span>{isAr ? 'الخصم' : 'Discount'}</span>
                  <span>-{formatCurrency(summary.discountSar, language)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#FAF7F2]/75">{isAr ? 'التوصيل' : 'Delivery'}</span>
                <span>
                  {summary.freeDeliveryApplied
                    ? isAr
                      ? 'مجاني'
                      : 'Complimentary'
                    : formatCurrency(summary.deliverySar, language)}
                </span>
              </div>
              <div className="flex justify-between text-lg font-semibold pt-2 border-t border-[#FAF7F2]/15 text-[#B79A68]">
                <span>{isAr ? 'الإجمالي المستحق' : 'Order Total'}</span>
                <span>{formatCurrency(summary.estimatedTotalSar, language)}</span>
              </div>
            </div>

            {isDirectSelected ? (
              <>
                <div className="text-[11px] text-[#FAF7F2]/80 flex items-center justify-between gap-2 pb-1">
                  <span>{isAr ? 'الوسيلة المختارة:' : 'Selected Method:'}</span>
                  <strong className="text-[#B79A68]">
                    {getPaymentMethodDisplayName(paymentMethod, language)}
                  </strong>
                </div>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setWhatsappOpened(true)}
                  className="w-full py-4 px-5 bg-[#1F7A4C] hover:bg-[#19643E] text-white text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors text-center"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>
                    {isAr
                      ? directCtaLabels[paymentMethod as DirectPaymentMethodId].ar
                      : directCtaLabels[paymentMethod as DirectPaymentMethodId].en}
                  </span>
                </a>

                {whatsappOpened && (
                  <div className="p-3 bg-[#1B2C24] border border-[#B79A68]/40 text-xs text-[#FAF7F2]">
                    {isAr
                      ? 'تم فتح محادثة واتساب بالتفاصيل الكاملة. يرجى مراجعة الرسالة والضغط على إرسال داخل تطبيق واتساب.'
                      : 'WhatsApp was opened with your prefilled order details. Please review and press Send inside WhatsApp.'}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleCopyOrder}
                  className="w-full py-3 px-4 border border-[#FAF7F2]/30 text-xs font-medium flex items-center justify-center gap-2 hover:bg-white/10 cursor-pointer"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-[#B79A68]" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                  <span>
                    {copied
                      ? isAr
                        ? 'تم نسخ تفاصيل الطلب'
                        : 'Order Details Copied'
                      : isAr
                        ? 'نسخ تفاصيل الطلب (بديل)'
                        : 'Copy Order Details'}
                  </span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  disabled={creatingPayment || !selectedMethodEligibility.eligible}
                  onClick={handleStartOnlinePayment}
                  className="w-full py-4 px-5 bg-[#B79A68] hover:bg-[#a68957] text-[#1B2C24] text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Lock className="w-4 h-4" />
                  <span>
                    {creatingPayment
                      ? isAr
                        ? 'جاري تجهيز بوابة الدفع...'
                        : 'Preparing Payment Gateway...'
                      : isAr
                        ? `ادفع ${formatSarExact(summary.estimatedTotalSar, 'ar')} عبر ${getPaymentMethodDisplayName(paymentMethod, 'ar')}`
                        : `Pay ${formatSarExact(summary.estimatedTotalSar, 'en')} with ${getPaymentMethodDisplayName(paymentMethod, 'en')}`}
                  </span>
                </button>

                <p className="text-[11px] text-[#FAF7F2]/75 leading-relaxed">
                  {selectedMethodLive
                    ? isAr
                      ? 'سيتم تحويلك إلى صفحة الدفع المشفرة لإتمام العملية بأمان.'
                      : 'You will be redirected to the encrypted gateway page to authorize payment.'
                    : isAr
                      ? 'يعمل الموقع حالياً في وضع الاختبار التجريبي (Sandbox) لعدم إضافة مفاتيح التاجر المباشرة بعد.'
                      : 'Currently operating in Sandbox Test Mode until live merchant keys are added to environment secrets.'}
                </p>

                <div className="pt-2 border-t border-[#FAF7F2]/15 flex justify-center">
                  <AcceptedPaymentMarks theme="dark" compact />
                </div>
              </>
            )}
          </aside>
        </div>
      )}

      {pendingSandbox && (
        <GatewayCheckoutModal
          isOpen={true}
          language={language}
          sessionId={pendingSandbox.sessionId}
          sessionToken={pendingSandbox.sessionToken}
          orderRef={pendingSandbox.orderRef}
          paymentMethod={pendingSandbox.paymentMethod}
          amountSar={pendingSandbox.amountSar}
          customerName={form.customerName}
          customerPhone={form.customerPhone}
          onClose={() => setPendingSandbox(null)}
          onCompleted={handleSandboxCompleted}
        />
      )}
    </div>
  );
}
