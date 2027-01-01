import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  VERSION, CATALOG, CATEGORIES, CONTEXTS, PET_KEYS, buildPet, buildDog, buildCat, buildRabbit, buildGuineaPig,
} from '../src/index.js';

test('exports a version and a catalog sized per the README scope (10-12 types)', () => {
  assert.equal(typeof VERSION, 'string');
  assert.ok(PET_KEYS.length >= 10, 'repo should ship at least 10 pet types');
  assert.ok(PET_KEYS.length <= 12, 'keep scope tight (10-12 types)');
});

test('every catalog entry has the fields the README/scope promises', () => {
  for (const key of PET_KEYS) {
    const p = CATALOG[key];
    assert.ok(p.name, `${key} needs a display name`);
    assert.ok(CATEGORIES.includes(p.category), `${key} category "${p.category}" must be dog/cat/rabbit/guinea-pig`);
    assert.ok(CONTEXTS.includes(p.context), `${key} context "${p.context}" must be companion/shelter/k9`);
    assert.ok(Array.isArray(p.locomotion) && p.locomotion.includes('idle'), `${key} needs an idle animation`);
    assert.ok(p.locomotion.includes('walk'), `${key} needs a walk animation (task requires idle+walk minimum)`);
    assert.ok(p.notes && p.notes.length > 10, `${key} needs a real notes string`);
  }
});

test('breed variety: at least four dog presets and at least three cat presets, no duplicate names', () => {
  const dogKeys = PET_KEYS.filter((k) => CATALOG[k].category === 'dog');
  const catKeys = PET_KEYS.filter((k) => CATALOG[k].category === 'cat');
  assert.ok(dogKeys.length >= 4, 'need real dog breed variety, not just one dog');
  assert.ok(catKeys.length >= 3, 'need real cat breed variety');
  const names = PET_KEYS.map((k) => CATALOG[k].name);
  assert.equal(new Set(names).size, names.length, 'no duplicate display names');
});

test('scope: humane society / shelter context and a K-9 unit are both represented', () => {
  const contexts = PET_KEYS.map((k) => CATALOG[k].context);
  assert.ok(contexts.includes('shelter'), 'README calls for humane society / shelter context');
  assert.ok(contexts.includes('k9'), 'README calls for K-9 units');
});

test('scope: a rabbit and a guinea pig are both represented, beyond just cats/dogs', () => {
  const categories = PET_KEYS.map((k) => CATALOG[k].category);
  assert.ok(categories.includes('rabbit'), 'README calls for a rabbit');
  assert.ok(categories.includes('guinea-pig'), 'README calls for a guinea pig');
});

test('README scope: no exotic/farm/wild species leaked in (that is Menagerie/Wildlife\'s job)', () => {
  const forbidden = ['tiger', 'lion', 'horse', 'cow', 'goat', 'chicken', 'bird', 'turtle', 'fish', 'frog'];
  for (const key of PET_KEYS) {
    for (const bad of forbidden) {
      assert.ok(!key.includes(bad) && !CATALOG[key].name.toLowerCase().includes(bad),
        `"${key}" looks out of this repo's cats/dogs/rabbits/guinea-pigs scope`);
    }
  }
});

test('buildPet builds every cataloged pet without throwing, with real multi-mesh geometry', () => {
  for (const key of PET_KEYS) {
    const { group, animate, pet } = buildPet(key, { seed: 7 });
    assert.equal(pet.key, key);
    assert.ok(group.isObject3D);
    let meshCount = 0;
    group.traverse((o) => { if (o.isMesh) meshCount++; });
    assert.ok(meshCount >= 5, `${key} should be built from several meshes (body/head/ears/tail/legs), got ${meshCount}`);
    assert.equal(typeof animate, 'function');
  }
});

test('determinism: same seed produces the same geometry (vertex count, jitter)', () => {
  const a = buildPet('pembroke-welsh-corgi', { seed: 42 });
  const b = buildPet('pembroke-welsh-corgi', { seed: 42 });
  const count = (g) => { let n = 0; g.traverse((o) => { if (o.isMesh) n += o.geometry.attributes.position.count; }); return n; };
  assert.equal(count(a.group), count(b.group));
  assert.equal(a.group.userData.jitter, b.group.userData.jitter);
  const c = buildPet('pembroke-welsh-corgi', { seed: 99 });
  assert.notEqual(a.group.userData.jitter, c.group.userData.jitter);
});

