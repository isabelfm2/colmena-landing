/* ═══════════════════════════════════════════════════════════
   07 · EXPERIENCIAS ARMADAS
   Un bloque por caso: barra, título, render y el visor enmarcado.
   El canvas se muda de un marco al otro.
   ═══════════════════════════════════════════════════════════ */

import { SALAS, VISOR, DURACION, REDUCIDO } from '../config.js';

export const propio = true;          // arma sus propios pins

export function montar({ seccion, visor }) {
  const { THREE } = visor;
  const intros = [...seccion.querySelectorAll('.sala-intro')];
  const tramos = [...seccion.querySelectorAll('.sala-tramo')];
  const marcos = tramos.map(x => x.querySelector('.visor'));
  const montadas = [];
  const avance = [0, 0];
  let cual = 0, pedidas = false;

  const curva = pts => new THREE.CatmullRomCurve3(
    pts.map(p => new THREE.Vector3(...p)), false, 'catmullrom', 0.3);

  function pedir() {
    if (pedidas) return;
    pedidas = true;
    SALAS.forEach((sala, i) => {
      visor.cargar(sala.archivo).then(raiz => {
        for (const n of sala.ocultar || []) {
          const o = raiz.getObjectByName(n);
          if (o) o.visible = false;
        }
        /* corte horizontal: vigas, techo y rieles tapan la muestra */
        if (sala.corte) {
          const plano = new THREE.Plane(new THREE.Vector3(0, -1, 0), sala.corte);
          raiz.traverse(o => {
            if (o.isMesh) [o.material].flat().forEach(m => { m.clippingPlanes = [plano]; });
          });
        }
        const grupo = new THREE.Group();
        grupo.add(raiz);
        grupo.visible = false;
        visor.grupoSalas.add(grupo);
        montadas[i] = {
          grupo,
          ojo: curva(sala.camino.map(c => c.ojo)),
          mira: curva(sala.camino.map(c => c.mira)),
        };
        recorrer();
      }).catch(err => console.warn('[salas] no cargó', sala.archivo, err));
    });
  }

  const v = new THREE.Vector3();
  function recorrer() {
    if (visor.modo !== 'sala') return;
    montadas.forEach((m, i) => { m.grupo.visible = i === cual; });
    const m = montadas[cual];
    if (m) {
      const f = avance[cual];
      const e = f * f * (3 - 2 * f);             // arranca y frena suave
      visor.camara.fov = VISOR.campoVisionSala;
      visor.camara.near = 0.1;
      visor.camara.far = 250;
      visor.camara.position.copy(m.ojo.getPoint(e));
      visor.camara.lookAt(m.mira.getPoint(e, v));
      visor.camara.updateProjectionMatrix();
    }
    visor.pedirDibujo();
  }

  tramos.forEach((bloque, i) => {
    ScrollTrigger.create({
      trigger: bloque, start: 'top top',
      end: `+=${DURACION.e07 * 100}%`, pin: true,
    });
    const estado = { f: 0 };
    gsap.to(estado, {
      f: 1, ease: 'none',
      onUpdate: () => { avance[i] = estado.f; if (i === cual) recorrer(); },
      /* la cámara arranca cuando la sala todavía está entrando */
      scrollTrigger: {
        trigger: bloque, start: 'top 50%',
        end: () => `+=${innerHeight * (.5 + DURACION.e07)}`,
        scrub: REDUCIDO ? true : 1.4,
      },
    });
  });

  /* la sala cambia recién cuando el render de la segunda tapa la pantalla */
  const actual = () => (intros[1].getBoundingClientRect().top <= 1 ? 1 : 0);

  return {
    entrar() {
      cual = actual();
      visor.ubicar(marcos[cual]);
      visor.usarModo('sala');
      pedir();
      recorrer();
    },
    seguir() {
      const n = actual();
      if (n === cual) return;
      visor.congelar();
      cual = n;
      visor.ubicar(marcos[cual]);
      recorrer();
    },
    precargar: pedir,
  };
}
