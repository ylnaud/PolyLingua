import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  CAPITULOS_V2,
  CURSOS_V2,
  FRASES_NIVEL_V2,
  NIVELES_V2,
  TEMAS_NIVEL_V2,
} from '../src/data/v2';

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

  it('cada nivel A1-C2 tiene ruta de capítulos y capítulo 1 jugable en los 5 cursos', () => {
    expect([...NIVELES_V2]).toEqual(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']);
    for (const nivel of NIVELES_V2.filter((n) => n !== 'A1')) {
      expect(TEMAS_NIVEL_V2[nivel]).toHaveLength(4);
      for (const c of CURSOS_V2) {
        const frases = FRASES_NIVEL_V2[c.code]?.[nivel] ?? [];
        expect(frases, `${c.code} ${nivel}`).toHaveLength(5);
        for (const f of frases) {
          expect(f.frase.length).toBeGreaterThan(3);
          expect(f.es.length).toBeGreaterThan(3);
          expect(f.nota.length).toBeGreaterThan(3);
        }
      }
    }
    for (const c of CURSOS_V2) {
      const html = readFileSync(join(DIST, 'es', c.code, 'v2', 'index.html'), 'utf-8');
      for (const nivel of NIVELES_V2) {
        expect(html).toContain(`data-nivel-btn="${nivel}"`);
        expect(html).toContain(`data-nivel-seccion="${nivel}"`);
      }
      for (const nivel of ['a2', 'b1', 'b2', 'c1', 'c2'])
        expect(html).toContain(`data-leccion="${nivel}-cap1-prueba"`);
      expect(html).toContain('Próximamente en la Versión 2');
    }
  });

  it('la V1 sigue existiendo (capítulo 1 guiado y niveles A1)', () => {
    expect(existsSync(join(DIST, 'es/de/a1/empezar/index.html'))).toBe(true);
    for (const c of CURSOS_V2)
      expect(existsSync(join(DIST, 'es', c.code, 'a1', 'index.html'))).toBe(true);
  });
});
