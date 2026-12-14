/* La grilla de líneas finas: solo en la portada y, más suave, en la
   constelación. */
const MODULOS = [3.5, 16, 19.5, 48, 52, 80.5, 84, 96.5];

export function armarReja() {
  document.querySelectorAll('#e01 .pin, #e04 .pin').forEach(pin => {
    const reja = document.createElement('div');
    reja.className = 'reja';
    reja.setAttribute('aria-hidden', 'true');
    const v = Array.from({ length: 13 }, (_, i) =>
      `<i class="v" style="left:calc(var(--mx) + ${i} * (100% - 2 * var(--mx)) / 12)"></i>`).join('');
    const h = MODULOS.map(y => `<i class="h" style="top:${y}%"></i>`).join('');
    reja.innerHTML = v + h;
    pin.prepend(reja);
  });
}
