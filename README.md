<div align="center">

# Zer0.exe

**Portfolio personal de Zer0 (Zer0Dev)** · desarrollador de software del País Vasco  
IA · Ciberseguridad · Big Data

[![Astro](https://img.shields.io/badge/Astro-5.18-BC52EE?logo=astro&logoColor=white)](https://astro.build)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![WebGL](https://img.shields.io/badge/WebGL-shader-990000?logo=webgl&logoColor=white)](https://developer.mozilla.org/docs/Web/API/WebGL_API)
[![Node](https://img.shields.io/badge/Node-%E2%89%A5%2020.3-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org)

[zer0dev.es](https://zer0dev.es) · [GitHub](https://github.com/Zer0Dev-exe) · [X](https://twitter.com/zer0_9999)

![Landing](docs/screenshots/landing.png)

</div>

---

## Índice

- [Resultado](#resultado)
- [Características](#características)
- [Stack y versiones](#stack-y-versiones)
- [Estructura](#estructura)
- [Empezar](#empezar)
- [Variables de entorno](#variables-de-entorno)
- [Cómo funciona](#cómo-funciona)
- [Personalizar](#personalizar)
- [Despliegue](#despliegue)

## Resultado

### 1 · Pantalla de carga

Fondo negro, **ZER0** con las letras entrando en alternancia (unas desde arriba, otras desde abajo), línea de progreso y contador de 1 a 100. Al llegar a 100 la pantalla se parte por la mitad, con el texto cortado por la costura, y se abre para dejar ver la landing.

![Pantalla de carga](docs/screenshots/loader.png)

### 2 · Landing

Fondo de humo generado con un shader WebGL (negro, azul y burple), título con inclinación 3D que sigue al ratón, glitch por letra al pasar el cursor, botón magnético y una cinta con el stack.

![Landing](docs/screenshots/landing.png)

### 3 · Portfolio

Al pulsar **Entrar al portfolio**, seis columnas suben y tapan la pantalla; la página nueva carga tapada y las columnas se retiran.

![Hero](docs/screenshots/hero.png)

| Sobre mí | Stack |
| :---: | :---: |
| ![Sobre mí](docs/screenshots/sobre.png) | ![Stack](docs/screenshots/stack.png) |

| Proyectos (directos de GitHub) | Contacto |
| :---: | :---: |
| ![Proyectos](docs/screenshots/proyectos.png) | ![Contacto](docs/screenshots/contacto.png) |

### 4 · Móvil

<div align="center">

<img src="docs/screenshots/mobile.png" alt="Versión móvil" width="280" />

</div>

## Características

- **Pantalla de carga propia** en HTML + JS puro (sin esperar a la hidratación de React), con apertura en dos mitades.
- **Fondo WebGL** (fragment shader con ruido fractal y *domain warping*). Sin partículas. Renderiza a 55 % de resolución, se pausa con la pestaña oculta y queda estático con `prefers-reduced-motion`. Si no hay WebGL, cae a un degradado oscuro.
- **Transiciones entre páginas** con columnas, barra de progreso de scroll y animaciones de entrada con `IntersectionObserver`.
- **Proyectos en vivo**: los 10 repos con actividad más reciente, con tarjetas con inclinación 3D y *spotlight* que siguen al ratón.
- **Caché de la API de GitHub** en disco para no agotar el límite de peticiones.
- **Accesible y responsive**: respeta `prefers-reduced-motion`, enlaces externos con `rel="noopener noreferrer"`, layout fluido hasta 390 px.

## Stack y versiones

| Pieza | Versión | Uso |
| --- | --- | --- |
| [Astro](https://astro.build) | `5.18.2` | Framework, páginas y generación estática |
| [@astrojs/react](https://docs.astro.build/en/guides/integrations-guide/react/) | `4.4.2` | Islas de React |
| [React](https://react.dev) / React DOM | `18.3.1` | Componente de proyectos |
| [TypeScript](https://www.typescriptlang.org) | `5.9.3` | Tipado |
| Node.js | `≥ 20.3` (probado con `20.18.1`) | Entorno de ejecución |
| npm | `9.2.0` | Gestor de paquetes |
| WebGL 1 | — | Fondo animado (shader propio, sin librerías) |

**Tipografías** (Google Fonts): [Space Grotesk](https://fonts.google.com/specimen/Space+Grotesk) (texto), [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) (detalles) y [Syne](https://fonts.google.com/specimen/Syne) 800 (pantalla de carga y título del hero).

**Paleta**

| Color | Hex |
| --- | --- |
| Fondo | `#02020a` |
| Burple (principal) | `#7c6cff` |
| Cian (acento) | `#38bdf8` |
| Texto | `#ececf5` |

## Estructura

```
.
├── docs/screenshots/        # capturas usadas en este README
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── Backdrop.astro   # canvas WebGL + shader de fondo
│   │   ├── Loader.astro     # pantalla de carga 1–100
│   │   └── Projects.tsx     # tarjetas de repos (isla de React)
│   ├── layouts/
│   │   └── Base.astro       # <head>, fuentes, fondo, loader y transición
│   ├── lib/
│   │   └── github.ts        # cliente de GitHub con caché en disco
│   ├── pages/
│   │   ├── index.astro      # landing
│   │   └── portfolio.astro  # portfolio
│   └── styles/
│       └── global.css
├── astro.config.mjs
├── package.json
└── tsconfig.json
```

## Empezar

Requisitos: **Node.js 20.3 o superior** y npm.

```bash
git clone git@github.com:Zer0Dev-exe/Zer0Dev.es.git
cd Zer0Dev.es
npm install
npm run dev
```

Abre <http://localhost:4321>.

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo en `localhost:4321` |
| `npm run build` | Genera el sitio estático en `dist/` |
| `npm run preview` | Sirve `dist/` en local para probar el build |

## Variables de entorno

La API de GitHub sin autenticar permite solo **60 peticiones por hora por IP** y responde `403` al pasarse. Para evitarlo, crea un `.env` en la raíz:

```env
GITHUB_TOKEN=tu_token
```

- Genera el token en *GitHub → Settings → Developer settings → Personal access tokens*. **No necesita ningún permiso**: basta un token sin scopes para leer repositorios públicos.
- Solo se usa en el servidor, al generar la página; nunca llega al navegador.
- `.env` está en `.gitignore`. No lo subas.
- Reinicia `npm run dev` después de crearlo.

Sin token todo funciona igual, pero con el límite anónimo.

## Cómo funciona

**Datos de GitHub.** `src/lib/github.ts` pide los repos y el perfil en el servidor y guarda la respuesta 1 hora en `node_modules/.cache/`. Si GitHub falla, sirve lo último guardado. Como el sitio es estático, esos datos se fijan **en el momento del build**; si la lista sale vacía, `Projects.tsx` intenta cargarla desde el navegador como respaldo.

**Fondo.** `Backdrop.astro` dibuja un único triángulo a pantalla completa y calcula el color por píxel en un fragment shader: ruido fractal (fbm) deformado dos veces, mezclado entre negro, azul y burple, más vetas de luz y un halo que sigue al ratón.

**Carga.** `Loader.astro` usa un `<script is:inline>` que se ejecuta en cuanto el navegador lo lee. El contador usa `Date.now()` y una curva *ease-in-out*; al llegar a 100 añade la clase `ready` al `<html>`, que dispara las animaciones de entrada de la página.

**Transición.** Los enlaces con `data-go` marcan `sessionStorage`, lanzan la animación de columnas y navegan; la página destino detecta la marca y se salta la carga.

## Personalizar

- **Datos personales, stack y enlaces:** arrays `stack` y `links` al principio de `src/pages/portfolio.astro`.
- **Usuario de GitHub:** constante `USER` en `src/lib/github.ts`.
- **Colores:** variables `--p`, `--c` y `--bg` al principio de `src/styles/global.css`.
- **Intensidad del fondo:** colores y umbrales en el shader de `src/components/Backdrop.astro`.
- **Duración de la carga:** variable `dur` (ms) en `src/components/Loader.astro`.

## Despliegue

Es un sitio estático (`astro build` → `dist/`), así que sirve cualquier hosting estático (Nginx, Cloudflare Pages, Netlify, Vercel…).

```bash
npm run build
# sube el contenido de dist/
```

Define `GITHUB_TOKEN` como variable de entorno **de build** en tu plataforma para que los proyectos se generen sin chocar con el límite de la API.

---

<div align="center">

Hecho con Astro + React por [Zer0](https://github.com/Zer0Dev-exe)

</div>
