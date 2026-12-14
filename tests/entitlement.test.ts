import { describe, expect, it } from 'vitest';
import { isPremiumLesson, isPremiumLevel } from '../src/lib/entitlement';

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
});
