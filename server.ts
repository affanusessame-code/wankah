import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import { BUSINESS_CONFIG } from './src/config/business.ts';
import type {
  CheckoutFormState,
  CheckoutPaymentMethod,
  GatewayRuntimeStatus,
  InstallmentPlan,
  Language,
  OnlinePaymentMethodId,
  PaymentReceipt,
} from './src/types/floral.ts';
import {
  calculateInstallmentPlan,
  getPaymentMethodEligibility,
  getTapSourceId,
  ONLINE_PAYMENT_METHOD_IDS,
  recalculateAuthoritativeOrder,
} from './src/utils/payment.ts';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
function readCliArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && idx + 1 < process.argv.length) {
    return process.argv[idx + 1];
  }
  return undefined;
}
const PORT = Number(readCliArg('--port') || process.env.PORT) || 3000;
const HOST = readCliArg('--host') || process.env.HOST || '0.0.0.0';
const SESSION_SECRET =
  process.env.PAYMENT_SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

interface StoredPaymentSession {
  sessionId: string;
  sessionToken: string;
  orderRef: string;
  paymentMethod: OnlinePaymentMethodId;
  tapSourceId: string;
  provider: 'tap';
  mode: 'live' | 'sandbox';
  status: 'pending' | 'paid_live' | 'paid_sandbox' | 'failed';
  amountSar: number;
  amountHalalas: number;
  language: Language;
  installments?: InstallmentPlan;
  providerChargeId?: string;
  transactionId?: string;
  paidAtIso?: string;
  createdAtMs: number;
}

const paymentSessions = new Map<string, StoredPaymentSession>();
const SESSION_TTL_MS = 2 * 60 * 60 * 1000;
const MAX_SESSIONS = 1000;

function pruneExpiredSessions() {
  const now = Date.now();
  for (const [id, sess] of paymentSessions.entries()) {
    if (now - sess.createdAtMs > SESSION_TTL_MS) {
      paymentSessions.delete(id);
    }
  }
  if (paymentSessions.size > MAX_SESSIONS) {
    const oldest = Array.from(paymentSessions.entries()).sort(
      (a, b) => a[1].createdAtMs - b[1].createdAtMs,
    );
    for (let i = 0; i < oldest.length - MAX_SESSIONS; i++) {
      paymentSessions.delete(oldest[i][0]);
    }
  }
}

function signSessionToken(sessionId: string): string {
  return crypto.createHmac('sha256', SESSION_SECRET).update(sessionId).digest('hex');
}

