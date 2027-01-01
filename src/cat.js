// Shared quadruped cat builder, parameterized per breed preset. Idle = seated breathe + tail flick + ear/head
// motion; walk = the same diagonal-trot gait pattern as the dog builder, scaled to a cat's lower, slinkier gait.
import * as THREE from 'three';
import { makeRng, between } from './rng.js';

export const CAT_PRESETS = {
  shorthair: {
    // Domestic Shorthair tabby: the single most common shelter/humane-society cat profile -- mixed ancestry,
    // not a registered pedigree breed, brown tabby coat.
    bodyColor: 0x8a6b45, stripeColor: 0x4a3620, bellyColor: 0xdccbab,
    bodyLen: 0.3, bodyRad: 0.085, headRad: 0.075, muzzleLen: 0.045,
    legLen: 0.11, legRad: 0.024, tailLen: 0.26, eyeColor: 0x6a9e3f,
    gaitHz: 2.6, context: 'shelter',
  },
  siamese: {
    // Siamese: cream body with dark "points" (ears, mask, legs, tail), slender build, striking blue eyes --
    // one of the most recognizable registered cat breeds, chosen for a visibly different body type/markings.
    bodyColor: 0xe8ddc5, pointColor: 0x3c2f24, bellyColor: 0xf3ecd8,
    bodyLen: 0.32, bodyRad: 0.075, headRad: 0.07, muzzleLen: 0.05,
    legLen: 0.12, legRad: 0.02, tailLen: 0.3, eyeColor: 0x3f7fd6,
    gaitHz: 2.4, context: 'companion',
  },
  'maine-coon': {
    // Maine Coon: one of the largest domestic breeds -- long, heavy-boned body, long bushy tail, brown tabby
    // coat, and distinctive ear tufts at the tip. Chosen for a visibly larger, fluffier build than the shorthair.
    bodyColor: 0x7a5a38, stripeColor: 0x3f2e1c, bellyColor: 0xdcc6a0,
    bodyLen: 0.38, bodyRad: 0.095, headRad: 0.085, muzzleLen: 0.05,
    legLen: 0.135, legRad: 0.028, tailLen: 0.34, eyeColor: 0x5a8f3f,
    gaitHz: 2.1, context: 'companion', earTuft: true,
  },
  'british-shorthair': {
    // British Shorthair: stocky, round-faced build, dense solid blue-grey coat (no tabby stripes or Siamese
    // points), copper eyes -- a common registered companion breed chosen for a plain solid coat and compact shape.
    bodyColor: 0x8a93a0, bellyColor: 0xb7bec8,
    bodyLen: 0.29, bodyRad: 0.095, headRad: 0.078, muzzleLen: 0.04,
    legLen: 0.095, legRad: 0.026, tailLen: 0.22, eyeColor: 0xd98a3f,
    gaitHz: 2.2, context: 'companion',
  },
};

