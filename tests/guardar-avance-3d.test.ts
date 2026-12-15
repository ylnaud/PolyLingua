import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const read = (path: string) => readFileSync(join(root, path), 'utf-8');

describe('guardar avance en lenguaje sencillo', () => {
  it('la tarjeta evita la jerga y explica dónde queda la copia', () => {
    const logros = read('dist/logros/index.html');
    expect(logros).toContain('Guardar tu avance');
    expect(logros).toContain('Guardar mi avance');
    expect(logros).toContain('Recuperar mi avance');
    expect(logros).toContain('Frasuna no la sube a internet');
    expect(logros).toContain('Todavía no has guardado una copia en este móvil');
    expect(logros).not.toContain('Exportar progreso');
    expect(logros).not.toContain('Importar progreso');
    expect(logros).not.toContain('vive solo en este navegador');
  });

  it('mantiene la clave y el formato, con nombre de archivo claro', () => {
    const source = read('src/pages/logros.astro');
    expect(source).toContain('frasuna-avance-${today()}.json');
    expect(source).toContain("read('polylingua-backup-exported-at')");
    expect(source).toContain("write('polylingua-backup-exported-at', today())");
    expect(source).toContain('importAll(parsed as Record<string, unknown>)');
    expect(source).toContain('sustituirá el avance que tienes ahora');
  });

  it('el aviso y el menú usan el mismo lenguaje en español e inglés', () => {
    const dictionary = read('src/i18n/dictionary.ts');
    expect(dictionary).toContain("copiaSeguridad: 'Guardar tu avance'");
    expect(dictionary).toContain("cta: 'Guardar mi avance'");
    expect(dictionary).toContain("copiaSeguridad: 'Save your progress'");
    expect(dictionary).toContain("cta: 'Save my progress'");
  });
});

describe('3D suave en toda Frasuna', () => {
  it('hay relieve compartido en tarjetas, botones y navegación', () => {
    const css = read('src/styles/global.css');
    expect(css).toContain('--shadow-button:');
    expect(css).toContain('linear-gradient(180deg, var(--surface-top), var(--surface-bottom))');
    expect(css).toContain('a.card:hover');
    expect(read('src/components/Header.astro')).toContain('0 3px 0 rgba(0, 0, 0, 0.34)');
    expect(read('src/components/BottomNav.astro')).toContain('.nav-item.active');
    expect(read('src/components/BottomNav.astro')).toContain('var(--shadow-button)');
  });

  it('respeta movimiento reducido y colores forzados', () => {
    const css = read('src/styles/global.css');
    expect(css).toContain('@media (prefers-reduced-motion: reduce)');
    expect(css).toContain('@media (forced-colors: active)');
    expect(css).toContain('background: Canvas');
    expect(css).toContain('box-shadow: none');
  });

  it('el logo se mueve apenas, solo con CSS y sin movimiento si se pide', () => {
    const header = read('src/components/Header.astro');
    expect(header).toContain('@keyframes frasuna-logo-breathe');
    expect(header).toContain('@keyframes frasuna-logo-shine');
    expect(header).toContain('translateY(-1.5px) scale(1.025)');
    expect(header).toContain('@media (prefers-reduced-motion: reduce)');
    expect(header).toContain('animation: none');
    expect(header).not.toContain('requestAnimationFrame');
  });

  it('aurora discreta y microanimaciones útiles sin cristal ni WebGL', () => {
    const css = read('src/styles/global.css');
    expect(css).toContain('@keyframes frasuna-aurora-drift');
    expect(css).toContain('body::before');
    expect(css).toContain('pointer-events: none');
    expect(css).toContain('@keyframes frasuna-current-step');
    expect(css).toContain('details > summary');
    expect(css).not.toContain(
      'backdrop-filter: blur(var(--glass-blur)) saturate(160%);\n  background: linear-gradient(180deg, var(--surface-top)',
    );
    expect(read('src/components/BottomNav.astro')).toContain('.nav-item.active .ico');
  });

  it('el cuerpo usa la fuente del sistema y Poppins solo en títulos', () => {
    const css = read('src/styles/global.css');
    expect(css).toContain("--font-sans: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto");
    expect(css).toContain("--font-heading: 'Poppins', var(--font-sans)");
    expect(css).toContain('font-family: var(--font-sans)');
  });
});
