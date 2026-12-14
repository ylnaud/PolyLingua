import { describe, expect, it } from 'vitest';
import { levelForXp, xpForSession, ACHIEVEMENTS, emptyGamification } from '../src/lib/gamification';

describe('gamificación Frasuna', () => {
  it('XP por sesión con bonus perfecto', () => {
    expect(xpForSession(0, 5)).toBe(10);
    expect(xpForSession(3, 5)).toBe(25);
    expect(xpForSession(5, 5)).toBe(45);
    expect(xpForSession(0, 0)).toBe(0);
  });
  it('nivel crece con XP acumulada', () => {
    expect(levelForXp(0).level).toBe(1);
    expect(levelForXp(100).level).toBe(2);
    expect(levelForXp(300).level).toBe(3);
  });
  it('logros de ejercicios y meta diaria', () => {
    const s = { ...emptyGamification(), exercises: 50, dailyXp: 30 };
    const ctx = { lessons: 0, streak: 0, a1Passed: false };
    const byId = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a.test(s, ctx)]));
    expect(byId['exercises-10']).toBe(true);
    expect(byId['exercises-50']).toBe(true);
    expect(byId['exercises-100']).toBe(false);
    expect(byId['daily-goal']).toBe(true);
  });
});
