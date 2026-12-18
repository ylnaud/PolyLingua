/**
 * Estructura freemium de Frasuna.
 *
 * Gratis: A1 y A2 completos, más una muestra de B1 (las 3 primeras
 * lecciones de cada curso). Premium: el resto de B1 y B2, C1 y C2.
 *
 * Decisión de Duanly (2026-12-18): el límite es real desde ya. Todavía no
 * hay cuentas ni pago real (Stripe sin configurar), así que las lecciones
 * Premium muestran una pantalla honesta de «Premium llega pronto» y su
 * contenido/ejercicios NO se envían en el HTML. Cuando existan cuentas y
 * Stripe en vivo, el acceso debe venir de un entitlement verificado en el
 * servidor (webhook de Stripe → sesión del usuario).
 */
export type LevelId = 'a1' | 'a2' | 'b1' | 'b2' | 'c1' | 'c2';

export const FREE_B1_SAMPLE_LESSONS = 3;

export function isPremiumLesson(level: LevelId, order: number): boolean {
  if (level === 'a1' || level === 'a2') return false;
  if (level === 'b1') return order > FREE_B1_SAMPLE_LESSONS;
  return true;
}

export function isPremiumLevel(level: LevelId): boolean {
  return level === 'b2' || level === 'c1' || level === 'c2';
}

/** ¿Puede un visitante sin suscripción usar esta lección? */
export function canAccessLesson(level: LevelId, order: number): boolean {
  return !isPremiumLesson(level, order);
}
