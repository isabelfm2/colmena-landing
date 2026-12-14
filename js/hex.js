/* ═══════════════════════════════════════════════════════════
   HEXÁGONOS
   Siempre de lado plano: ancho / alto = 1,1547. Nunca aplastados.
   ═══════════════════════════════════════════════════════════ */

export const RATIO = 2 / Math.sqrt(3); // 1.1547 = ancho / alto

/** Los 6 vértices de un hexágono de lado plano, radio r, centrado en (cx, cy). */
export function vertices(cx, cy, r) {
  const pts = [];
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i;
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return pts;
}

/** Path SVG de un hexágono. */
export function pathHex(cx, cy, r) {
  return vertices(cx, cy, r)
    .map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`)
    .join(' ') + 'Z';
}

/**
 * Grilla de hexágonos que cubre un viewBox de ancho x alto.
 * Devuelve { d, celdas: [{cx, cy, d, anillo}] } ordenadas por distancia
 * al centro, así se pueden animar de adentro hacia afuera.
 */
export function grilla(ancho, alto, r) {
  const pasoX = r * 1.5;
  const pasoY = r * Math.sqrt(3);
  const cols = Math.ceil(ancho / pasoX) + 2;
  const filas = Math.ceil(alto / pasoY) + 2;
  const celdas = [];
  for (let c = -1; c < cols; c++) {
    for (let f = -1; f < filas; f++) {
      const cx = c * pasoX;
      const cy = f * pasoY + (c % 2 ? pasoY / 2 : 0);
      celdas.push({ cx, cy, d: pathHex(cx, cy, r) });
    }
  }
  const mx = ancho / 2, my = alto / 2;
  celdas.forEach(h => { h.dist = Math.hypot(h.cx - mx, h.cy - my); });
  celdas.sort((a, b) => a.dist - b.dist);
  return celdas;
}