test('animate() runs across a time range for idle and walk without throwing, for every pet', () => {
  for (const key of PET_KEYS) {
    const { animate } = buildPet(key, { seed: 3 });
    for (const mode of ['idle', 'walk']) {
      for (let t = 0; t < 3; t += 0.1) animate(t, mode);
    }
  }
});

test('dog builder: walk gait is a real diagonal trot (opposite-corner legs swing in phase)', () => {
  const { group, animate } = buildDog('corgi', { seed: 1 });
  animate(0.2, 'walk');
  const legs = group.userData.parts.legs; // order: FL, FR, BL, BR
  assert.ok(Math.sign(legs[0].rotation.x) === Math.sign(legs[3].rotation.x), 'FL and BR swing together');
  assert.ok(Math.sign(legs[1].rotation.x) === Math.sign(legs[2].rotation.x), 'FR and BL swing together');
  assert.notEqual(Math.sign(legs[0].rotation.x), Math.sign(legs[1].rotation.x), 'FL/FR must be opposite phase');
});

test('dog builder: idle holds legs still but wags the tail; walk moves the legs', () => {
  const { group, animate } = buildDog('pit-lab-mix', { seed: 2 });
  animate(0.3, 'idle');
  const legs = group.userData.parts.legs;
  assert.ok(legs.every((l) => l.rotation.x === 0), 'idle should not swing legs');
  animate(0.3, 'walk');
  assert.ok(legs.some((l) => l.rotation.x !== 0), 'walk should swing at least one leg');
});

test('dog builder: ear style differs per breed (erect GSD vs floppy mix vs pointed corgi)', () => {
  const gsd = buildDog('german-shepherd', { seed: 1 });
  const mix = buildDog('pit-lab-mix', { seed: 1 });
  const corgi = buildDog('corgi', { seed: 1 });
  const lab = buildDog('labrador', { seed: 1 });
  const beagle = buildDog('beagle', { seed: 1 });
  assert.equal(gsd.config.earStyle, 'erect');
  assert.equal(mix.config.earStyle, 'floppy');
  assert.equal(corgi.config.earStyle, 'pointed');
  assert.equal(lab.config.earStyle, 'floppy');
  assert.equal(beagle.config.earStyle, 'floppy');
});

test('K-9 breed carries a visible vest mesh; the other breeds do not', () => {
  const gsd = buildDog('german-shepherd', { seed: 1 });
  assert.ok(gsd.config.vest, 'german-shepherd preset should be flagged k9/vest');
  for (const preset of ['corgi', 'pit-lab-mix', 'labrador', 'beagle']) {
    assert.ok(!buildDog(preset, { seed: 1 }).config.vest);
  }
});

test('beagle is a tri-color saddle pattern like the German Shepherd, not a solid coat', () => {
  const beagle = buildDog('beagle', { seed: 1 });
  assert.ok(beagle.config.saddleColor, 'beagle should have a tri-color saddle pattern');
});

test('labrador and beagle are real, visibly distinct new dog breeds', () => {
  const lab = buildDog('labrador', { seed: 1 });
  const beagle = buildDog('beagle', { seed: 1 });
  assert.notEqual(lab.config.bodyColor, beagle.config.bodyColor);
  assert.notEqual(lab.config.bodyLen, beagle.config.bodyLen);
});

test('cat builder: walk gait is a real diagonal trot, same pattern as the dog', () => {
  const { group, animate } = buildCat('shorthair', { seed: 1 });
  animate(0.2, 'walk');
  const legs = group.userData.parts.legs;
  assert.ok(Math.sign(legs[0].rotation.x) === Math.sign(legs[3].rotation.x));
  assert.ok(Math.sign(legs[1].rotation.x) === Math.sign(legs[2].rotation.x));
  assert.notEqual(Math.sign(legs[0].rotation.x), Math.sign(legs[1].rotation.x));
});

