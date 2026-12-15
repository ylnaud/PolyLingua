import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

describe('simplificación Fase 1 (menos caminos, mismo contenido)', () => {
  it('la página de idioma esconde las herramientas tras «Más práctica»', () => {
    const html = read('dist/es/de/index.html');
    expect(html).toContain('Más práctica');
    expect(html).toContain('<details');
    // Continuar/Empezar y Repasar son las acciones principales visibles.
    expect(html).toContain('/es/de/repasar/');
    // Las herramientas siguen existiendo (no se borró contenido).
    for (const slug of ['situaciones', 'dialogos', 'pronunciacion', 'diario', 'gramatica']) {
      expect(html, slug).toContain(`/es/de/${slug}/`);
    }
  });

  it('practicar, mis errores y práctica libre entran por Repasar', () => {
    const repasar = read('dist/es/de/repasar/index.html');
    expect(repasar).toContain('/es/de/mis-errores/');
    expect(repasar).toContain('/es/de/practica-libre/');
    expect(repasar).toContain('/es/de/practicar/');
    // Las rutas siguen generándose.
    for (const slug of ['mis-errores', 'practica-libre', 'practicar']) {
      expect(existsSync(join(ROOT, `dist/es/de/${slug}/index.html`)), slug).toBe(true);
    }
    // Y ya no son entradas sueltas en cabecera ni menú móvil.
    const header = read('src/components/Header.astro');
    const bottomNav = read('src/components/BottomNav.astro');
    expect(header).not.toContain('practica-libre');
    expect(header).not.toContain('mis-errores');
    expect(bottomNav).not.toContain('practica-libre');
    expect(bottomNav).not.toContain('mis-errores');
  });

  it('la portada pone elegir idioma primero y difiere XP/Premium sin progreso', () => {
    const html = read('dist/index.html');
    expect(html).toContain('href="#idiomas"');
    expect(html).toContain('data-progress-only');
    expect(html).toContain('lecciones en español');
    // Canta Alemán es un enlace pequeño a su app separada, no una tarjeta.
    expect(html).toContain('https://canta-aleman.thyronemiguelvegasantana-c6e.workers.dev/');
    expect(html).not.toContain('Canta Alemán <span>by Frasuna</span>');
  });

  it('no existe el logro imposible «Curso de Español completo»', () => {
    const html = read('dist/logros/index.html');
    expect(html).not.toContain('Curso de Español completo');
    expect(html).toContain('Curso de Alemán completo');
    expect(html).toContain('Tus próximos logros');
    expect(html).toContain('data-badges-toggle');
  });

  it('el conteo de lecciones es exacto: 400 en español, 386 en Deutsch, 870 en total', () => {
    const readme = read('README.md');
    expect(readme).toContain('400 lecciones');
    expect(readme).not.toContain('484 lecciones** en 5 cursos con la interfaz en español');
    expect(readme).toContain('870 lecciones');
    expect(readme).toContain('386 con explicaciones en Deutsch');
    // La página de idioma no puede decir 81 si el curso tiene 91.
    const aleman = read('dist/es/de/index.html');
    expect(aleman).toContain('91 lecciones');
    expect(aleman).not.toContain('81 lecciones');
    expect(read('dist/acerca/index.html')).toContain('400 lecciones en cinco idiomas');
  });
});
