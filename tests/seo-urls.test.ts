import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SITE_URL } from '../src/data/site';

const DIST = join(process.cwd(), 'dist');
const SITE = SITE_URL;

function htmlFiles(dir: string, acc: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) htmlFiles(path, acc);
    else if (entry.name.endsWith('.html')) acc.push(path);
  }
  return acc;
}

describe('URLs canónicas SEO', () => {
  it('canonical y hreflang usan barra final, como sitemap y servidor', () => {
    expect(existsSync(join(DIST, 'index.html'))).toBe(true);
    const bad: string[] = [];
    for (const file of htmlFiles(DIST)) {
      const html = readFileSync(file, 'utf8');
      for (const match of html.matchAll(
        /<link rel="(?:canonical|alternate)"[^>]+href="([^"]+)"/g,
      )) {
        const href = match[1];
        if (href.startsWith(SITE) && !href.endsWith('/')) bad.push(`${file}: ${href}`);
      }
      if (html.includes('hreflang="x-default" href="' + SITE + '"')) {
        bad.push(`${file}: x-default apunta a la home`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('el sitemap coincide con las páginas indexables y excluye /buscar/', () => {
    const sitemap = readFileSync(join(DIST, 'sitemap-0.xml'), 'utf8');
    const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(urls.length).toBeGreaterThan(500);
    expect(urls.every((url) => url.endsWith('/'))).toBe(true);
    expect(urls).not.toContain(`${SITE}/buscar/`);
    const buscar = readFileSync(join(DIST, 'buscar/index.html'), 'utf8');
    expect(buscar).toContain('name="robots" content="noindex');
  });

  it('las redirecciones legacy son 301 reales en _redirects', () => {
    const redirects = readFileSync(join(DIST, '_redirects'), 'utf8');
    expect(redirects).toContain('/niveles/:level/:slug/ /es/de/:level/:slug/ 301');
    expect(redirects).toContain('/idiomas/:lang/dialogos/:slug/ /es/:lang/dialogos/:slug/ 301');
    expect(redirects).toContain('/repasar/ /es/repasar/ 301');
  });

  it('los assets con hash se cachean como inmutables', () => {
    const headers = readFileSync(join(DIST, '_headers'), 'utf8');
    expect(headers).toContain('/_astro/*');
    expect(headers).toContain('max-age=31536000, immutable');
  });
});
