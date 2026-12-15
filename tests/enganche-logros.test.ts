import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(path, 'utf8');

describe('celebración y retos visibles', () => {
  it('Logros muestra retos, premios y celebración accesible', () => {
    const html = read('dist/logros/index.html');
    expect(html).toContain('Retos y premios');
    expect(html).toContain('Reto de hoy');
    expect(html).toContain('Cofre diario');
    expect(html).toContain('Reto de la semana');
    expect(html).toContain('protector de racha');
    expect(html).toContain('¡Premio conseguido!');
    expect(html).toContain('Ver mis premios');
  });

  it('la celebración respeta movimiento reducido y colores forzados', () => {
    const source = read('src/components/Gamification.astro');
    expect(source).toContain('prefers-reduced-motion: reduce');
    expect(source).toContain('forced-colors: active');
    expect(source).toContain('aria-live="polite"');
    expect(source).toContain(
      "querySelector<HTMLButtonElement>('[data-celebration-close]')?.focus()",
    );
  });
});
