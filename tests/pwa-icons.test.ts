import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  decodePngBase64,
  FRASUNA_APPLE_TOUCH_ICON_URL,
  FRASUNA_FAVICON_URL,
  FRASUNA_ICON_192_URL,
  FRASUNA_ICON_512_URL,
  FRASUNA_ICON_BASE64,
  FRASUNA_MANIFEST_URL,
  frasunaPngResponse,
} from '../src/lib/frasunaIcons';
import { PRECACHE_ASSET_URLS } from '../src/lib/swPrecache';

const root = join(import.meta.dirname, '..');
const read = (path: string) => readFileSync(join(root, path), 'utf-8');

function pngSize(bytes: Uint8Array): [number, number] {
  // Firma PNG + IHDR: ancho y alto son enteros big-endian en los bytes 16..24.
  expect([...bytes.slice(0, 8)]).toEqual([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return [view.getUint32(16), view.getUint32(20)];
}

describe('iconos instalables de Frasuna', () => {
  it('los PNG versionados son binarios PNG reales, no texto base64', async () => {
    expect(pngSize(decodePngBase64(FRASUNA_ICON_BASE64.icon192))).toEqual([192, 192]);
    expect(pngSize(decodePngBase64(FRASUNA_ICON_BASE64.icon512))).toEqual([512, 512]);
    expect(pngSize(decodePngBase64(FRASUNA_ICON_BASE64.appleTouchIcon))).toEqual([180, 180]);

    const response = frasunaPngResponse(FRASUNA_ICON_BASE64.icon512);
    expect(response.headers.get('content-type')).toBe('image/png');
    expect(response.headers.get('cache-control')).toContain('immutable');
    expect(pngSize(new Uint8Array(await response.arrayBuffer()))).toEqual([512, 512]);
  });

  it('manifest antiguo y v2 apuntan solo a iconos versionados', () => {
    const manifest = JSON.parse(read('public/manifest.webmanifest'));
    const manifestV2 = JSON.parse(read('public/frasuna-manifest-v2.webmanifest'));
    expect(manifestV2).toEqual(manifest);
    expect(manifest.short_name).toBe('Frasuna');
    expect(manifest.icons.map((icon: { src: string }) => icon.src)).toEqual([
      FRASUNA_ICON_192_URL,
      FRASUNA_ICON_512_URL,
      FRASUNA_ICON_512_URL,
      FRASUNA_FAVICON_URL,
    ]);
    expect(JSON.stringify(manifest)).not.toContain('/icon-');
    expect(JSON.stringify(manifest)).not.toContain('PL');
  });

  it('el head enlaza manifest, favicon, PNG y apple-touch versionados', () => {
    const layout = read('src/layouts/BaseLayout.astro');
    for (const url of [
      FRASUNA_MANIFEST_URL,
      FRASUNA_FAVICON_URL,
      FRASUNA_ICON_192_URL,
      FRASUNA_APPLE_TOUCH_ICON_URL,
    ]) {
      expect(layout).toContain(`href="${url}"`);
    }
    expect(layout).not.toContain('href="/icon-192.png"');
    expect(layout).not.toContain('href="/apple-touch-icon.png"');
    expect(layout).not.toContain('href="/manifest.webmanifest"');
  });

  it('las URLs antiguas redirigen a las versionadas y no quedan PNG falsos', () => {
    const redirects = read('public/_redirects');
    expect(redirects).toContain(`/icon-192.png ${FRASUNA_ICON_192_URL} 302`);
    expect(redirects).toContain(`/icon-512.png ${FRASUNA_ICON_512_URL} 302`);
    expect(redirects).toContain(`/apple-touch-icon.png ${FRASUNA_APPLE_TOUCH_ICON_URL} 302`);
    expect(redirects).toContain(`/favicon.svg ${FRASUNA_FAVICON_URL} 302`);
    for (const path of [
      'public/icon-192.png',
      'public/icon-512.png',
      'public/apple-touch-icon.png',
    ]) {
      expect(existsSync(join(root, path))).toBe(false);
    }
  });

  it('manifest y SW revalidan; los iconos versionados son inmutables', () => {
    const headers = read('public/_headers');
    expect(headers).toContain('/frasuna-icon-*-v2.png');
    expect(headers).toContain(
      '/frasuna-manifest-v2.webmanifest\n  Cache-Control: public, max-age=0, must-revalidate',
    );
    expect(headers).toContain(
      '/manifest.webmanifest\n  Cache-Control: public, max-age=0, must-revalidate',
    );
    expect(headers).toContain('/sw.js\n  Cache-Control: public, max-age=0, must-revalidate');
    expect(headers).not.toContain('/icon-*.png');
  });

  it('el SW precachea la instalación y pide el manifest a la red primero', () => {
    expect(PRECACHE_ASSET_URLS).toEqual([
      FRASUNA_MANIFEST_URL,
      FRASUNA_FAVICON_URL,
      FRASUNA_ICON_192_URL,
      FRASUNA_ICON_512_URL,
      FRASUNA_APPLE_TOUCH_ICON_URL,
    ]);
    const sw = read('src/pages/sw.js.ts');
    expect(sw).toContain('PRECACHE_ASSET_URLS');
    expect(sw).toContain("url.pathname.endsWith('.webmanifest')");
    expect(sw).toContain('manifestRedPrimero(event.request)');
  });
});
