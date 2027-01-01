// Shared quadruped guinea pig (cavy) builder, parameterized per breed preset. Idle = breathe + whisker twitch +
// small head bob; walk = the same diagonal-trot pattern as the dog/cat builders (real cavies use a normal
// quadrupedal walking gait), just faster and with a much smaller stride. Guinea pigs have no visible tail, so
// there is no tail mesh or tail animation at all -- distinct from every other builder in this repo.
import * as THREE from 'three';
import { makeRng, between } from './rng.js';

export const GUINEA_PIG_PRESETS = {
  american: {
    // American Guinea Pig: the most common pet cavy variety -- short smooth coat, compact potato-shaped body,
    // no visible tail, small rounded ears tucked close to the head, short stubby legs.
    bodyColor: 0xcf7a3f, patchColor: 0xe9e4d8, bellyColor: 0xe6c79a,
    bodyLen: 0.22, bodyRad: 0.085, headRad: 0.065, muzzleLen: 0.03,
    legLen: 0.045, legRad: 0.022, gaitHz: 3.4, context: 'companion',
  },
};

export function buildGuineaPig(preset = 'american', opts = {}) {
  const cfg = GUINEA_PIG_PRESETS[preset] || GUINEA_PIG_PRESETS.american;
  const rng = makeRng(opts.seed ?? 1);
  const scale = opts.scale ?? 1;
  const group = new THREE.Group();
  group.name = `guinea-pig-${preset}`;

  const bodyMat = new THREE.MeshStandardMaterial({ color: cfg.bodyColor, roughness: 0.85 });
  const patchMat = new THREE.MeshStandardMaterial({ color: cfg.patchColor, roughness: 0.85 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: cfg.bellyColor, roughness: 0.88 });
  const noseMat = new THREE.MeshStandardMaterial({ color: 0x8a5a55, roughness: 0.5 });

  const hipY = cfg.legLen + cfg.bodyRad * 0.95;
  // Potato-shaped compact body -- no visible neck or waist, unlike dogs/cats/rabbits.
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(cfg.bodyRad, cfg.bodyLen, 4, 8), bodyMat);
  body.rotation.z = Math.PI / 2;
  body.position.y = hipY;
  group.add(body);

  // A common bicolor patch (American guinea pigs are frequently piebald) -- purely cosmetic variety.
  const patch = new THREE.Mesh(new THREE.SphereGeometry(cfg.bodyRad * 0.6, 8, 6), patchMat);
  patch.position.set(-cfg.bodyLen * 0.1, hipY + cfg.bodyRad * 0.5, cfg.bodyRad * 0.3);
  patch.scale.set(1.1, 0.5, 0.7);
  group.add(patch);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(cfg.bodyRad * 0.75, 8, 6), bellyMat);
  belly.position.set(0, hipY - cfg.bodyRad * 0.6, 0);
  belly.scale.set(1.3, 0.45, 0.85);
  group.add(belly);

  // No neck pivot distinct from the head -- cavies have almost no visible neck, so the head sits directly on
  // the body front and the whole "head" group doubles as the turn pivot.
  const headPivot = new THREE.Group();
  headPivot.position.set(cfg.bodyLen / 2, hipY + cfg.bodyRad * 0.2, 0);
  group.add(headPivot);
  const head = new THREE.Mesh(new THREE.SphereGeometry(cfg.headRad, 10, 8), bodyMat);
  head.position.set(cfg.headRad * 0.9, cfg.headRad * 0.6, 0);
  head.scale.set(1.1, 0.95, 1);
  headPivot.add(head);
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(cfg.headRad * 0.45, 8, 6), bodyMat);
  muzzle.position.set(cfg.headRad * 1.7, cfg.headRad * 0.5, 0);
  headPivot.add(muzzle);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(cfg.headRad * 0.15, 6, 6), noseMat);
  nose.position.set(cfg.headRad * 2.1, cfg.headRad * 0.5, 0);
  headPivot.add(nose);

  // Small rounded ears, tucked close -- nothing like the erect/floppy/pointed dog/cat styles.
  const ears = [-1, 1].map((side) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(cfg.headRad * 0.28, 6, 5), bodyMat);
    ear.scale.set(0.5, 1, 0.8);
    ear.position.set(cfg.headRad * 0.5, cfg.headRad * 1.05, side * cfg.headRad * 0.7);
    headPivot.add(ear);
    return ear;
  });

  // Four short legs, diagonal-trot phasing (same pattern as the dog/cat walk -- real cavies walk this way,
  // unlike the rabbit's bound).
  const legDefs = [
    { name: 'FL', x: cfg.bodyLen * 0.34, z: cfg.bodyRad * 0.55, phase: 0 },
    { name: 'FR', x: cfg.bodyLen * 0.34, z: -cfg.bodyRad * 0.55, phase: Math.PI },
    { name: 'BL', x: -cfg.bodyLen * 0.34, z: cfg.bodyRad * 0.55, phase: Math.PI },
    { name: 'BR', x: -cfg.bodyLen * 0.34, z: -cfg.bodyRad * 0.55, phase: 0 },
  ];
  const legs = legDefs.map((d) => {
    const pivot = new THREE.Group();
    pivot.position.set(d.x, hipY - cfg.bodyRad * 0.35, d.z);
    pivot.userData.phase = d.phase;
    pivot.userData.name = d.name;
    group.add(pivot);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(cfg.legRad, cfg.legRad * 0.85, cfg.legLen, 6), bodyMat);
    leg.position.y = -cfg.legLen / 2;
    pivot.add(leg);
    const paw = new THREE.Mesh(new THREE.SphereGeometry(cfg.legRad * 1.1, 6, 5), bodyMat);
    paw.position.y = -cfg.legLen;
    pivot.add(paw);
    return pivot;
  });

  group.scale.setScalar(scale);
  group.userData.jitter = between(rng, 0.9, 1.1);
  group.userData.parts = { body, head, headPivot, ears, nose, legs };

  function animate(t, mode = 'idle') {
    const j = group.userData.jitter;
    const breathe = 1 + Math.sin(t * 2.4 * j) * 0.022;
    body.scale.set(1, breathe, breathe);
    headPivot.rotation.y = Math.sin(t * 1.1 * j) * 0.18; // small sniffing head bob, no real neck to turn
    const twitch = 1 + Math.abs(Math.sin(t * 7 * j)) * 0.2;
    nose.scale.set(twitch, twitch, twitch);

    if (mode === 'walk') {
      const hz = cfg.gaitHz * j;
      legs.forEach((leg) => {
        const phase = t * Math.PI * 2 * hz + leg.userData.phase;
        leg.rotation.x = Math.sin(phase) * 0.5;
      });
      // Quick scurry: small, fast stride -- no tail and barely any body bob (guinea pigs keep low and tight).
      group.position.y = Math.abs(Math.sin(t * Math.PI * 2 * hz)) * 0.006 * scale;
      group.position.x = ((t * hz * 0.1 * scale) % (2 * scale)) - scale;
    } else {
      legs.forEach((leg) => { leg.rotation.x = 0; });
      group.position.y = 0;
      group.position.x = 0;
    }
  }

  return { group, animate, config: cfg };
}
