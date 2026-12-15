# Contribuir a Frasuna

¡Gracias por querer ayudar! Frasuna es una app gratuita y de código abierto
para aprender idiomas desde el español. No hace falta ser programador:
corregir una errata en una lección ya es una contribución valiosa.

## Formas de ayudar

- **Contenido**: erratas, traducciones mejorables, ejemplos más claros o
  ejercicios confusos en las lecciones (`src/content/lessons/`).
- **Accesibilidad**: contraste, foco de teclado, etiquetas para lector de
  pantalla o controles difíciles de tocar en el móvil.
- **Código**: errores, rendimiento o mejoras de la interfaz y los ejercicios.
- **Ideas**: abre un issue contando qué echas en falta al aprender.

## Antes de empezar

1. Busca en los [issues](https://github.com/ylnaud/PolyLingua/issues) si ya
   existe algo parecido.
2. Para cambios grandes, abre primero un issue y lo comentamos; para
   correcciones pequeñas, manda directamente la pull request.

## Desarrollo local

Necesitas Node 22 (ver `.node-version`).

```bash
npm install
npm run dev
```

Antes de enviar tu pull request, comprueba que todo sigue verde:

```bash
npm run check
npm run build
npm test
```

## Notas sobre el contenido

- Cada lección es un Markdown en
  `src/content/lessons/<userLang>-<targetLang>/<nivel>/<slug>.md`.
- El esquema de campos vive en `src/content.config.ts`; si un campo no lo
  cumple, el build falla y te dice cuál.
- Mantén el tono cercano y claro: una idea por lección, ejemplos antes que
  teoría larga, y un truco para recordar la regla cuando se pueda.
- Frasuna y Canta Alemán son aplicaciones distintas; las canciones y
  ejercicios de Canta Alemán no forman parte de este repositorio.

## Seguridad

Si encuentras un problema de seguridad, no abras un issue público: sigue
[`SECURITY.md`](SECURITY.md).
