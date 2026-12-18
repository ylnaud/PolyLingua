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

import {
  challengeStatuses,
  claimCompletedChallenges,
  nextAchievement,
  streakAfterPractice,
} from '../src/lib/gamification';

describe('retos, premios y retorno amable', () => {
  it('reto diario y semanal se premian una sola vez', () => {
    const s = {
      ...emptyGamification(),
      dailyDate: '2026-12-15',
      dailySessions: 2,
      weekKey: '2026-12-14',
      weeklySessions: 5,
    };
    expect(challengeStatuses(s).map((c) => c.complete)).toEqual([true, true]);
    const claimed = claimCompletedChallenges(s);
    expect(claimed.map((c) => c.rewardName)).toEqual(['Cofre diario', 'Cofre semanal']);
    expect(s.xp).toBe(65);
    expect(s.rewards).toEqual(['daily:2026-12-15', 'weekly:2026-12-14']);
    expect(s.streakFreezes).toBe(1);
    expect(claimCompletedChallenges(s)).toEqual([]);
    expect(s.xp).toBe(65);
  });

  it('muestra el logro más cercano para el aviso de te falta poco', () => {
    const s = { ...emptyGamification(), exercises: 49, unlocked: ['exercises-10'] };
    const next = nextAchievement(s, { lessons: 0, streak: 0, a1Passed: false });
    expect(next?.achievement.id).toBe('exercises-50');
    expect(next?.remaining).toBe(1);
  });

  it('protector ganado cubre un día perdido y sin protector se vuelve sin castigo', () => {
    expect(streakAfterPractice(6, '2026-12-13', '2026-12-15', 1)).toEqual({
      count: 7,
      freezes: 0,
      freezesUsed: 1,
      restarted: false,
    });
    expect(streakAfterPractice(6, '2026-12-13', '2026-12-15', 0)).toEqual({
      count: 1,
      freezes: 0,
      freezesUsed: 0,
      restarted: true,
    });
  });
});

import { awardBadgeXp, BADGE_XP } from '../src/lib/gamification';

describe('XP por insignia', () => {
  it('cada insignia paga XP una sola vez', () => {
    const s = emptyGamification();
    const first = awardBadgeXp(s, ['first-lesson', 'streak-30', 'course-de']);
    expect(first.total).toBe(10 + 50 + 50);
    expect(s.xp).toBe(110);
    const again = awardBadgeXp(s, ['first-lesson', 'streak-30', 'course-de']);
    expect(again.total).toBe(0);
    expect(s.xp).toBe(110);
  });
  it('todas las insignias de gamificación tienen XP en la escala', () => {
    for (const a of ACHIEVEMENTS) {
      expect(BADGE_XP[a.id]).toBe(a.xp);
      expect([10, 20, 50]).toContain(a.xp);
    }
  });
});
