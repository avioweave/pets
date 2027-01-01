export const VERSION = '0.2.0';

export { CATALOG, CATEGORIES, CONTEXTS, PET_KEYS } from './catalog.js';
export { makeRng, between } from './rng.js';
export { buildDog, DOG_PRESETS } from './dog.js';
export { buildCat, CAT_PRESETS } from './cat.js';
export { buildRabbit, RABBIT_PRESETS } from './rabbit.js';
export { buildGuineaPig, GUINEA_PIG_PRESETS } from './guineapig.js';

import { CATALOG } from './catalog.js';
import { buildDog } from './dog.js';
import { buildCat } from './cat.js';
import { buildRabbit } from './rabbit.js';
import { buildGuineaPig } from './guineapig.js';

const BUILDERS = { dog: buildDog, cat: buildCat, rabbit: buildRabbit, 'guinea-pig': buildGuineaPig };

/**
 * Build any cataloged pet by its key (e.g. 'pembroke-welsh-corgi'). Returns { group, animate, config, pet }.
 * `opts` is passed straight to the underlying builder (seed, scale).
 */
export function buildPet(key, opts = {}) {
  const pet = CATALOG[key];
  if (!pet) throw new Error(`avioweave-pets: unknown pet key "${key}"`);
  const build = BUILDERS[pet.builder];
  if (!build) throw new Error(`avioweave-pets: no builder registered for "${pet.builder}"`);
  const result = build(pet.preset, opts);
  return { ...result, pet: { key, ...pet } };
}
