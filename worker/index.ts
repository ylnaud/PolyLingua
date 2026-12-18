import { respuestaRedireccionCanonica } from './redirect';
import { handleAdsTxt, handlePremiumApi, type PremiumEnv } from './stripe';

interface Env extends PremiumEnv {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

/**
 * Worker principal de Frasuna.
 *
 * `wrangler.jsonc` usa `run_worker_first: true` para que también las páginas
 * que existen como assets pasen primero por aquí. Eso permite redirigir el
 * antiguo `*.workers.dev` y www al dominio canónico sin perder
 * la API de Premium ni ads.txt, que se atienden después de comprobar el host.
 * En el dominio canónico, el resto delega en los assets (que devuelven la
 * página o la 404 real).
 */
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const redireccion = respuestaRedireccionCanonica(request);
    if (redireccion) return redireccion;
    const adsTxt = handleAdsTxt(request, env);
    if (adsTxt) return adsTxt;
    const apiResponse = await handlePremiumApi(request, env);
    if (apiResponse) return apiResponse;
    return env.ASSETS.fetch(request);
  },
};
