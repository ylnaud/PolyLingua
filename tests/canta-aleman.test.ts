import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CANTA_PHRASEBOOK, CANTA_SONGS, CANTA_WORDS } from '../src/data/cantaAleman';
import {
  answerCurrent,
  buildMyMemoryUrl,
  createSession,
  generateExercises,
  localMeaning,
  splitPhrases,
} from '../src/lib/cantaAleman';

const read = (path: string) => readFileSync(path, 'utf8');

describe('Canta Alemán dentro de Frasuna', () => {
  it('incluye las seis canciones con guía frase por frase', () => {
    expect(CANTA_SONGS.map((song) => song.title)).toEqual([
      'Ich bin genug',
      'Mach die Augen auf',
      'Ich will etwas Größeres finden',
      'Ich renn durch den Regen',
      'Bleib bei mir',
      'In deinen Armen',
    ]);
    for (const song of CANTA_SONGS) {
      expect(Object.keys(song.meanings).length).toBeGreaterThan(30);
      expect(splitPhrases(song.text).length).toBeGreaterThan(20);
    }
    expect(Object.keys(CANTA_PHRASEBOOK).length).toBeGreaterThan(100);
    expect(Object.keys(CANTA_WORDS).length).toBeGreaterThan(400);
  });

  it('genera huecos, elección, orden y dictado; los errores vuelven', () => {
    const phrases = [
      'Ich stehe wieder auf.',
      'Mein Herz gibt niemals auf.',
      'Ich bin genug und frei.',
      'Wir singen zusammen heute.',
      'Du bist nicht allein hier.',
    ];
    const exercises = generateExercises(phrases, 'normal', () => 0.1);
    expect(new Set(exercises.map((exercise) => exercise.type))).toEqual(
      new Set(['fill', 'choice', 'order', 'dictation']),
    );
    const session = createSession(exercises.slice(0, 2));
    const first = session.queue[0].ex.id;
    expect(answerCurrent(session, false).done).toBe(false);
    expect(session.queue.some((item) => item.ex.id === first)).toBe(true);
    expect(answerCurrent(session, true).masteredNow).toBe(false);
  });

  it('diccionario local primero y MyMemory solo construye URL de una frase', () => {
    expect(localMeaning('Ich bin genug.', {}, {})).toBe('Soy suficiente.');
    const url = buildMyMemoryUrl('Ich stehe wieder auf.');
    expect(url).toContain('langpair=de%7Ces');
    expect(url).toContain('mt=0');
    expect(buildMyMemoryUrl('x'.repeat(501))).toBeNull();
  });

  it('la ruta nativa y la entrada desde Alemán están publicadas en el build', () => {
    const html = read('dist/es/de/canta-aleman/index.html');
    expect(html).toContain('Canta Alemán');
    expect(html).toContain('Ich bin genug');
    expect(html).toContain('O pega tu texto en alemán');
    expect(html).toContain('Ya lo entiendo, empezar ejercicios');
    expect(read('dist/es/de/index.html')).toContain('/es/de/canta-aleman/');
    expect(read('dist/index.html')).toContain('/es/de/canta-aleman/');
    expect(read('dist/privacidad/index.html')).toContain('solo esa');
  });
});
