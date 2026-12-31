# GestixPro – landing (index.html)

Sitio de una sola página (HTML/CSS/JS puro, sin frameworks), publicado en GitHub Pages (gestixpro.cl).
Responder y comentar en español. Cambios puntuales, con la ubicación exacta, sin reescribir archivos completos.

## Regla fija: portafolio ↔ vitrina del hero

**Orden de la vitrina: fijo, del último proyecto creado al más antiguo** (sin aleatorio; orden = el de `VITRINA_PROYECTOS`, por fecha de creación de cada web: Mark Travels, Camping El Edén, Rubén Santos, Makeup Colorive, Katy Alma de Luz, KenpoChile, AR Prevención, Bocasugart, Contabilidades Mel).

**La vitrina muestra solo webs de CLIENTES.** Las empresas propias (GestixGo, GestixHome) no van en la vitrina ni en el portafolio.

Cada vez que se **añada un proyecto de un cliente al portafolio** (`#portfolio-grid`), también se añade a la **vitrina del hero**
con sus videos. La vitrina muestra **siempre los últimos 6 proyectos trabajados** (`VITRINA_MAX = 6`).

Pasos al añadir un proyecto nuevo:

1. Portafolio: crear la card **al inicio** de `#portfolio-grid` (copiar una existente; en "Todos", al entrar por 1.ª vez, la 1.ª card es la primera del HTML, o sea la última web desarrollada, y el resto va al azar; al pulsar "Todos" se mezclan todas, incluida la 1.ª, y ninguna repite su lugar), con su captura `img/pf-<slug>.jpg`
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

## Portafolio

- El portafolio es **solo de proyectos de clientes**. GestixGo y GestixHome NO van en el portafolio ni en la vitrina; se promocionan únicamente en la franja "Familia Gestix" del footer.
- Enlaces actuales de GestixGo y GestixHome (franja del footer): https://www.gestixgo.cl/ y https://www.gestixhome.cl/.

## Dominios pendientes

- Mark Travels ya usa su dominio real `https://marktravels.cl/` (card, vitrina y portafolio). Sin dominios pendientes por ahora.
- Rubén Santos ya usa `https://rubensantos.cl/` (vitrina y portafolio). GestixGo ya usa https://www.gestixgo.cl/; GestixHome ya usa https://www.gestixhome.cl/.
- Rubén Santos (videos): escritorio grabado en TIEMPO REAL con scroll, con interpolación entre cuadros (el modo cuadro a cuadro acelera sus animaciones; el render headless da ~12 cuadros/s): `SCROLL=1 node tools/grabar_vitrina_real.js rubensantos <repo> img/vitrina "entrar en silencio" desk`; móvil: `SOLO=mob SLOW=1 node tools/grabar_vitrina.js rubensantos <repo> img/vitrina "entrar en silencio"`.

## Ficha técnica y capturas dobles

- Cada card del portafolio lleva, entre la descripción `<p>` y el enlace `a.pf-link`, una **ficha técnica**
  (botón `.pf-ficha-btn` + lista oculta `<ul class="pf-ficha-data" hidden>` con 4–5 `<li>` cortos; al pulsarlo reemplaza la parte de abajo de la card, con botón «Volver»; no cambia su tamaño): idiomas, tema, formularios/WhatsApp, blog, mapa, etc. Solo características reales
  de la web (revisarlas en su repo antes de escribirlas). **No usar otro `<p>` dentro de la card** (la web Familia Gestix lee el primero).
- Una card puede llevar **dos capturas que se intercambian** (Mark Travels: claro y oscuro): `img.pf-thumb-img` (la 1.ª, la que lee
  Familia Gestix) + `img.pf-thumb-alt` + las etiquetas `.pf-theme-chip-a` / `.pf-theme-chip-b`. Capturas: `img/pf-<slug>-light.jpg` y `img/pf-<slug>.jpg`.
- Al crear una card nueva, agregar su ficha técnica; si una web cambia (idiomas, tema, secciones), actualizar su ficha.

## Notas

- KenpoChile: `EXTRA_CSS='.particle{zoom:2.4;filter:brightness(2) saturate(1.4)}' WARM=14000 CRF=27 node tools/grabar_vitrina.js kenpochile <repo> img/vitrina "" 1600` (burbujas visibles desde el inicio).
- Rubén Santos: escritorio grabado en TIEMPO REAL con scroll, con interpolación entre cuadros (el modo cuadro a cuadro acelera sus animaciones; el render headless da ~12 cuadros/s): `SCROLL=1 node tools/grabar_vitrina_real.js rubensantos <repo> img/vitrina "entrar en silencio" desk`; móvil: `SOLO=mob SLOW=1 node tools/grabar_vitrina.js rubensantos <repo> img/vitrina "entrar en silencio"`.
- Mark Travels (tema oscuro fijo para la vitrina): `INIT_JS='localStorage.setItem("mark-tema","dark")' node tools/grabar_vitrina.js marktravels <repo> img/vitrina` (`INIT_JS` corre JS antes de cargar la web).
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
  (enlaces de "Visitar": hoy gestixpro.cl, www.gestixgo.cl y www.gestixhome.cl).

## Regla fija: el portafolio lo lee la web Familia Gestix

La web de la familia Gestix (soyleomunoz/familiagestix) lee **cada hora** lo publicado en gestixpro.cl para su sección
"Proyectos y clientes" (script `tools/sync_proyectos.py` de ese repo). Lee:

- Cada `<article class="pf-card ...">` de `#portfolio-grid` (las `pf-familia` se ignoran): la imagen `img.pf-thumb-img`
  (`img/pf-<slug>.jpg`), el `<h3>` (nombre), el `<p>` (descripción) y el enlace `a.pf-link` (URL y dominio que se muestra).
- `VITRINA_PROYECTOS` para el orden (más reciente primero) y la descripción corta `d` (se cruza por el nombre `n`).

Agregar o quitar un cliente aquí basta para que aparezca o desaparezca allá. **No cambiar esas clases, ids ni el nombre
`VITRINA_PROYECTOS` sin actualizar también `tools/sync_proyectos.py` en soyleomunoz/familiagestix**; si no, esa sección deja
de actualizarse (queda como estaba, no se vacía).

## Regla fija: publicidad de las empresas hermanas en el blog (modal)

Al final de cada entrada del blog (modal) va una fila de publicidad con 2 columnas, una por empresa hermana, delimitada en el CSS
por `PUBLICIDAD FAMILIA GESTIX · inicio` / `PUBLICIDAD FAMILIA GESTIX · fin` (mismo CSS en gestixpro y gestixgo).
Usa los logos (`.gxf-logo`), colores y animación (`gxf-pulso`, `gxf-brillo`) de la franja Familia Gestix del footer, con la altura de la
publicidad de KenpoChile. Cada tarjeta lleva los colores de la tarjeta "Estás aquí" de su propia web y un botón "Visitar web".

- gestixpro.cl: GestixGo (izquierda) y GestixHome (derecha). HTML fijo en el modal, después del botón `#blog-modal-cta`.
- GestixGo: GestixPro (izquierda) y GestixHome (derecha). HTML en la constante `GXA_HTML`, que se agrega en `abrirArticulo`.
- GestixHome: GestixPro (izquierda) y GestixGo (derecha). GestixHome aún no tiene blog; cuando lo tenga, copiar el bloque CSS y agregar la fila.
- Si cambia un logo, color o dominio de alguna empresa, actualizar también estas tarjetas en las webs que las tienen.
