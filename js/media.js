/* Placeholders: solo se piden los archivos anotados en ARCHIVOS
   (config.js), así no hay errores 404 por lo que todavía no existe. */
import { ARCHIVOS } from './config.js';

export function cargarImagenes(raiz = document) {
  raiz.querySelectorAll('.ph[data-img]').forEach(ph => {
    if (!ARCHIVOS.includes(ph.dataset.img)) return;
    const img = new Image();
    img.alt = ph.dataset.rotulo;
    img.onload = () => { ph.appendChild(img); ph.classList.add('cargada'); };
    img.src = ph.dataset.img;
  });
}
