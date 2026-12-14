/* ═══════════════════════════════════════════════════════════
   VISOR 3D — un solo canvas WebGL fijo para las escenas 06 y 07.
   Sin sombras, sin post-procesado, DPR tope 1.5.
   ═══════════════════════════════════════════════════════════ */

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { VISOR } from './config.js';

export function crearVisor(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas, antialias: true, alpha: true, powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, VISOR.dprMaximo));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = false;
  renderer.localClippingEnabled = true;

  const escena = new THREE.Scene();

  const camara = new THREE.PerspectiveCamera(VISOR.campoVision, 1, 0.08, 400);
  escena.add(camara);

  // ambiente de estudio (para que los metales no queden negros) + luz suave
  const pmrem = new THREE.PMREMGenerator(renderer);
  escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  escena.environmentIntensity = 0.55;
  pmrem.dispose();
  escena.add(new THREE.HemisphereLight(0xffffff, 0xaab4ba, 0.9));
  const sol = new THREE.DirectionalLight(0xffffff, 1.3);
  sol.position.set(3.2, 6, 4.4);
  escena.add(sol);
  const relleno = new THREE.DirectionalLight(0xffffff, 0.5);
  relleno.position.set(-4, 2.2, -3);
  escena.add(relleno);

  const grupoPiezas = new THREE.Group();
  const grupoSalas = new THREE.Group();
  escena.add(grupoPiezas, grupoSalas);

  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);

  let ancho = 1, alto = 1, pendiente = true, modo = null;

  function medir() {
    ancho = canvas.clientWidth || window.innerWidth;
    alto = canvas.clientHeight || window.innerHeight;
    renderer.setSize(ancho, alto, false);
    camara.aspect = ancho / alto;
    camara.updateProjectionMatrix();
    pendiente = true;
  }
  medir();
  addEventListener('resize', medir);

  /* El canvas es uno solo y vive dentro del bloque que lo está usando.
     Al irse deja una foto del último cuadro para que el marco no quede vacío. */
  function congelar() {
    const caja = canvas.parentElement;
    if (!modo || !caja?.hasAttribute('data-foto')) return;
    renderer.render(escena, camara);
    const foto = caja.querySelector(':scope > .foto3d') || caja.appendChild(new Image());
    foto.className = 'foto3d';
    foto.alt = '';
    foto.src = canvas.toDataURL();
  }
  function ubicar(caja) {
    caja.querySelector(':scope > .foto3d')?.remove();
    if (canvas.parentElement !== caja) caja.appendChild(canvas);
    medir();
  }

  function dibujar() {
    if (!pendiente || !modo) return;
    renderer.render(escena, camara);
    pendiente = false;
  }
  const pedirDibujo = () => { pendiente = true; };

  /* ───────── carga y caché ───────── */

  const cache = new Map();   // archivo -> { raiz, promesa }

  function cargar(archivo) {
    let e = cache.get(archivo);
    if (e) return e.promesa;
    e = { raiz: null, promesa: null };
    e.promesa = new Promise((ok, mal) => {
      loader.load(archivo, g => { e.raiz = g.scene; ok(g.scene); }, undefined, mal);
    });
    cache.set(archivo, e);
    return e.promesa;
  }

  function liberar(archivo) {
    const e = cache.get(archivo);
    if (!e) return;
    cache.delete(archivo);
    e.promesa.then(raiz => {
      raiz.parent?.remove(raiz);
      raiz.traverse(o => {
        if (o.geometry) o.geometry.dispose();
        const m = o.material;
        if (!m) return;
        for (const mm of (Array.isArray(m) ? m : [m])) {
          for (const k in mm) {
            const v = mm[k];
            if (v && v.isTexture) v.dispose();
          }
          mm.dispose();
        }
      });
    }).catch(() => {});
  }

  /* ───────── normalizar al mismo tamaño ───────── */

  /** Centra el modelo y lo lleva al mismo radio que todos los demás.
   *  Devuelve un grupo exterior con escala 1: la normalización queda
   *  adentro, así quien lo use puede escalar y girar el grupo libremente. */
  function normalizar(raiz, radio) {
    const caja = new THREE.Box3().setFromObject(raiz);
    const centro = caja.getCenter(new THREE.Vector3());
    const esfera = caja.getBoundingSphere(new THREE.Sphere());
    const k = radio / (esfera.radius || 1);
    const interior = new THREE.Group();
    raiz.position.sub(centro);
    interior.add(raiz);
    interior.scale.setScalar(k);
    const envoltorio = new THREE.Group();
    envoltorio.add(interior);
    return envoltorio;
  }

  /* ───────── modos ───────── */

  function usarModo(nuevo) {
    if (modo === nuevo) return;
    modo = nuevo;
    grupoPiezas.visible = nuevo === 'piezas';
    grupoSalas.visible = nuevo === 'sala';
    pedirDibujo();
  }

  function camaraPieza() {
    const r = VISOR.radioPieza;
    const d = (r * VISOR.margen) / Math.tan((VISOR.campoVision * Math.PI) / 360);
    camara.fov = VISOR.campoVision;
    camara.position.set(0, r * VISOR.altura * 2, d);
    camara.lookAt(0, 0, 0);
    camara.near = 0.08; camara.far = 400;
    camara.updateProjectionMatrix();
  }

  return {
    THREE, escena, camara, renderer, grupoPiezas, grupoSalas,
    cargar, liberar, normalizar, usarModo, ubicar, congelar, camaraPieza, dibujar, pedirDibujo, medir,
    get modo() { return modo; },
    apagar() { modo = null; },
  };
}
