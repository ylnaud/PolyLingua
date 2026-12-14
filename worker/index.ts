import { handleAdsTxt, handlePremiumApi, type PremiumEnv } from './stripe';

interface Env extends PremiumEnv {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

/**
 * Worker mínimo de PolyLingua.
 *
 * wrangler.jsonc usa run_worker_first solo para /api, /api/* y /ads.txt, así que las
 * páginas y assets estáticos se siguen sirviendo sin invocar código. Este
 * Worker solo atiende la API de Premium y, para rutas desconocidas que
 * lleguen hasta aquí, delega en los assets (que devuelven la 404 real).
 *
 * El Worker de redirección de dominio (worker/redirect.ts) sigue inerte a
 * propósito: activarlo exige run_worker_first en todo el sitio y es otra
 * decisión (docs/MIGRACION-DOMINIO.md).
 */
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const adsTxt = handleAdsTxt(request, env);
    if (adsTxt) return adsTxt;
    const apiResponse = await handlePremiumApi(request, env);
    if (apiResponse) return apiResponse;
    return env.ASSETS.fetch(request);
  },
};
