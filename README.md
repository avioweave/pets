# AvioWeave Pets

<img src="icon.svg" width="72" height="72" alt="icon" align="right">


Domesticated companion and working animals for browser flight sims: cats and dogs by breed, humane society context, and K-9 units.

Part of the [AvioWeave](https://github.com/avioweave) family.

## Vision
Distinct from [Wildlife](https://github.com/avioweave/wildlife) (native small species) and
[Menagerie](https://github.com/avioweave/menagerie) (exotic/farm larger animals) — this is
specifically domesticated companion and working animals:
- Cats and dogs with real breed variety (not just one generic model per species)
- Humane society / shelter context (adoptable animals, kennel scenes)
- K-9 units for law enforcement (working dog breeds, gear, handler pairing) — handle respectfully
  and accurately, this is real public-safety equipment and training, not a toy

> **Working codename — not yet confirmed by Lewis.**

## Pets (v0.1.0)

Five types -- three dog breeds and two cat breeds -- picked to cover this repo's whole stated scope: a
companion breed, a shelter/rescue mixed-breed profile, a K-9 working breed, and two visibly different cat
breeds. Sources are common-knowledge breed-standard facts (AKC breed pages, ASPCA/shelter-listing mixed-breed
descriptions, standard cat-fancier references), not single-source citations.

| Pet | Category | Context | Animation | Notes |
| --- | --- | --- | --- | --- |
| Pembroke Welsh Corgi | dog | companion | idle, walk | Low, long-bodied herding breed, large pointed ears. Lewis's own corgi Teddy is this breed, which inspired including it. |
| Pit Bull / Labrador Mix | dog | shelter | idle, walk | A common mixed-breed profile seen in humane society / shelter adoption listings. Inspired by Lewis's own rescue Gwinn, a Pit Bull/Labrador mix. |
| German Shepherd | dog | k9 | idle, walk | The classic law-enforcement K-9 working breed, shown with a plain patrol vest -- modeled respectfully as real public-safety equipment. |
| Domestic Shorthair Cat | cat | shelter | idle, walk | The single most common cat seen in shelters -- mixed ancestry, brown tabby coat, not a registered pedigree breed. |
| Siamese Cat | cat | companion | idle, walk | A registered pedigree breed with a visibly different body type: slender build, cream coat, dark "point" markings, blue eyes. |

Dogs and cats each share one builder (`src/dog.js`, `src/cat.js`) parameterized per breed preset, so every
breed gets its own proportions, ear style, coat markings and gait speed rather than one generic reskinned
model. Both quadrupeds use the same diagonal-trot walk gait (front-left + back-right swing together, opposite
phase from front-right + back-left) -- how a real dog or cat actually walks.

## API

Plain ES modules, `three` peer dependency, no build step.

```js
import { buildPet, PET_KEYS, CATALOG } from '@avioweave/pets';

const { group, animate } = buildPet('pembroke-welsh-corgi', { seed: 7 });
scene.add(group);
// in the render loop:
animate(elapsedSeconds, 'walk'); // or 'idle'
```

- `buildPet(key, opts)` -> `{ group, animate(t, mode), config, pet }`.
- `CATALOG`, `PET_KEYS`, `CATEGORIES`, `CONTEXTS` -- the pet table and metadata.
- `buildDog`, `buildCat` -- the individual shared builders, if you want to bypass the catalog lookup.

## Demo

[avioweave.github.io/pets](https://avioweave.github.io/pets/) -- pick a pet from the grid, pick its animation
(idle/walk), and read its breed/context notes.

`docs/src` is a plain mirror of `src/` (GitHub Pages serves only `docs/`, so the demo's relative imports have
to resolve inside it) -- keep both copies in sync when editing the builders.

## Tests

`npm test` runs `node --test test/*.test.mjs`: catalog shape/scope checks (stays inside this repo's cats/dogs
scope, doesn't drift into Wildlife/Menagerie territory, covers shelter + K-9 context), determinism, real
multi-mesh geometry for every pet, idle+walk animating without throwing for every pet, the shared diagonal-trot
gait, and per-breed distinguishing features (ear style, vest, coat markings).

`npm run test:browser` (`test/browser-demo.mjs`, needs Playwright) drives the live demo headlessly: builds
every pet, renders idle and walk, screenshots each, and checks idle/walk render visibly different frames and
the page throws no console errors.
