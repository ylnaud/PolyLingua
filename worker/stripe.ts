/**
 * Andamiaje de suscripciones PolyLingua Premium con Stripe Checkout.
 *
 * Seguridad por defecto:
 * - Sin secretos en el código: todo llega por variables/secretos del Worker.
 * - El checkout solo se habilita si PREMIUM_CHECKOUT_ENABLED === "true".
 * - En esta fase SOLO acepta claves Stripe de prueba (`sk_test_...`): una
 *   clave live deja el checkout apagado aunque el flag esté en true.
 * - PolyLingua todavía no tiene cuentas de usuario, así que este módulo NO
 *   concede Premium a nadie. Antes de cobrar en real hay que enlazar la
 *   sesión de Stripe con una cuenta (ver docs/PREMIUM.md).
 * - Nunca se reciben ni se guardan datos de tarjeta: el pago ocurre en la
 *   página alojada por Stripe.
 */

export interface PremiumEnv {
  STRIPE_SECRET_KEY?: string;
  // Alias usado al guardar el secreto guiado por voz en Cloudflare.
  STRIPE_SECRET?: string;
  STRIPE_PRICE_ID?: string;
  // Alias usado al guardar el precio guiado por voz en Cloudflare.
  STRIPE_PRICE?: string;
  STRIPE_PRICE_ID_ANNUAL?: string;
  STRIPE_PRICE_ANNUAL?: string;
  STRIPE_WEBHOOK_SECRET?: string;
  PREMIUM_CHECKOUT_ENABLED?: string;
  PUBLIC_ADSENSE_CLIENT_ID?: string;
}

export type PremiumPlan = 'monthly' | 'annual';

type FetchFn = typeof fetch;

const STRIPE_API = 'https://api.stripe.com/v1';
const WEBHOOK_TOLERANCE_SECONDS = 300;

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  });
}

function stripeSecret(env: PremiumEnv): string | undefined {
  return (env.STRIPE_SECRET_KEY ?? env.STRIPE_SECRET)?.trim() || undefined;
}

function isTestSecret(secret: string | undefined): boolean {
  return Boolean(secret?.startsWith('sk_test_'));
}

function validPriceId(price: string | undefined): string | undefined {
  const value = price?.trim();
  return value?.startsWith('price_') ? value : undefined;
}

function priceForPlan(env: PremiumEnv, plan: PremiumPlan): string | undefined {
  return validPriceId(
    plan === 'annual'
      ? (env.STRIPE_PRICE_ID_ANNUAL ?? env.STRIPE_PRICE_ANNUAL)
      : (env.STRIPE_PRICE_ID ?? env.STRIPE_PRICE),
  );
}

export function premiumStatus(env: PremiumEnv) {
  const enabled = env.PREMIUM_CHECKOUT_ENABLED?.trim() === 'true';
  const secret = stripeSecret(env);
  const hasTestSecret = isTestSecret(secret);
  const monthly = enabled && hasTestSecret && Boolean(priceForPlan(env, 'monthly'));
  const annual = enabled && hasTestSecret && Boolean(priceForPlan(env, 'annual'));
  const mode = hasTestSecret
    ? 'test'
    : secret?.startsWith('sk_live_')
      ? 'live-disabled'
      : 'unconfigured';

  return {
    configured: monthly || annual,
    mode,
    plans: { monthly, annual },
    webhookConfigured: Boolean(env.STRIPE_WEBHOOK_SECRET),
  };
}

