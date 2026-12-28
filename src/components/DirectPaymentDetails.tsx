import {
  Building2,
  Check,
  Copy,
  ExternalLink,
  Link2,
  MapPin,
  MessageCircle,
  Smartphone,
  Wallet,
} from 'lucide-react';
import { useState } from 'react';
import { BUSINESS_CONFIG } from '../config/business';
import type {
  DeliveryMethod,
  DirectPaymentMethodId,
  Language,
} from '../types/floral';
import { formatSarExact, isSafePaymentLinkUrl } from '../utils/payment';

interface DirectPaymentDetailsProps {
  method: DirectPaymentMethodId;
  language: Language;
  totalSar: number;
  orderRef: string;
  deliveryMethod: DeliveryMethod;
  paymentReference: string;
  onPaymentReferenceChange: (value: string) => void;
  onSwitchToPickup: () => void;
}

export function DirectPaymentDetails({
  method,
  language,
  totalSar,
  orderRef,
  deliveryMethod,
  paymentReference,
  onPaymentReferenceChange,
  onSwitchToPickup,
}: DirectPaymentDetailsProps) {
  const isAr = language === 'ar';
  const [copiedField, setCopiedField] = useState<'iban' | 'account' | 'stcpay' | null>(null);

  const bank = BUSINESS_CONFIG.directPayments.bankTransfer;
  const stcPay = BUSINESS_CONFIG.directPayments.stcPay;
  const paymentLink = BUSINESS_CONFIG.directPayments.paymentLink;
  const hasBankDetails = Boolean(bank.iban.trim());
  const hasStcPayNumber = Boolean(stcPay.number.trim());
  const hasDirectPaymentLink = isSafePaymentLinkUrl(paymentLink.url);

  const handleCopy = async (value: string, field: 'iban' | 'account' | 'stcpay') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2500);
    } catch {
      setCopiedField(null);
    }
  };

  if (method === 'bank-transfer') {
    return (
      <div className="p-4 bg-[#FAF7F2] border border-[#263D32]/15 text-xs space-y-3">
        <div className="flex items-center gap-2 font-semibold text-[#263D32]">
          <Building2 className="w-4 h-4 shrink-0" />
          <span>
            {isAr ? 'تعليمات التحويل البنكي (آيبان)' : 'Bank Transfer (IBAN) Instructions'}
          </span>
        </div>

        {hasBankDetails ? (
          <div className="space-y-2 bg-white p-3.5 border border-[#263D32]/12">
            {(bank.bankNameEn || bank.bankNameAr) && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#5C5954]">{isAr ? 'البنك' : 'Bank'}</span>
                <strong className="text-[#252525]">
                  {isAr ? bank.bankNameAr || bank.bankNameEn : bank.bankNameEn || bank.bankNameAr}
                </strong>
              </div>
            )}
            {(bank.accountHolderEn || bank.accountHolderAr) && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#5C5954]">{isAr ? 'اسم الحساب' : 'Account Holder'}</span>
                <strong className="text-[#252525]">
                  {isAr
                    ? bank.accountHolderAr || bank.accountHolderEn
                    : bank.accountHolderEn || bank.accountHolderAr}
                </strong>
              </div>
            )}
            <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#263D32]/10">
              <div className="min-w-0">
                <span className="text-[#5C5954] block">{isAr ? 'رقم الآيبان' : 'IBAN'}</span>
                <code className="font-mono text-[11px] text-[#263D32] font-semibold break-all" dir="ltr">
                  {bank.iban}
                </code>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(bank.iban, 'iban')}
                className="px-2.5 py-1.5 border border-[#263D32]/25 hover:bg-[#F2ECE2] inline-flex items-center gap-1 shrink-0 cursor-pointer"
              >
                {copiedField === 'iban' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#1F7A4C]" />
                    <span>{isAr ? 'تم النسخ' : 'Copied'}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>{isAr ? 'نسخ' : 'Copy'}</span>
                  </>
                )}
              </button>
            </div>
            {bank.accountNumber.trim() && (
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-[#5C5954] block">
                    {isAr ? 'رقم الحساب' : 'Account Number'}
                  </span>
                  <code className="font-mono text-[11px] text-[#252525]" dir="ltr">
                    {bank.accountNumber}
                  </code>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(bank.accountNumber, 'account')}
                  className="px-2.5 py-1.5 border border-[#263D32]/25 hover:bg-[#F2ECE2] inline-flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  {copiedField === 'account' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#1F7A4C]" />
                      <span>{isAr ? 'تم النسخ' : 'Copied'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{isAr ? 'نسخ' : 'Copy'}</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        ) : (
          <p className="text-[#5C5954] leading-relaxed">
            {isAr
              ? `أرسل تفاصيل الطلب أدناه عبر واتساب، وسيقوم فريق ونكة بإرسال رقم الآيبان الفعّال مباشرة لتأكيد طلبك (${orderRef}) بقيمة ${formatSarExact(totalSar, 'ar')}. بعد التحويل أرسل الإيصال في نفس المحادثة.`
              : `Send your order request below on WhatsApp and our concierge will reply immediately with Wankah's active Saudi IBAN for order ${orderRef} (${formatSarExact(totalSar, 'en')}). Simply reply with your transfer receipt to confirm preparation.`}
          </p>
        )}

        <div>
          <label htmlFor="chk-payment-ref" className="block font-medium text-[#252525] mb-1">
            {isAr
              ? 'اسم المحوّل أو رقم المرجع (اختياري)'
              : 'Transfer Sender Name or Reference (Optional)'}
          </label>
          <input
            id="chk-payment-ref"
            type="text"
            value={paymentReference}
            onChange={(e) => onPaymentReferenceChange(e.target.value)}
            placeholder={
              isAr
                ? 'مثال: اسم صاحب الحساب أو آخر 4 أرقام من العملية'
                : 'e.g. Account holder name or transfer reference'
            }
            className="w-full px-3 py-2 border border-[#263D32]/20 bg-white text-xs"
          />
        </div>
      </div>
    );
  }

  if (method === 'stc-pay-direct') {
    return (
      <div className="p-4 bg-[#FAF7F2] border border-[#263D32]/15 text-xs space-y-3">
        <div className="flex items-center gap-2 font-semibold text-[#263D32]">
          <Smartphone className="w-4 h-4 shrink-0" />
          <span>{isAr ? 'تعليمات التحويل عبر STC Pay' : 'STC Pay Direct Transfer'}</span>
        </div>

        {hasStcPayNumber ? (
          <div className="flex items-center justify-between gap-3 bg-white p-3.5 border border-[#263D32]/12">
            <div>
              <span className="text-[#5C5954] block">
                {isAr ? stcPay.accountLabelAr : stcPay.accountLabelEn}
              </span>
              <code className="font-mono text-sm font-semibold text-[#263D32]" dir="ltr">
                {stcPay.number}
              </code>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(stcPay.number, 'stcpay')}
              className="px-2.5 py-1.5 border border-[#263D32]/25 hover:bg-[#F2ECE2] inline-flex items-center gap-1 shrink-0 cursor-pointer"
            >
              {copiedField === 'stcpay' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#1F7A4C]" />
                  <span>{isAr ? 'تم النسخ' : 'Copied'}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>{isAr ? 'نسخ' : 'Copy'}</span>
                </>
              )}
            </button>
          </div>
        ) : (
          <p className="text-[#5C5954] leading-relaxed">
            {isAr
              ? `أرسل طلبك عبر واتساب وسنرسل لك رقم STC Pay الفعّال لتحويل مبلغ ${formatSarExact(totalSar, 'ar')}، ثم شاركنا لقطة شاشة التحويل لتأكيد تجهيز الباقة فوراً.`
              : `Send your order request on WhatsApp and we will share our active STC Pay number for ${formatSarExact(totalSar, 'en')}. Reply with the transfer confirmation screenshot to lock in your arrangement.`}
          </p>
        )}

        <div>
          <label htmlFor="chk-payment-ref" className="block font-medium text-[#252525] mb-1">
            {isAr
              ? 'رقم الجوال المحوّل منه أو الملاحظة (اختياري)'
              : 'Sender Mobile or Transfer Note (Optional)'}
          </label>
          <input
            id="chk-payment-ref"
            type="text"
            value={paymentReference}
            onChange={(e) => onPaymentReferenceChange(e.target.value)}
            placeholder={isAr ? 'مثال: 05XXXXXXXX' : 'e.g. 05XXXXXXXX or STC Pay reference'}
            className="w-full px-3 py-2 border border-[#263D32]/20 bg-white text-xs"
          />
        </div>
      </div>
    );
  }

  if (method === 'pay-on-pickup') {
    const isPickup = deliveryMethod === 'store-pickup';
    return (
      <div className="p-4 bg-[#FAF7F2] border border-[#263D32]/15 text-xs space-y-3">
        <div className="flex items-center gap-2 font-semibold text-[#263D32]">
          <MapPin className="w-4 h-4 shrink-0" />
          <span>
            {isAr
              ? 'الاستلام والدفع في بوتيك ونكة — المحالة، أبها'
              : 'Pay & Collect at Wankah Boutique — Al Mahalah, Abha'}
          </span>
        </div>

        <p className="text-[#5C5954] leading-relaxed">
          {isAr
            ? BUSINESS_CONFIG.contact.addressAr
            : BUSINESS_CONFIG.contact.addressEn}
        </p>

        <p className="text-[#252525]">
          {isAr
            ? 'نستقبل في البوتيك: بطاقة مدى، Apple Pay، فيزا/ماستركارد، أو الدفع النقدي عند استلام باقتك.'
            : 'Accepted in-boutique: mada, Apple Pay, credit/debit cards, or cash when collecting your bouquet.'}
        </p>

        {!isPickup && (
          <div className="p-3 bg-[#F2ECE2] border border-[#B79A68]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <span className="text-[#252525]">
              {isAr
                ? 'طلبك مضبوط حالياً على التوصيل. هل ترغب بتحويله للاستلام من البوتيك بدون رسوم توصيل؟'
                : 'Your order is currently set to delivery. Switch to Boutique Pickup to remove delivery fees?'}
            </span>
            <button
              type="button"
              onClick={onSwitchToPickup}
              className="px-3.5 py-2 bg-[#263D32] text-[#FAF7F2] text-xs font-medium shrink-0 cursor-pointer hover:bg-[#1B2C24]"
            >
              {isAr ? 'تحويل للاستلام من المحالة' : 'Switch to Pickup'}
            </button>
          </div>
        )}
      </div>
    );
  }

  if (method === 'cash-on-delivery') {
    return (
      <div className="p-4 bg-[#FAF7F2] border border-[#263D32]/15 text-xs space-y-2">
        <div className="flex items-center gap-2 font-semibold text-[#263D32]">
          <Wallet className="w-4 h-4 shrink-0" />
          <span>{isAr ? 'الدفع عند التوصيل داخل أبها' : 'Cash on Delivery (Local Abha)'}</span>
        </div>
        <p className="text-[#5C5954] leading-relaxed">
          {isAr
            ? `سيتم تحصيل مبلغ ${formatSarExact(totalSar, 'ar')} عند تسليم الباقة في أبها أو المحالة بعد تأكيد الموعد عبر واتساب.`
            : `${formatSarExact(totalSar, 'en')} will be collected upon delivery in Al Mahalah or Abha City once our concierge confirms your time window on WhatsApp.`}
        </p>
      </div>
    );
  }

  if (method === 'payment-link') {
    return (
      <div className="p-4 bg-[#FAF7F2] border border-[#263D32]/15 text-xs space-y-3">
        <div className="flex items-center gap-2 font-semibold text-[#263D32]">
          <Link2 className="w-4 h-4 shrink-0" />
          <span>
            {isAr
              ? 'الدفع عبر رابط إلكتروني مباشر (فاتورة)'
              : 'One-Click Invoice / Payment Link'}
          </span>
        </div>
        <p className="text-[#5C5954] leading-relaxed">
          {isAr
            ? `أرسل تفاصيل طلبك عبر واتساب، وسيتحقق فريق ونكة من توفر الزهور ويرسل لك رابط دفع آمن بقيمة ${formatSarExact(totalSar, 'ar')} لإتمام الدفع عبر مدى أو Apple Pay أو البطاقة بنقرة واحدة.`
            : `Send your order details on WhatsApp. Once our florist verifies stem availability, we reply with a secure payment link for ${formatSarExact(totalSar, 'en')} so you can pay by mada, Apple Pay, or card in one tap.`}
        </p>
        {hasDirectPaymentLink && (
          <a
            href={paymentLink.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#263D32] text-[#263D32] font-medium hover:bg-[#263D32] hover:text-[#FAF7F2] transition-colors"
          >
            <span>
              {isAr ? paymentLink.providerLabelAr : paymentLink.providerLabelEn}
            </span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </div>
    );
  }

  return (
    <div className="p-4 bg-[#FAF7F2] border border-[#263D32]/15 text-xs space-y-2">
      <div className="flex items-center gap-2 font-semibold text-[#263D32]">
        <MessageCircle className="w-4 h-4 shrink-0" />
        <span>
          {isAr ? 'خدمة الكونسيرج والتأكيد عبر واتساب' : 'Direct WhatsApp Concierge'}
        </span>
      </div>
      <p className="text-[#5C5954] leading-relaxed">
        {isAr
          ? 'سيتم فتح محادثة واتساب بتفاصيل الباقة والتخصيص ورسالة البطاقة والعنوان كاملةً. نؤكد لك التوفر وموعد التوصيل وتختار طريقة الدفع الأنسب لك.'
          : 'Opens WhatsApp prefilled with your complete arrangement, wrapping, card message, and delivery schedule. Our florist confirms availability first and helps you settle via your preferred method.'}
      </p>
    </div>
  );
}
