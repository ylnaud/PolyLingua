import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
const read = (p: string) => readFileSync(p, 'utf8');
describe('Deutsch editorial completo', () => {
  it('hay 386 lecciones de-* y rutas de curso/nivel/lección', () => {
    let n = 0;
    for (const c of ['de-es', 'de-en', 'de-fr', 'de-it', 'de-pt'])
      for (const l of ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'])
        n += readdirSync(join('src/content/lessons', c, l)).filter((f) => f.endsWith('.md')).length;
    expect(n).toBe(386);
    for (const p of [
      'dist/de/es/index.html',
      'dist/de/en/a1/index.html',
      'dist/de/fr/b2/index.html',
      'dist/de/it/c1/index.html',
      'dist/de/pt/c2/index.html',
    ])
      expect(existsSync(p), p).toBe(true);
    const home = read('dist/de/index.html');
    for (const href of ['/de/es/', '/de/en/', '/de/fr/', '/de/it/', '/de/pt/'])
      expect(home).toContain(href);
    expect(home).toContain('Erklärungen auf Spanisch');
    expect(home).not.toContain('Alle Erklärungen sind auf Deutsch');
  });
  it('og son PNG reales y robots/llms derivan del dominio', () => {
    for (const f of ['og-image', 'og-de', 'og-en', 'og-fr', 'og-it', 'og-pt']) {
      const b = readFileSync(`dist/${f}.png`);
      expect([...b.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
    }
    expect(read('dist/robots.txt')).toContain('/sitemap-index.xml');
    expect(read('dist/llms.txt')).toContain('/de/es/');
  });
});
