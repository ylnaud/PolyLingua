import { describe, expect, it, vi } from 'vitest';
import {
  handleAdsTxt,
  handlePremiumApi,
  premiumStatus,
  verifyStripeSignature,
} from '../worker/stripe';
import { adSenseConfig, adsTxtLine, validAdSenseClientId } from '../src/lib/adsense';
import { initialRetryState, nextRetryState } from '../src/lib/sessionRetry';

const req = (path: string, init?: RequestInit) =>
  new Request(`https://polylingua.example${path}`, init);

describe('Premium Stripe en modo seguro', () => {
  it('sin configuración no habilita planes ni expone secretos', () => {
    expect(premiumStatus({})).toEqual({
      configured: false,
      mode: 'unconfigured',
      plans: { monthly: false, annual: false },
      webhookConfigured: false,
    });
  });
  it('checkout devuelve 503 si está apagado', async () => {
    const res = await handlePremiumApi(
      req('/api/premium/checkout', {
        method: 'POST',
        body: JSON.stringify({ plan: 'monthly' }),
        headers: { 'content-type': 'application/json' },
      }),
      {},
    );
    expect(res?.status).toBe(503);
  });
  it('checkout rechaza origen cruzado', async () => {
    const res = await handlePremiumApi(
      req('/api/premium/checkout', {
        method: 'POST',
        body: '{}',
        headers: { origin: 'https://evil.example', 'content-type': 'application/json' },
      }),
      {
        PREMIUM_CHECKOUT_ENABLED: 'true',
        STRIPE_SECRET_KEY: 'sk_test_x',
        STRIPE_PRICE_ID: 'price_monthly',
      },
    );
    expect(res?.status).toBe(403);
  });
  it('crea Checkout alojado con el precio configurado', async () => {
    const fetchFn = vi.fn(async (_url: string, init?: RequestInit) => {
      const body = String(init?.body);
      expect(body).toContain('mode=subscription');
      expect(body).toContain('price_annual');
      expect(body).toContain(
        encodeURIComponent('https://polylingua.example/premium/?checkout=success'),
      );
      return new Response(JSON.stringify({ url: 'https://checkout.stripe.com/test' }), {
        status: 200,
      });
    });
    const res = await handlePremiumApi(
      req('/api/premium/checkout', {
        method: 'POST',
        body: JSON.stringify({ plan: 'annual' }),
        headers: { 'content-type': 'application/json' },
      }),
      {
        PREMIUM_CHECKOUT_ENABLED: 'true',
        STRIPE_SECRET_KEY: 'sk_test_x',
        STRIPE_PRICE_ID_ANNUAL: 'price_annual',
      },
      fetchFn as never,
    );
    expect(res?.status).toBe(200);
    await expect(res?.json()).resolves.toEqual({ url: 'https://checkout.stripe.com/test' });
  });
  it('acepta alias de Cloudflare y rechaza claves live', async () => {
    expect(
      premiumStatus({
        PREMIUM_CHECKOUT_ENABLED: 'true',
        STRIPE_SECRET: 'sk_test_alias',
        STRIPE_PRICE: 'price_monthly',
      }),
    ).toMatchObject({ configured: true, mode: 'test', plans: { monthly: true, annual: false } });

    const liveEnv = {
      PREMIUM_CHECKOUT_ENABLED: 'true',
      STRIPE_SECRET_KEY: 'sk_live_no_debe_cobrar',
      STRIPE_PRICE_ID: 'price_monthly',
    };
    expect(premiumStatus(liveEnv)).toMatchObject({
      configured: false,
      mode: 'live-disabled',
      plans: { monthly: false, annual: false },
    });
    const res = await handlePremiumApi(
      req('/api/premium/checkout', {
        method: 'POST',
        body: JSON.stringify({ plan: 'monthly' }),
        headers: { 'content-type': 'application/json' },
      }),
      liveEnv,
    );
    expect(res?.status).toBe(503);
  });
  it('webhook exige secreto y firma válida', async () => {
    const missing = await handlePremiumApi(
      req('/api/stripe/webhook', { method: 'POST', body: '{}' }),
      {},
    );
    expect(missing?.status).toBe(503);
    const invalid = await handlePremiumApi(
      req('/api/stripe/webhook', {
        method: 'POST',
        body: '{}',
        headers: { 'stripe-signature': 't=1,v1=bad' },
      }),
      { STRIPE_WEBHOOK_SECRET: 'whsec_test' },
    );
    expect(invalid?.status).toBe(400);
  });
  it('verifica una firma Stripe correcta y rechaza timestamps viejos', async () => {
    const payload = JSON.stringify({ id: 'evt_1', type: 'checkout.session.completed' });
    const timestamp = 1_700_000_000;
    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode('whsec_test'),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign'],
    );
    const sig = [
      ...new Uint8Array(
        await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${timestamp}.${payload}`)),
      ),
    ]
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    await expect(
      verifyStripeSignature(payload, `t=${timestamp},v1=${sig}`, 'whsec_test', timestamp),
    ).resolves.toBe(true);
    await expect(
      verifyStripeSignature(payload, `t=${timestamp},v1=${sig}`, 'whsec_test', timestamp + 301),
    ).resolves.toBe(false);
  });
  it('rutas API desconocidas 404 y métodos incorrectos 405', async () => {
    expect((await handlePremiumApi(req('/api/nope'), {}))?.status).toBe(404);
    expect(
      (await handlePremiumApi(req('/api/premium/status', { method: 'POST' }), {}))?.status,
    ).toBe(405);
  });
});

describe('AdSense híbrido apagado por defecto', () => {
  it('valida client ID y exige slot + CMP certificado', () => {
    expect(validAdSenseClientId(`ca-pub-${'1'.repeat(16)}`)).toBe(`ca-pub-${'1'.repeat(16)}`);
    expect(validAdSenseClientId('pub-0000000000000000')).toBeNull();
    expect(adSenseConfig({}, 'home').enabled).toBe(false);
    expect(
      adSenseConfig(
        {
          PUBLIC_ADSENSE_CLIENT_ID: `ca-pub-${'1'.repeat(16)}`,
          PUBLIC_ADSENSE_SLOT_HOME: '1234567890',
        },
        'home',
      ).enabled,
    ).toBe(false);
    expect(
      adSenseConfig(
        {
          PUBLIC_ADSENSE_CLIENT_ID: `ca-pub-${'1'.repeat(16)}`,
          PUBLIC_ADSENSE_SLOT_HOME: '1234567890',
          PUBLIC_ADSENSE_CMP_READY: 'true',
        },
        'home',
      ).enabled,
    ).toBe(true);
  });
  it('ads.txt solo existe con ID real válido', async () => {
    expect(adsTxtLine(undefined)).toBeNull();
    expect(handleAdsTxt(req('/ads.txt'), {})?.status).toBe(404);
    const res = handleAdsTxt(req('/ads.txt'), {
      PUBLIC_ADSENSE_CLIENT_ID: `ca-pub-${'1'.repeat(16)}`,
    });
    expect(res?.status).toBe(200);
    await expect(res?.text()).resolves.toBe(
      `google.com, pub-${'1'.repeat(16)}, DIRECT, f08c47fec0942fa0\n`,
    );
  });
});

describe('repetición de huecos en sesión', () => {
  it('acierto inicial no repite; fallo y confirmación sí; dos aciertos asientan', () => {
    expect(nextRetryState(initialRetryState(), true).repeat).toBe(false);
    let result = nextRetryState(initialRetryState(), false);
    expect(result.repeat).toBe(true);
    result = nextRetryState(result.state, true);
    expect(result.repeat).toBe(true);
    result = nextRetryState(result.state, true);
    expect(result.repeat).toBe(false);
  });
  it('respeta el tope de repeticiones', () => {
    let state = initialRetryState();
    const repeats: boolean[] = [];
    for (let i = 0; i < 5; i++) {
      const r = nextRetryState(state, false);
      repeats.push(r.repeat);
      state = r.state;
    }
    expect(repeats).toEqual([true, true, true, false, false]);
  });
});
