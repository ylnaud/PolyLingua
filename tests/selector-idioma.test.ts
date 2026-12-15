import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(path, 'utf8');

describe('selector de idioma de la página', () => {
  it('muestra ES/EN/DE y ofrece Español, English y Deutsch y marca el actual', () => {
    const html = read('dist/es/de/canta-aleman/index.html');
    expect(html).toContain('Idioma de la página');
    expect(html).toContain('Español');
    expect(html).toContain('English');
    expect(html).toContain('aria-current="true"');
    expect(html).toContain('Deutsch');
    expect(html).toContain('Elige el idioma para leer Frasuna');
    expect(html).toContain('/de/canta-aleman/');
    expect(html).not.toContain('/en/de/canta-aleman/');
  });

  it('tiene foco visible y opciones táctiles grandes', () => {
    const source = read('src/components/LanguageSelector.astro');
    expect(source).toContain(':focus-visible');
    expect(source).toContain('min-height: 48px');
    expect(source).toContain('ACTIVE_USER_LANGUAGES.map');
  });
});
