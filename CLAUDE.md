# GestixPro – landing (index.html)

Sitio de una sola página (HTML/CSS/JS puro, sin frameworks), publicado en GitHub Pages (gestixpro.cl).
Responder y comentar en español. Cambios puntuales, con la ubicación exacta, sin reescribir archivos completos.

## Regla fija: portafolio ↔ vitrina del hero

**Orden de la vitrina: fijo, del último proyecto creado al más antiguo** (sin aleatorio; orden = el de `VITRINA_PROYECTOS`, por fecha de creación de cada web: Rubén Santos, Makeup Colorive, Katy Alma de Luz, KenpoChile, AR Prevención, Bocasugart, Contabilidades Mel).

**La vitrina muestra solo webs de CLIENTES.** Las empresas propias (GestixGo, GestixHome; tarjetas "Familia Gestix") van únicamente en el portafolio, nunca en la vitrina.

Cada vez que se **añada un proyecto de un cliente al portafolio** (`#portfolio-grid`), también se añade a la **vitrina del hero**
con sus videos. La vitrina muestra **siempre los últimos 6 proyectos trabajados** (`VITRINA_MAX = 6`).

Pasos al añadir un proyecto nuevo:

1. Portafolio: crear la card en `#portfolio-grid` (copiar una existente), con su captura `img/pf-<slug>.jpg`
   (1280×800, inicio de la página) y, si hace falta, su filtro y subetiqueta (`PF_SUBTAG_LABELS`).
2. Videos de la vitrina: `node tools/grabar_vitrina.js <slug> <carpeta-del-repo-de-la-web> img/vitrina [texto-entrada]`
   (levanta la web en local y graba escritorio + móvil cuadro a cuadro; deja `img/vitrina/<slug>-{desk,mob}.{mp4,jpg}`).
   Si la web tiene pantalla de entrada (ej. "Entrar en silencio"), pasar ese texto como 4.º argumento.
   Si algo queda cortado a los lados en escritorio (ej. KenpoChile), grabar con un ancho mayor como 5.º argumento (`"" 1600`).
   Requiere Node + `playwright` (Chromium), `ffmpeg` y `python3`. El repo de la web se clona en local (solo lectura basta).
3. Lista: agregar el proyecto **al inicio** de `VITRINA_PROYECTOS` en `index.html` (más reciente primero).
   Los primeros 6 son los que se muestran; el más antiguo queda fuera automáticamente (no borrar sus archivos de video).
   Campos: `k` (slug de archivos), `u` (dominio que se muestra), `n` (nombre; debe coincidir con el `<h3>` de la card del portafolio),
   `d` (descripción corta), `l` (enlace real, solo si el dominio aún no está comprado: p. ej. la URL de GitHub Pages).
4. Verificar: la vitrina rota en orden fijo (el nuevo primero), el botón "Ver en portafolio" aplica el filtro y deja la card primera.

## Portafolio: Familia Gestix (destacadas)

- GestixGo y GestixHome van al inicio del portafolio con el mismo tamaño que las demás, distinguidas por borde y etiqueta "★ Familia Gestix" (`pf-card pf-familia`, categoría `familia`, filtro "Familia Gestix").
  Al elegir el filtro se muestra una nota que explica que las 3 empresas son una familia (`#pf-familia-note`). Siempre quedan primeras, incluso con el orden aleatorio (`shufflePortfolioGrid` las fija). GestixPro no va (es el sitio donde está el portafolio).
- Enlaces actuales: https://soyleomunoz.github.io/gestixgo/ y .../gestixhome/ (cambiar cuando tengan dominio propio; también en la franja del footer).

## Dominios pendientes

- Ninguno de clientes. Rubén Santos ya usa `https://rubensantos.cl/` (vitrina y portafolio). GestixGo y GestixHome siguen con enlaces de GitHub Pages (ver sección Familia Gestix).
- Rubén Santos (videos): escritorio grabado en TIEMPO REAL con scroll, con interpolación entre cuadros (el modo cuadro a cuadro acelera sus animaciones; el render headless da ~12 cuadros/s): `SCROLL=1 node tools/grabar_vitrina_real.js rubensantos <repo> img/vitrina "entrar en silencio" desk`; móvil: `SOLO=mob SLOW=1 node tools/grabar_vitrina.js rubensantos <repo> img/vitrina "entrar en silencio"`.

## Notas

- KenpoChile: `EXTRA_CSS='.particle{zoom:2.4;filter:brightness(2) saturate(1.4)}' WARM=14000 CRF=27 node tools/grabar_vitrina.js kenpochile <repo> img/vitrina "" 1600` (burbujas visibles desde el inicio).
- Rubén Santos: escritorio grabado en TIEMPO REAL con scroll, con interpolación entre cuadros (el modo cuadro a cuadro acelera sus animaciones; el render headless da ~12 cuadros/s): `SCROLL=1 node tools/grabar_vitrina_real.js rubensantos <repo> img/vitrina "entrar en silencio" desk`; móvil: `SOLO=mob SLOW=1 node tools/grabar_vitrina.js rubensantos <repo> img/vitrina "entrar en silencio"`.
- Al regrabar videos, subir `VITRINA_V` en index.html (evita caché). El grabador usa tiempo virtual: las animaciones de la web van a velocidad real.
- Los videos de la vitrina pesan ~150–500 KB cada uno (960 px escritorio / 270 px móvil); la vitrina se oculta bajo 960 px de ancho.
- Las webs de FWP (SOYFWP y Sin Excusa Clau) ya no están en el portafolio.

## Regla fija: franja "Familia Gestix" (footer)

En el footer, entre las columnas y la línea de copyright, va la franja de la familia Gestix, delimitada por
`FAMILIA GESTIX · inicio` / `FAMILIA GESTIX · fin` (un bloque en el CSS y otro en el HTML).
Es **el mismo código en las 3 webs** (soyleomunoz/gestixpro, soyleomunoz/gestixgo, soyleomunoz/gestixhome):

- Línea 1: "Parte de la familia Gestix." · Línea 2: "Tres empresas hermanas que comparten una misma forma de trabajar: orden, tecnología y trato directo."
- Orden fijo: GestixPro → GestixGo → GestixHome. Cada tarjeta lleva el **logo oficial** de esa empresa
  (GestixPro · Agencia Digital, GestixGo · Transporte de Pasajeros, GestixHome · Venta de Propiedades).
- La única diferencia entre webs es qué tarjeta es `is-here` ("Estás aquí", sin enlace); sus colores salen de las variables
  `--gxf-*` del bloque "Familia Gestix · colores de este sitio", que va fuera de los marcadores y es propio de cada web.
- **Si cambia el logo (nombre, texto pequeño, colores, tipografía) de cualquiera de las 3 empresas, actualizar de inmediato
  la franja en las 3 webs**, para que los logos oficiales queden siempre en sintonía. Lo mismo si cambia el dominio de alguna
  (enlaces de "Visitar": hoy gestixpro.cl y soyleomunoz.github.io/gestixgo|gestixhome).
