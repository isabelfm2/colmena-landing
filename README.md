# Colmena · landing del caso de proyecto

Sitio estático, sin build ni framework: HTML + CSS + JS en módulos.
Se scrollea en vivo durante el pitch y funciona como backup del panel impreso.

## Probarlo

```
npx http-server -p 8778 -c-1
```

y abrir <http://127.0.0.1:8778/>. Tiene que ser por servidor (los módulos ES
y los `.glb` no cargan con doble clic) y que responda rangos de bytes:
`python -m http.server` no los soporta y el video no se puede adelantar.

Las rutas son todas relativas, así que anda igual publicado en GitHub Pages
bajo `/colmena-landing/`.

## Las nueve escenas

01 portada (construcción de hexágonos, portada de web/src/lib/construccion.ts a js/construccion.js) · 02 la propuesta · 03 concepto ·
04 constelación · 05 siete espacios · 06 carrusel del kit  ·
07 casos piloto · 08 video · 09 cierre.

## Archivos que se reemplazan

Mientras no existan se ve un placeholder. Al agregar uno, anotá su ruta en
`ARCHIVOS` (js/config.js):

- `img/investigacion-problema.jpg`
- `img/render-proa.jpg`
- `img/render-cronopios.jpg`
- `img/video-poster.jpg`
- `media/video-web.mp4` (copia comprimida; el original `media/video.mp4` no se sube)

## Qué tocar

El lenguaje visual (paleta, escala, grilla) está en `css/base.css` y
`js/reja.js`.

En [`js/config.js`](js/config.js): `PLATAFORMA` (URL del botón final),
`ESCALA` y `DURACION` (largo del scroll), `VISOR` (carrusel) y `SALAS`
(recorrido de cámara y altura de corte de cada sala).

## De dónde salen los datos

- Modelos 3D: copiados de `../web/public/` (piezas y exhibiciones livianas).
  Las piezas están comprimidas con Meshopt: se cargan con `MeshoptDecoder`.
- Mapa de CABA: contorno y comunas del geojson de
  `OpenDataCordoba/barrios`, unido y simplificado, embebido en el HTML
  para no depender de la red.
- Superficies y alturas de los siete espacios: `catalogo_espacios.json`
  del proyecto hermano.

## Rendimiento

La carga inicial no incluye ningún `.glb`. Los modelos se piden recién
cuando la escena los necesita: en el kit solo viven en memoria la pieza
actual, la anterior y la siguiente, y las que ya pasaron se liberan.
