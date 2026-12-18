/**
 * Gamificación sana de Frasuna: XP, nivel, meta diaria y misiones.
 * Todo vive en localStorage (sin cuentas todavía) bajo el prefijo histórico
 * `polylingua-` para entrar en la copia de seguridad existente.
 * Sin castigos ni pérdida de XP: solo suma.
 */
export const GAMIFICATION_KEY = 'polylingua-gamification';
export const DAILY_XP_GOAL = 30;
export const WEEKLY_SESSION_GOAL = 5;
export const DAILY_CHALLENGE_SESSIONS = 2;
export const DAILY_CHALLENGE_XP = 15;
export const WEEKLY_CHALLENGE_XP = 50;
export const MAX_STREAK_FREEZES = 2;

export interface GamificationState {
  xp: number;
  exercises: number;
  sessions: number;
  dailyDate: string;
  dailyXp: number;
  dailySessions: number;
  weekKey: string;
  weeklySessions: number;
  unlocked: string[];
  seeded: boolean;
  dailyChallengeRewarded: string;
  weeklyChallengeRewarded: string;
  rewards: string[];
  streakFreezes: number;
  /** Insignias cuyo XP ya se pagó: cada insignia paga una sola vez. */
  badgeXpAwarded: string[];
}

export const emptyGamification = (): GamificationState => ({
  xp: 0,
  exercises: 0,
  sessions: 0,
  dailyDate: '',
  dailyXp: 0,
  dailySessions: 0,
  weekKey: '',
  weeklySessions: 0,
  unlocked: [],
  seeded: false,
  dailyChallengeRewarded: '',
  weeklyChallengeRewarded: '',
  rewards: [],
  streakFreezes: 0,
  badgeXpAwarded: [],
});

/** Nivel del usuario: cada nivel pide 100 XP más que el anterior. */
export function levelForXp(xp: number): { level: number; intoLevel: number; needed: number } {
  let level = 1;
  let remaining = Math.max(0, xp);
  let needed = 100;
  while (remaining >= needed) {
    remaining -= needed;
    level += 1;
    needed = 100 * level;
  }
  return { level, intoLevel: remaining, needed };
}

export function xpForSession(score: number, total: number): number {
  if (total <= 0) return 0;
  return 10 + score * 5 + (score === total ? 10 : 0);
}

/**
 * XP extra al desbloquear cada insignia, según dificultad:
 * +10 las primeras, +20 las de constancia, +50 las grandes
 * (niveles/cursos completos y racha de 30 días).
 * Cada insignia paga una sola vez: `badgeXpAwarded` guarda las ya pagadas,
 * así recargar o restaurar una copia antigua nunca duplica el premio.
 */
export const BADGE_XP: Record<string, number> = {
  'first-lesson': 10,
  'exercises-10': 10,
  'daily-goal': 10,
  combo: 20,
  perfect: 20,
  marathon: 20,
  'practice-libre': 20,
  'streak-3': 20,
  'exercises-50': 20,
  'weekly-5': 20,
  'lessons-10': 20,
  'srs-master': 20,
  'hangman-10': 20,
  'streak-7': 20,
  'exercises-100': 50,
  'xp-500': 50,
  'a1-complete': 50,
  'levels-1': 50,
  'levels-5': 50,
  'levels-15': 50,
  'streak-30': 50,
  'course-de': 50,
  'course-en': 50,
  'course-fr': 50,
  'course-it': 50,
  'course-pt': 50,
  'level-passed': 50,
};

/** Paga el XP de las insignias recién desbloqueadas, una vez por insignia. */
export function awardBadgeXp(
  state: GamificationState,
  badgeIds: string[],
): { total: number; awardedIds: string[] } {
  if (!Array.isArray(state.badgeXpAwarded)) state.badgeXpAwarded = [];
  const awardedIds: string[] = [];
  let total = 0;
  for (const id of badgeIds) {
    const xp = BADGE_XP[id] ?? 0;
    if (xp <= 0 || state.badgeXpAwarded.includes(id)) continue;
    state.badgeXpAwarded.push(id);
    awardedIds.push(id);
    total += xp;
  }
  if (total > 0) {
    state.xp += total;
    state.dailyXp += total;
  }
  return { total, awardedIds };
}

export interface AchievementDef {
  id: string;
  emoji: string;
  name: string;
  hint: string;
  /** XP extra al desbloquearla (ver BADGE_XP). */
  xp: number;
  test: (
    s: GamificationState,
    ctx: { lessons: number; streak: number; a1Passed: boolean },
  ) => boolean;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'exercises-10',
    emoji: '✏️',
    name: '10 ejercicios',
    hint: 'Completa 10 ejercicios.',
    xp: 10,
    test: (s) => s.exercises >= 10,
  },
  {
    id: 'exercises-50',
    emoji: '📚',
    name: '50 ejercicios',
    hint: 'Completa 50 ejercicios.',
    xp: 20,
    test: (s) => s.exercises >= 50,
  },
  {
    id: 'exercises-100',
    emoji: '🚀',
    name: '100 ejercicios',
    hint: 'Completa 100 ejercicios.',
    xp: 50,
    test: (s) => s.exercises >= 100,
  },
  {
    id: 'xp-500',
    emoji: '⭐',
    name: '500 XP',
    hint: 'Acumula 500 XP.',
    xp: 50,
    test: (s) => s.xp >= 500,
  },
  {
    id: 'daily-goal',
    emoji: '🎯',
    name: 'Meta diaria',
    hint: `Gana ${DAILY_XP_GOAL} XP en un día.`,
    xp: 10,
    test: (s) => s.dailyXp >= DAILY_XP_GOAL,
  },
  {
    id: 'weekly-5',
    emoji: '🗓️',
    name: 'Semana activa',
    hint: `Completa ${WEEKLY_SESSION_GOAL} sesiones en una semana.`,
    xp: 20,
    test: (s) => s.weeklySessions >= WEEKLY_SESSION_GOAL,
  },
  {
    id: 'a1-complete',
    emoji: '🌱',
    name: 'A1 superado',
    hint: 'Aprueba un examen de nivel A1.',
    xp: 50,
    test: (_s, c) => c.a1Passed,
  },
  {
    id: 'lessons-10',
    emoji: '🏅',
    name: '10 lecciones',
    hint: 'Completa 10 lecciones.',
    xp: 20,
    test: (_s, c) => c.lessons >= 10,
  },
];

