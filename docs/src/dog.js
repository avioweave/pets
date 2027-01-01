// Shared quadruped dog builder, parameterized per breed preset. Idle = standing breathe + tail wag + ear twitch;
// walk = diagonal trot gait (front-left+back-right swing together, opposite phase from front-right+back-left --
// how a real dog/quadruped actually walks, not all four legs in unison).
import * as THREE from 'three';
import { makeRng, between } from './rng.js';

export const DOG_PRESETS = {
  corgi: {
    // Pembroke Welsh Corgi: long low body, short legs, large pointed ears, fluffy fox-like tail (often docked,
    // but many pets keep a natural brush tail -- shown natural here), fawn/white coat.
    bodyColor: 0xc98a3f, bellyColor: 0xf2e6d2, bodyLen: 0.44, bodyRad: 0.13,
    headRad: 0.1, muzzleLen: 0.1, legLen: 0.14, legRad: 0.035, tailLen: 0.22,
    earStyle: 'pointed', tailStyle: 'brush', gaitHz: 2.2, context: 'companion',
  },
  'pit-lab-mix': {
    // Pit Bull / Labrador mix: medium-tall athletic build, short glossy coat, floppy ears -- a common humane
    // society shelter/rescue profile (mixed-breed, not a registered standard).
    bodyColor: 0x5a4636, bellyColor: 0xcbb79a, bodyLen: 0.5, bodyRad: 0.15,
    headRad: 0.115, muzzleLen: 0.1, legLen: 0.26, legRad: 0.045, tailLen: 0.28,
    earStyle: 'floppy', tailStyle: 'taper', gaitHz: 2.0, context: 'shelter',
  },
  'german-shepherd': {
    // German Shepherd: tall, sloped back, large erect ears, black-and-tan saddle coat -- the classic K-9 unit
    // working breed. The demo shows the dog itself (no weapons); a K-9 vest mesh is added as `features.vest`.
    bodyColor: 0x3c2f22, bellyColor: 0xb9893f, saddleColor: 0x1c1712,
    bodyLen: 0.58, bodyRad: 0.15, headRad: 0.115, muzzleLen: 0.13, legLen: 0.3,
    legRad: 0.045, tailLen: 0.32, earStyle: 'erect', tailStyle: 'taper', gaitHz: 1.9,
    context: 'k9', vest: true,
  },
  labrador: {
    // Labrador Retriever: sturdy medium-large build, broad "otter" tail, dense short golden coat, classic
    // all-around companion breed -- the most common AKC-registered breed for years running.
    bodyColor: 0xd9b873, bellyColor: 0xf0e3c0, bodyLen: 0.52, bodyRad: 0.145,
    headRad: 0.11, muzzleLen: 0.12, legLen: 0.25, legRad: 0.043, tailLen: 0.3,
    earStyle: 'floppy', tailStyle: 'taper', gaitHz: 2.0, context: 'companion',
  },
  beagle: {
    // Beagle: small tri-color scent hound, long pendulous ears, white/tan/black saddle pattern, stout build --
    // one of the most common small-to-medium family companion breeds.
    bodyColor: 0xe8ded0, bellyColor: 0xf4ecd8, saddleColor: 0x2a2420,
    bodyLen: 0.34, bodyRad: 0.095, headRad: 0.085, muzzleLen: 0.08, legLen: 0.15,
    legRad: 0.03, tailLen: 0.2, earStyle: 'floppy', tailStyle: 'taper', gaitHz: 2.3,
    context: 'companion',
  },
};

