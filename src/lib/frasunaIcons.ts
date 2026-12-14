/**
 * Iconos instalables de Frasuna.
 *
 * Los PNG se guardan como texto base64 y se decodifican al generar el sitio.
 * Esto evita que una subida de archivos de texto deje un `.png` cuyo cuerpo
 * sea literalmente base64: el navegador lo descarta como imagen inválida y,
 * al instalar la PWA, puede conservar el icono anterior (el antiguo «PL»).
 * Las URLs llevan versión para que tampoco dependan de la caché de las URLs
 * sin versión que ya visitaron los móviles.
 */
import appleTouchIconBase64 from '../assets/frasuna-apple-touch-icon-v2.png.b64.txt?raw';
import icon192Base64 from '../assets/frasuna-icon-192-v2.png.b64.txt?raw';
import icon512Base64 from '../assets/frasuna-icon-512-v2.png.b64.txt?raw';

export const FRASUNA_MANIFEST_URL = '/frasuna-manifest-v2.webmanifest';
export const FRASUNA_FAVICON_URL = '/frasuna-favicon-v2.svg';
export const FRASUNA_ICON_192_URL = '/frasuna-icon-192-v2.png';
export const FRASUNA_ICON_512_URL = '/frasuna-icon-512-v2.png';
export const FRASUNA_APPLE_TOUCH_ICON_URL = '/frasuna-apple-touch-icon-v2.png';

export const FRASUNA_ICON_BASE64 = {
  icon192: icon192Base64,
  icon512: icon512Base64,
  appleTouchIcon: appleTouchIconBase64,
} as const;

export function decodePngBase64(base64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(base64.replace(/\s/g, ''));
  const bytes = new Uint8Array(new ArrayBuffer(binary.length));
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export function frasunaPngResponse(base64: string): Response {
  const bytes = decodePngBase64(base64);
  return new Response(bytes, {
    headers: {
      'Content-Type': 'image/png',
      'Content-Length': String(bytes.byteLength),
      // La URL está versionada: si el dibujo cambia, cambia también la URL.
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}
