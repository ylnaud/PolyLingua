import { CANTA_PHRASEBOOK, CANTA_WORDS } from '../data/cantaAleman';

/**
 * Motor local de Canta Alemán dentro de Frasuna, adaptado de
 * ylnaud/canta-aleman: diccionario local primero, sin IA. MyMemory solo se
 * consulta cuando la persona pulsa el botón de una frase desconocida.
 */

export function normalizePhrase(value: string): string {
  return value
    .toLowerCase()
    .replace(/[.,!?;:„"“”«»()[\]]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeAnswer(value: string): string {
  return normalizePhrase(value)
    .replace(/ä/g, 'a')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u')
    .replace(/ß/g, 'ss')
    .replace(/ae/g, 'a')
    .replace(/oe/g, 'o')
    .replace(/ue/g, 'u');
}

export function splitPhrases(text: string): string[] {
  const out: string[] = [];
  for (const line of text.split(/\n+/)) {
    const clean = line.trim();
    if (!clean) continue;
    for (const part of clean.match(/[^.!?…]+[.!?…]?/g) ?? [clean]) {
      const phrase = part.trim().replace(/\s+/g, ' ');
      if (phrase && /[a-zA-ZäöüÄÖÜß]/.test(phrase)) out.push(phrase);
    }
  }
  return out;
}

export function wordsOf(phrase: string): string[] {
  return phrase.match(/[A-Za-zÄÖÜäöüß]+(?:-[A-Za-zÄÖÜäöüß]+)?/g) ?? [];
}

export function uniquePhrases(phrases: string[]): { text: string; key: string; count: number }[] {
  const map = new Map<string, { text: string; key: string; count: number }>();
  for (const phrase of phrases) {
    const key = normalizePhrase(phrase);
    const existing = map.get(key);
    if (existing) existing.count += 1;
    else map.set(key, { text: phrase, key, count: 1 });
  }
  return [...map.values()];
}

const STOPWORDS = new Set(
  'der die das den dem des ein eine einen einem und oder aber ist sind bin bist war ich du er sie es wir ihr mein meine dein deine sich nicht auch noch schon so zu in im am an auf mit von für als da doch ja mal nur sehr wie was wenn weil dass wird werden haben habe hat sein seine ihrer ihm ihn uns euch man bei nach vor über unter durch ohne um bis seit gegen'.split(
    ' ',
  ),
);

export function pronounceWord(word: string): string {
  const lower = word.toLowerCase();
  if (CANTA_WORDS[lower]) return CANTA_WORDS[lower][1];
  return lower
    .replace(/sch/g, 'sh')
    .replace(/ch/g, 'j')
    .replace(/ei/g, 'ai')
    .replace(/ie/g, 'i')
    .replace(/eu/g, 'oi')
    .replace(/äu/g, 'oi')
    .replace(/ä/g, 'e')
    .replace(/ö/g, 'e')
    .replace(/ü/g, 'iu')
    .replace(/ß/g, 's')
    .replace(/^sp/, 'shp')
    .replace(/^st/, 'sht')
    .replace(/w/g, 'v')
    .replace(/v/g, 'f')
    .replace(/j/g, 'y')
    .replace(/z/g, 'ts')
    .replace(/h(?=[bcdfgklmnpqrstvwxz])/g, '')
    .replace(/r$/, 'a')
    .replace(/er$/, 'a');
}

export function pronouncePhrase(phrase: string): string {
  return wordsOf(phrase).map(pronounceWord).join(' ');
}

export function keyVocabulary(phrases: string[], limit = 14) {
  const freq = new Map<string, number>();
  for (const phrase of phrases) {
    for (const word of wordsOf(phrase)) {
      const lower = word.toLowerCase();
      if (STOPWORDS.has(lower) || lower.length < 3) continue;
      freq.set(lower, (freq.get(lower) ?? 0) + 1);
    }
  }
  return [...freq.entries()]
    .sort(
      (a, b) =>
        Number(Boolean(CANTA_WORDS[b[0]])) - Number(Boolean(CANTA_WORDS[a[0]])) || b[1] - a[1],
    )
    .slice(0, limit)
    .map(([word, count]) => ({
      word,
      count,
      meaning: CANTA_WORDS[word]?.[0] ?? null,
      pron: pronounceWord(word),
    }));
}

export function localMeaning(
  phrase: string,
  songMeanings: Record<string, string>,
  userMeanings: Record<string, string>,
): string | null {
  const key = normalizePhrase(phrase);
  return userMeanings[key] ?? songMeanings[key] ?? CANTA_PHRASEBOOK[key] ?? null;
}

export function generalIdea(phrases: string[], knownCount: number): string {
  const all = ` ${phrases.map(normalizePhrase).join(' ')} `;
  const themes: string[] = [];
  if (/ genug | perfekt /.test(all))
    themes.push('aceptarte tal como eres, sin necesidad de ser perfecto');
  if (/ frei /.test(all)) themes.push('sentirte libre');
  if (/ wieder auf | aufstehen | gebe nicht auf | weiter /.test(all))
    themes.push('levantarte y seguir adelante cuando caes');
  if (/ stark | mut | angst | kämpfen /.test(all))
    themes.push('tener fuerza y valor frente al miedo');
  if (/ liebe | herz /.test(all)) themes.push('el amor y lo que siente el corazón');
  if (/ glaube | hoffnung | traum | träume /.test(all)) themes.push('creer en ti y en tus sueños');
  let idea = themes.length
    ? `Idea general: este texto habla de ${themes.join('; de ')}.`
    : 'Idea general: lee cada frase con su significado. Si alguna no está en el diccionario local, puedes escribir tú su significado o buscar solo esa frase en MyMemory con su botón.';
  if (knownCount < phrases.length) {
    idea += ` Conozco el significado de ${knownCount} de ${phrases.length} frases; las demás puedes completarlas tú.`;
  }
  return idea;
}

export const MYMEMORY_ENDPOINT = 'https://api.mymemory.translated.net/get';
export const MYMEMORY_MAX_BYTES = 500;

export function buildMyMemoryUrl(phrase: string): string | null {
  const q = phrase.trim().replace(/\s+/g, ' ');
  if (!q || new TextEncoder().encode(q).length > MYMEMORY_MAX_BYTES) return null;
  return `${MYMEMORY_ENDPOINT}?${new URLSearchParams({ q, langpair: 'de|es', mt: '0' }).toString()}`;
}

function cleanSuggestion(text: unknown): string {
  return String(text ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

export type MyMemoryResult = { ok: true; suggestion: string } | { ok: false; message: string };

export async function fetchMyMemoryTranslation(
  phrase: string,
  fetchImpl: typeof fetch = fetch,
): Promise<MyMemoryResult> {
  const clean = phrase.trim().replace(/\s+/g, ' ');
  const url = buildMyMemoryUrl(clean);
  if (!url) {
    return {
      ok: false,
      message: 'Esta frase es demasiado larga para MyMemory. Divídela o escribe el significado tú.',
    };
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetchImpl(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!response.ok) {
      return {
        ok: false,
        message:
          response.status === 403 || response.status === 429
            ? 'MyMemory ha llegado a su límite gratuito por ahora. Prueba mañana o escribe el significado tú.'
            : 'MyMemory no respondió bien ahora. Puedes escribir el significado tú.',
      };
    }
    const data = (await response.json()) as {
      responseStatus?: number;
      responseDetails?: string;
      quotaFinished?: boolean;
      responseData?: { translatedText?: string };
      matches?: { translation?: string; match?: number; quality?: number }[];
    };
    const raw = cleanSuggestion(data.responseData?.translatedText);
    if (
      data.quotaFinished ||
      data.responseStatus === 403 ||
      data.responseStatus === 429 ||
      /quota|limit|too many|exceeded/i.test(`${data.responseDetails ?? ''} ${raw}`)
    ) {
      return {
        ok: false,
        message:
          'MyMemory ha llegado a su límite gratuito por ahora. Prueba mañana o escribe el significado tú.',
      };
    }
    const match = [...(data.matches ?? [])]
      .filter((item) => cleanSuggestion(item.translation))
      .sort((a, b) => (b.match ?? 0) - (a.match ?? 0) || (b.quality ?? 0) - (a.quality ?? 0))[0];
    const suggestion = cleanSuggestion(raw || match?.translation);
    if (
      !suggestion ||
      /no match|not found|invalid|warning/i.test(suggestion) ||
      normalizePhrase(suggestion) === normalizePhrase(clean)
    ) {
      return {
        ok: false,
        message:
          'MyMemory no encontró una traducción humana para esta frase. Puedes escribirla tú.',
      };
    }
    return { ok: true, suggestion };
  } catch {
    return {
      ok: false,
      message: 'No se pudo conectar con MyMemory. Revisa internet o escribe el significado tú.',
    };
  } finally {
    clearTimeout(timer);
  }
}

export type CantaExerciseType = 'fill' | 'choice' | 'order' | 'dictation';
export interface CantaExercise {
  id: string;
  type: CantaExerciseType;
  phrase: string;
  target?: string;
  targetIndex?: number;
  options?: string[];
  words?: string[];
  shuffled?: string[];
}

function shuffle<T>(items: T[], rnd = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rnd() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function generateExercises(
  phrases: string[],
  difficulty: 'facil' | 'normal' | 'dificil' = 'normal',
  rnd = Math.random,
): CantaExercise[] {
  const usable = uniquePhrases(phrases)
    .map((phrase) => phrase.text)
    .filter((phrase) => wordsOf(phrase).length >= 3);
  const vocabPool = [
    ...new Set(
      usable
        .flatMap(wordsOf)
        .filter((word) => word.length >= 3 && !STOPWORDS.has(word.toLowerCase())),
    ),
  ];
  const cycles: Record<typeof difficulty, CantaExerciseType[]> = {
    facil: ['choice', 'fill', 'choice', 'order'],
    normal: ['fill', 'choice', 'fill', 'order', 'dictation'],
    dificil: ['fill', 'dictation', 'order', 'fill', 'choice'],
  };
  const cycle = cycles[difficulty];
  const exercises: CantaExercise[] = [];
  usable.forEach((phrase, index) => {
    const words = wordsOf(phrase);
    const type = cycle[index % cycle.length];
    const minLength = difficulty === 'facil' ? 3 : difficulty === 'dificil' ? 5 : 4;
    let candidates = words
      .map((word, wordIndex) => ({ word, wordIndex }))
      .filter(({ word }) => word.length >= minLength && !STOPWORDS.has(word.toLowerCase()));
    if (!candidates.length) {
      candidates = words
        .map((word, wordIndex) => ({ word, wordIndex }))
        .filter(({ word }) => word.length >= 3);
    }
    const target = candidates[Math.floor(rnd() * candidates.length)];
    if (!target && type !== 'order' && type !== 'dictation') return;
    const base = {
      id: `${type}:${normalizePhrase(phrase)}:${target?.word.toLowerCase() ?? ''}`,
      type,
      phrase,
    };
    if (type === 'fill' || type === 'choice') {
      const distractors = shuffle(
        vocabPool.filter((word) => normalizeAnswer(word) !== normalizeAnswer(target.word)),
        rnd,
      ).slice(0, 3);
      exercises.push({
        ...base,
        target: target.word,
        targetIndex: target.wordIndex,
        options: type === 'choice' ? shuffle([target.word, ...distractors], rnd) : undefined,
      });
    } else if (type === 'order') {
      if (words.length < 3 || words.length > 10) return;
      let shuffled = shuffle(words, rnd);
      if (shuffled.join(' ') === words.join(' ')) shuffled = [...words].reverse();
      exercises.push({ ...base, words, shuffled });
    } else {
      exercises.push({ ...base, target: phrase });
    }
  });
  return exercises;
}

export interface CantaSession {
  queue: { ex: CantaExercise; streak: number }[];
  total: number;
  mastered: number;
  answered: number;
  correct: number;
}

export function createSession(exercises: CantaExercise[]): CantaSession {
  return {
    queue: exercises.map((ex) => ({ ex, streak: 0 })),
    total: exercises.length,
    mastered: 0,
    answered: 0,
    correct: 0,
  };
}

/** Un fallo vuelve a la cola; cada ejercicio necesita 2 aciertos seguidos. */
export function answerCurrent(
  session: CantaSession,
  wasCorrect: boolean,
): { done: boolean; masteredNow: boolean } {
  const item = session.queue[0];
  if (!item) return { done: true, masteredNow: false };
  session.answered += 1;
  if (wasCorrect) {
    session.correct += 1;
    item.streak += 1;
    session.queue.shift();
    if (item.streak >= 2) {
      session.mastered += 1;
      return { done: session.queue.length === 0, masteredNow: true };
    }
    session.queue.splice(Math.min(2, session.queue.length), 0, item);
    return { done: false, masteredNow: false };
  }
  item.streak = 0;
  session.queue.shift();
  session.queue.splice(Math.min(3, session.queue.length), 0, item);
  return { done: false, masteredNow: false };
}