export function buildDog(preset = 'corgi', opts = {}) {
  const cfg = DOG_PRESETS[preset] || DOG_PRESETS.corgi;
  const rng = makeRng(opts.seed ?? 1);
  const scale = opts.scale ?? 1;
  const group = new THREE.Group();
  group.name = `dog-${preset}`;

  const bodyMat = new THREE.MeshStandardMaterial({ color: cfg.bodyColor, roughness: 0.8 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: cfg.bellyColor, roughness: 0.85 });
  const noseMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.4 });
  const vestMat = new THREE.MeshStandardMaterial({ color: 0x24436b, roughness: 0.7 });

  const hipY = cfg.legLen + cfg.bodyRad * 0.9;
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(cfg.bodyRad, cfg.bodyLen, 4, 8), bodyMat);
  body.rotation.z = Math.PI / 2;
  body.position.y = hipY;
  group.add(body);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(cfg.bodyRad * 0.75, 8, 6), bellyMat);
  belly.position.set(0, hipY - cfg.bodyRad * 0.55, 0);
  belly.scale.set(1.3, 0.55, 0.85);
  group.add(belly);

  if (cfg.saddleColor) {
    const saddleMat = new THREE.MeshStandardMaterial({ color: cfg.saddleColor, roughness: 0.8 });
    const saddle = new THREE.Mesh(new THREE.CapsuleGeometry(cfg.bodyRad * 0.78, cfg.bodyLen * 0.75, 4, 8), saddleMat);
    saddle.rotation.z = Math.PI / 2;
    saddle.position.set(0, hipY + cfg.bodyRad * 0.25, 0);
    group.add(saddle);
  }

  if (cfg.vest) {
    const vest = new THREE.Mesh(new THREE.CylinderGeometry(cfg.bodyRad * 0.95, cfg.bodyRad * 0.95, cfg.bodyLen * 0.4, 8, 1, true), vestMat);
    vest.rotation.z = Math.PI / 2;
    vest.position.set(cfg.bodyLen * 0.05, hipY, 0);
    group.add(vest);
  }

  // Neck + head pivot (for idle head-turn / sniffing animation).
  const headPivot = new THREE.Group();
  headPivot.position.set(cfg.bodyLen / 2, hipY + cfg.bodyRad * 0.35, 0);
  group.add(headPivot);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(cfg.headRad * 0.7, cfg.bodyRad * 0.75, cfg.headRad * 1.6, 8), bodyMat);
  neck.rotation.z = -Math.PI / 3.2;
  neck.position.set(cfg.headRad * 0.5, cfg.headRad * 0.5, 0);
  headPivot.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(cfg.headRad, 10, 8), bodyMat);
  head.position.set(cfg.headRad * 1.3, cfg.headRad * 1.3, 0);
  headPivot.add(head);
  const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(cfg.headRad * 0.45, cfg.headRad * 0.55, cfg.muzzleLen, 8), bodyMat);
  muzzle.rotation.z = Math.PI / 2;
  muzzle.position.set(cfg.headRad * 1.3 + cfg.muzzleLen / 2, cfg.headRad * 1.1, 0);
  headPivot.add(muzzle);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(cfg.headRad * 0.2, 6, 6), noseMat);
  nose.position.set(cfg.headRad * 1.3 + cfg.muzzleLen, cfg.headRad * 1.1, 0);
  headPivot.add(nose);

  const earGeo = cfg.earStyle === 'erect'
    ? new THREE.ConeGeometry(cfg.headRad * 0.4, cfg.headRad * 1.1, 4)
    : cfg.earStyle === 'pointed'
      ? new THREE.ConeGeometry(cfg.headRad * 0.45, cfg.headRad * 0.9, 4)
      : new THREE.CapsuleGeometry(cfg.headRad * 0.28, cfg.headRad * 0.9, 4, 6); // floppy
  const ears = [-1, 1].map((side) => {
    const ear = new THREE.Mesh(earGeo, bodyMat);
    if (cfg.earStyle === 'floppy') {
      ear.rotation.z = Math.PI; // hang down
      ear.position.set(cfg.headRad * 1.3, cfg.headRad * 0.6, side * cfg.headRad * 0.75);
    } else {
      ear.rotation.x = side * 0.2;
      ear.position.set(cfg.headRad * 1.3, cfg.headRad * 2.0, side * cfg.headRad * 0.6);
    }
    headPivot.add(ear);
    return ear;
  });

  // Tail pivot (wags side to side).
  const tailPivot = new THREE.Group();
  tailPivot.position.set(-cfg.bodyLen / 2, hipY + cfg.bodyRad * 0.2, 0);
  group.add(tailPivot);
  const tailGeo = cfg.tailStyle === 'brush'
    ? new THREE.ConeGeometry(cfg.bodyRad * 0.45, cfg.tailLen, 7)
    : new THREE.CylinderGeometry(cfg.bodyRad * 0.18, cfg.bodyRad * 0.3, cfg.tailLen, 7);
  const tail = new THREE.Mesh(tailGeo, bodyMat);
  tail.rotation.z = Math.PI / 2 + 0.3;
  tail.position.set(-cfg.tailLen * 0.45, cfg.tailLen * 0.15, 0);
  tailPivot.add(tail);

  // Four legs: hip pivots at shoulder/hip, each with an upper + lower segment for a bent-knee walk pose.
  const legDefs = [
    { name: 'FL', x: cfg.bodyLen * 0.38, z: cfg.bodyRad * 0.55, phase: 0 },
    { name: 'FR', x: cfg.bodyLen * 0.38, z: -cfg.bodyRad * 0.55, phase: Math.PI },
    { name: 'BL', x: -cfg.bodyLen * 0.38, z: cfg.bodyRad * 0.55, phase: Math.PI },
    { name: 'BR', x: -cfg.bodyLen * 0.38, z: -cfg.bodyRad * 0.55, phase: 0 },
  ];
  const legs = legDefs.map((d) => {
    const pivot = new THREE.Group();
    pivot.position.set(d.x, hipY - cfg.bodyRad * 0.3, d.z);
    pivot.userData.phase = d.phase;
    pivot.userData.name = d.name;
    group.add(pivot);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(cfg.legRad, cfg.legRad * 0.8, cfg.legLen, 6), bodyMat);
    leg.position.y = -cfg.legLen / 2;
    pivot.add(leg);
    const paw = new THREE.Mesh(new THREE.SphereGeometry(cfg.legRad * 1.1, 6, 5), noseMat);
    paw.position.y = -cfg.legLen;
    pivot.add(paw);
    return pivot;
  });

  group.scale.setScalar(scale);
  group.userData.jitter = between(rng, 0.9, 1.1);
  group.userData.parts = { body, head, headPivot, ears, tailPivot, legs };

  function animate(t, mode = 'idle') {
    const j = group.userData.jitter;
    const breathe = 1 + Math.sin(t * 1.7 * j) * 0.018;
    body.scale.set(1, breathe, breathe);
    headPivot.rotation.y = Math.sin(t * 0.6 * j) * 0.25;
    ears.forEach((ear, i) => { ear.rotation.y = Math.sin(t * 2.4 * j + i) * 0.08; });

    if (mode === 'walk') {
      const hz = cfg.gaitHz * j;
      tailPivot.rotation.y = Math.sin(t * hz * 2) * 0.5;
      legs.forEach((leg) => {
        const phase = t * Math.PI * 2 * hz + leg.userData.phase;
        leg.rotation.x = Math.sin(phase) * 0.55;
      });
      // slight body bob + forward drift so the walk reads as locomotion, not marching in place.
      group.position.y = Math.abs(Math.sin(t * Math.PI * 2 * hz)) * 0.012 * scale;
      group.position.x = ((t * hz * 0.18 * scale) % (2 * scale)) - scale;
    } else {
      tailPivot.rotation.y = Math.sin(t * 3.2 * j) * 0.7; // idle wag
      legs.forEach((leg) => { leg.rotation.x = 0; });
      group.position.y = 0;
      group.position.x = 0;
    }
  }

  return { group, animate, config: cfg };
}
