<p align="center">
  <a href="https://polylingua.thyronemiguelvegasantana-c6e.workers.dev/">
    <img src="public/og-image.svg" alt="Frasuna — alemán, inglés, francés, italiano y portugués de A1 a C2, gratis y sin aburrirte" width="100%">
  </a>
</p>

<h1 align="center">Frasuna</h1>

<p align="center">
  <strong>Una frase cada vez, hasta que sea tuya.</strong><br>
  Aprende alemán, inglés, francés, italiano o portugués de A1 a C2 con
  lecciones cortas, ejercicios que repiten lo que fallas y gramática
  explicada sin aburrirte.
</p>

<p align="center">
  <em>A free, open-source language-learning app in Spanish: five languages,
  CEFR levels A1–C2, 400 lessons in the Spanish interface, 386 in Deutsch and 84 in English (870 in total), and exercises that repeat your mistakes
  until they stick.</em>
</p>

<p align="center">
  <a href="https://github.com/ylnaud/PolyLingua/actions/workflows/ci.yml"><img src="https://github.com/ylnaud/PolyLingua/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="Licencia MIT"></a>
  <a href="https://github.com/ylnaud/PolyLingua/stargazers"><img src="https://img.shields.io/github/stars/ylnaud/PolyLingua?style=flat" alt="Estrellas en GitHub"></a>
  <img src="https://img.shields.io/badge/Astro-est%C3%A1tico-ff5d01" alt="Astro, sitio estático">
  <img src="https://img.shields.io/badge/PWA-instalable-5a0fc8" alt="PWA instalable">
</p>

<p align="center">
  <a href="https://polylingua.thyronemiguelvegasantana-c6e.workers.dev/"><strong>▶ Probar Frasuna en vivo</strong></a>
  ·
  <a href="https://polylingua.thyronemiguelvegasantana-c6e.workers.dev/es/de/a1/">Empezar alemán A1</a>
  ·
  <a href="https://polylingua.thyronemiguelvegasantana-c6e.workers.dev/es/">Ver los 5 idiomas</a>
</p>

---

## Por qué Frasuna

La mayoría de apps te dan una lección, un quiz y adiós. Frasuna está pensada
para que **lo que fallas vuelva** hasta que lo dominas, con una ruta clara de
principiante a experto y sin necesidad de crear una cuenta para empezar.

- **870 lecciones**: 400 en español, 386 con explicaciones en Deutsch y 84 en inglés
- **Interfaz y explicaciones en Español, English y Deutsch** (A1–C2)
- **Ruta completa A1–C2** siguiendo el Marco Común Europeo de Referencia
- **Ejercicios que repiten tus errores**: completar huecos, elegir, ordenar
  palabras, vocabulario, repaso y examen de nivel
- **Gramática con truco**: cada regla viene con una mnemotecnia o imagen
  mental para recordarla sin sufrir
- **Gamificación suave**: XP, nivel, meta diaria, racha, misiones y logros
- **Audio y pronunciación** en las lecciones, con explicación escrita
- **Progreso en tu navegador**, con copia de seguridad exportable desde
  `/logros` — sin cuenta y sin enviar tus datos a un servidor
- **Instalable como app (PWA)** y pensada para el móvil
- **Accesible**: contraste cuidado, controles grandes, foco visible,
  etiquetas para lector de pantalla y avisos de acierto/error que no dependen
  solo del color
- **Ultra ligera**: HTML estático con Astro y casi cero JavaScript, para que
  cargue rápido incluso con mala conexión

## Idiomas y niveles

