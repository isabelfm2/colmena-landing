/* 05 · SIETE ESPACIOS — mapa en línea fina y tarjetas como en el panel:
   tres a la izquierda, cuatro a la derecha, unidas a su cruz. */
import { ESPACIOS } from '../espacios.js';

/* [columna, % de alto, lado] */
const LUGAR = {
  borges: [1, 31, 0], ccr: [1, 52, 0], konex: [1, 73, 0],
  palacio: [10, 20, 1], mamba: [10, 39, 1], usina: [10, 58, 1], proa: [10, 77, 1],
};
const BARRIO = {
  ccr: 'Recoleta', borges: 'San Nicolás', konex: 'Almagro', mamba: 'San Telmo',
  palacio: 'San Nicolás', usina: 'La Boca', proa: 'La Boca',
};
const AMARILLAS = ['ccr', 'proa'];

export function montar({ seccion, tl }) {
  const pin = seccion.querySelector('.pin');
  const gPines = seccion.querySelector('#mapa-pines');
  const guias = seccion.querySelector('.guias');
  const cont = seccion.querySelector('.tarjetas');
  const caja = seccion.querySelector('.mapa-pines');

  gPines.innerHTML = ESPACIOS.map(e =>
    `<g class="mapa-pin"><path d="M${e.x - 14} ${e.y}H${e.x + 14}M${e.x} ${e.y - 14}V${e.y + 14}"/></g>`).join('');
  cont.innerHTML = ESPACIOS.map(e => {
    const [c, t] = LUGAR[e.id];
    const col = c === 10 ? 'calc(100% - var(--mx) - 2.6 * (100% - 2 * var(--mx)) / 12)' : 'var(--mx)';
    return `<article class="tarjeta ${AMARILLAS.includes(e.id) ? 'destacada' : ''}" style="left:${col};top:${t}%">
      <b>${e.nombre}</b>${BARRIO[e.id]} · ${e.sala}<br>${e.superficie} · ${e.altura}</article>`;
  }).join('');
  const pines = [...gPines.children];
  const tarjetas = [...cont.children];
  let visibles = 0;

  function medir() {
    const P = pin.getBoundingClientRect(), M = caja.getBoundingClientRect();
    guias.innerHTML = ESPACIOS.map((e, i) => {
      const t = tarjetas[i], lado = LUGAR[e.id][2];
      const x1 = lado ? t.offsetLeft : t.offsetLeft + t.offsetWidth;
      const y1 = t.offsetTop + t.offsetHeight / 2;
      const x2 = M.left - P.left + (e.x / 1000) * M.width;
      const y2 = M.top - P.top + (e.y / 1106.4) * M.height;
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
    }).join('');
    mostrar(visibles);
  }

  function mostrar(n) {
    visibles = n;
    [pines, tarjetas, [...guias.children]].forEach(g =>
      g.forEach((el, k) => { el.style.opacity = k < n ? 1 : 0; }));
  }

  /* los siete aparecen de a uno; los primeros, mientras la escena entra */
  const estado = { n: 0 };
  gsap.to(estado, {
    n: ESPACIOS.length, ease: 'none',
    scrollTrigger: { trigger: seccion, start: 'top 60%', end: 'top -5%', scrub: true },
    onUpdate: () => { const n = Math.ceil(estado.n); if (n !== visibles) mostrar(n); },
  });
  tl.to({}, { duration: 1 });

  new ResizeObserver(medir).observe(pin);
  document.fonts?.ready.then(medir);
  medir();
}
