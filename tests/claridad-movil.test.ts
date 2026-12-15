import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
const read = (p: string) => readFileSync(p, 'utf8');
describe('claridad para personas nuevas', () => {
  it('Más práctica dice que hay que tocar para abrir y cerrar', () => {
    const html = read('dist/es/de/index.html');
    expect(html).toContain('👆');
    expect(html).toContain('Toca para abrir');
    expect(html).toContain('Toca para cerrar');
    const en = read('dist/en/de/index.html');
    expect(en).toContain('Tap to open');
  });
  it('Deutsch es interfaz real con rutas clave y lang correcto', () => {
    for (const p of [
      'dist/de/index.html',
      'dist/de/logros/index.html',
      'dist/de/premium/index.html',
      'dist/de/canta-aleman/index.html',
    ]) {
      const html = read(p);
      expect(html).toContain('<html lang="de-DE"');
      expect(html).toContain('Deutsch');
    }
    expect(read('dist/de/index.html')).toContain('Sprachen lernen');
    expect(read('dist/de/logros/index.html')).toContain('Aufgaben und Belohnungen');
    expect(read('dist/de/premium/index.html')).toContain('keine Zahlung');
  });
  it('preguntas frecuentes y enlace externo se entienden sin adivinar', () => {
    const html = read('dist/index.html');
    expect(html).toContain('Toca para abrir');
    expect(html).toContain('otra página');
  });
});
describe('explicación completa tras navegación SPA', () => {
  it('el script se reejecuta y el botón controla la región', () => {
    const html = read('dist/es/de/a1/articulos-der-die-das/index.html');
    expect(html).toContain('data-astro-rerun');
    expect(html).toContain('aria-controls="lesson-explanation"');
    expect(html).toContain('id="lesson-explanation"');
    expect(html).toContain('Ver explicación completa');
  });
});