export interface ChallengeStatus {
  id: 'daily' | 'weekly';
  current: number;
  target: number;
  complete: boolean;
  rewarded: boolean;
  rewardXp: number;
  rewardName: string;
}

export function challengeStatuses(state: GamificationState): ChallengeStatus[] {
  return [
    {
      id: 'daily',
      current: Math.min(state.dailySessions, DAILY_CHALLENGE_SESSIONS),
      target: DAILY_CHALLENGE_SESSIONS,
      complete: state.dailySessions >= DAILY_CHALLENGE_SESSIONS,
      rewarded: state.dailyChallengeRewarded === state.dailyDate && state.dailyDate !== '',
      rewardXp: DAILY_CHALLENGE_XP,
      rewardName: 'Cofre diario',
    },
    {
      id: 'weekly',
      current: Math.min(state.weeklySessions, WEEKLY_SESSION_GOAL),
      target: WEEKLY_SESSION_GOAL,
      complete: state.weeklySessions >= WEEKLY_SESSION_GOAL,
      rewarded: state.weeklyChallengeRewarded === state.weekKey && state.weekKey !== '',
      rewardXp: WEEKLY_CHALLENGE_XP,
      rewardName: 'Cofre semanal',
    },
  ];
}

/** Concede cada reto una sola vez por día/semana y suma su premio simbólico. */
export function claimCompletedChallenges(state: GamificationState): ChallengeStatus[] {
  const claimed: ChallengeStatus[] = [];
  for (const challenge of challengeStatuses(state)) {
    if (!challenge.complete || challenge.rewarded) continue;
    if (challenge.id === 'daily') {
      state.dailyChallengeRewarded = state.dailyDate;
      state.rewards.push(`daily:${state.dailyDate}`);
    } else {
      state.weeklyChallengeRewarded = state.weekKey;
      state.rewards.push(`weekly:${state.weekKey}`);
      state.streakFreezes = Math.min(MAX_STREAK_FREEZES, state.streakFreezes + 1);
    }
    state.xp += challenge.rewardXp;
    state.dailyXp += challenge.rewardXp;
    claimed.push({ ...challenge, rewarded: true });
  }
  return claimed;
}

export interface AchievementProgress {
  achievement: AchievementDef;
  current: number;
  target: number;
  remaining: number;
  ratio: number;
}

export function achievementProgress(
  state: GamificationState,
  ctx: { lessons: number; streak: number; a1Passed: boolean },
): AchievementProgress[] {
  const values: Record<string, [number, number]> = {
    'exercises-10': [state.exercises, 10],
    'exercises-50': [state.exercises, 50],
    'exercises-100': [state.exercises, 100],
    'xp-500': [state.xp, 500],
    'daily-goal': [state.dailyXp, DAILY_XP_GOAL],
    'weekly-5': [state.weeklySessions, WEEKLY_SESSION_GOAL],
    'a1-complete': [ctx.a1Passed ? 1 : 0, 1],
    'lessons-10': [ctx.lessons, 10],
  };
  return ACHIEVEMENTS.filter((a) => !state.unlocked.includes(a.id)).map((achievement) => {
    const [rawCurrent, target] = values[achievement.id] ?? [0, 1];
    const current = Math.min(rawCurrent, target);
    return {
      achievement,
      current,
      target,
      remaining: Math.max(0, target - current),
      ratio: target ? current / target : 0,
    };
  });
}

export function nextAchievement(
  state: GamificationState,
  ctx: { lessons: number; streak: number; a1Passed: boolean },
): AchievementProgress | undefined {
  return achievementProgress(state, ctx).sort(
    (a, b) => b.ratio - a.ratio || a.remaining - b.remaining,
  )[0];
}

const dayNumber = (date: string) => Math.floor(Date.parse(`${date}T12:00:00Z`) / 86400000);

/**
 * Protector de racha ganado en el reto semanal: cubre días perdidos sin
 * castigar. Sin protectores, volver empieza una racha nueva de 1.
 */
export function streakAfterPractice(
  count: number,
  lastDate: string,
  today: string,
  freezes: number,
): { count: number; freezes: number; freezesUsed: number; restarted: boolean } {
  if (!lastDate || count <= 0) return { count: 1, freezes, freezesUsed: 0, restarted: false };
  const gap = dayNumber(today) - dayNumber(lastDate);
  if (gap <= 0) return { count, freezes, freezesUsed: 0, restarted: false };
  if (gap === 1) return { count: count + 1, freezes, freezesUsed: 0, restarted: false };
  const missed = gap - 1;
  if (freezes >= missed) {
    return {
      count: count + 1,
      freezes: freezes - missed,
      freezesUsed: missed,
      restarted: false,
    };
  }
  return { count: 1, freezes, freezesUsed: 0, restarted: true };
}
