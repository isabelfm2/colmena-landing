/* 04 · CONSTELACIÓN — copiada de la referencia del panel.
   Grilla punteada de hexágonos de punta arriba (5-4-5) y una línea fina
   que camina SOLO por sus aristas; en cada nodo, una cruz "+".
   Las coordenadas están en "celdas": x en medios anchos (R·√3/2),
   y en medios radios (R/2). Así todo vértice cae exacto en la grilla. */

import { DURACION } from '../config.js';

/* recorrido: cada paso es una arista */
const CAMINO = [
  [3, 0], [4, 1], [4, 3], [3, 4], [3, 6], [4, 7], [5, 6], [6, 7],
  [7, 6], [7, 4], [8, 3], [8, 1], [9, 0], [10, 1],
];
/* en qué vértice del camino va cada variable, y hacia dónde se escribe */
const NODOS = [
  { i: 0,  texto: '01 TEMA',     lado: 'izq' },
  { i: 2,  texto: '02 ESCALA',   lado: 'der' },
  { i: 4,  texto: '03 TONO',     lado: 'izq' },
  { i: 6,  texto: '04 DURACIÓN', lado: 'arriba' },
  { i: 8,  texto: '05 PÚBLICO',  lado: 'der' },
  { i: 13, texto: '06 LUGAR',    lado: 'der' },
];
/* centros de los hexágonos (mismas unidades) */
const CENTROS = [
  ...[1, 3, 5, 7, 9].map(x => [x, 2]),
  ...[2, 4, 6, 8].map(x => [x, 5]),
  ...[1, 3, 5, 7, 9].map(x => [x, 8]),
];
const CRUZ = 6;                       // medio brazo de la cruz

export function montar({ seccion, tl }) {
  const pin = seccion.querySelector('.pin');
  const svg = seccion.querySelector('.constelacion');
  const gGrilla = seccion.querySelector('#const-grilla');
  const linea = seccion.querySelector('#const-linea');
  const gNodos = seccion.querySelector('#const-nodos');
  const usuarios = seccion.querySelector('.constelacion__usuarios');
  const estado = { p: 0 };
  let largo = 0, marcas = [];

  function medir() {
    const W = pin.clientWidth, H = pin.clientHeight;
    /* la grilla mide 10 medios anchos x 10 medios radios */
    const R = Math.min((W * .55) / (5 * Math.sqrt(3)), (H * .66) / 5);
    const ux = R * Math.sqrt(3) / 2, uy = R / 2;
    /* a la derecha queda lugar para el rótulo del último nodo */
    const cuerpo = Math.max(15, Math.min(20, W * .0102));
    const ox = W - (W * .05 + 10 * cuerpo) - 10 * ux;
    const oy = H * .21;
    const punto = ([x, y]) => [ox + x * ux, oy + y * uy];

    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    gGrilla.setAttribute('d', CENTROS.map(([cx, cy]) =>
      [[0, -2], [1, -1], [1, 1], [0, 2], [-1, 1], [-1, -1]]
        .map(([dx, dy], i) => `${i ? 'L' : 'M'}${punto([cx + dx, cy + dy]).join(' ')}`)
        .join('') + 'Z').join(''));

    const pts = CAMINO.map(punto);
    linea.setAttribute('d', pts.map((p, i) => `${i ? 'L' : 'M'}${p.join(' ')}`).join(''));
    largo = linea.getTotalLength();
    linea.style.strokeDasharray = largo;
    marcas = NODOS.map(n => n.i / (CAMINO.length - 1));   // todas las aristas miden igual

    gNodos.innerHTML = NODOS.map(n => {
      const [x, y] = pts[n.i];
      const t = {
        izq:    [x - 18, y, 'end', 'middle'],
        der:    [x + 18, y, 'start', 'middle'],
        arriba: [x, y - 24, 'middle', 'auto'],
      }[n.lado];
      return `<g class="nodo">
        <path d="M${x - CRUZ} ${y}H${x + CRUZ}M${x} ${y - CRUZ}V${y + CRUZ}"/>
        <text x="${t[0]}" y="${t[1]}" text-anchor="${t[2]}" dominant-baseline="${t[3]}">${n.texto}</text>
      </g>`;
    }).join('');
    pintar();
  }

  function pintar() {
    linea.style.strokeDashoffset = largo * (1 - estado.p);
    linea.style.opacity = estado.p > 0 ? 1 : 0;
    [...gNodos.children].forEach((g, i) => {
      g.style.opacity = estado.p >= marcas[i] - .001 ? 1 : 0;
    });
  }

  /* la línea se dibuja desde que la escena asoma hasta que se suelta */
  gsap.set(usuarios, { opacity: 0 });
  gsap.timeline({
    scrollTrigger: {
      trigger: seccion, start: 'top 55%',
      end: () => `+=${innerHeight * (.55 + DURACION.e04)}`, scrub: true,
    },
  })
    .to(estado, { p: 1, duration: .86, ease: 'none', onUpdate: pintar }, 0)
    .to(usuarios, { opacity: 1, duration: .08 }, .88)
    .to({}, { duration: .04 }, .96);
  tl.to({}, { duration: 1 });

  new ResizeObserver(medir).observe(pin);
  medir();
}
