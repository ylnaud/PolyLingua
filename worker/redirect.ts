/**
 * Redirección permanente de cualquier host no canónico al dominio canónico.
 *
 * `worker/index.ts` llama a esta función antes de atender Premium, ads.txt o
 * los assets. La redirección vive integrada en el Worker principal —en vez de
 * sustituirlo como `main`— para no desactivar la API ya existente.
 *
 * `wrangler.jsonc` usa `run_worker_first: true`: sin ese flag Cloudflare
 * serviría las páginas viejas como assets sin invocar el Worker y el host
 * anterior nunca llegaría hasta aquí. El coste es una invocación por
 * petición mientras dure la mudanza de dominio.
 *
 * Ver `docs/MIGRACION-DOMINIO.md`.
 */
import { SITE_HOST } from '../src/data/site';
import { destinoCanonico } from '../src/lib/dominio';

/**
 * El binding de assets. Se declara a mano en vez de instalar
 * `@cloudflare/workers-types`: es un método y una firma, y el proyecto tiene
 * por norma no añadir dependencias sin consultar.
 */
interface Entorno {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

export function respuestaRedireccionCanonica(request: Request): Response | null {
  const destino = destinoCanonico(request.url, SITE_HOST);
  // 301 y no 302: es una mudanza permanente, y es lo que hace que Google
  // transfiera la autoridad de la URL vieja a la nueva en vez de tratarla
  // como un desvío temporal.
  return destino === null ? null : Response.redirect(destino, 301);
}

export default {
  async fetch(request: Request, env: Entorno): Promise<Response> {
    return respuestaRedireccionCanonica(request) ?? env.ASSETS.fetch(request);
  },
};