function tokensMatch(expectedHex: string, provided: unknown): boolean {
  if (typeof provided !== 'string' || !/^[a-f0-9]{64}$/i.test(provided)) {
    return false;
  }
  const a = Buffer.from(expectedHex, 'hex');
  const b = Buffer.from(provided.toLowerCase(), 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function isTapLiveConfigured(): boolean {
  return Boolean(process.env.TAP_SECRET_KEY?.trim());
}

function isSafeGatewayRedirectUrl(rawUrl: unknown, expectedHosts: string[]): rawUrl is string {
  if (typeof rawUrl !== 'string') return false;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    return expectedHosts.some((allowed) => host === allowed || host.endsWith(`.${allowed}`));
  } catch {
    return false;
  }
}

function resolveTrustedOrigin(req: express.Request): string {
  const configured = process.env.APP_URL?.trim();
  if (configured && configured !== 'MY_APP_URL') {
    try {
      const u = new URL(configured);
      if (u.protocol === 'https:' || u.protocol === 'http:') {
        return u.origin;
      }
    } catch {
      // fall back to request host
    }
  }
  const rawHost = String(req.get('x-forwarded-host') || req.get('host') || `localhost:${PORT}`);
  const safeHost = /^[a-zA-Z0-9.-]+(:\d{1,5})?$/.test(rawHost) ? rawHost : `localhost:${PORT}`;
  const proto = req.get('x-forwarded-proto') === 'https' ? 'https' : req.protocol || 'http';
  return `${proto}://${safeHost}`;
}

function normalizeSaudiLocalPhone(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (digits.startsWith('966') && digits.length >= 12) {
    return digits.slice(3, 12);
  }
  if (digits.startsWith('0') && digits.length >= 10) {
    return digits.slice(1, 10);
  }
  return digits.slice(-9) || '552772203';
}

async function createTapCharge(params: {
  sessionId: string;
  amountSar: number;
  orderRef: string;
  tapSourceId: string;
  customerName: string;
  customerPhone: string;
  language: Language;
  redirectUrl: string;
}): Promise<{ chargeId: string; checkoutUrl: string }> {
  const secretKey = process.env.TAP_SECRET_KEY?.trim();
  if (!secretKey) {
    throw new Error('Tap Payments secret key is not configured.');
  }

  const nameParts = params.customerName.trim().split(/\s+/);
  const firstName = nameParts[0] || 'Guest';
  const lastName = nameParts.slice(1).join(' ') || 'Customer';

  const response = await fetch('https://api.tap.company/v2/charges', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${secretKey}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
      lang_code: params.language,
    },
    body: JSON.stringify({
      amount: Number(params.amountSar.toFixed(2)),
      currency: 'SAR',
      customer_initiated: true,
      threeDSecure: true,
      save_card: false,
      description: `Wankah Floral Order ${params.orderRef}`,
      metadata: {
        order_ref: params.orderRef,
        boutique: 'Wankah',
      },
      reference: {
        transaction: params.sessionId,
        order: params.orderRef,
      },
      customer: {
        first_name: firstName,
        last_name: lastName,
        email: BUSINESS_CONFIG.contact.email,
        phone: {
          country_code: '966',
          number: normalizeSaudiLocalPhone(params.customerPhone),
        },
      },
      source: {
        id: params.tapSourceId,
      },
      redirect: {
        url: params.redirectUrl,
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`Tap Payments charge creation failed (${response.status}).`);
  }

  const data = (await response.json()) as {
    id?: string;
    transaction?: { url?: string };
  };
  const checkoutUrl = data.transaction?.url;
  if (!data.id || !isSafeGatewayRedirectUrl(checkoutUrl, ['tap.company', 'gosell.io'])) {
    throw new Error('Tap Payments returned an invalid checkout URL.');
  }

  return { chargeId: data.id, checkoutUrl };
}

function toReceipt(session: StoredPaymentSession, cardBrandLabel?: string): PaymentReceipt {
  return {
    sessionId: session.sessionId,
    sessionToken: session.sessionToken,
    orderRef: session.orderRef,
    transactionId: session.transactionId || `TAP-${session.sessionId.slice(0, 8).toUpperCase()}`,
    paymentMethod: session.paymentMethod,
    provider: 'tap',
    mode: session.mode,
    status: session.status === 'paid_live' ? 'paid_live' : 'paid_sandbox',
    amountSar: session.amountSar,
    currency: 'SAR',
    paidAtIso: session.paidAtIso || new Date().toISOString(),
    installments: session.installments,
    cardBrandLabel,
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'wankah-boutique' });
  });

  app.get('/api/payments/config', (_req, res) => {
    const mode: 'live' | 'sandbox' = isTapLiveConfigured() ? 'live' : 'sandbox';
    const gateways: GatewayRuntimeStatus[] = BUSINESS_CONFIG.paymentGateways.methods.map((m) => ({
      id: m.id,
      provider: 'tap',
      tapSourceId: m.tapSourceId,
      mode,
      enabled: m.enabled,
    }));
    res.json({
      provider: 'tap',
      mode,
      currency: 'SAR',
      gateways,
    });
  });

  app.post('/api/payments/create-session', async (req, res) => {
    pruneExpiredSessions();
    try {
      const body = req.body as {
        paymentMethod?: unknown;
        items?: unknown;
        checkout?: Partial<CheckoutFormState>;
        language?: unknown;
        orderRef?: unknown;
      };

      const paymentMethod = body.paymentMethod as CheckoutPaymentMethod;
      if (
        typeof paymentMethod !== 'string' ||
        !ONLINE_PAYMENT_METHOD_IDS.includes(paymentMethod as OnlinePaymentMethodId)
      ) {
        return res.status(400).json({ error: 'Unsupported payment method.' });
      }
      const typedMethod = paymentMethod as OnlinePaymentMethodId;

      const checkout = body.checkout;
      if (!checkout || typeof checkout !== 'object') {
        return res.status(400).json({ error: 'Checkout details are required.' });
      }
      const customerName = String(checkout.customerName || '').trim();
      const customerPhone = String(checkout.customerPhone || '').trim();
      if (!customerName || !customerPhone) {
        return res.status(400).json({ error: 'Customer name and phone number are required.' });
      }

      const authOrder = recalculateAuthoritativeOrder({
        rawItems: body.items,
        deliveryMethod: checkout.deliveryMethod,
        areaId: checkout.areaId,
        discountCode: checkout.discountCode,
      });

      if (!authOrder.valid) {
        return res.status(400).json({ error: authOrder.error || 'Invalid order items.' });
      }

      const { summary } = authOrder;
      const eligibility = getPaymentMethodEligibility(
        typedMethod,
        summary.estimatedTotalSar,
        summary.hasPriceToBeConfirmed,
      );
      if (!eligibility.eligible) {
        return res.status(400).json({
          error:
            body.language === 'ar'
              ? eligibility.reasonAr || 'وسيلة الدفع غير متاحة لهذا الطلب.'
              : eligibility.reasonEn || 'Payment method is not eligible for this order.',
        });
      }

      const isLive = isTapLiveConfigured();
      const tapSourceId = getTapSourceId(typedMethod);
      const sessionId = crypto.randomUUID();
      const sessionToken = signSessionToken(sessionId);
      const safeOrderRef =
        typeof body.orderRef === 'string' && /^[A-Z0-9-]{4,20}$/.test(body.orderRef)
          ? body.orderRef
          : `${BUSINESS_CONFIG.orderReferencePrefix}-${Math.floor(10000 + Math.random() * 90000)}`;
      const language: Language = body.language === 'ar' ? 'ar' : 'en';
      const methodMeta = BUSINESS_CONFIG.paymentGateways.methods.find((m) => m.id === typedMethod);
      const installments =
        methodMeta && 'installments' in methodMeta && methodMeta.installments
          ? calculateInstallmentPlan(summary.estimatedTotalSar, methodMeta.installments)
          : undefined;

      const amountSar = summary.estimatedTotalSar;
      const amountHalalas = Math.round(amountSar * 100);
      const origin = resolveTrustedOrigin(req);
      const callbackUrl = `${origin}/checkout?paymentSession=${encodeURIComponent(sessionId)}&token=${encodeURIComponent(sessionToken)}`;

      if (isLive) {
        try {
          const created = await createTapCharge({
            sessionId,
            amountSar,
            orderRef: safeOrderRef,
            tapSourceId,
            customerName,
            customerPhone,
            language,
            redirectUrl: callbackUrl,
          });

          const session: StoredPaymentSession = {
            sessionId,
            sessionToken,
            orderRef: safeOrderRef,
            paymentMethod: typedMethod,
            tapSourceId,
            provider: 'tap',
            mode: 'live',
            status: 'pending',
            amountSar,
            amountHalalas,
            language,
            installments,
            providerChargeId: created.chargeId,
            createdAtMs: Date.now(),
          };
          paymentSessions.set(sessionId, session);

          return res.json({
            mode: 'live',
            provider: 'tap',
            tapSourceId,
            sessionId,
            sessionToken,
            orderRef: safeOrderRef,
            amountSar,
            installments,
            redirectUrl: created.checkoutUrl,
          });
        } catch (err) {
          return res.status(502).json({
            error:
              err instanceof Error
                ? err.message
                : 'Unable to initialize Tap Payments checkout session.',
          });
        }
      }

      // Unified Tap Sandbox Test Mode when TAP_SECRET_KEY is unset
      const session: StoredPaymentSession = {
        sessionId,
        sessionToken,
        orderRef: safeOrderRef,
        paymentMethod: typedMethod,
        tapSourceId,
        provider: 'tap',
        mode: 'sandbox',
        status: 'pending',
        amountSar,
        amountHalalas,
        language,
        installments,
        createdAtMs: Date.now(),
      };
      paymentSessions.set(sessionId, session);

      return res.json({
        mode: 'sandbox',
        provider: 'tap',
        tapSourceId,
        sessionId,
        sessionToken,
        orderRef: safeOrderRef,
        amountSar,
        installments,
        summary,
      });
    } catch {
      return res.status(500).json({ error: 'Unable to create Tap Payments session.' });
    }
  });

  app.post('/api/payments/sandbox-complete', (req, res) => {
    const body = req.body as {
      sessionId?: unknown;
      sessionToken?: unknown;
      selectedMethod?: unknown;
      cardBrandLabel?: unknown;
    };
    const sessionId = typeof body.sessionId === 'string' ? body.sessionId : '';
    const session = paymentSessions.get(sessionId);

    if (!session || !tokensMatch(session.sessionToken, body.sessionToken)) {
      return res.status(404).json({ error: 'Payment session not found or unauthorized.' });
    }
    if (session.mode !== 'sandbox') {
      return res.status(403).json({ error: 'Sandbox completion is disabled for live sessions.' });
    }

    if (
      typeof body.selectedMethod === 'string' &&
      ONLINE_PAYMENT_METHOD_IDS.includes(body.selectedMethod as OnlinePaymentMethodId)
    ) {
      const chosen = body.selectedMethod as OnlinePaymentMethodId;
      const eligibility = getPaymentMethodEligibility(chosen, session.amountSar, false);
      if (!eligibility.eligible) {
        return res.status(400).json({
          error:
            session.language === 'ar'
              ? eligibility.reasonAr || 'وسيلة الدفع غير مؤهلة لهذا المبلغ.'
              : eligibility.reasonEn || 'Selected method is not eligible for this order total.',
        });
      }
      session.paymentMethod = chosen;
      session.tapSourceId = getTapSourceId(chosen);
      const chosenMeta = BUSINESS_CONFIG.paymentGateways.methods.find((m) => m.id === chosen);
      session.installments =
        chosenMeta && 'installments' in chosenMeta && chosenMeta.installments
          ? calculateInstallmentPlan(session.amountSar, chosenMeta.installments)
          : undefined;
    }

    session.status = 'paid_sandbox';
    session.transactionId =
      session.transactionId ||
      `SBX-TAP-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    session.paidAtIso = session.paidAtIso || new Date().toISOString();

    const safeBrand =
      typeof body.cardBrandLabel === 'string' ? body.cardBrandLabel.slice(0, 40) : undefined;

    return res.json({
      receipt: toReceipt(session, safeBrand),
    });
  });

  app.get('/api/payments/verify', async (req, res) => {
    const sessionId = typeof req.query.sessionId === 'string' ? req.query.sessionId : '';
    const token = typeof req.query.token === 'string' ? req.query.token : '';
    const tapIdParam = typeof req.query.tap_id === 'string' ? req.query.tap_id : '';
    const session = paymentSessions.get(sessionId);

    if (!session || !tokensMatch(session.sessionToken, token)) {
      return res.status(404).json({ error: 'Payment session not found or unauthorized.' });
    }

    if (session.status === 'paid_live' || session.status === 'paid_sandbox') {
      return res.json({ receipt: toReceipt(session) });
    }

    const chargeId = tapIdParam || session.providerChargeId;
    if (session.mode === 'live' && chargeId && process.env.TAP_SECRET_KEY?.trim()) {
      try {
        const resp = await fetch(
          `https://api.tap.company/v2/charges/${encodeURIComponent(chargeId)}`,
          {
            headers: {
              Authorization: `Bearer ${process.env.TAP_SECRET_KEY.trim()}`,
              Accept: 'application/json',
            },
          },
        );
        if (resp.ok) {
          const charge = (await resp.json()) as {
            id?: string;
            status?: string;
            amount?: number;
            currency?: string;
            source?: { payment_method?: string };
          };
          const paidHalalas = Math.round(Number(charge.amount || 0) * 100);
          if (
            charge.status === 'CAPTURED' &&
            charge.currency === 'SAR' &&
            paidHalalas === session.amountHalalas
          ) {
            session.status = 'paid_live';
            session.transactionId = charge.id || chargeId;
            session.paidAtIso = new Date().toISOString();
            return res.json({
              receipt: toReceipt(session, charge.source?.payment_method),
            });
          }
          if (charge.status && ['CANCELLED', 'DECLINED', 'FAILED', 'VOID'].includes(charge.status)) {
            session.status = 'failed';
            return res.status(402).json({
              error: `Tap Payments reported status: ${charge.status}.`,
            });
          }
        }
      } catch {
        return res.status(502).json({ error: 'Unable to verify charge status with Tap Payments.' });
      }
    }

    return res.json({ status: session.status, orderRef: session.orderRef });
  });

  // Cache static studio photography & vector brand marks aggressively in browser
  app.use('/src/assets/images/wankah', (_req, res, next) => {
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    next();
  });
  app.use('/assets/logo-parts', (_req, res, next) => {
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    next();
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distDir, {
        maxAge: '1h',
        setHeaders: (res, filePath) => {
          if (/\.(webp|png|jpg|jpeg|svg|woff2)$/i.test(filePath)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          }
        },
      }),
    );
    app.get('/{*splat}', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  const server = app.listen(PORT, HOST, () => {
    console.log(`Wankah boutique server listening on http://${HOST}:${PORT}`);
  });

  server.on('error', (err) => {
    console.error('Server failed to listen:', err);
    process.exit(1);
  });

  const shutdown = () => {
    server.close(() => process.exit(0));
  };
  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
}

startServer().catch((err) => {
  console.error('Failed to start Wankah boutique server:', err);
  process.exit(1);
});