| Idioma       | Niveles | Empieza aquí                                                                          |
| ------------ | ------- | ------------------------------------------------------------------------------------- |
| 🇩🇪 Alemán    | A1–C2   | [Alemán A1](https://polylingua.thyronemiguelvegasantana-c6e.workers.dev/es/de/a1/)    |
| 🇬🇧 Inglés    | A1–C2   | [Inglés A1](https://polylingua.thyronemiguelvegasantana-c6e.workers.dev/es/en/a1/)    |
| 🇫🇷 Francés   | A1–C2   | [Francés A1](https://polylingua.thyronemiguelvegasantana-c6e.workers.dev/es/fr/a1/)   |
| 🇮🇹 Italiano  | A1–C2   | [Italiano A1](https://polylingua.thyronemiguelvegasantana-c6e.workers.dev/es/it/a1/)  |
| 🇵🇹 Portugués | A1–C2   | [Portugués A1](https://polylingua.thyronemiguelvegasantana-c6e.workers.dev/es/pt/a1/) |

**Gratis:** A1 y A2 completos y una muestra de B1. El resto de B1, B2, C1 y
C2 forma parte de Premium, que está en beta: durante la beta no se cobra nada.

## Cómo está construido

- [Astro](https://astro.build) como generador de sitio estático (SSG)
- Content Collections con validación de esquema (Zod): cada lección es un
  archivo Markdown y el build falla si un campo no cumple el esquema
- CSS propio, sin frameworks de UI; JavaScript mínimo y solo donde aporta
- SEO de producción: canonical, hreflang, Open Graph, JSON-LD
  (`Course`/`LearningResource`), sitemap y `robots.txt`
- Tests con Vitest y CI en GitHub Actions en cada pull request
- Despliegue en Cloudflare Workers al fusionar en `main`

> El repositorio conserva el nombre técnico `PolyLingua` por ahora para no
> cambiar la URL pública antes de tener dominio propio. La marca del producto
> es **Frasuna**.

## Desarrollo local

Necesitas Node 22 (ver `.node-version`).

```bash
npm install
npm run dev       # http://localhost:4321
```

Otros comandos:

```bash
npm run build         # genera el sitio estático en dist/
npm run preview       # sirve el build de producción localmente
npm run check         # chequeo de tipos de Astro/TypeScript
npm test              # tests con Vitest
npm run format:check  # comprueba el formato con Prettier
```

## Estructura del contenido

Cada lección es un archivo Markdown. La ruta lleva dos idiomas: el de la
interfaz y el que se enseña.

```text
src/content/lessons/<userLang>-<targetLang>/<nivel>/<slug>.md
```

Por ejemplo, `src/content/lessons/es-de/a1/articulos-der-die-das.md` explica
en español y enseña alemán. Los cursos actuales son `es-de`, `es-en`, `es-fr`,
`es-it`, `es-pt` y un `en-de` oculto.

El esquema completo de una lección —incluidos `exercises`, `vocabulary` y
`skills`— vive en `src/content.config.ts`, que es la fuente de verdad.

## Documentación

- [`docs/GUIA-PROYECTO.md`](docs/GUIA-PROYECTO.md) — resumen de entrada
- [`docs/LEARNING_ENGINE.md`](docs/LEARNING_ENGINE.md) — motor de ejercicios
- [`docs/PREMIUM.md`](docs/PREMIUM.md) — modelo gratuito/Premium en beta
- [`docs/MIGRACION-DOMINIO.md`](docs/MIGRACION-DOMINIO.md) — plan de dominio
- [`SECURITY.md`](SECURITY.md) — cómo reportar un problema de seguridad

## Roadmap

- [x] Temario completo de los cinco cursos (400 lecciones en español, A1–C2)
- [x] Ejercicios de vocabulario, audio/pronunciación y repaso de errores
- [x] XP, racha, misiones, logros y progreso exportable
- [x] PWA instalable y despliegue automático en Cloudflare Workers
- [ ] Dominio propio (hoy se sirve desde `*.workers.dev`)
- [ ] Cuentas de usuario y sincronización del progreso entre dispositivos
- [ ] Activación real de Premium (hoy en beta, sin cobros)

## Contribuir

¿Ves una errata en una lección, un ejercicio confuso o una mejora de
accesibilidad? Las contribuciones son bienvenidas: mira
[`CONTRIBUTING.md`](CONTRIBUTING.md) para empezar en pocos minutos. Corregir
una sola frase ya ayuda a quien está aprendiendo.

Si Frasuna te resulta útil, una ⭐ en GitHub ayuda a que más gente la
descubra. Y si aprendes un idioma con ella, cuéntalo en un
[issue](https://github.com/ylnaud/PolyLingua/issues): saber qué funciona
ayuda a decidir qué construir después.

## Licencia

MIT — ver [LICENSE](LICENSE).
