# Guía del proyecto Frasuna

Frasuna es una web estática de aprendizaje de idiomas construida con Astro.
Enseña alemán, inglés, francés, italiano y portugués desde A1 hasta C2, con
una ruta clara, lecciones cortas, ejercicios que repiten lo fallado y progreso
guardado en el navegador.

## Producto

- Gratis: A1 y A2 completos y una muestra de B1.
- Premium: resto de B1, B2, C1 y C2. Está en beta y todavía no se cobra.
- Gamificación: XP, nivel, meta diaria, racha, misiones y logros.
- Canta Alemán es una aplicación distinta; Frasuna puede enlazarla, pero sus
  canciones y ejercicios no forman parte de este repositorio.

## Contenido y rutas

Las lecciones viven en `src/content/lessons/<userLang>-<targetLang>/<nivel>/`.
Los cursos actuales son `es-de`, `es-en`, `es-fr`, `es-it`, `es-pt` y el
oculto `en-de`. Cada nivel debe estar completo y sin huecos. Las descripciones
SEO de lecciones y diálogos deben tener entre 130 y 160 caracteres.

## Verificación

Antes de publicar cambios relevantes:

```bash
npm run check
npm run build
npm test
```

Un build correcto no basta: hay que comprobar también la página generada o la
URL afectada. La baseline exacta de páginas y sitemap vive en
`tests/baseline.test.ts`; si cambia a propósito, se actualiza en el mismo
cambio explicando el motivo.

## Despliegue

La producción se despliega en Cloudflare Workers al fusionar en `main`. El
nombre técnico del Worker se conserva por ahora para no cambiar la URL pública
antes de comprar un dominio propio.
