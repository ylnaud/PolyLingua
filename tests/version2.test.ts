import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  CAPITULOS_NIVEL_V2,
  CAPITULOS_V2,
  CURSOS_V2,
  FRASES_NIVEL_V2,
  NIVELES_V2,
  TEMAS_NIVEL_V2,
} from '../src/data/v2';

const DIST = join(import.meta.dirname, '..', 'dist');

describe('Ruta por capítulos en los 5 cursos desde español', () => {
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

  it('cada curso tiene su página de ruta construida, sin etiquetas de versión', () => {
    for (const c of CURSOS_V2) {
      const file = join(DIST, 'es', c.code, 'v2', 'index.html');
      expect(existsSync(file), file).toBe(true);
      const html = readFileSync(file, 'utf-8');
      expect(html).not.toContain('Versión 1');
      expect(html).not.toContain('Versión 2');
      expect(html).toContain('Elige idioma');
      expect(html).toContain('data-continuar-ruta');
      expect(html).toContain('Premium llega pronto');
      expect(html).toContain('href="/premium/"');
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

  it('cada nivel A1-C2 tiene los capítulos 1-4 jugables en los 5 cursos', () => {
    expect([...NIVELES_V2]).toEqual(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']);
    for (const nivel of NIVELES_V2.filter((n) => n !== 'A1')) {
      expect(TEMAS_NIVEL_V2[nivel]).toHaveLength(4);
      for (const c of CURSOS_V2) {
        const frases = FRASES_NIVEL_V2[c.code]?.[nivel] ?? [];
        expect(frases, `${c.code} ${nivel} cap1`).toHaveLength(5);
        const caps = CAPITULOS_NIVEL_V2[c.code]?.[nivel] ?? [];
        expect(
          caps.map((cap) => cap.n),
          `${c.code} ${nivel}`,
        ).toEqual([2, 3, 4]);
        for (const cap of caps) {
          expect(cap.titulo).toBe(TEMAS_NIVEL_V2[nivel]![cap.n - 1]);
          expect(cap.frases, `${c.code} ${nivel} cap${cap.n}`).toHaveLength(5);
          expect(new Set(cap.frases.map((fr) => fr.frase)).size).toBe(5);
        }
        for (const fr of [...frases, ...caps.flatMap((cap) => cap.frases)]) {
          expect(fr.frase.length).toBeGreaterThan(3);
          expect(fr.es.length).toBeGreaterThan(3);
          expect(fr.nota.length).toBeGreaterThan(3);
        }
      }
    }
    for (const c of CURSOS_V2) {
      const html = readFileSync(join(DIST, 'es', c.code, 'v2', 'index.html'), 'utf-8');
      for (const nivel of NIVELES_V2) {
        expect(html).toContain(`data-nivel-btn="${nivel}"`);
        expect(html).toContain(`data-nivel-seccion="${nivel}"`);
      }
      // A1: 5 lecciones cap.1 + 3×3; A2-C2: 5 niveles × 4 capítulos × 3.
      const lecciones = [...html.matchAll(/data-leccion="([^"]+)"/g)].map((m) => m[1]);
      expect(lecciones, c.code).toHaveLength(74);
      expect(new Set(lecciones).size).toBe(74);
      for (const nivel of ['a2', 'b1', 'b2', 'c1', 'c2'])
        for (const cap of [1, 2, 3, 4])
          for (const tipo of ['frases', 'practicar', 'prueba'])
            expect(html).toContain(`data-leccion="${nivel}-cap${cap}-${tipo}"`);
      expect(html).not.toContain('Próximamente en la Versión 2');
      expect(html).toContain('data-nivel-candado');
      expect(html).not.toContain('viene pronto');
    }
  });

  it('la V1 sigue existiendo (capítulo 1 guiado y niveles A1)', () => {
    expect(existsSync(join(DIST, 'es/de/a1/empezar/index.html'))).toBe(true);
    for (const c of CURSOS_V2)
      expect(existsSync(join(DIST, 'es', c.code, 'a1', 'index.html'))).toBe(true);
  });
});
