/**
 * Gamificación sana de Frasuna: XP, nivel, meta diaria y misiones.
 * Todo vive en localStorage (sin cuentas todavía) bajo el prefijo histórico
 * `polylingua-` para entrar en la copia de seguridad existente.
 * Sin castigos ni pérdida de XP: solo suma.
 */
export const GAMIFICATION_KEY = 'polylingua-gamification';
export const DAILY_XP_GOAL = 30;
export const WEEKLY_SESSION_GOAL = 5;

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

export interface AchievementDef {
  id: string;
  emoji: string;
  name: string;
  hint: string;
  test: (s: GamificationState, ctx: { lessons: number; streak: number; a1Passed: boolean }) => boolean;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'exercises-10', emoji: '✏️', name: '10 ejercicios', hint: 'Completa 10 ejercicios.', test: (s) => s.exercises >= 10 },
  { id: 'exercises-50', emoji: '📚', name: '50 ejercicios', hint: 'Completa 50 ejercicios.', test: (s) => s.exercises >= 50 },
  { id: 'exercises-100', emoji: '🚀', name: '100 ejercicios', hint: 'Completa 100 ejercicios.', test: (s) => s.exercises >= 100 },
  { id: 'xp-500', emoji: '⭐', name: '500 XP', hint: 'Acumula 500 XP.', test: (s) => s.xp >= 500 },
  { id: 'daily-goal', emoji: '🎯', name: 'Meta diaria', hint: `Gana ${DAILY_XP_GOAL} XP en un día.`, test: (s) => s.dailyXp >= DAILY_XP_GOAL },
  { id: 'weekly-5', emoji: '🗓️', name: 'Semana activa', hint: `Completa ${WEEKLY_SESSION_GOAL} sesiones en una semana.`, test: (s) => s.weeklySessions >= WEEKLY_SESSION_GOAL },
  { id: 'a1-complete', emoji: '🌱', name: 'A1 superado', hint: 'Aprueba un examen de nivel A1.', test: (_s, c) => c.a1Passed },
  { id: 'lessons-10', emoji: '🏅', name: '10 lecciones', hint: 'Completa 10 lecciones.', test: (_s, c) => c.lessons >= 10 },
];
