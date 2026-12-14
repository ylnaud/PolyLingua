/**
 * Repetición dentro de la misma sesión para ejercicios de rellenar huecos.
 *
 * Si el usuario falla, el ejercicio vuelve unos ítems después. Cuando acierta
 * tras haber fallado, vuelve una vez más para confirmar que no fue suerte:
 * hacen falta dos aciertos seguidos para darlo por asentado en la sesión.
 * Hay un tope para que una sesión nunca se vuelva infinita.
 */
export interface SessionRetryState {
  failed: boolean;
  consecutiveCorrect: number;
  repeatsScheduled: number;
}

export const MAX_SESSION_REPEATS = 3;
export const CORRECT_STREAK_TO_SETTLE = 2;

export function initialRetryState(): SessionRetryState {
  return { failed: false, consecutiveCorrect: 0, repeatsScheduled: 0 };
}

export function nextRetryState(
  state: SessionRetryState,
  correct: boolean,
): { state: SessionRetryState; repeat: boolean } {
  if (!correct) {
    const repeat = state.repeatsScheduled < MAX_SESSION_REPEATS;
    return {
      state: {
        failed: true,
        consecutiveCorrect: 0,
        repeatsScheduled: state.repeatsScheduled + (repeat ? 1 : 0),
      },
      repeat,
    };
  }

  if (!state.failed) return { state, repeat: false };

  const consecutiveCorrect = state.consecutiveCorrect + 1;
  const repeat =
    consecutiveCorrect < CORRECT_STREAK_TO_SETTLE && state.repeatsScheduled < MAX_SESSION_REPEATS;
  return {
    state: {
      failed: true,
      consecutiveCorrect,
      repeatsScheduled: state.repeatsScheduled + (repeat ? 1 : 0),
    },
    repeat,
  };
}
