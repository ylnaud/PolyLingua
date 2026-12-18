import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { canAccessLesson, isPremiumLesson, isPremiumLevel } from '../src/lib/entitlement';

describe('freemium Frasuna', () => {
  it('A1 y A2 son gratis completos', () => {
    expect(isPremiumLesson('a1', 99)).toBe(false);
    expect(isPremiumLesson('a2', 99)).toBe(false);
  });
  it('B1 deja una muestra gratuita de 3 lecciones', () => {
    expect(isPremiumLesson('b1', 1)).toBe(false);
    expect(isPremiumLesson('b1', 3)).toBe(false);
    expect(isPremiumLesson('b1', 4)).toBe(true);
  });
  it('B2, C1 y C2 son Premium', () => {
    for (const level of ['b2', 'c1', 'c2'] as const) {
      expect(isPremiumLesson(level, 1)).toBe(true);
      expect(isPremiumLevel(level)).toBe(true);
    }
  });
  it('sin suscripción solo se accede a A1, A2 y la muestra de B1', () => {
    expect(canAccessLesson('a1', 1)).toBe(true);
    expect(canAccessLesson('a2', 99)).toBe(true);
    expect(canAccessLesson('b1', 3)).toBe(true);
    expect(canAccessLesson('b1', 4)).toBe(false);
    expect(canAccessLesson('b2', 1)).toBe(false);
    expect(canAccessLesson('c2', 1)).toBe(false);
  });
  it('ya no existe desbloqueo beta gratis en la lección', () => {
    const layout = readFileSync('src/layouts/LessonLayout.astro', 'utf8');
    expect(layout).not.toContain('data-beta-unlock');
    expect(layout).not.toContain('frasuna-beta-preview');
    expect(layout).toContain('Premium llega pronto');
    // El contenido Premium no se renderiza: va tras el condicional.
    expect(layout).toContain('{!premiumLesson && (');
  });
});
