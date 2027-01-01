// Shared quadruped rabbit builder, parameterized per breed preset. Idle = seated breathe + nose twitch + subtle
// ear sway; walk = a real bounding gait (front legs swing together, back legs swing together, opposite phase
// from the front -- how a rabbit actually moves, unlike the dog/cat diagonal trot). Rabbits don't wag their
// tails, so the tail is a small fixed cotton-ball mesh with no pivot.
import * as THREE from 'three';
import { makeRng, between } from './rng.js';

export const RABBIT_PRESETS = {
  'holland-lop': {
    // Holland Lop: small, compact "dwarf" rabbit breed with heavy, long lop ears that hang beside the face --
    // one of the most common pet-rabbit breeds. Powerful hind legs, much shorter front legs, round "cotton
    // ball" tail, broken tan/white coat.
    bodyColor: 0xcaa06a, bellyColor: 0xf1e4c6, bodyLen: 0.26, bodyRad: 0.105,
    headRad: 0.075, muzzleLen: 0.045, legLenFront: 0.075, legLenBack: 0.13,
    legRad: 0.026, earLen: 0.16, gaitHz: 2.6, context: 'companion',
  },
};

export function buildRabbit(preset = 'holland-lop', opts = {}) {
  const cfg = RABBIT_PRESETS[preset] || RABBIT_PRESETS['holland-lop'];
  const rng = makeRng(opts.seed ?? 1);
  const scale = opts.scale ?? 1;
  const group = new THREE.Group();
  group.name = `rabbit-${preset}`;

  const bodyMat = new THREE.MeshStandardMaterial({ color: cfg.bodyColor, roughness: 0.85 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: cfg.bellyColor, roughness: 0.88 });
  const noseMat = new THREE.MeshStandardMaterial({ color: 0xc87f8f, roughness: 0.5 });

  const hipY = cfg.legLenBack + cfg.bodyRad * 0.9;
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(cfg.bodyRad, cfg.bodyLen, 4, 8), bodyMat);
  body.rotation.z = Math.PI / 2;
  body.position.y = hipY;
  group.add(body);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(cfg.bodyRad * 0.72, 8, 6), bellyMat);
  belly.position.set(0, hipY - cfg.bodyRad * 0.5, 0);
  belly.scale.set(1.2, 0.5, 0.85);
  group.add(belly);

  // Cotton-ball tail: a small fixed sphere, no pivot -- rabbits don't wag their tails.
  const tail = new THREE.Mesh(new THREE.SphereGeometry(cfg.bodyRad * 0.4, 8, 6), bellyMat);
  tail.position.set(-cfg.bodyLen / 2 - cfg.bodyRad * 0.15, hipY + cfg.bodyRad * 0.2, 0);
  group.add(tail);

  const headPivot = new THREE.Group();
  headPivot.position.set(cfg.bodyLen / 2, hipY + cfg.bodyRad * 0.3, 0);
  group.add(headPivot);
  const head = new THREE.Mesh(new THREE.SphereGeometry(cfg.headRad, 10, 8), bodyMat);
  head.position.set(cfg.headRad * 1.1, cfg.headRad * 0.9, 0);
  headPivot.add(head);
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(cfg.headRad * 0.55, 8, 6), bodyMat);
  muzzle.position.set(cfg.headRad * 1.9, cfg.headRad * 0.7, 0);
  muzzle.scale.set(1, 0.85, 1);
  headPivot.add(muzzle);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(cfg.headRad * 0.16, cfg.headRad * 0.2, 5), noseMat);
  nose.rotation.z = -Math.PI / 2;
  nose.position.set(cfg.headRad * 2.4, cfg.headRad * 0.7, 0);
  headPivot.add(nose);

  // Holland Lop ears: long, heavy, and LOP -- attach near the top of the head and hang straight down well
  // outside the head's own radius, clearing its surface on both axes so they read as visible hanging ears
  // rather than being buried inside the head sphere.
  const earGeo = new THREE.CapsuleGeometry(cfg.headRad * 0.22, cfg.earLen, 4, 6);
  const ears = [-1, 1].map((side) => {
    const earPivot = new THREE.Group();
    earPivot.position.set(cfg.headRad * 1.15, cfg.headRad * 1.85, side * cfg.headRad * 0.95);
    headPivot.add(earPivot);
    const ear = new THREE.Mesh(earGeo, bodyMat);
    ear.rotation.z = side * 0.18; // slight outward splay
    ear.position.y = -cfg.earLen * 0.55; // hang straight down past the head/chin, clearing its surface
    earPivot.add(ear);
    return earPivot;
  });

  // Four legs: much shorter front legs, powerful longer hind legs (distinguishes the bound from a trot).
  const legDefs = [
    { name: 'FL', x: cfg.bodyLen * 0.4, z: cfg.bodyRad * 0.55, phase: 0, len: cfg.legLenFront },
    { name: 'FR', x: cfg.bodyLen * 0.4, z: -cfg.bodyRad * 0.55, phase: 0, len: cfg.legLenFront },
    { name: 'BL', x: -cfg.bodyLen * 0.4, z: cfg.bodyRad * 0.55, phase: Math.PI, len: cfg.legLenBack },
    { name: 'BR', x: -cfg.bodyLen * 0.4, z: -cfg.bodyRad * 0.55, phase: Math.PI, len: cfg.legLenBack },
  ];
  const legs = legDefs.map((d) => {
    const pivot = new THREE.Group();
    pivot.position.set(d.x, hipY - cfg.bodyRad * 0.3, d.z);
    pivot.userData.phase = d.phase;
    pivot.userData.name = d.name;
    group.add(pivot);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(cfg.legRad, cfg.legRad * 0.85, d.len, 6), bodyMat);
    leg.position.y = -d.len / 2;
    pivot.add(leg);
    const paw = new THREE.Mesh(new THREE.SphereGeometry(cfg.legRad * 1.1, 6, 5), bodyMat);
    paw.position.y = -d.len;
    pivot.add(paw);
    return pivot;
  });

  group.scale.setScalar(scale);
  group.userData.jitter = between(rng, 0.9, 1.1);
  group.userData.parts = { body, head, headPivot, ears, nose, legs };

  function animate(t, mode = 'idle') {
    const j = group.userData.jitter;
    const breathe = 1 + Math.sin(t * 2.1 * j) * 0.02;
    body.scale.set(1, breathe, breathe);
    headPivot.rotation.y = Math.sin(t * 0.5 * j) * 0.2;
    // Iconic rabbit nose twitch: fast small scale pulse, constant in both modes (real rabbits do it at rest too).
    const twitch = 1 + Math.abs(Math.sin(t * 9 * j)) * 0.25;
    nose.scale.set(twitch, twitch, twitch);
    ears.forEach((ear, i) => { ear.rotation.x = Math.sin(t * 1.3 * j + i) * 0.06; });

    if (mode === 'walk') {
      const hz = cfg.gaitHz * j;
      legs.forEach((leg) => {
        const phase = t * Math.PI * 2 * hz + leg.userData.phase;
        leg.rotation.x = Math.sin(phase) * 0.6;
      });
      // Bounding gait: a pronounced up/down hop, bigger than the dog/cat walk bob.
      group.position.y = Math.abs(Math.sin(t * Math.PI * 2 * hz)) * 0.035 * scale;
      group.position.x = ((t * hz * 0.22 * scale) % (2 * scale)) - scale;
    } else {
      legs.forEach((leg) => { leg.rotation.x = 0; });
      group.position.y = 0;
      group.position.x = 0;
    }
  }

  return { group, animate, config: cfg };
}
