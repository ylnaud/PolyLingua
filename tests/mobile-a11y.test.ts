import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const globalCss = readFileSync(join(root, 'src/styles/global.css'), 'utf-8');
const practice = readFileSync(join(root, 'src/components/Practice.astro'), 'utf-8');

function luminance(hex: string): number {
  const rgb = [0, 2, 4].map((i) => parseInt(hex.slice(1 + i, 3 + i), 16) / 255);
  const lin = rgb.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function token(block: string, name: string): string {
  const m = block.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!m) throw new Error(`token ${name} no encontrado`);
  return m[1];
}

const dark = globalCss.split(":root[data-theme='light']")[0];
const light = globalCss.split(":root[data-theme='light']")[1].split('@media')[0];

describe('contraste para poca visión', () => {
  it('bordes de tarjetas/opciones visibles en ambos temas (≥3:1)', () => {
    expect(contrast(token(dark, '--border'), token(dark, '--bg-card'))).toBeGreaterThanOrEqual(3);
    expect(contrast(token(light, '--border'), token(light, '--bg-card'))).toBeGreaterThanOrEqual(3);
    expect(
      contrast(token(light, '--border'), token(light, '--bg-elevated')),
    ).toBeGreaterThanOrEqual(3);
  });

  it('éxito y error legibles como texto en ambos temas (≥4.5:1)', () => {
    for (const block of [dark, light]) {
      expect(contrast(token(block, '--success'), token(block, '--bg-card'))).toBeGreaterThanOrEqual(
        4.5,
      );
      expect(contrast(token(block, '--error'), token(block, '--bg-card'))).toBeGreaterThanOrEqual(
        4.5,
      );
    }
    // Blanco sobre el verde sólido de "completado".
    expect(contrast('#ffffff', token(dark, '--success-solid'))).toBeGreaterThanOrEqual(4.5);
  });

  it('respeta prefers-contrast y prefers-reduced-motion', () => {
    expect(globalCss).toContain('@media (prefers-contrast: more)');
    expect(globalCss).toContain('@media (prefers-reduced-motion: reduce)');
  });
});

describe('ejercicios cómodos en móvil', () => {
  it('éxito/error no dependen solo del color', () => {
    expect(practice).toContain("content: ' ✓'");
    expect(practice).toContain("content: ' ✕'");
    expect(practice).toContain('feedback.is-correct');
    expect(practice).toContain('feedback.is-incorrect');
  });

  it('objetivos táctiles amplios y acción principal a todo ancho', () => {
    expect(practice).toContain('min-height: 52px');
    expect(practice).toContain('@media (max-width: 640px)');
    expect(practice).toContain('min-height: 54px');
  });

  it('emparejar no se apila en una sola columna en móvil', () => {
    expect(practice).not.toContain('grid-template-columns: minmax(0, 1fr);\n    }\n  }\n</style>');
  });

  it('la barra de progreso expone su valor', () => {
    expect(practice).toContain('role="progressbar"');
    expect(practice).toContain("setAttribute('aria-valuenow'");
  });
});

describe('lector de pantalla (personas ciegas)', () => {
  const lesson = readFileSync(join(root, 'src/layouts/LessonLayout.astro'), 'utf-8');
  const markup = readFileSync(join(root, 'src/lib/practiceItemMarkup.ts'), 'utf-8');

  it('feedback anuncia acierto/error y la respuesta correcta sin depender del color', () => {
    expect(practice).toContain('aria-live="polite"');
    expect(practice).toContain('txtRespuesta} ${correctAnswer}');
    expect(practice).toContain('No es esa pareja');
  });

  it('el contador no compite con el foco en la pregunta', () => {
    expect(practice).not.toContain('data-practice-progress role="status"');
    expect(practice).toContain('kind-tag" aria-hidden="true"');
    expect(markup).toContain("'aria-hidden': 'true'");
  });

  it('escuchar tiene nombre accesible con la frase, también en sesiones dinámicas', () => {
    expect(practice).toContain('i18n.escuchar');
    expect(markup).toContain('textos().escuchar}');
    expect(lesson).toContain('data-txt-escuchar');
    expect(lesson).toContain('aria-live="polite" aria-atomic="true"');
  });

  it('PWA instalable sigue siendo Frasuna con icono 512', () => {
    const manifest = JSON.parse(
      readFileSync(join(root, 'public/frasuna-manifest-v2.webmanifest'), 'utf-8'),
    );
    expect(manifest.short_name).toBe('Frasuna');
    expect(manifest.name).toContain('Frasuna');
    expect(
      manifest.icons.some(
        (i: { src: string; sizes: string }) =>
          i.src === '/frasuna-icon-512-v2.png' && i.sizes === '512x512',
      ),
    ).toBe(true);
  });
});
