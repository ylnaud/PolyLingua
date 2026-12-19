import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CAPITULOS_V2, CURSOS_V2 } from '../src/data/v2';

const DIST = join(import.meta.dirname, '..', 'dist');

describe('Versión 2 — ruta por capítulos en los 5 cursos desde español', () => {
  it('hay 5 cursos con datos completos de capítulo 1', () => {
    expect(CURSOS_V2.map((c) => c.code)).toEqual(['de', 'en', 'fr', 'it', 'pt']);
    for (const c of CURSOS_V2) {
      expect(c.hola.frase.length).toBeGreaterThan(1);
      expect(c.meLlamoAna).toContain('Ana');
      expect(c.pregunta.length).toBeGreaterThan(3);
      expect(c.preguntaRespuesta.join(' ')).toBe(c.pregunta);
      expect(c.minuto).toContain('{nombre}');
      expect(c.tts).toMatch(/^[a-z]{2}-[A-Z]{2}$/);
    }
  });

  it('cada curso tiene su página V2 construida con selector V1/V2', () => {
    for (const c of CURSOS_V2) {
      const file = join(DIST, 'es', c.code, 'v2', 'index.html');
      expect(existsSync(file), file).toBe(true);
      const html = readFileSync(file, 'utf-8');
      expect(html).toContain('Versión 1');
      expect(html).toContain('Versión 2');
      expect(html).toContain(`href="/es/${c.code}/a1/"`);
      expect(html).toContain('Capítulo 1');
      expect(html).toContain('Capítulo 2');
      expect(html).toContain('Capítulo 3');
      expect(html).toContain('Capítulo 4');
      expect(CAPITULOS_V2[c.code]?.map((cap) => cap.n)).toEqual([2, 3, 4]);
      for (const cap of CAPITULOS_V2[c.code] ?? []) expect(cap.frases).toHaveLength(5);
      expect(html).toContain('Prueba de control');
      expect(html).toContain(c.hola.frase.replace(/[!¡]/g, '').trim().split(' ')[0]);
    }
  });

  it('la V1 sigue existiendo (capítulo 1 guiado y niveles A1)', () => {
    expect(existsSync(join(DIST, 'es/de/a1/empezar/index.html'))).toBe(true);
    for (const c of CURSOS_V2)
      expect(existsSync(join(DIST, 'es', c.code, 'a1', 'index.html'))).toBe(true);
  });
});
