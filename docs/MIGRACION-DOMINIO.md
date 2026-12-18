# Migración a frasuna.com

El sitio vive en el dominio propio:

```
https://frasuna.com
```

`www.frasuna.com` y el antiguo subdominio de Cloudflare redirigen de forma
permanente (301) al dominio canónico, conservando ruta y query. La URL antigua
se conserva en este documento solo como referencia histórica y para comprobar
la redirección:

```
https://polylingua.thyronemiguelvegasantana-c6e.workers.dev
```

---

## Por qué la redirección de host no va en `_redirects`

`public/_redirects` sigue existiendo para redirecciones legacy por **ruta**,
pero no puede resolver una mudanza de dominio: no mira el **host**. El mismo
Worker sirve `frasuna.com`, `www.frasuna.com` y el antiguo `*.workers.dev`; una
regla comodín hacia frasuna.com también se aplicaría al propio dominio
canónico y crearía un bucle.

Por eso la decisión se toma en código:

- `src/lib/dominio.ts` calcula el destino canónico o devuelve `null` si la
  petición ya está en `frasuna.com`.
- `worker/redirect.ts` convierte ese destino en una respuesta 301.
- `worker/index.ts` ejecuta esa comprobación antes de Premium, ads.txt y los
  assets. La redirección está integrada en el Worker principal para no perder
  la API existente al activarla.

---

## Configuración resultante

### 1. URL canónica

`src/data/site.ts` es la única fuente de verdad:

```ts
export const SITE_URL = 'https://frasuna.com';
```

De ahí salen el `site:` de Astro, canonical, Open Graph, sitemap, robots.txt,
llms.txt, el host mostrado en privacidad y el host que compara el Worker.

### 2. Worker y assets

`wrangler.jsonc` mantiene el nombre técnico `polylingua` para conservar activo
el antiguo subdominio `workers.dev`, y usa el Worker principal:

```jsonc
{
  "name": "polylingua",
  "main": "./worker/index.ts",
  "compatibility_date": "2026-08-26",
  "assets": {
    "directory": "./dist",
    "binding": "ASSETS",
    "html_handling": "auto-trailing-slash",
    "not_found_handling": "404-page",
    "run_worker_first": true,
  },
}
```

`binding: "ASSETS"` permite delegar en los archivos estáticos.
`run_worker_first: true` es imprescindible durante la mudanza: sin él,
Cloudflare serviría directamente las páginas existentes del host antiguo sin
invocar el Worker, así que nunca se produciría la redirección.

El coste es una invocación del Worker por petición. Cuando el tráfico y los
buscadores hayan terminado de migrar —Google recomienda mantener las 301 al
menos un año— se podrá revisar si conviene limitar de nuevo
`run_worker_first` a las rutas de API/ads.txt. Hasta entonces no debe
desactivarse el subdominio `workers.dev`: es quien sostiene las redirecciones
de las URL antiguas.

### 3. Archivos con el dominio escrito a mano

Estos archivos no pueden importar `SITE_URL`. La lista está protegida por
`tests/dominio.test.ts`, que falla si `frasuna.com` aparece escrito en otro
archivo no documentado:

| Archivo                                 | Qué es                               |
| --------------------------------------- | ------------------------------------ |
| `src/data/site.ts`                      | Fuente única de verdad               |
| `public/og-image.svg`                   | Dominio dibujado en la imagen social |
| `src/styles/global.css`                 | Dominio en la hoja de impresión      |
| `README.md`                             | Enlaces públicos del repositorio     |
| `.github/ISSUE_TEMPLATE/bug_report.yml` | Ejemplo de URL para reportes         |
| `.github/ISSUE_TEMPLATE/config.yml`     | Enlace al sitio en vivo              |
| este documento                          | Documentación de la migración        |

`robots.txt` y `llms.txt` son endpoints de Astro y derivan sus URL de
`SITE_URL`; no se editan a mano.

---

## Comprobación en producción

El dominio canónico debe responder `200`, sin redirigir a sí mismo:

```bash
curl -sSI https://frasuna.com/es/de/ | grep -iE '^(HTTP|location)'
```

`www` y el host antiguo deben responder `301` conservando la ruta:

```bash
curl -sSI https://www.frasuna.com/es/de/ | grep -iE '^(HTTP|location)'
curl -sSI https://polylingua.thyronemiguelvegasantana-c6e.workers.dev/es/de/ \
  | grep -iE '^(HTTP|location)'
```

También deben apuntar a `https://frasuna.com` el canonical de la portada, el
sitemap y la línea `Sitemap:` de `robots.txt`.

Search Console/Bing y el reenvío de sitemap son pasos externos posteriores; no
forman parte de este cambio de código.

---

## Detalle que conviene saber

El Worker redirige **cualquier** host que no sea el canónico. Eso arregla
`www.frasuna.com` y el antiguo `*.workers.dev`, pero también redirigiría las
preview URLs de Cloudflare si algún día se activan. Hoy no están activadas.
