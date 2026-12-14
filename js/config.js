/* ═══════════════════════════════════════════════════════════
   PERILLAS DE LA LANDING
   Todo lo que conviene tocar sin meterse en el código.
   ═══════════════════════════════════════════════════════════ */

/** La plataforma web de Colmena (el botón del cierre). PROVISORIO. */
export const PLATAFORMA = 'https://isabelfm2.github.io/colmena-web/';

/** Imágenes y video que YA existen. Al agregar un archivo, anotá acá su ruta;
 *  mientras no esté en la lista se ve el recuadro y no se pide nada.
 *  El video va directo en index.html. Rutas posibles: img/imagen-investigacion.jpg, img/render-proa.jpg,
 *  img/render-cronopios.jpg */
export const ARCHIVOS = [
  'img/imagen-investigacion.jpg',
  'img/render-proa.jpg',
  'img/render-cronopios.jpg',
];

/** Multiplicador de lo que cada escena queda fija, además de su pantalla. */
export const ESCALA = 1;

/** Cuántas pantallas de scroll dura el scrub de cada escena, además
 *  de la pantalla que ocupa estando pinneada. */
export const DURACION = Object.fromEntries(Object.entries({
  e02: 0.1,   // la propuesta
  e03: 2.2,   // qué es Colmena: 0,7 de título + 1,5 de hexágonos
  e04: 0.2,   // constelación
  e05: 0.1,   // siete espacios
  e06: 4.0,   // el kit (5 pantallas en total)
  e07: 2.0,   // casos piloto: pantallas fijas de recorrido POR SALA
  e08: 1.15,  // video + transición hexagonal al cierre (0,8)
}).map(([k, v]) => [k, +(v * ESCALA).toFixed(3)]));

/** Visor 3D. */
export const VISOR = {
  dprMaximo: 1.5,
  campoVision: 30,
  /** Campo de visión adentro de una sala: más abierto, como el ojo. */
  campoVisionSala: 58,
  /** Radio al que se normaliza cada configuración. */
  radioPieza: 1.0,
  /** Qué tan lejos queda la cámara (1 = la pieza justo entra de alto). */
  margen: 1.65,
  /** Altura de la cámara (0 = de frente). */
  altura: 0.3,
  /** Tamaño y opacidad de las vecinas. */
  escalaVecina: 0.46,
  opacidadVecina: 0.3,
  /** Cuánto gira (radianes) una pieza por cada lugar que se aleja. */
  giro: 0.75,
  /** Scroll mínimo por pieza, en px (una muesca de rueda ≈ 90 px). */
  pxPorPieza: 230,
  /** Constante del suavizado de la cinta, en segundos (0,05 ≈ 150 ms). */
  suavizado: 0.05,
  /** Máximo que avanza por cuadro mientras se scrollea, en piezas. */
  topePorCuadro: 0.12,
  /** Sin scroll durante estos ms, la cinta queda donde dice el scroll. */
  quietoMs: 120,
  /** Cuánto dura la inercia del scroll suave dentro del kit, en segundos. */
  inerciaScroll: 0.1,
  /** Vecinas vivas a cada lado: 2 = como máximo cinco .glb. */
  ventana: 2,
};

/** Las dos salas con exhibición. El recorrido va en metros, en las
 *  coordenadas del propio .glb (el room viene adentro del archivo). */
export const SALAS = [
  {
    id: 'proa',
    num: '01',
    nombre: 'PROA',
    obra: '50 años: recordar en conjunto',
    archivo: 'models/proa-exhibicion-liviano.glb',
    render: 'img/render-proa.jpg',
    rotuloRender: 'RENDER PROA',
    /** Capas del .glb que no son la muestra (el catálogo 1:1 suelto). */
    ocultar: ['Catalogo_1-1'],
    /** Altura (m) a la que se corta la sala para ver adentro. */
    corte: 3.05,
    /** Recorrido de cámara: [x, y, z] en metros. Baja desde arriba
     *  hacia el centro de la muestra. */
    camino: [
      { ojo: [4, 23, 19],  mira: [3, 0, 0] },
      { ojo: [11, 13, 14], mira: [4, 0, 0] },
      { ojo: [10, 8, 10],  mira: [3.5, 0.5, -0.5] },
      { ojo: [5, 4.8, 7],   mira: [2, 0.8, -2] },
      { ojo: [4.4, 4, 5.8], mira: [1, 1, -3.4] },
      { ojo: [4, 3.6, 5],   mira: [0, 1, -4] },
    ],
  },
  {
    id: 'cronopios',
    num: '02',
    nombre: 'Sala Cronopios',
    obra: 'Gardel en Sala Cronopios',
    archivo: 'models/cronopios-exhibicion-liviano.glb',
    render: 'img/render-cronopios.jpg',
    rotuloRender: 'RENDER CRONOPIOS',
    corte: 3.15,
    camino: [
      { ojo: [0, 26, 22], mira: [0, 0, -1] },
      { ojo: [7, 14, 13], mira: [-1, 0, -4] },
      { ojo: [5, 8, 6],   mira: [-4, 0.5, -6] },
      { ojo: [2, 4.2, 4], mira: [-5, 0.8, -7] },
      { ojo: [0, 3.8, 0], mira: [-7, 0.8, -9] },
    ],
  },
];

/** Las 23 configuraciones del kit, en el orden del catálogo. */
export const PIEZAS = [
  ['cf01_banco_mesa_baja', 'Banco / mesa baja'],
  ['cf02_mesa_alta_vitrina', 'Mesa alta / vitrina'],
  ['cf03_mesa_apilada', 'Mesa apilada'],
  ['cf04_gradas', 'Gradas'],
  ['cf05_atriles_de_lectura', 'Atriles de lectura'],
  ['cf06_totem', 'Tótem'],
  ['cf07_bastidor_de_proyeccion', 'Bastidor de proyección'],
  ['cf08_muro_de_celdas', 'Muro de celdas'],
  ['cf09_estanteria_archivo', 'Estantería de archivo'],
  ['cf10_lampara_de_pie', 'Lámpara de pie'],
  ['cf11_laberinto', 'Laberinto'],
  ['cf12_tunel_de_anillos', 'Túnel de anillos'],
  ['cf13_capsula', 'Cápsula'],
  ['cf14_arco_de_entrada', 'Arco de entrada'],
  ['cf15_torre', 'Torre'],
  ['cf16_escalera_colgante', 'Escalera colgante'],
  ['cf17_constelacion', 'Constelación'],
  ['cf18_techo_de_telas', 'Techo de telas'],
  ['cf19_lampara_colgante', 'Lámpara colgante'],
  ['cf20_movil_de_archivo', 'Móvil de archivo'],
  ['cf21_columna', 'Columna'],
  ['cf22_mesas_en_grilla', 'Mesas en grilla'],
  ['cf23_mesas_no_en_grilla', 'Mesas no en grilla'],
].map(([id, nombre], i) => ({
  id,
  nombre,
  num: String(i + 1).padStart(2, '0'),
  archivo: `models/piezas/${id}.glb`,
}));

export const REDUCIDO = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
