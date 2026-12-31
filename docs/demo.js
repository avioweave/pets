// AvioWeave Pets demo. window.demo exposes a small API for the headless tests and screenshots.
// NOTE: docs/src is a plain mirror of ../src (GitHub Pages serves only docs/, so relative imports must stay
// inside it) -- keep both copies in sync when editing the builders.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/OrbitControls.js';
import { CATALOG, PET_KEYS, buildPet } from './src/index.js';

const $ = (id) => document.getElementById(id);
const canvas = $('scene');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
} catch (e) { canvas.hidden = true; document.querySelector('.nogl').hidden = false; throw e; }
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a0d12);
scene.fog = new THREE.Fog(0x0a0d12, 3, 12);

const camera = new THREE.PerspectiveCamera(45, 1, 0.01, 50);
camera.position.set(0.9, 0.6, 1.1);

const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 0.15, 0);
controls.enableDamping = true;
controls.minDistance = 0.15;
controls.maxDistance = 6;

scene.add(new THREE.HemisphereLight(0xcfe3ff, 0x30291c, 1.1));
const sun = new THREE.DirectionalLight(0xffffff, 1.4);
sun.position.set(2, 3, 1.5);
scene.add(sun);

const ground = new THREE.Mesh(
  new THREE.CircleGeometry(3, 48),
  new THREE.MeshStandardMaterial({ color: 0x1d2a1a, roughness: 1 }),
);
ground.rotation.x = -Math.PI / 2;
scene.add(ground);

let current = null; // { group, animate, pet }
let clock = new THREE.Clock();
let paused = false;
let elapsed = 0;

function clearCurrent() {
  if (current) { scene.remove(current.group); }
  current = null;
}

function setPet(key) {
  clearCurrent();
  const built = buildPet(key, { seed: 7, scale: 1 });
  scene.add(built.group);
  current = built;
  elapsed = 0;

  for (const btn of document.querySelectorAll('#petGrid button')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.key === key));
  }

  const modeSel = $('mode');
  modeSel.innerHTML = '';
  for (const m of built.pet.locomotion) {
    const opt = document.createElement('option');
    opt.value = m; opt.textContent = m[0].toUpperCase() + m.slice(1);
    modeSel.appendChild(opt);
  }

  const info = $('info');
  const p = built.pet;
  // p fields come only from this repo's own static CATALOG (src/catalog.js), never user input -- safe to inject.
  info.innerHTML = `<dt>${p.name}</dt><dd><span class="badge ${p.context}">${p.context}</span></dd>` +
    `<dt>Category</dt><dd>${p.category}</dd>` +
    `<dt>Notes</dt><dd>${p.notes}</dd>`;

  const box = new THREE.Box3().setFromObject(built.group);
  const size = box.getSize(new THREE.Vector3());
  const r = Math.max(size.x, size.y, size.z, 0.05);
  camera.position.set(r * 1.9, r * 1.4, r * 2.1);
  controls.target.set(0, size.y * 0.45, 0);
  controls.update();
}

function populatePetGrid() {
  const grid = $('petGrid');
  for (const key of PET_KEYS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.key = key;
    btn.textContent = CATALOG[key].name;
    btn.setAttribute('aria-pressed', 'false');
    btn.addEventListener('click', () => setPet(key));
    grid.appendChild(btn);
  }
}

function resize() {
  const rect = canvas.parentElement.getBoundingClientRect();
  const w = rect.width, h = rect.height || 540;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(canvas.parentElement);

function tick(dt) {
  if (current) {
    elapsed += dt;
    current.animate(elapsed, $('mode').value || current.pet.locomotion[0]);
  }
  controls.update();
  renderer.render(scene, camera);
  $('stats').textContent = `${renderer.info.render.triangles} triangles`;
}

function loop() {
  const dt = Math.min(0.1, clock.getDelta());
  if (!paused) tick(dt);
  requestAnimationFrame(loop);
}

populatePetGrid();
setPet(PET_KEYS[0]);
resize();
requestAnimationFrame(loop);

// Test/automation API: pause/resume the rAF-driven clock, step a fixed dt, or advance N seconds of simulation.
window.demo = {
  setPet, PET_KEYS,
  pause() { paused = true; },
  resume() { paused = false; },
  step(dt = 1 / 60) { tick(dt); },
  advance(seconds, dt = 1 / 30) { for (let t = 0; t < seconds; t += dt) tick(dt); },
  setMode(mode) { $('mode').value = mode; },
  getPet: () => current && current.pet.key,
};
