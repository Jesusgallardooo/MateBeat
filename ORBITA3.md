# Órbita 3: maquetación de MateBeat

## Enlaces

| Qué | Enlace |
|---|---|
| Aplicación publicada | [MateBeat en GitHub Pages](https://jesusgallardooo.github.io/MateBeat/) |
| Página de componentes | [Guía de componentes](https://jesusgallardooo.github.io/MateBeat/html/componentes.html) |
| Archivo de Figma (versión "Entrega Órbita 2") | [MockUp](https://www.figma.com/design/7y6X9U4vnDRssik44cXqaz/Mockup-MateBeat?node-id=19-2&p=f&t=vv956EcWm74eLtMn-0) |

## Decisiones

**Sass.** En `scss/` tengo las siete carpetas clásicas de ITCSS: `settings/`, `tools/`, `generic/`, `elements/`, `objects/`, `components/` y `utilities/`. La gracia es que `main.scss` no carga los parciales a pelo, sino que usa `@use "sass:meta"` y `meta.load-css()` dentro de `@layer` para respetar el orden de la arquitectura y aprovechar las capas de cascada de CSS. En el CSS compilado solo aparecen seis capas (`settings`, `generic`, `elements`, `objects`, `components`, `utilities`) porque `tools/` únicamente contiene mixins y no genera ninguna regla.

Dentro de los parciales sí uso `@use` para traer `settings/breakpoints` y `tools/mixins` con `as *`, y en `components/_index.scss` agrupo todos los componentes con `@forward`. El "anidamiento" lo utilizo para los estados (`&:hover`, `&:focus-visible`, `&:active`, `&[aria-current="page"]`, `&:has(:user-invalid)`), no para esconder selectores enormes. Como variables Sass solo tengo los tres breakpoints (`$bp-sm`, `$bp-md`, `$bp-lg`); los tokens de diseño no son mapas de Sass, sino custom properties en `settings/_custom-properties.scss`. Lo hice así porque necesitaba poder cambiarlos en caliente, usar `light-dark()` y `color-mix()`, y que el modo oscuro funcionara sin recompilar. Los dos mixins reales son `from($width)` y `focus-ring`. No he necesitado funciones, bucles ni más mixins.

**Del sistema al código.** Partía de los tokens de Figma de la Órbita 2, pero al bajarlos a `_custom-properties.scss` tuve que ajustar más de lo que pensaba. Los valores de Figma y los que quedaron finalmente en código no son exactamente los mismos:

| Token | Figma | Código |
|---|---|---|
| `purple/500` | `#8F3985` | `#9B3588` |
| `purple/300` | `#A675A1` | `#9980B7` |
| `pink/200` | `#CEA2AC` | `#E0B5D7` |
| `indigo/900` | `#25283D` | `#1D1F33` |
| `indigo/800` | `#191D35` | `#26283E` |
| `snow/50` | `#FDF7FA` | `#FFF8F8` |

El fondo oscuro de Figma (`#18192A`) tampoco se quedó literal: la barra lateral y la navegación móvil usan `--color-background`, que en oscuro es `--indigo-800` (`#26283E`), mientras que el cuerpo y las superficies base usan `--color-surface`, que en oscuro es `--indigo-900` (`#1D1F33`). Eso me permitió separar la sidebar del contenido sin que todo fuera un bloque único.

En Figma faltaban bastantes tokens que el código sí necesitaba: estados de hover, pressed, focus y disabled, el color del placeholder, el color de error, el fondo de los inputs, las superficies de autenticación y las superficies elevadas. Por eso añadí `--color-state-hover`, `--color-state-pressed`, `--color-state-hover-soft`, `--color-state-pressed-strong`, `--color-primary-hover`, `--color-primary-active`, `--color-primary-disabled`, `--color-focus`, `--color-outline-active`, `--color-on-secondary-active`, `--color-text-placeholder`, `--color-error`, `--color-input`, `--color-surface-auth`, `--color-surface-raised` y `--color-panel`. También añadí radios (`--radius-sm`, `--radius-md`, `--radius-card`, `--radius-pill`) y bordes (`--border-width-thin`, `--border-width-strong`), porque en los mockups había radios y líneas, pero no estaban como token reutilizable.

Más que sobrar tokens, lo que arrastré fueron alias de compatibilidad (`--color-bg`, `--color-text`, `--color-border`, `--color-input-bg`, etc.) para no romper el aspecto oscuro que ya tenía montado mientras refactorizaba. Las sombras no las usé: el sistema se apoya en bordes de 1px y cambios de superficie.

**Componentes.** En `scss/` están los componentes reales y en `html/componentes.html` se muestran las variantes principales. Estos son los que hay:

- **Botones:** `.button` como base, con `.button--primary`, `.button--secondary` y `.button--full`. Tienen `:hover`, `:focus-visible` con `focus-ring`, `:active` con un `scale(0.98)` y estado `:disabled` / `[aria-disabled="true"]`. En la guía aparecen el primario, el secundario, el deshabilitado y un enlace con clase de botón.
- **Navegación:** `.sidebar` con marca, logo, lista y `.sidebar__link`; `.mobile-nav` con sus enlaces; y `.tabs` con `.tabs__link`. Los estados activos se marcan con `aria-current="page"` y `aria-selected="true"`, no con una clase `.is-active` (no existe en el SCSS). Todos tienen `:hover` y `:focus-visible`; el sidebar y la navegación móvil añaden `:active`.
- **Tarjetas:** `.card` base y las variantes `.card--playlist`, `.card--action`, `.card--link` y `.card--list`. La de playlist cambia el borde en `:hover` y usa `:focus-within`; la de enlace se eleva un poco con `translateY` y tiene `:focus-visible`. También hay `.home-panel`, `.panel-card`, `.feed-item` (actividad) y las filas `.card__list-row` con sus variantes compactas.
- **Badges y avisos:** `.badge` con `.badge--primary`, `.badge--soft`, `.badge--purple`, `.badge--mauve`, `.badge--compact` y `.badge--list`; y `.alert` con `.alert--info` para el resumen semanal.
- **Formularios:** `.field` con `.field__label`, `.field__input` y `.field__error`. El input tiene placeholder, `:hover`, `:focus`, `:focus-visible`, `:user-invalid` y `:disabled`; el error se muestra con `.field:has(:user-invalid)`. El textarea usa `.field__input--textarea` (radio md y resize vertical). También está `.search-bar` con `.search-bar__input`, aunque esa barra no aparece en `componentes.html`.
- **Acordeón de ayuda:** `.faq`, `.faq__item`, `.faq__question` y `.faq__answer`, montado con `<details>`/`<summary>`. El `summary` tiene `:hover` y `:focus-visible`; el estado abierto lo gestiona el propio HTML con `open`. Al lado está `.contact-card` con su formulario.
- **Reproducciones y actividad:** `.track-item` con portada, título, artista y metadatos; `.today-bar`; y `.timeline` con avatar/marcador, tarjeta, canción, cita y la tarjeta `timeline__card--teaser` con borde discontinuo.
- **Autenticación y perfil:** `.auth-card` con logo, título, subtítulo, formulario, acciones, footer y enlaces con estados; y `.profile-header` con avatar, nombre, handle y estadísticas.
- **Página de componentes:** `.showcase`, `.showcase__row`, `.showcase__form`, `.showcase__hint` y la cabecera `.components-page__*`, que es la que envuelve el catálogo.
- **Objetos de layout:** `.app-layout`, `.auth-layout`, `.stack`, `.cluster`, los grids definidos en `objects/_grid.scss` (`.home__content`, `.playlist-grid`, `.quick-access__grid`, `.help__content`, `.profile-summary__grid`) y la utilidad `.visually-hidden`.

**Diseño adaptable.** Los breakpoints están en `scss/settings/_breakpoints.scss`: `$bp-sm: 36rem`, `$bp-md: 48rem` y `$bp-lg: 64rem`. `$bp-sm` está definido pero ahora mismo no se usa en ningún sitio; el salto de verdad es `$bp-md` (768px), donde el layout pasa de una columna a dos, el sidebar se convierte en una columna fija de `15rem` con `position: sticky`, el `.mobile-nav` desaparece y los grids de playlists, accesos rápidos y perfil pasan a dos o tres columnas. En `$bp-lg` (1024px) el contenido principal se divide en dos columnas, las playlists pasan a tres, los accesos rápidos a una cuadrícula 2×2 y la ayuda a dos columnas. Además hay media queries por altura: en `width >= 64rem` y `height >= 44rem` la home se compacta para que quepa en pantalla, y en alturas menores de `52rem` o `47rem` se reducen paddings y gaps de las listas.

Sobre `@container`: **ningún componente lo usa**. Lo he comprobado en `scss/` y tampoco aparece en el CSS compilado; no hay `container-type`, `container-name` ni ninguna regla `@container`. La adaptación real está hecha con media queries y con el mixin `from()`. Si tuviera que añadir una container query como mejora, el candidato natural sería `.quick-access__grid` o `.card--playlist`, para que la tarjeta decidiera su disposición según el ancho de su contenedor y no según el de la ventana, pero ahora mismo eso no está implementado y prefiero decirlo antes que inventármelo.

**Modo oscuro.** El tema se resuelve con `color-scheme` y `light-dark()` en las custom properties, no con un filtro ni con dos hojas de estilos. En `:root` está `color-scheme: dark light`, y con `:root[data-theme="light"]` y `:root[data-theme="dark"]` fuerzo el esquema cuando el usuario pulsa el botón. El script de `componentes.html` lee `data-theme` o `prefers-color-scheme` y guarda el tema en el atributo del `<html>`, así que el cambio es inmediato y no necesita recargar.

La paleta oscura final es la del código: `--indigo-800` (`#26283E`) para el fondo y la sidebar, `--indigo-900` (`#1D1F33`) para superficies y tarjetas, `--purple-500` (`#9B3588`) como primario, `--purple-300` (`#9980B7`) para bordes e iconos, `--pink-200` (`#E0B5D7`) para texto secundario y foco, `--snow-50` (`#FFF8F8`) para texto principal y `--rose-500` (`#FF7B9C`) para errores. Los valores de Figma `#18192A`, `#25283D`, `#191D35`, `#8F3985` y `#A675A1` fueron el punto de partida, pero al pasarlos a código los ajusté para que las cajas no se disolvieran contra el fondo.

Los ajustes importantes fueron: subir el texto secundario a `pink-200` en oscuro (en claro se queda en `purple-500`), usar `purple-300` para los bordes finos, poner el foco en `pink-200` para que se vea sobre cualquier superficie, y construir las superficies elevadas con `color-mix` (82% `indigo-900` + 18% `purple-500`) en vez de reutilizar el mismo tono de fondo. El input usa `indigo-800`, la tarjeta de autenticación usa `purple-300` al 15%, y el divisor en oscuro es `indigo-900`. El primario no cambia entre modos, pero sus estados hover y active se calculan con `color-mix` para que no se queden planos. Probando las pantallas en oscuro corregí sobre todo los bordes y las tarjetas internas, que era donde se perdía la jerarquía.

## Uso de IA y pendientes

Durante la Órbita 3 usé la IA como apoyo, sobre todo para entender cosas y no para que me hiciera la maqueta entera. El detalle está en `CHANGELOG.md`; resumo los cuatro puntos:

1. **Sintaxis y funcionamiento de SCSS:** me apoyé en Gemini para resolver dudas de parciales, `@use`/`@forward`, variables, mixins, anidamiento y compilación a CSS dentro de la arquitectura ITCSS. También generé vídeos con NotebookLM para entenderlo mejor.
2. **Traspaso de la guía de estilos de Figma:** usé la IA para pasar los tokens y la guía de Figma (colores, tipografías, espaciados y radios) a las variables y capas base de SCSS, y luego ajusté a mano los valores que no encajaban.
3. **Generación de datos de ejemplo:** para no inventar uno a uno los contenidos de prueba, la IA me ayudó a generar nombres de playlists, géneros, canciones, artistas, perfiles y entradas de actividad.
4. **Búsqueda de imágenes sin problemas de carga:** también me ayudó a localizar fuentes de imágenes ligeras y con enlaces estables, para evitar portadas rotas, bloqueos por permisos o cargas lentas en GitHub Pages.

**Pendientes y mejoras futuras.** Lo que ha quedado pendiente es, sobre todo, la funcionalidad JS dinámica: la maqueta ya tiene estructura, estados y el toggle de tema, pero reproducir, buscar, filtrar o guardar playlists de verdad todavía no está resuelto. También quedan las secciones marcadas como "Próximamente", como el **Diario de escucha** y **BackStage**, que de momento son una idea visual y no una pantalla terminada. Como mejoras, me gustaría añadir container queries en las tarjetas y en los grids, unificar del todo los tokens de Figma con los del CSS (ahora hay pequeñas diferencias de tono), revisar el responsive en anchos intermedios y terminar de documentar en Figma los estados hover, focus y disabled que en código ya existen.