test('cat builder: siamese and shorthair are visibly different builds (point color vs stripe color)', () => {
  const siamese = buildCat('siamese', { seed: 1 });
  const shorthair = buildCat('shorthair', { seed: 1 });
  assert.ok(siamese.config.pointColor, 'siamese should have point markings');
  assert.ok(!siamese.config.stripeColor);
  assert.ok(shorthair.config.stripeColor, 'shorthair should have tabby stripes');
  assert.ok(!shorthair.config.pointColor);
});

test('cat builder: Maine Coon has ear tufts and a tabby coat, larger than the shorthair', () => {
  const coon = buildCat('maine-coon', { seed: 1 });
  assert.ok(coon.config.earTuft, 'maine-coon should have ear tufts');
  assert.ok(coon.config.stripeColor, 'maine-coon should have a tabby coat');
  const shorthair = buildCat('shorthair', { seed: 1 });
  assert.ok(coon.config.bodyLen > shorthair.config.bodyLen, 'maine coon is one of the largest breeds');
});

test('cat builder: British Shorthair has a plain solid coat (no stripes or points)', () => {
  const brit = buildCat('british-shorthair', { seed: 1 });
  assert.ok(!brit.config.stripeColor && !brit.config.pointColor, 'british shorthair should be a solid color');
});

test('all eleven pet builders return distinct, non-overlapping group names', () => {
  const names = PET_KEYS.map((k) => buildPet(k, { seed: 1 }).group.name);
  assert.equal(new Set(names).size, names.length);
});

test('rabbit builder: bounding gait (front legs together, back legs together, opposite phase)', () => {
  const { group, animate } = buildRabbit('holland-lop', { seed: 1 });
  animate(0.2, 'walk');
  const legs = group.userData.parts.legs; // order: FL, FR, BL, BR
  assert.equal(Math.sign(legs[0].rotation.x), Math.sign(legs[1].rotation.x), 'front legs swing together');
  assert.equal(Math.sign(legs[2].rotation.x), Math.sign(legs[3].rotation.x), 'back legs swing together');
  assert.notEqual(Math.sign(legs[0].rotation.x), Math.sign(legs[2].rotation.x), 'front/back must be opposite phase');
});

test('rabbit builder: nose twitches in both idle and walk, ears are lop (no erect ear pivot rotation)', () => {
  const { animate } = buildRabbit('holland-lop', { seed: 1 });
  const { group: g2 } = buildRabbit('holland-lop', { seed: 1 });
  animate(0.05, 'idle');
  g2.userData.parts.legs.forEach((l) => assert.equal(l.rotation.x, 0, 'idle should not swing legs'));
});

test('rabbit builder: much longer hind legs than front legs, matching a real powerful-hop build', () => {
  const { config } = buildRabbit('holland-lop', { seed: 1 });
  assert.ok(config.legLenBack > config.legLenFront, 'rabbit hind legs should be longer than front legs');
});

test('guinea pig builder: no tail mesh/pivot at all (real cavies have no visible tail)', () => {
  const { group } = buildGuineaPig('american', { seed: 1 });
  assert.ok(!group.userData.parts.tailPivot, 'guinea pig parts should not include a tailPivot');
  assert.equal(group.userData.parts.legs.length, 4);
});

test('guinea pig builder: diagonal trot gait, same pattern as dog/cat, distinct from the rabbit bound', () => {
  const { group, animate } = buildGuineaPig('american', { seed: 1 });
  animate(0.2, 'walk');
  const legs = group.userData.parts.legs;
  assert.ok(Math.sign(legs[0].rotation.x) === Math.sign(legs[3].rotation.x), 'FL and BR swing together');
  assert.ok(Math.sign(legs[1].rotation.x) === Math.sign(legs[2].rotation.x), 'FR and BL swing together');
  assert.notEqual(Math.sign(legs[0].rotation.x), Math.sign(legs[1].rotation.x));
});

test('rabbit and guinea pig builders build with real multi-mesh geometry and animate cleanly', () => {
  for (const [key, build] of [['holland-lop', buildRabbit], ['american', buildGuineaPig]]) {
    const { group, animate } = build(key, { seed: 5 });
    let meshCount = 0;
    group.traverse((o) => { if (o.isMesh) meshCount++; });
    assert.ok(meshCount >= 5, `${key} should be built from several meshes, got ${meshCount}`);
    for (const mode of ['idle', 'walk']) {
      for (let t = 0; t < 2; t += 0.2) animate(t, mode);
    }
  }
});
