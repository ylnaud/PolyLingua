import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { isPageHome, pageHomeHref } from '../src/lib/pageHome';

const read = (path: string) => readFileSync(path, 'utf8');

describe('Inicio respeta el idioma de página', () => {
  it('portada por idioma de interfaz, no por idioma aprendido', () => {
    expect(pageHomeHref('es')).toBe('/');
    expect(pageHomeHref('en')).toBe('/en/');
    expect(pageHomeHref('de')).toBe('/de/');
    expect(isPageHome('/de/', 'de')).toBe(true);
    expect(isPageHome('/', 'de')).toBe(false);
  });

  it('logo, pestaña Inicio y FAQ no expulsan a la portada española', () => {
    expect(read('src/components/Header.astro')).toContain('href={pageHomeHref(userLang)}');
    const bottom = read('src/components/BottomNav.astro');
    expect(bottom).toContain('const homeHref = pageHomeHref(userLang)');
    expect(bottom).toContain('href: homeHref');
    expect(bottom).not.toContain("href: '/', icon: '🏠'");
    expect(bottom).not.toContain('href="/#faq"');
  });

  it('el pie Deutsch enlaza cursos desde Deutsch, no desde español', () => {
    const footer = read('src/components/Footer.astro');
    expect(footer).toContain('const footerCourses = targetLangs');
    expect(footer).not.toContain('`/es/${id}/`');
  });

  it('HTML generado: Start/Home llevan a su portada y la etiqueta va localizada', () => {
    const deCourse = read('dist/de/fr/index.html');
    expect(deCourse).toContain('href="/de/"');
    expect(deCourse).toContain('>Start<');
    expect(deCourse).toContain('Frasuna — Startseite');
    const enCourse = read('dist/en/de/index.html');
    expect(enCourse).toContain('href="/en/"');
    expect(enCourse).toContain('>Home<');
    expect(enCourse).toContain('Frasuna — home');
    const esCourse = read('dist/es/fr/index.html');
    expect(esCourse).toContain('>Inicio<');
    expect(esCourse).toContain('Frasuna — inicio');
  });
});