async function createCheckoutSession(
  request: Request,
  env: PremiumEnv,
  fetchFn: FetchFn,
): Promise<Response> {
  const origin = request.headers.get('origin');
  const url = new URL(request.url);
  if (origin && origin !== url.origin) {
    return json({ error: 'origin_not_allowed' }, 403);
  }

  let plan: PremiumPlan = 'monthly';
  try {
    const body = (await request.json()) as { plan?: unknown };
    if (body.plan === 'annual' || body.plan === 'monthly') plan = body.plan;
    else if (body.plan !== undefined) return json({ error: 'invalid_plan' }, 400);
  } catch {
    return json({ error: 'invalid_json' }, 400);
  }

  const status = premiumStatus(env);
  const price = priceForPlan(env, plan);
  const secret = stripeSecret(env);
  if (!status.plans[plan] || !price || !isTestSecret(secret)) {
    return json({ error: 'premium_not_configured', status }, 503);
  }

  const form = new URLSearchParams({
    mode: 'subscription',
    'line_items[0][price]': price,
    'line_items[0][quantity]': '1',
    success_url: `${url.origin}/premium/?checkout=success`,
    cancel_url: `${url.origin}/premium/?checkout=cancelled`,
    allow_promotion_codes: 'true',
    'metadata[product]': 'polylingua-premium',
    'metadata[plan]': plan,
    'subscription_data[metadata][product]': 'polylingua-premium',
    'subscription_data[metadata][plan]': plan,
  });

  const stripeResponse = await fetchFn(`${STRIPE_API}/checkout/sessions`, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${secret}`,
      'content-type': 'application/x-www-form-urlencoded',
    },
    body: form,
  });

  if (!stripeResponse.ok) {
    return json({ error: 'stripe_checkout_failed' }, 502);
  }

  const session = (await stripeResponse.json()) as { url?: unknown };
  if (typeof session.url !== 'string' || !session.url.startsWith('https://')) {
    return json({ error: 'stripe_checkout_failed' }, 502);
  }
  return json({ url: session.url });
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message));
  return [...new Uint8Array(signature)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

export async function verifyStripeSignature(
  payload: string,
  signatureHeader: string | null,
  secret: string,
  nowSeconds = Math.floor(Date.now() / 1000),
): Promise<boolean> {
  if (!signatureHeader || !secret) return false;

  let timestamp: number | undefined;
  const signatures: string[] = [];
  for (const part of signatureHeader.split(',')) {
    const [key, value] = part.split('=', 2);
    if (key === 't') timestamp = Number(value);
    if (key === 'v1' && value) signatures.push(value);
  }

  if (!timestamp || !Number.isFinite(timestamp) || signatures.length === 0) return false;
  if (Math.abs(nowSeconds - timestamp) > WEBHOOK_TOLERANCE_SECONDS) return false;

  const expected = await hmacSha256Hex(secret, `${timestamp}.${payload}`);
  return signatures.some((signature) => timingSafeEqual(signature, expected));
}

async function handleWebhook(request: Request, env: PremiumEnv): Promise<Response> {
  if (!env.STRIPE_WEBHOOK_SECRET) {
    return json({ error: 'webhook_not_configured' }, 503);
  }

  const payload = await request.text();
  const valid = await verifyStripeSignature(
    payload,
    request.headers.get('stripe-signature'),
    env.STRIPE_WEBHOOK_SECRET,
  );
  if (!valid) return json({ error: 'invalid_signature' }, 400);

  let event: { id?: unknown; type?: unknown };
  try {
    event = JSON.parse(payload) as { id?: unknown; type?: unknown };
  } catch {
    return json({ error: 'invalid_json' }, 400);
  }

  // Todavía no hay cuentas ni base de datos: se verifica y se acusa recibo,
  // pero no se concede acceso. La persistencia idempotente por event.id es
  // requisito previo a activar cobros reales (docs/PREMIUM.md).
  return json({
    received: true,
    eventId: typeof event.id === 'string' ? event.id : null,
    type: typeof event.type === 'string' ? event.type : null,
    persisted: false,
  });
}

export function handleAdsTxt(request: Request, env: PremiumEnv): Response | null {
  const { pathname } = new URL(request.url);
  if (pathname !== '/ads.txt') return null;
  if (request.method !== 'GET' && request.method !== 'HEAD')
    return new Response('Method Not Allowed', { status: 405 });
  const clientId = env.PUBLIC_ADSENSE_CLIENT_ID?.trim() ?? '';
  if (!/^ca-pub-\d{10,20}$/.test(clientId)) {
    return new Response('Not Found\n', {
      status: 404,
      headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' },
    });
  }
  return new Response(`google.com, ${clientId.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0\n`, {
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'public, max-age=3600',
      'x-content-type-options': 'nosniff',
    },
  });
}

export async function handlePremiumApi(
  request: Request,
  env: PremiumEnv,
  fetchFn: FetchFn = fetch,
): Promise<Response | null> {
  const { pathname } = new URL(request.url);

  if (pathname === '/api/premium/status') {
    if (request.method !== 'GET') return json({ error: 'method_not_allowed' }, 405);
    return json(premiumStatus(env));
  }
  if (pathname === '/api/premium/checkout') {
    if (request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);
    return createCheckoutSession(request, env, fetchFn);
  }
  if (pathname === '/api/stripe/webhook') {
    if (request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);
    return handleWebhook(request, env);
  }
  if (pathname === '/api' || pathname.startsWith('/api/')) {
    return json({ error: 'not_found' }, 404);
  }
  return null;
}
