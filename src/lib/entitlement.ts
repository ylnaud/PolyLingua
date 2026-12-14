/**
 * Estructura freemium de Frasuna.
 *
 * Gratis: A1 y A2 completos, más una muestra de B1 (las 3 primeras
 * lecciones de cada curso). Premium: el resto de B1 y B2, C1 y C2.
 *
 * Estado beta: todavía no hay cuentas ni pago real (Stripe sigue en modo
 * prueba), así que el candado es una vista previa desbloqueable en el
 * navegador. Nadie queda bloqueado sin forma de entrar y Duanly puede
 * probar todo. Cuando existan cuentas y Stripe en vivo, el desbloqueo
 * debe venir de un entitlement verificado en el servidor (webhook de
 * Stripe → sesión del usuario) y el contenido Premium debe dejar de
 * enviarse en el HTML a quien no tenga suscripción activa.
 */
export type LevelId = 'a1' | 'a2' | 'b1' | 'b2' | 'c1' | 'c2';

export const FREE_B1_SAMPLE_LESSONS = 3;
export const BETA_PREVIEW_KEY = 'frasuna-beta-preview';

export function isPremiumLesson(level: LevelId, order: number): boolean {
  if (level === 'a1' || level === 'a2') return false;
  if (level === 'b1') return order > FREE_B1_SAMPLE_LESSONS;
  return true;
}

export function isPremiumLevel(level: LevelId): boolean {
  return level === 'b2' || level === 'c1' || level === 'c2';
}