export function buildCat(preset = 'shorthair', opts = {}) {
  const cfg = CAT_PRESETS[preset] || CAT_PRESETS.shorthair;
  const rng = makeRng(opts.seed ?? 1);
  const scale = opts.scale ?? 1;
  const group = new THREE.Group();
  group.name = `cat-${preset}`;

  const bodyMat = new THREE.MeshStandardMaterial({ color: cfg.bodyColor, roughness: 0.85 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: cfg.bellyColor, roughness: 0.88 });
  const accentMat = new THREE.MeshStandardMaterial({ color: cfg.stripeColor ?? cfg.pointColor ?? 0x332213, roughness: 0.8 });
  const noseMat = new THREE.MeshStandardMaterial({ color: 0xc87f8f, roughness: 0.5 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: cfg.eyeColor, emissive: cfg.eyeColor, emissiveIntensity: 0.25 });

  const hipY = cfg.legLen + cfg.bodyRad * 0.9;
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(cfg.bodyRad, cfg.bodyLen, 4, 8), bodyMat);
  body.rotation.z = Math.PI / 2;
  body.position.y = hipY;
  group.add(body);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(cfg.bodyRad * 0.7, 8, 6), bellyMat);
  belly.position.set(0, hipY - cfg.bodyRad * 0.5, 0);
  belly.scale.set(1.25, 0.5, 0.8);
  group.add(belly);

  // Tabby stripes (shorthair) or point markings (siamese) as a few thin accent bands/patches on the back.
  if (cfg.stripeColor) {
    for (let i = 0; i < 4; i++) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(cfg.bodyRad * 0.25, cfg.bodyRad * 1.6, cfg.bodyRad * 1.9), accentMat);
      stripe.position.set(cfg.bodyLen * 0.3 - i * cfg.bodyLen * 0.22, hipY + cfg.bodyRad * 0.3, 0);
      group.add(stripe);
    }
  }

  const headPivot = new THREE.Group();
  headPivot.position.set(cfg.bodyLen / 2, hipY + cfg.bodyRad * 0.4, 0);
  group.add(headPivot);
  const head = new THREE.Mesh(new THREE.SphereGeometry(cfg.headRad, 10, 8), cfg.pointColor ? accentMat : bodyMat);
  head.position.set(cfg.headRad * 1.1, cfg.headRad * 0.9, 0);
  headPivot.add(head);
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(cfg.headRad * 0.5, 8, 6), bodyMat);
  muzzle.position.set(cfg.headRad * 1.9, cfg.headRad * 0.75, 0);
  muzzle.scale.set(1.1, 0.85, 1);
  headPivot.add(muzzle);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(cfg.headRad * 0.14, cfg.headRad * 0.2, 5), noseMat);
  nose.rotation.z = -Math.PI / 2;
  nose.position.set(cfg.headRad * 2.3, cfg.headRad * 0.75, 0);
  headPivot.add(nose);

  const eyes = [-1, 1].map((side) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(cfg.headRad * 0.14, 6, 6), eyeMat);
    eye.position.set(cfg.headRad * 1.75, cfg.headRad * 1.0, side * cfg.headRad * 0.5);
    headPivot.add(eye);
    return eye;
  });

  // Cats always get triangular upright ears (both breeds), tinted with the point color on the Siamese.
  const earMat = cfg.pointColor ? accentMat : bodyMat;
  const ears = [-1, 1].map((side) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(cfg.headRad * 0.42, cfg.headRad * 0.8, 4), earMat);
    ear.position.set(cfg.headRad * 0.9, cfg.headRad * 1.75, side * cfg.headRad * 0.55);
    headPivot.add(ear);
    if (cfg.earTuft) {
      // Maine Coon-style ear tuft: a small cone fixed at the ear tip, same material as the coat.
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(cfg.headRad * 0.16, cfg.headRad * 0.4, 4), bodyMat);
      tuft.position.y = cfg.headRad * 0.75;
      ear.add(tuft);
    }
    return ear;
  });

  const tailPivot = new THREE.Group();
  tailPivot.position.set(-cfg.bodyLen / 2, hipY + cfg.bodyRad * 0.3, 0);
  group.add(tailPivot);
  const tailBend = new THREE.Group();
  tailPivot.add(tailBend);
  const tailMat = cfg.pointColor ? accentMat : bodyMat;
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(cfg.bodyRad * 0.16, cfg.bodyRad * 0.26, cfg.tailLen, 7), tailMat);
  tail.rotation.z = Math.PI / 2 + 0.4;
  tail.position.set(-cfg.tailLen * 0.42, cfg.tailLen * 0.25, 0);
  tailBend.add(tail);

  const legDefs = [
    { name: 'FL', x: cfg.bodyLen * 0.36, z: cfg.bodyRad * 0.5, phase: 0 },
    { name: 'FR', x: cfg.bodyLen * 0.36, z: -cfg.bodyRad * 0.5, phase: Math.PI },
    { name: 'BL', x: -cfg.bodyLen * 0.36, z: cfg.bodyRad * 0.5, phase: Math.PI },
    { name: 'BR', x: -cfg.bodyLen * 0.36, z: -cfg.bodyRad * 0.5, phase: 0 },
  ];
  const legMat = cfg.pointColor ? accentMat : bodyMat;
  const legs = legDefs.map((d) => {
    const pivot = new THREE.Group();
    pivot.position.set(d.x, hipY - cfg.bodyRad * 0.3, d.z);
    pivot.userData.phase = d.phase;
    pivot.userData.name = d.name;
    group.add(pivot);
    // Siamese "points" only color the lower leg (sock); shorthair legs match the body.
    const upperMat = cfg.pointColor ? bodyMat : bodyMat;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(cfg.legRad, cfg.legRad * 0.85, cfg.legLen, 6), upperMat);
    leg.position.y = -cfg.legLen / 2;
    pivot.add(leg);
    const paw = new THREE.Mesh(new THREE.SphereGeometry(cfg.legRad * 1.1, 6, 5), legMat);
    paw.position.y = -cfg.legLen;
    pivot.add(paw);
    return pivot;
  });

  group.scale.setScalar(scale);
  group.userData.jitter = between(rng, 0.9, 1.1);
  group.userData.parts = { body, head, headPivot, ears, eyes, tailPivot, tailBend, legs };

  function animate(t, mode = 'idle') {
    const j = group.userData.jitter;
    const breathe = 1 + Math.sin(t * 2.0 * j) * 0.02;
    body.scale.set(1, breathe, breathe);
    headPivot.rotation.y = Math.sin(t * 0.8 * j) * 0.3;
    ears.forEach((ear, i) => { ear.rotation.z = Math.sin(t * 3.0 * j + i * 1.7) * 0.06; });

    if (mode === 'walk') {
      const hz = cfg.gaitHz * j;
      tailBend.rotation.y = Math.sin(t * hz * 1.5) * 0.35;
      legs.forEach((leg) => {
        const phase = t * Math.PI * 2 * hz + leg.userData.phase;
        leg.rotation.x = Math.sin(phase) * 0.6;
      });
      group.position.y = Math.abs(Math.sin(t * Math.PI * 2 * hz)) * 0.01 * scale;
      group.position.x = ((t * hz * 0.14 * scale) % (2 * scale)) - scale;
    } else {
      tailBend.rotation.y = Math.sin(t * 2.0 * j) * 0.5; // slow idle flick
      legs.forEach((leg) => { leg.rotation.x = 0; });
      group.position.y = 0;
      group.position.x = 0;
    }
  }

  return { group, animate, config: cfg };
}
